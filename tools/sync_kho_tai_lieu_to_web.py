#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
==============================================================================
DẤU CHÂN LỊCH SỬ — LIVE VERBATIM EXAM & CITATION SYNC ENGINE
File        : tools/sync_kho_tai_lieu_to_web.py
Source      : C:/Users/THIEN CHI/Desktop/kho tài liệu (READ-ONLY 100%)
Target      : c:/Users/THIEN CHI/Documents/GitHub/nhipdapcualichsu
Contract    :
  1. Đọc 100% ở chế độ READ-ONLY (`?mode=ro`) từ `03_du_lieu_trung_gian/exam_bank.db`
     và các tệp `03_du_lieu_trung_gian/shards/*.solved.json` (tuyệt đối không khóa
     hay sửa đổi bất kỳ tệp nào bên project `kho tài liệu`).
  2. Giữ nguyên văn 100% (Zero-Modification):
     - Thân câu hỏi (`stem`), ngữ liệu (`shared_context`), hình ảnh (`images`),
     - Phương án (`options`), đáp án đúng (`correct_answer`),
     - Lời giải tổng quát (`explanation_general`),
     - Giải thích từng phương án nhiễu (`option_explanations`),
     - Giải thích từng mệnh đề Đúng/Sai (`statements[i].explanation` & `citation_quote`),
     - Tóm tắt trực quan (`visual_summary_md`),
     - Dẫn chứng nguyên văn (`evidence_citations`: `source_type`, `source_name`,
       `verbatim_quote`, `confidence`).
  3. Cập nhật đồng bộ vào:
     - `grade10-exams.js` & `grade11-exams.js` (bổ sung nguyên văn đáp án, lời giải,
       phân tích phương án, tóm tắt trực quan và dẫn chứng cho từng câu khớp).
     - `kho-de-tong-hop.js` (`window.KHO_DE_TONG_HOP_EXAMS`, `window.KHO_DE_VERIFIED_LOOKUP`,
       `window.KHO_DE_SYNC_META`): chứa toàn bộ bộ đề đã giải từ `kho tài liệu`
       cùng bảng tra cứu nguyên văn cho cả Khối 10, 11, 12.
     - Sao chép toàn bộ ảnh minh họa từ `04_ket_qua_dau_ra_web/media/images/*`
       sang `media/images/`.
  4. Hỗ trợ chế độ `--watch` (chạy ngầm liên tục): bên project `kho tài liệu`
     tổng hợp thêm tới đâu (thêm shard `.solved.json` hoặc commit `VERIFIED` mới
     vào `exam_bank.db`), bên web tự động cập nhật ngay tới đó.
==============================================================================
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import sys
import tempfile
import time
import unicodedata
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from tools.sync_sgk_to_tang_thu_cac import compute_sgk_source_signature, sync_sgk_multimedia_to_web

SOURCE_PROJECT_DIR = Path(r"C:\Users\THIEN CHI\Desktop\kho tài liệu")
WEB_PROJECT_DIR = Path(r"c:\Users\THIEN CHI\Documents\GitHub\nhipdapcualichsu")

DB_PATH = SOURCE_PROJECT_DIR / "03_du_lieu_trung_gian" / "exam_bank.db"
SHARDS_DIR = SOURCE_PROJECT_DIR / "03_du_lieu_trung_gian" / "shards"
SOURCE_MEDIA_DIR = SOURCE_PROJECT_DIR / "04_ket_qua_dau_ra_web" / "media" / "images"

TARGET_MEDIA_DIR = WEB_PROJECT_DIR / "media" / "images"
TARGET_BUNDLE_JS = WEB_PROJECT_DIR / "kho-de-tong-hop.js"
TARGET_STATUS_JSON = WEB_PROJECT_DIR / "ui-system" / "kho-de-sync-status.json"
GRADE10_JS_PATH = WEB_PROJECT_DIR / "grade10-exams.js"
GRADE11_JS_PATH = WEB_PROJECT_DIR / "grade11-exams.js"

LETTER_TO_IDX = {"A": 0, "B": 1, "C": 2, "D": 3}
IDX_TO_LETTER = {0: "A", 1: "B", 2: "C", 3: "D"}


def norm_text(val: Any) -> str:
    """Chuẩn hóa chuỗi chỉ để khớp khóa tra cứu (KHÔNG dùng để sửa nội dung hiển thị!)."""
    s = unicodedata.normalize("NFKC", str(val or ""))
    s = s.lower()
    s = re.sub(r"[\u200b-\u200d\ufeff]", "", s)
    s = re.sub(r"^(?:câu\s*\d+\s*[\.\:\)]\s*)", "", s)
    s = re.sub(r"^[a-d]\s*[\.\:\)]\s*", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def norm_alnum(val: Any) -> str:
    s = norm_text(val)
    return re.sub(r"[^\w]+", " ", s, flags=re.UNICODE).strip()


def safe_json_loads(raw: Any, default: Any) -> Any:
    if raw is None:
        return default
    if isinstance(raw, (list, dict)):
        return raw
    try:
        parsed = json.loads(raw)
        return parsed if parsed is not None else default
    except Exception:
        return default


def load_solved_shards_overlay() -> dict[str, dict[str, Any]]:
    """
    Đọc các tệp `*.solved.json` trong `03_du_lieu_trung_gian/shards/` để lấy ngay
    cả những câu vừa được Agent bên `kho tài liệu` giải xong trước khi commit vào DB.
    """
    overlay: dict[str, dict[str, Any]] = {}
    if not SHARDS_DIR.exists():
        return overlay

    for sf in sorted(SHARDS_DIR.glob("*.solved.json")):
        try:
            data = json.loads(sf.read_text(encoding="utf-8"))
        except Exception:
            continue
        items = data.get("questions") or data.get("items") or (data if isinstance(data, list) else [])
        if not isinstance(items, list):
            continue
        for item in items:
            if not isinstance(item, dict):
                continue
            qid = item.get("question_id")
            if not qid:
                continue
            # Chỉ lấy câu đã có lời giải thực sự
            exp_gen = str(item.get("explanation_general") or "").strip()
            if not exp_gen:
                continue
            overlay[str(qid)] = item
    return overlay


def read_kho_tai_lieu_snapshot() -> tuple[list[dict[str, Any]], list[dict[str, Any]], int]:
    """
    Đọc toàn bộ bảng `exams` và `questions` từ bản snapshot tạm của `exam_bank.db` (+ `-wal`/`-shm`)
    ở chế độ READ-ONLY, kết hợp với `*.solved.json` mới nhất từ `shards/` (tuyệt đối loại trừ `FLAGGED_REVIEW`).
    """
    if not DB_PATH.exists():
        raise FileNotFoundError(f"Không tìm thấy DB: {DB_PATH}")

    overlay = load_solved_shards_overlay()

    with tempfile.TemporaryDirectory(prefix="dcls_kho_db_snap_") as tmpdir:
        tmp_dir = Path(tmpdir)
        tmp_db = tmp_dir / DB_PATH.name
        shutil.copy2(DB_PATH, tmp_db)
        for suffix in ("-wal", "-shm"):
            sidecar = DB_PATH.with_name(DB_PATH.name + suffix)
            if sidecar.exists():
                shutil.copy2(sidecar, tmp_dir / sidecar.name)

        uri = tmp_db.as_uri() + "?mode=ro"
        conn = sqlite3.connect(uri, uri=True, timeout=5.0)
        conn.row_factory = sqlite3.Row
        try:
            exams_rows = [dict(r) for r in conn.execute("SELECT * FROM exams ORDER BY subject, exam_id").fetchall()]
            q_rows = [dict(r) for r in conn.execute("SELECT * FROM questions ORDER BY exam_id, seq_no").fetchall()]
        finally:
            conn.close()

    solved_questions: list[dict[str, Any]] = []
    overlay_applied = 0

    for row in q_rows:
        qid = row["question_id"]
        status_raw = str(row.get("status") or "")
        if status_raw == "FLAGGED_REVIEW":
            continue
        is_verified = status_raw == "VERIFIED"

        options = safe_json_loads(row.get("options_json"), [])
        statements = safe_json_loads(row.get("statements_json"), [])
        images = safe_json_loads(row.get("images_json"), [])
        correct_ans = safe_json_loads(row.get("correct_answer_json"), None)
        opt_exps = safe_json_loads(row.get("option_explanations_json"), {})
        citations = safe_json_loads(row.get("evidence_citations_json"), [])
        exp_general = str(row.get("explanation_general") or "")
        vis_summary = str(row.get("visual_summary_md") or "")
        topic = str(row.get("topic") or "")
        difficulty = str(row.get("difficulty") or "thong_hieu")

        if not is_verified and qid in overlay:
            ov = overlay[qid]
            ov_exp = str(ov.get("explanation_general") or "").strip()
            if ov_exp:
                exp_general = ov_exp
                vis_summary = str(ov.get("visual_summary_md") or vis_summary)
                topic = str(ov.get("topic") or topic)
                difficulty = str(ov.get("difficulty") or difficulty)
                if "correct_answer" in ov and ov["correct_answer"] is not None:
                    correct_ans = ov["correct_answer"]
                if isinstance(ov.get("option_explanations"), dict) and ov["option_explanations"]:
                    opt_exps = ov["option_explanations"]
                if isinstance(ov.get("evidence_citations"), list) and ov["evidence_citations"]:
                    citations = ov["evidence_citations"]
                if isinstance(ov.get("statements"), list) and ov["statements"]:
                    statements = ov["statements"]
                is_verified = True
                overlay_applied += 1

        if not is_verified:
            continue

        solved_questions.append({
            "question_id": qid,
            "exam_id": row["exam_id"],
            "seq_no": row["seq_no"],
            "subject": row["subject"],
            "question_type": row["question_type"],
            "shared_context": str(row.get("shared_context") or ""),
            "stem": str(row.get("stem") or ""),
            "options": options if isinstance(options, list) else [],
            "statements": statements if isinstance(statements, list) else [],
            "images": images if isinstance(images, list) else [],
            "exact_hash": row["exact_hash"],
            "canonical_sig": row["canonical_sig"],
            "status": "VERIFIED",
            "topic": topic,
            "difficulty": difficulty,
            "correct_answer": correct_ans,
            "option_explanations": opt_exps if isinstance(opt_exps, dict) else {},
            "explanation_general": exp_general,
            "visual_summary_md": vis_summary,
            "evidence_citations": citations if isinstance(citations, list) else [],
            "updated_at": row.get("updated_at") or "",
        })

    return exams_rows, solved_questions, overlay_applied


def copy_media_images() -> int:
    """Sao chép nguyên vẹn các tệp hình ảnh câu hỏi sang `media/images/` của web theo `(st_size, st_mtime_ns)`."""
    if not SOURCE_MEDIA_DIR.exists():
        return 0
    TARGET_MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    copied = 0
    for img in SOURCE_MEDIA_DIR.iterdir():
        if img.is_file():
            dest = TARGET_MEDIA_DIR / img.name
            src_st = img.stat()
            if dest.exists():
                dest_st = dest.stat()
                if src_st.st_size == 0 and dest_st.st_size > 0:
                    copied += 1
                    continue
                need_copy = (dest_st.st_size != src_st.st_size) or (dest_st.st_mtime_ns != src_st.st_mtime_ns)
            else:
                need_copy = True
            if need_copy:
                shutil.copy2(img, dest)
            copied += 1
    return copied


def parse_subject_info(subject: str) -> tuple[str, str, int]:
    """Phân tách `subject` thành `(subject_group, subject_label, grade)` hỗ trợ đa môn GDPT 2018."""
    raw = unicodedata.normalize("NFKC", str(subject or "")).strip()
    low = raw.lower()
    grade_m = re.search(r"(?:^|[_\-\s])(10|11|12)(?:$|[_\-\s])", low)
    if grade_m:
        grade = int(grade_m.group(1))
    elif re.search(r"(?:^|[^0-9])10(?:$|[^0-9])", low):
        grade = 10
    elif re.search(r"(?:^|[^0-9])11(?:$|[^0-9])", low):
        grade = 11
    else:
        grade = 12

    raw_tokens = [t for t in re.split(r"[_\-\s]+", low) if t]
    core_tokens = [
        re.sub(r"\d+$", "", t)
        for t in raw_tokens
        if not re.fullmatch(r"(?:10|11|12|t[12])", t)
    ]
    core_tokens = [t for t in core_tokens if t]
    bigrams = set(zip(core_tokens, core_tokens[1:]))

    if ("lich", "su") in bigrams or ("lịch", "sử") in bigrams or "lichsu" in core_tokens or core_tokens == ["su"] or core_tokens == ["sử"]:
        return ("lich_su", "Lịch sử", grade)
    if ("toan", "hoc") in bigrams or ("toán", "học") in bigrams or "toanhoc" in core_tokens or core_tokens in (["toan"], ["toán"]):
        return ("toan", "Toán", grade)
    if (
        ("vat", "li") in bigrams
        or ("vat", "ly") in bigrams
        or ("vật", "lí") in bigrams
        or ("vật", "lý") in bigrams
        or any(t in ("vatli", "vatly") for t in core_tokens)
    ):
        return ("vat_li", "Vật lí", grade)
    if (
        ("tieng", "anh") in bigrams
        or ("tiếng", "anh") in bigrams
        or ("anh", "van") in bigrams
        or ("anh", "văn") in bigrams
        or any(t in ("tienganh", "anhvan") for t in core_tokens)
        or core_tokens == ["anh"]
    ):
        return ("anh_van", "Tiếng Anh", grade)
    if ("hoa", "hoc") in bigrams or ("hóa", "học") in bigrams or "hoahoc" in core_tokens or core_tokens in (["hoa"], ["hóa"]):
        return ("hoa_hoc", "Hóa học", grade)
    if ("sinh", "hoc") in bigrams or ("sinh", "học") in bigrams or "sinhhoc" in core_tokens or core_tokens == ["sinh"]:
        return ("sinh_hoc", "Sinh học", grade)
    if (
        ("dia", "li") in bigrams
        or ("dia", "ly") in bigrams
        or ("địa", "lí") in bigrams
        or ("địa", "lý") in bigrams
        or any(t in ("diali", "dialy") for t in core_tokens)
        or core_tokens in (["dia"], ["địa"])
    ):
        return ("dia_li", "Địa lí", grade)
    if ("ngu", "van") in bigrams or ("ngữ", "văn") in bigrams or "nguvan" in core_tokens:
        return ("ngu_van", "Ngữ văn", grade)

    clean_group = re.sub(r"[^a-z0-9_]+", "_", re.sub(r"[_\-\s]*(10|11|12)$", "", low)).strip("_") or "khac"
    clean_label = re.sub(r"[_\-]+", " ", re.sub(r"[_\-\s]*(10|11|12)$", "", raw)).strip() or "Tổng hợp"
    return (clean_group, clean_label, grade)


def subject_to_grade(subject: str) -> int:
    return parse_subject_info(subject)[2]


def convert_to_web_part1_item(q: dict[str, Any]) -> dict[str, Any]:
    """
    Chuyển câu hỏi ABCD từ `exam_bank.db` sang cấu trúc `part1` của `thao-truong.html`
    mà GIỮ NGUYÊN VĂN 100% mọi trường nội dung, đáp án, giải thích và dẫn chứng.
    """
    raw_opts = q.get("options") or []
    opt_texts: list[str] = []
    key_to_idx: dict[str, int] = {}

    for idx, opt in enumerate(raw_opts):
        if isinstance(opt, dict):
            k = str(opt.get("key") or IDX_TO_LETTER.get(idx, "A")).strip().upper()
            t = str(opt.get("text") or "")
            key_to_idx[k] = idx
            opt_texts.append(t)
        else:
            k = IDX_TO_LETTER.get(idx, "A")
            key_to_idx[k] = idx
            opt_texts.append(str(opt))

    ca = str(q.get("correct_answer") or "A").strip().upper()
    ans_idx = key_to_idx.get(ca, LETTER_TO_IDX.get(ca, 0))

    imgs = q.get("images") or []
    first_img = imgs[0] if imgs else ""

    return {
        "question_id": q["question_id"],
        "exam_id": q["exam_id"],
        "seq_no": q["seq_no"],
        "topic": q["topic"],
        "difficulty": q["difficulty"],
        "shared_context": q["shared_context"],
        "q": q["stem"],
        "stem": q["stem"],
        "options": opt_texts,
        "raw_options": raw_opts,
        "ans": ans_idx,
        "answer": ans_idx,
        "correct_answer": ca,
        "image": first_img,
        "images": imgs,
        "explain": q["explanation_general"],
        "explanation_general": q["explanation_general"],
        "option_explanations": q["option_explanations"],
        "visual_summary_md": q["visual_summary_md"],
        "evidence_citations": q["evidence_citations"],
        "canonical_sig": q["canonical_sig"],
        "isVerifiedFromKhoTaiLieu": True,
    }


def convert_to_web_part2_item(q: dict[str, Any]) -> dict[str, Any]:
    """
    Chuyển câu hỏi Đúng/Sai chùm 4 mệnh đề (`true_false_cluster`) sang cấu trúc `part2`
    của `thao-truong.html` mà GIỮ NGUYÊN VĂN 100% mọi trường nội dung, giải thích và dẫn chứng.
    """
    raw_stmts = q.get("statements") or []
    web_stmts: list[dict[str, Any]] = []
    for idx, st in enumerate(raw_stmts):
        if not isinstance(st, dict):
            continue
        letter = str(st.get("key") or st.get("letter") or chr(97 + idx)).strip().lower()
        is_true_val = bool(st.get("is_true") if "is_true" in st else st.get("isTrue"))
        exp_val = str(st.get("explanation") or st.get("explain") or "")
        cit_quote = str(st.get("citation_quote") or "")
        web_stmts.append({
            "letter": letter,
            "key": letter,
            "text": str(st.get("text") or ""),
            "isTrue": is_true_val,
            "is_true": is_true_val,
            "explain": exp_val,
            "explanation": exp_val,
            "citation_quote": cit_quote,
        })

    passage_text = q["shared_context"].strip() if q.get("shared_context") else ""
    stem_text = q["stem"].strip() if q.get("stem") else ""
    if passage_text and stem_text and passage_text != stem_text:
        full_passage = passage_text + "\n\n" + stem_text
    else:
        full_passage = stem_text or passage_text

    cits = q.get("evidence_citations") or []
    _, subj_label, _ = parse_subject_info(q.get("subject", ""))
    source_label = cits[0].get("source_name", "") if cits and isinstance(cits[0], dict) else (q.get("topic") or f"Tư liệu {subj_label} GDPT 2018")

    return {
        "question_id": q["question_id"],
        "exam_id": q["exam_id"],
        "seq_no": q["seq_no"],
        "topic": q["topic"],
        "difficulty": q["difficulty"],
        "shared_context": q["shared_context"],
        "stem": q["stem"],
        "passage": full_passage,
        "source": source_label,
        "images": q.get("images") or [],
        "statements": web_stmts,
        "explain": q["explanation_general"],
        "explanation_general": q["explanation_general"],
        "visual_summary_md": q["visual_summary_md"],
        "evidence_citations": cits,
        "canonical_sig": q["canonical_sig"],
        "isVerifiedFromKhoTaiLieu": True,
    }


def build_lookup_indexes(solved_questions: list[dict[str, Any]]) -> tuple[dict[str, dict[str, Any]], dict[str, dict[str, Any]], dict[str, list[dict[str, Any]]]]:
    """
    Xây dựng chỉ mục tra cứu nhanh để ánh xạ câu hỏi nguyên văn từ `kho tài liệu`
    sang các đề thi trên web:
      - `by_stem_and_opts`: khớp chính xác thân câu hỏi + tập phương án
      - `by_stem_only`: khớp chính xác thân câu hỏi khi đề có 1 câu duy nhất mang thân đó
      - `by_tf_passage`: khớp đoạn Đúng/Sai
    """
    by_stem_and_opts: dict[str, dict[str, Any]] = {}
    by_stem_list: dict[str, list[dict[str, Any]]] = {}
    by_tf_passage: dict[str, dict[str, Any]] = {}

    for q in solved_questions:
        if q["question_type"] == "multiple_choice_abcd":
            web_q = convert_to_web_part1_item(q)
            st_key = norm_alnum(web_q["q"])
            opts_sorted = "|".join(sorted(norm_alnum(o) for o in web_q["options"]))
            full_key = f"{st_key}||{opts_sorted}"
            if full_key not in by_stem_and_opts:
                by_stem_and_opts[full_key] = web_q
            by_stem_list.setdefault(st_key, []).append(web_q)
        elif q["question_type"] == "true_false_cluster":
            web_tf = convert_to_web_part2_item(q)
            stmts_key = "|".join(norm_alnum(s["text"]) for s in web_tf["statements"])
            if stmts_key:
                by_tf_passage[stmts_key] = web_tf

    by_stem_unique: dict[str, dict[str, Any]] = {
        k: v[0] for k, v in by_stem_list.items() if len(v) == 1 and len(k) >= 12
    }
    return by_stem_and_opts, by_stem_unique, by_tf_passage


def enrich_archive_js_file(js_path: Path, var_name: str, by_stem_and_opts: dict[str, dict[str, Any]], by_stem_unique: dict[str, dict[str, Any]], by_tf_passage: dict[str, dict[str, Any]]) -> tuple[int, int]:
    """
    Bổ sung nguyên văn đáp án, `explanation_general`, `option_explanations`,
    `visual_summary_md` và `evidence_citations` từ `kho tài liệu` vào `grade10-exams.js`
    và `grade11-exams.js` mà không làm thay đổi cấu trúc ID đề hiện có.
    """
    if not js_path.exists():
        return 0, 0

    raw = js_path.read_text(encoding="utf-8")
    start_idx = raw.index("[")
    end_idx = raw.rindex("]") + 1
    exams_arr = json.loads(raw[start_idx:end_idx])

    matched_p1 = 0
    matched_p2 = 0

    for ex in exams_arr:
        for q in ex.get("part1") or []:
            st_key = norm_alnum(q.get("q") or q.get("question") or "")
            raw_opts = q.get("options") or q.get("opts") or []
            opts_sorted = "|".join(sorted(norm_alnum(o) for o in raw_opts))
            full_key = f"{st_key}||{opts_sorted}"

            src_q = by_stem_and_opts.get(full_key) or by_stem_unique.get(st_key)
            if not src_q:
                continue

            # Khớp phương án đúng theo nội dung phương án chuẩn từ kho tài liệu
            src_correct_idx = src_q["ans"]
            src_correct_text_norm = norm_alnum(src_q["options"][src_correct_idx]) if 0 <= src_correct_idx < len(src_q["options"]) else ""
            target_idx = -1
            for idx, opt_text in enumerate(raw_opts):
                if norm_alnum(opt_text) == src_correct_text_norm:
                    target_idx = idx
                    break
            if target_idx < 0:
                target_idx = src_correct_idx

            q["ans"] = target_idx
            q["answer"] = target_idx
            q["correct_answer"] = IDX_TO_LETTER.get(target_idx, src_q["correct_answer"])
            q["question_id"] = src_q["question_id"]
            q["topic"] = src_q["topic"]
            q["difficulty"] = src_q["difficulty"]
            q["shared_context"] = src_q["shared_context"]
            q["images"] = src_q["images"]
            if src_q["image"] and not q.get("image"):
                q["image"] = src_q["image"]
            q["explain"] = src_q["explanation_general"]
            q["explanation_general"] = src_q["explanation_general"]
            q["option_explanations"] = src_q["option_explanations"]
            q["visual_summary_md"] = src_q["visual_summary_md"]
            q["evidence_citations"] = src_q["evidence_citations"]
            q["isVerifiedFromKhoTaiLieu"] = True
            matched_p1 += 1

        for p in ex.get("part2") or []:
            stmts = p.get("statements") or []
            stmts_key = "|".join(norm_alnum(s.get("text") or "") for s in stmts)
            src_tf = by_tf_passage.get(stmts_key)
            if not src_tf:
                continue
            p["question_id"] = src_tf["question_id"]
            p["topic"] = src_tf["topic"]
            p["difficulty"] = src_tf["difficulty"]
            p["explain"] = src_tf["explanation_general"]
            p["explanation_general"] = src_tf["explanation_general"]
            p["visual_summary_md"] = src_tf["visual_summary_md"]
            p["evidence_citations"] = src_tf["evidence_citations"]
            p["isVerifiedFromKhoTaiLieu"] = True
            for idx, s in enumerate(stmts):
                if idx < len(src_tf["statements"]):
                    ss = src_tf["statements"][idx]
                    s["isTrue"] = ss["isTrue"]
                    s["is_true"] = ss["is_true"]
                    s["explain"] = ss["explanation"]
                    s["explanation"] = ss["explanation"]
                    s["citation_quote"] = ss["citation_quote"]
            matched_p2 += 1

    out_js = f"window.{var_name} = " + json.dumps(exams_arr, ensure_ascii=False, indent=2) + ";\n"
    tmp_js = js_path.with_suffix(".js.tmp")
    tmp_js.write_text(out_js, encoding="utf-8")
    tmp_js.replace(js_path)
    return matched_p1, matched_p2


def sync_once() -> dict[str, Any]:
    exams_rows, solved_questions, overlay_applied = read_kho_tai_lieu_snapshot()
    copied_images = copy_media_images()

    history_questions = [q for q in solved_questions if parse_subject_info(q.get("subject", ""))[0] == "lich_su"]
    h_by_stem_and_opts, h_by_stem_unique, h_by_tf_passage = build_lookup_indexes(history_questions)
    by_stem_and_opts, by_stem_unique, by_tf_passage = build_lookup_indexes(solved_questions)

    g10_p1, g10_p2 = enrich_archive_js_file(
        GRADE10_JS_PATH, "GRADE10_ARCHIVE_EXAMS", h_by_stem_and_opts, h_by_stem_unique, h_by_tf_passage
    )
    g11_p1, g11_p2 = enrich_archive_js_file(
        GRADE11_JS_PATH, "GRADE11_ARCHIVE_EXAMS", h_by_stem_and_opts, h_by_stem_unique, h_by_tf_passage
    )

    # Gom câu hỏi theo từng bộ đề trong exam_bank.db
    questions_by_exam: dict[str, list[dict[str, Any]]] = {}
    for q in solved_questions:
        questions_by_exam.setdefault(q["exam_id"], []).append(q)

    kho_de_exams: list[dict[str, Any]] = []
    for ex_row in exams_rows:
        ex_id = ex_row["exam_id"]
        q_list = questions_by_exam.get(ex_id, [])
        if not q_list:
            continue

        subj_group, subj_label, grade = parse_subject_info(ex_row["subject"])
        part1: list[dict[str, Any]] = []
        part2: list[dict[str, Any]] = []

        for q in q_list:
            if q["question_type"] == "multiple_choice_abcd":
                part1.append(convert_to_web_part1_item(q))
            elif q["question_type"] == "true_false_cluster":
                part2.append(convert_to_web_part2_item(q))

        if not part1 and not part2:
            continue

        raw_title = str(ex_row["title"] or ex_id).strip()
        display_title = raw_title if raw_title.lower().startswith(subj_label.lower()) else f"{subj_label} {grade} · {raw_title}"
        total_in_source = int(ex_row.get("question_count") or (len(part1) + len(part2)))
        if subj_group == "lich_su":
            category = f"kho-de-g{grade}-{ex_id}"
            book_label = f"Ngân hàng 3 Bộ Sách GDPT 2018 · Lịch sử {grade}"
        else:
            category = f"kho-de-{subj_group}-g{grade}-{ex_id}"
            book_label = f"Ngân hàng GDPT 2018 · {subj_label} {grade}"

        kho_de_exams.append({
            "id": f"kho-de-{ex_id}",
            "sourceExamId": ex_id,
            "subject": ex_row["subject"],
            "subjectGroup": subj_group,
            "subjectLabel": subj_label,
            "title": display_title,
            "category": category,
            "badge": f"Kho Đề Tổng Hợp · Khối {grade} ({len(part1) + len(part2)}/{total_in_source} câu đã kiểm định)",
            "book": book_label,
            "level": "Đã kiểm định đáp án & dẫn chứng SGK",
            "time": 2700,
            "topic": raw_title,
            "desc": f"Bộ đề đồng bộ nguyên văn 100% từ Dự án Tổng Hợp Đề ({len(part1)} câu ABCD, {len(part2)} chùm Đúng/Sai). Đầy đủ giải thích từng phương án, tóm tắt trực quan và trích dẫn nguyên văn dẫn chứng.",
            "grade": grade,
            "difficulty": "medium",
            "isVerifiedFromKhoTaiLieu": True,
            "verifiedQuestionCount": len(part1) + len(part2),
            "totalSourceQuestionCount": total_in_source,
            "part1": part1,
            "part2": part2,
            "part3": [],
        })

    # Tạo bảng tra cứu nguyên văn theo thân câu hỏi để làm giàu tự động cho cả các đề Khối 12 có sẵn trong thao-truong.html
    lookup_payload = {
        "byFullKey": by_stem_and_opts,
        "byStemUnique": by_stem_unique,
        "byTfPassage": by_tf_passage,
    }

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    by_grade_counts = {10: 0, 11: 0, 12: 0}
    by_subject_counts: dict[str, int] = {}
    for q in solved_questions:
        s_group, _, q_grade = parse_subject_info(q["subject"])
        by_grade_counts[q_grade] += 1
        by_subject_counts[s_group] = by_subject_counts.get(s_group, 0) + 1

    sync_meta = {
        "synced_at": now_iso,
        "source_project": str(SOURCE_PROJECT_DIR),
        "total_verified_questions": len(solved_questions),
        "overlay_from_uncommitted_shards": overlay_applied,
        "total_synced_exams": len(kho_de_exams),
        "by_grade": {
            "grade_10": by_grade_counts[10],
            "grade_11": by_grade_counts[11],
            "grade_12": by_grade_counts[12],
        },
        "by_subject": by_subject_counts,
        "enriched_in_place": {
            "grade10_p1": g10_p1,
            "grade10_p2": g10_p2,
            "grade11_p1": g11_p1,
            "grade11_p2": g11_p2,
        },
        "copied_media_images": copied_images,
    }

    bundle_content = (
        "// ============================================================================\n"
        "// TỆP ĐỒNG BỘ TỰ ĐỘNG NGUYÊN VĂN 100% TỪ PROJECT TỔNG HỢP ĐỀ (KHO TÀI LIỆU)\n"
        "// Sinh bởi: tools/sync_kho_tai_lieu_to_web.py — TUYỆT ĐỐI KHÔNG SỬA ĐỔI NỘI DUNG\n"
        "// ============================================================================\n"
        f"window.KHO_DE_SYNC_META = {json.dumps(sync_meta, ensure_ascii=False, indent=2)};\n\n"
        f"window.KHO_DE_TONG_HOP_EXAMS = {json.dumps(kho_de_exams, ensure_ascii=False, indent=2)};\n\n"
        f"window.KHO_DE_VERIFIED_LOOKUP = {json.dumps(lookup_payload, ensure_ascii=False)};\n"
    )

    tmp_bundle = TARGET_BUNDLE_JS.with_suffix(".js.tmp")
    tmp_bundle.write_text(bundle_content, encoding="utf-8")
    tmp_bundle.replace(TARGET_BUNDLE_JS)

    TARGET_STATUS_JSON.parent.mkdir(parents=True, exist_ok=True)
    try:
        sgk_meta = sync_sgk_multimedia_to_web()
        sync_meta["sgk_multimedia"] = sgk_meta
    except Exception as sgk_err:
        print(f"[SGK SYNC WARN] {sgk_err}", file=sys.stderr, flush=True)
    tmp_status = TARGET_STATUS_JSON.with_suffix(".json.tmp")
    tmp_status.write_text(json.dumps(sync_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp_status.replace(TARGET_STATUS_JSON)
    return sync_meta


def compute_source_signature() -> tuple[int, int, int, int]:
    """Chữ ký nhẹ của `exam_bank.db`, `exam_bank.db-wal`, `shards/*.solved.json` và học liệu SGK đa phương tiện."""
    db_mtime = int(DB_PATH.stat().st_mtime_ns) if DB_PATH.exists() else 0
    wal_path = DB_PATH.with_name("exam_bank.db-wal")
    wal_mtime = int(wal_path.stat().st_mtime_ns) if wal_path.exists() else 0
    shard_entries: dict[str, tuple[int, int]] = {}
    if SHARDS_DIR.exists():
        for sf in SHARDS_DIR.glob("*.solved.json"):
            try:
                st = sf.stat()
                norm_key = os.path.normcase(str(sf.resolve()))
                shard_entries[norm_key] = (int(st.st_size), int(st.st_mtime_ns))
            except Exception:
                pass
    h = hashlib.blake2b(digest_size=8)
    for path_key in sorted(shard_entries.keys()):
        sz, mtime_ns = shard_entries[path_key]
        h.update(f"{path_key}\0{sz}\0{mtime_ns}\n".encode("utf-8", errors="surrogateescape"))
    shards_sig = int.from_bytes(h.digest(), "big")
    sgk_sig = compute_sgk_source_signature()
    return (db_mtime, wal_mtime, shards_sig, sgk_sig)


def main() -> int:
    parser = argparse.ArgumentParser(description="Đồng bộ nguyên văn đề & đáp án dẫn chứng từ kho tài liệu sang web.")
    parser.add_argument("--watch", action="store_true", help="Chạy ngầm theo dõi liên tục: kho tài liệu giải tới đâu, web cập nhật tới đó.")
    parser.add_argument("--interval", type=float, default=5.0, help="Chu kỳ kiểm tra (giây) khi chạy --watch.")
    args = parser.parse_args()

    meta = sync_once()
    print(
        f"[SYNC OK] synced_at={meta['synced_at']} | verified_questions={meta['total_verified_questions']} "
        f"(G10={meta['by_grade']['grade_10']}, G11={meta['by_grade']['grade_11']}, G12={meta['by_grade']['grade_12']}, "
        f"shard_overlay={meta['overlay_from_uncommitted_shards']}) | exams={meta['total_synced_exams']} | "
        f"enriched_g10={meta['enriched_in_place']['grade10_p1']} | enriched_g11={meta['enriched_in_place']['grade11_p1']} | "
        f"images={meta['copied_media_images']}",
        flush=True,
    )

    if not args.watch:
        return 0

    last_sig = compute_source_signature()
    last_count = meta["total_verified_questions"]
    print(f"[WATCHING] Đang theo dõi trực tiếp '{SOURCE_PROJECT_DIR}' mỗi {args.interval}s...", flush=True)

    while True:
        time.sleep(args.interval)
        try:
            cur_sig = compute_source_signature()
            if cur_sig != last_sig:
                last_sig = cur_sig
                new_meta = sync_once()
                if new_meta["total_verified_questions"] != last_count:
                    diff = new_meta["total_verified_questions"] - last_count
                    last_count = new_meta["total_verified_questions"]
                    print(
                        f"[LIVE UPDATE +{diff} CÂU] synced_at={new_meta['synced_at']} | "
                        f"total_verified={last_count} (G10={new_meta['by_grade']['grade_10']}, "
                        f"G11={new_meta['by_grade']['grade_11']}, G12={new_meta['by_grade']['grade_12']}) | "
                        f"exams={new_meta['total_synced_exams']}",
                        flush=True,
                    )
        except Exception as exc:
            print(f"[WATCH WARN] {exc}", file=sys.stderr, flush=True)


if __name__ == "__main__":
    raise SystemExit(main())
