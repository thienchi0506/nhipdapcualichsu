"""Tier 1 — Feature Coverage checks (>=5 isolated checks per feature F1-F5)."""

from __future__ import annotations

import ast
import json
import os
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from .harness import (
    AUDITED_HTML_PAGES,
    EXOTIC_MOJIBAKE_RE,
    KHO_TAI_LIEU_DIR,
    ROOT,
    OfflineBrowserHarness,
    audit_local_images,
    check_katex_balance,
    get_active_nav_scope,
    load_inline_exams_from_html,
    load_js_json_var,
    snapshot_kho_tai_lieu,
    validate_r4_part1_item,
    validate_r4_part2_item,
)
from .reporting import SuiteReporter


def _run_py_script(args: list[str], timeout: int = 120) -> subprocess.CompletedProcess[str]:
    env = os.environ.copy()
    env["PYTHONUTF8"] = "1"
    return subprocess.run(
        [sys.executable, *args],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
        env=env,
    )


def run_tier1(reporter: SuiteReporter, harness: OfflineBrowserHarness) -> None:
    # =========================================================================
    # F1 — Core Pages & Navigation
    # =========================================================================
    def f1_01_cold_boot_all_7_pages() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        summary: dict[str, Any] = {}
        try:
            for raw_page in AUDITED_HTML_PAGES:
                target = "video-phat.html?id=HBmWbe1tFbk" if raw_page == "video-phat.html" else raw_page
                page, tel = harness.open_page(ctx, target, wait_enterprise=True, settle_ms=350)
                try:
                    info = page.evaluate(
                        """() => ({
                            readyState: document.readyState,
                            enterprise: document.documentElement.getAttribute('data-dcls-enterprise'),
                            bodyLen: (document.body?.innerText || '').trim().length,
                            hasSkip: !!document.getElementById('dcls-skip-to-content')
                        })"""
                    )
                    img_audit = audit_local_images(page)
                    tel.assert_clean()
                    assert info["readyState"] == "complete", info
                    assert info["enterprise"] == "ready", info
                    assert info["bodyLen"] > 50, f"{target} empty body: {info}"
                    assert info["hasSkip"], f"{target} missing #dcls-skip-to-content"
                    assert not img_audit["broken"], f"{target} broken local imgs: {img_audit['broken']}"
                    summary[raw_page] = {
                        "bodyLen": info["bodyLen"],
                        "checkedImgs": img_audit["checked"],
                        "blockedExternal": len(tel.blocked_external_requests),
                    }
                finally:
                    page.close()
        finally:
            ctx.close()
        return summary

    def f1_02_index_portal_to_trang_chinh() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "index.html", wait_enterprise=True, settle_ms=300)
            cta = page.locator("#btn-start")
            assert cta.count() == 1 and cta.is_visible(), "Missing #btn-start on index.html"
            cta.click()
            scope = get_active_nav_scope(page, "trang-chinh.html", timeout_ms=20000)
            page.wait_for_timeout(300)
            landmarks = scope.evaluate(
                """() => ({
                    href: window.location.href,
                    hasTimeline: !!document.getElementById('interactive-timeline'),
                    hasAntiqueModal: !!document.getElementById('antique-modal-overlay'),
                    hasWelcome: !!document.getElementById('welcome-banner-3d')
                })"""
            )
            tel.assert_clean()
            assert "trang-chinh.html" in page.url and "trang-chinh.html" in landmarks["href"], (page.url, landmarks)
            assert landmarks["hasTimeline"] and landmarks["hasAntiqueModal"], landmarks
            return landmarks
        finally:
            ctx.close()

    def f1_03_dang_nhap_tabs_and_password_toggle() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "dang-nhap.html", wait_enterprise=True, settle_ms=300)
            page.locator('.tab-btn[data-tab="dang-ky"]').click()
            reg_active = page.locator("#tab-dang-ky.active").count() == 1
            page.locator('.tab-btn[data-tab="dang-nhap"]').click()
            login_active = page.locator("#tab-dang-nhap.active").count() == 1

            t_before = page.locator("#login-password").get_attribute("type")
            page.locator("#tab-dang-nhap .btn-toggle-password").click()
            t_after = page.locator("#login-password").get_attribute("type")
            page.locator("#tab-dang-nhap .btn-toggle-password").click()
            t_restored = page.locator("#login-password").get_attribute("type")

            has_google = page.locator("#btn-google").count() == 1
            has_back = page.locator('.back-link a[href="index.html"]').count() == 1
            tel.assert_clean()
            assert reg_active and login_active, (reg_active, login_active)
            assert t_before == "password" and t_after == "text" and t_restored == "password", (t_before, t_after, t_restored)
            assert has_google and has_back, (has_google, has_back)
            return {"reg_active": reg_active, "toggled": [t_before, t_after, t_restored]}
        finally:
            ctx.close()

    def f1_04_quan_anh_hoi_offline_guest_feed() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "quan-anh-hoi.html", wait_enterprise=True, settle_ms=500)
            qah = page.evaluate(
                """() => {
                    const hasLoginLink = !!document.querySelector('a[href="dang-nhap.html"]');
                    const hasComposerCollapsed = !!document.getElementById('qah-composer-collapsed');
                    const cards = document.querySelectorAll('#posts-container .scroll-post-card').length;
                    const extImgs = [...document.querySelectorAll('#posts-container img')].filter(im => /^https?:\\/\\//i.test(im.getAttribute('src') || '')).length;
                    const posts = JSON.parse(localStorage.getItem('quanAnhHoi_posts') || '[]');
                    return { hasLoginLink, hasComposerCollapsed, storedPosts: posts.length, cards, extImgs };
                }"""
            )
            img_audit = audit_local_images(page)
            tel.assert_clean()
            assert qah["hasLoginLink"] and qah["hasComposerCollapsed"], qah
            assert qah["cards"] >= 10 and qah["extImgs"] == 0, qah
            assert not img_audit["broken"], img_audit
            return qah
        finally:
            ctx.close()

    def f1_05_command_palette_m4_subjects() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=350)
            page.keyboard.press("Control+k")
            page.wait_for_selector("dialog#dcls-cmd-palette[open]", timeout=5000)
            found: dict[str, list[dict[str, str]]] = {}
            subject_specs = (
                ("toan", ["Toán học"], re.compile(r"toán\s*học", re.I)),
                ("vat_li", ["Vật lí", "Vật lý"], re.compile(r"vật\s*l[íý]", re.I)),
                ("anh_van", ["Anh văn", "Tiếng Anh"], re.compile(r"(?:anh\s*văn|tiếng\s*anh)", re.I)),
            )
            for label, queries, title_re in subject_specs:
                matched_items: list[dict[str, str]] = []
                for q in queries:
                    page.locator("#dcls-cmd-input").fill(q)
                    page.wait_for_timeout(120)
                    raw_items = page.evaluate(
                        """() => [...document.querySelectorAll('#dcls-cmd-listbox .dcls-cmd-item')].map(el => ({
                            id: el.getAttribute('data-cmd-id') || '',
                            flatIdx: el.getAttribute('data-flat-idx') || '',
                            title: (el.querySelector('.dcls-cmd-item__title')?.textContent || '').trim(),
                            subtitle: (el.querySelector('.dcls-cmd-item__subtitle')?.textContent || '').trim()
                        }))"""
                    )
                    for item in raw_items:
                        if title_re.search(item["title"]):
                            matched_items.append(item)
                    if matched_items:
                        break
                found[label] = matched_items

            missing = [k for k, v in found.items() if not v]
            assert not missing, f"Missing exact M4 subject entries in Command Palette ({missing}): {found}"

            # Click the matched Toán học entry and verify it targets tang-thu-cac.html or thao-truong.html
            page.locator("#dcls-cmd-input").fill("Toán học")
            page.wait_for_timeout(120)
            toan_target_id = found["toan"][0]["id"]
            if toan_target_id:
                page.locator(f'#dcls-cmd-listbox .dcls-cmd-item[data-cmd-id="{toan_target_id}"]').first.click()
            else:
                page.locator("#dcls-cmd-listbox .dcls-cmd-item").first.click()

            page.wait_for_function(
                "() => window.location.href.includes('tang-thu-cac.html') || window.location.href.includes('thao-truong.html')",
                timeout=15000,
            )
            expected_page = "tang-thu-cac.html" if "tang-thu-cac.html" in page.url else "thao-truong.html"
            scope = get_active_nav_scope(page, expected_page, timeout_ms=20000)
            nav_href = scope.evaluate("() => window.location.href")
            tel.assert_clean()
            assert expected_page in nav_href, (page.url, nav_href)
            return {"matched": found, "navigated_to": nav_href}
        finally:
            ctx.close()

    reporter.run_check(check_id="T1-F1-01", tier="T1", feature="F1", milestone_dep="baseline", title="Cold boot all 7 audited HTML pages cleanly offline", fn=f1_01_cold_boot_all_7_pages)
    reporter.run_check(check_id="T1-F1-02", tier="T1", feature="F1", milestone_dep="baseline", title="Portal index.html #btn-start navigates to trang-chinh.html", fn=f1_02_index_portal_to_trang_chinh)
    reporter.run_check(check_id="T1-F1-03", tier="T1", feature="F1", milestone_dep="baseline", title="Auth page dang-nhap.html tabs and password toggle", fn=f1_03_dang_nhap_tabs_and_password_toggle)
    reporter.run_check(check_id="T1-F1-04", tier="T1", feature="F1", milestone_dep="baseline", title="Community quan-anh-hoi.html offline guest feed & local media", fn=f1_04_quan_anh_hoi_offline_guest_feed)
    reporter.run_check(check_id="T1-F1-05", tier="T1", feature="F1", milestone_dep="M4", title="Ctrl+K Command Palette exposes Toán học, Vật lí, Anh văn", fn=f1_05_command_palette_m4_subjects)

    # =========================================================================
    # F2 — Poetry Treasury
    # =========================================================================
    def f2_01_poem_bundle_schema_and_local_images() -> dict[str, Any]:
        js_path = ROOT / "ui-system/thi-ca-lich-su-120.js"
        eras = load_js_json_var(js_path, "var ERAS =")
        poems = load_js_json_var(js_path, "var POEMS =")
        assert isinstance(poems, list) and len(poems) > 100 and len(poems) >= 122, f"Expected >100 poems, got {len(poems)}"

        req_keys = ("id", "title", "author", "year", "eraKey", "eraLabel", "genre", "image", "imageCaption", "verses", "hoanCanh", "giaTri", "nguon")
        seen_ids: set[str] = set()
        seen_pairs: set[tuple[str, str]] = set()
        missing_files: list[str] = []
        external_urls: list[str] = []
        bad_records: list[str] = []
        mojibake: list[str] = []

        for p in poems:
            pid = str(p.get("id") or "").strip()
            if not pid or pid in seen_ids:
                bad_records.append(f"dup_or_empty_id:{pid}")
            seen_ids.add(pid)

            pair = (str(p.get("title") or "").strip(), str(p.get("author") or "").strip())
            if pair in seen_pairs:
                bad_records.append(f"dup_title_author:{pair}")
            seen_pairs.add(pair)

            for k in req_keys:
                val = p.get(k)
                if not val or (isinstance(val, str) and not val.strip()) or (isinstance(val, list) and len(val) == 0):
                    bad_records.append(f"{pid}:empty_{k}")

            img = str(p.get("image") or "").strip()
            if re.match(r"^https?://", img, re.I):
                external_urls.append(f"{pid}:{img}")
            elif not (ROOT / img).is_file():
                missing_files.append(f"{pid}:{img}")

            text_blob = " ".join(str(p.get(k) or "") for k in ("title", "author", "hoanCanh", "giaTri", "nguon"))
            if EXOTIC_MOJIBAKE_RE.search(text_blob):
                mojibake.append(pid)

        assert not bad_records, bad_records[:10]
        assert not external_urls, external_urls[:10]
        assert not missing_files, missing_files[:10]
        assert not mojibake, mojibake[:10]
        return {"poem_count": len(poems), "era_count": len(eras), "unique_images": len({p["image"] for p in poems})}

    def f2_02_thin_era_poetry_expansion() -> dict[str, Any]:
        poems = load_js_json_var(ROOT / "ui-system/thi-ca-lich-su-120.js", "var POEMS =")
        counts = Counter(p.get("eraKey") for p in poems)
        assert len(poems) > 122, f"M2 expected >122 poems after thin-era expansion, found {len(poems)}"
        assert counts.get("khang-chien-phap", 0) > 12, f"khang-chien-phap still baseline ({counts.get('khang-chien-phap', 0)})"
        for era in ("ngo-dinh-le-ly", "tay-son-nom", "khang-chien-my-bien-dao"):
            assert counts.get(era, 0) > 14, f"{era} still baseline ({counts.get(era, 0)})"
        return {"total": len(poems), "era_counts": dict(counts)}

    def f2_03_thica_modal_era_genre_search_filters() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=350)
            res = page.evaluate(
                """() => {
                    window.moModalThiCaLichSu();
                    const modal = document.getElementById('dcls-thica-modal');
                    const total = modal.querySelectorAll('.dcls-thica-card').length;

                    const eraBtn = modal.querySelector('#dcls-thica-era-strip [data-era-key="dong-a-tran"]');
                    eraBtn.click();
                    const eraCount = modal.querySelectorAll('.dcls-thica-card').length;
                    modal.querySelector('#dcls-thica-era-strip [data-era-key="all"]').click();

                    const gSel = document.getElementById('dcls-thica-genre');
                    gSel.value = 'hien-dai';
                    gSel.dispatchEvent(new Event('change', { bubbles: true }));
                    const hienDaiTitles = [...modal.querySelectorAll('.dcls-thica-card-title')].map(e => e.textContent);
                    const hasAnachronism = hienDaiTitles.some(t => t.includes('Quốc Tộ') || t.includes('Tụng Giá'));
                    gSel.value = 'all';
                    gSel.dispatchEvent(new Event('change', { bubbles: true }));

                    const sInp = document.getElementById('dcls-thica-search');
                    sInp.value = 'tieu doi xe khong kinh';
                    sInp.dispatchEvent(new Event('input', { bubbles: true }));
                    const searchMatched = modal.querySelectorAll('.dcls-thica-card').length;
                    return { isOpen: modal.classList.contains('is-open'), total, eraCount, hienDaiCount: hienDaiTitles.length, hasAnachronism, searchMatched };
                }"""
            )
            tel.assert_clean()
            assert res["isOpen"] and res["total"] >= 122, res
            assert 1 <= res["eraCount"] < res["total"], res
            assert res["hienDaiCount"] >= 20 and not res["hasAnachronism"], res
            assert res["searchMatched"] >= 1, res
            return res
        finally:
            ctx.close()

    def f2_04_poem_reader_deeplink_and_escape() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html?thica=tc-001", wait_enterprise=True, settle_ms=400)
            info = page.evaluate(
                """async () => {
                    const modal = document.getElementById('dcls-thica-modal');
                    const wasOpen = modal.classList.contains('is-open');
                    const title = document.querySelector('.dcls-thica-reader-title')?.textContent || '';
                    const hanCols = document.querySelectorAll('.dcls-thica-han-col').length;
                    const img = document.querySelector('.dcls-thica-reader-figure img');
                    if (img && !img.complete) {
                        await new Promise(r => {
                            const t = setTimeout(r, 2500);
                            img.addEventListener('load', () => { clearTimeout(t); r(); }, { once: true });
                            img.addEventListener('error', () => { clearTimeout(t); r(); }, { once: true });
                        });
                    }
                    const imgWidth = img ? img.naturalWidth : 0;
                    document.getElementById('dcls-thica-next-poem')?.click();
                    const nextTitle = document.querySelector('.dcls-thica-reader-title')?.textContent || '';
                    document.getElementById('dcls-thica-prev-poem')?.click();
                    const prevTitle = document.querySelector('.dcls-thica-reader-title')?.textContent || '';

                    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
                    const backToGrid = modal.querySelectorAll('.dcls-thica-card').length >= 122 && modal.classList.contains('is-open');
                    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
                    const closed = !modal.classList.contains('is-open');
                    return { isOpen: wasOpen, title, hanCols, imgWidth, nextTitle, prevTitle, backToGrid, closed };
                }"""
            )
            tel.assert_clean()
            assert info["isOpen"] and "Nam Quốc Sơn Hà" in info["title"] and info["hanCols"] == 2, info
            assert info["imgWidth"] > 0, info
            assert info["nextTitle"] != info["title"] and info["prevTitle"] == info["title"], info
            assert info["backToGrid"] and info["closed"], info
            return info
        finally:
            ctx.close()

    def f2_05_su_quan_ao_and_ttc_poem_lookup() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=350)
            rag = page.evaluate(
                """async () => {
                    window.moModalSuQuanAo();
                    const inp = document.getElementById('dcls-sq-input');
                    inp.value = 'Phân tích Tây Tiến của Quang Dũng';
                    await window.xuLyGuiCauHoi(new Event('submit'));
                    const msgs = [...document.querySelectorAll('.dcls-sq-msg.assistant')];
                    const lastHtml = msgs[msgs.length - 1]?.innerHTML || '';
                    return {
                        hasPoemCard: lastHtml.includes('Khảo Cứu Thi Ca Lịch Sử'),
                        hasTitle: lastHtml.includes('Tây Tiến'),
                        hasDeepLink: lastHtml.includes('trang-chinh.html?thica=')
                    };
                }"""
            )
            tel.assert_clean()
            assert rag["hasPoemCard"] and rag["hasTitle"] and rag["hasDeepLink"], rag
            page.close()

            page2, tel2 = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=350)
            ttc_search = page2.evaluate(
                """() => {
                    const s = document.getElementById('search');
                    s.value = 'Nam Quốc Sơn Hà';
                    s.dispatchEvent(new Event('input', { bubbles: true }));
                    const box = document.getElementById('dcls-ttc-poem-search-results');
                    return { hasBox: !!box, matches: box ? box.querySelectorAll('[data-ttc-poem]').length : 0 };
                }"""
            )
            tel2.assert_clean()
            assert ttc_search["hasBox"] and ttc_search["matches"] >= 1, ttc_search
            return {"rag": rag, "ttc_search": ttc_search}
        finally:
            ctx.close()

    reporter.run_check(check_id="T1-F2-01", tier="T1", feature="F2", milestone_dep="baseline", title="Poetry bundle (>100 poems) schema & 100% local images on disk", fn=f2_01_poem_bundle_schema_and_local_images)
    reporter.run_check(check_id="T1-F2-02", tier="T1", feature="F2", milestone_dep="M2", title="M2 thin-era poetry expansion across 4 thinnest eras", fn=f2_02_thin_era_poetry_expansion)
    reporter.run_check(check_id="T1-F2-03", tier="T1", feature="F2", milestone_dep="baseline", title="Thi Viện modal era/genre filters & diacritic-free search", fn=f2_03_thica_modal_era_genre_search_filters)
    reporter.run_check(check_id="T1-F2-04", tier="T1", feature="F2", milestone_dep="baseline", title="Poem reader ?thica=tc-001 deep-link, image load & Escape nav", fn=f2_04_poem_reader_deeplink_and_escape)
    reporter.run_check(check_id="T1-F2-05", tier="T1", feature="F2", milestone_dep="baseline", title="Sử Quán Ảo live poem lookup & Tàng Thư Các #search poem results", fn=f2_05_su_quan_ao_and_ttc_poem_lookup)

    # =========================================================================
    # F3 — Exam Engine & Solutions
    # =========================================================================
    def f3_01_exam_bank_inventory_and_lobby_sync() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=400)
            inv = page.evaluate(
                """() => {
                    const total = Array.isArray(EXAMS_DATA) ? EXAMS_DATA.length : 0;
                    const curated = (window.KHO_DE_CHUYEN_SAU_112 || []).length;
                    const synced = (window.KHO_DE_TONG_HOP_EXAMS || []).length;
                    const initProg = document.getElementById('progress-count-text')?.textContent || '';
                    selectGrade(12);
                    selectDifficulty('medium');
                    const afterProg = document.getElementById('progress-count-text')?.textContent || '';
                    return { total, curated, synced, initProg, afterProg };
                }"""
            )
            tel.assert_clean()
            assert inv["total"] > 100 and inv["total"] >= 231, inv
            assert inv["curated"] == 112 and inv["synced"] >= 44, inv
            assert inv["initProg"] == inv["afterProg"] and "/ 20 " not in inv["initProg"], inv
            return inv
        finally:
            ctx.close()

    def f3_02_catalog_filters_and_launch() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.locator("#btn-mode-catalog").click()
            page.locator("#select-filter-grade").select_option("12")
            page.locator("#select-filter-topic").select_option("bai-09")
            bai09_count = page.locator("#exam-catalog-grid .exam-card").count()
            page.locator("#select-filter-topic").select_option("all")
            page.locator("#search-input").fill("THPT")
            page.wait_for_timeout(150)
            search_count = page.locator("#exam-catalog-grid .exam-card").count()
            page.locator('#exam-catalog-grid .exam-card[data-exam-id="de-cs-thpt-01"] .start-btn').click()
            page.wait_for_selector("#screen-exam.active", timeout=6000)
            launched = page.evaluate(
                """() => ({
                    examId: currentExam?.id || '',
                    title: document.getElementById('active-exam-title')?.textContent || '',
                    p1Cards: document.querySelectorAll('#part1-questions-list .question-card').length,
                    p2Cards: document.querySelectorAll('#part2-questions-list .question-card').length
                })"""
            )
            tel.assert_clean()
            assert bai09_count >= 4 and search_count >= 1, (bai09_count, search_count)
            assert launched["examId"] == "de-cs-thpt-01" and launched["p1Cards"] == 24 and launched["p2Cards"] == 4, launched
            return {"bai09_count": bai09_count, "search_count": search_count, **launched}
        finally:
            ctx.close()

    def f3_03_abcd_tf_submission_and_gdpt2025_scoring() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            # 1) Full 10.00 score on de-cs-thpt-01
            page.evaluate(
                """() => {
                    startExam('de-cs-thpt-01', 'standard');
                    currentExam.part1.forEach((q, i) => selectP1Option(i, q.ans ?? q.answer));
                    currentExam.part2.forEach((p, i) => p.statements.forEach(s => selectP2Statement(i, s.letter.toLowerCase(), s.isTrue)));
                }"""
            )
            page.locator("#btn-bottom-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)
            perfect = page.evaluate("({ score: document.getElementById('res-score').textContent, p1: document.getElementById('res-stat-p1').textContent, p2: document.getElementById('res-stat-p2').textContent })")

            # 2) Fractional GDPT 2025 score on de-01 (1/22 P1 + 1/4 stmt in 1/2 P2 => 0.47)
            page.evaluate(
                """() => {
                    startExam('de-01', 'practice');
                    selectP1Option(0, currentExam.part1[0].ans ?? currentExam.part1[0].answer);
                    const s0 = currentExam.part2[0].statements[0];
                    selectP2Statement(0, s0.letter.toLowerCase(), s0.isTrue);
                }"""
            )
            page.locator("#btn-bottom-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)
            partial = page.evaluate("({ score: document.getElementById('res-score').textContent, p1: document.getElementById('res-stat-p1').textContent, p2: document.getElementById('res-stat-p2').textContent })")

            tel.assert_clean()
            assert float(perfect["score"]) == 10.0, perfect
            assert float(partial["score"]) == 0.47, partial
            return {"perfect": perfect, "partial": partial}
        finally:
            ctx.close()

    def f3_04_r4_four_layer_solution_dom() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            # Answer Q0 wrong and P2[0] wrong so .tang-thu-cac-widget also renders
            page.evaluate(
                """() => {
                    startExam('de-cs-thpt-01', 'standard');
                    const q0Ans = currentExam.part1[0].ans ?? currentExam.part1[0].answer;
                    selectP1Option(0, (q0Ans + 1) % 4);
                    for (let i = 1; i < currentExam.part1.length; i++) {
                        selectP1Option(i, currentExam.part1[i].ans ?? currentExam.part1[i].answer);
                    }
                    const s0 = currentExam.part2[0].statements[0];
                    selectP2Statement(0, s0.letter.toLowerCase(), !s0.isTrue);
                }"""
            )
            page.locator("#btn-bottom-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)

            dom = page.evaluate(
                """() => ({
                    explainBoxes: document.querySelectorAll('.explain-box').length,
                    optExps: document.querySelectorAll('.dcls-verbatim-opt-explanations').length,
                    visSummaries: document.querySelectorAll('.dcls-verbatim-visual-summary').length,
                    citations: document.querySelectorAll('.dcls-verbatim-citations').length,
                    stmtFeedbacks: ['a','b','c','d'].filter(k => (document.getElementById('feedback-stmt-0-' + k)?.innerText || '').trim().length > 10).length,
                    ttcWidgets: document.querySelectorAll('.tang-thu-cac-widget a[href*="tang-thu-cac.html?grade="]').length
                })"""
            )
            tel.assert_clean()
            assert dom["explainBoxes"] >= 28, dom
            assert dom["optExps"] == 24 and dom["citations"] == 24, dom
            assert dom["stmtFeedbacks"] == 4 and dom["ttcWidgets"] >= 2, dom
            return dom
        finally:
            ctx.close()

    def f3_05_word_and_pdf_three_mode_export() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            exports = page.evaluate(
                """async () => {
                    let lastWordBytes = 0;
                    const orig = URL.createObjectURL;
                    URL.createObjectURL = function(blob) {
                        lastWordBytes = blob ? blob.size : 0;
                        return orig.call(URL, blob);
                    };
                    const out = {};
                    try {
                        for (const mode of ['full_solution', 'exam_key', 'exam_only']) {
                            moModalTaiDe('de-cs-thpt-01', mode);
                            thucThiTaiDeTuModal('pdf');
                            await new Promise(r => setTimeout(r, 100));
                            const overlay = document.getElementById('dcls-pdf-preview-overlay');
                            const sheetHtml = document.getElementById('dcls-pdf-a4-sheet')?.innerHTML || '';
                            const overlayVisible = !!overlay;
                            dongKhungXemTruocPdf();

                            moModalTaiDe('de-cs-thpt-01', mode);
                            thucThiTaiDeTuModal('word');
                            out[mode] = {
                                wordBytes: lastWordBytes,
                                overlayVisible,
                                hasQuestions: sheetHtml.includes('PHẦN I.') && sheetHtml.includes('PHẦN II.'),
                                hasKeyTable: sheetHtml.includes('BẢNG ĐÁP ÁN NHANH PHẦN I'),
                                hasDeepCitations: sheetHtml.includes('Dẫn chứng nguyên văn')
                            };
                        }
                    } finally {
                        URL.createObjectURL = orig;
                    }
                    return { printCount: window.__printCalledCount, out };
                }"""
            )
            tel.assert_clean()
            out = exports["out"]
            assert exports["printCount"] >= 3, exports
            assert out["full_solution"]["hasDeepCitations"] and out["full_solution"]["wordBytes"] > 20000, out
            assert out["exam_key"]["hasKeyTable"] and not out["exam_key"]["hasDeepCitations"], out
            assert out["exam_only"]["hasQuestions"] and not out["exam_only"]["hasKeyTable"], out
            return exports
        finally:
            ctx.close()

    def f3_06_m3_exam_expansion_and_r4_backfill() -> dict[str, Any]:
        inline = load_inline_exams_from_html(ROOT / "thao-truong.html")
        g10 = load_js_json_var(ROOT / "grade10-exams.js", "window.GRADE10_ARCHIVE_EXAMS")
        g11 = load_js_json_var(ROOT / "grade11-exams.js", "window.GRADE11_ARCHIVE_EXAMS")
        kd = load_js_json_var(ROOT / "kho-de-tong-hop.js", "window.KHO_DE_TONG_HOP_EXAMS")
        bp = load_js_json_var(ROOT / "ui-system/kho-de-chuyen-sau-112.js", "var EXAM_BLUEPRINTS =")
        all_files_exams = inline + g10 + g11 + kd + bp
        cat_counts = Counter(e.get("category", "") for e in all_files_exams)

        thin_topics = ("bai-02", "bai-04", "bai-05", "bai-06", "bai-10-11")
        unexpanded = {k: cat_counts.get(k, 0) for k in thin_topics if cat_counts.get(k, 0) < 2}
        assert not unexpanded, f"M3 thin topics still have <2 exams: {unexpanded}"

        # Also check runtime EXAMS_DATA > 231 and zero R4 gaps in runtime
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            gaps = page.evaluate(
                """() => {
                    let p1Gaps = 0, p2Gaps = 0;
                    for (const ex of EXAMS_DATA) {
                        for (const q of (ex.part1 || [])) {
                            if (!q.explanation_general || !q.option_explanations || Object.keys(q.option_explanations).length < 3 || !Array.isArray(q.evidence_citations) || !q.evidence_citations.length) p1Gaps++;
                        }
                        for (const p of (ex.part2 || [])) {
                            if (!p.explanation_general || !Array.isArray(p.evidence_citations) || !p.evidence_citations.length) p2Gaps++;
                        }
                    }
                    return { totalExams: EXAMS_DATA.length, p1Gaps, p2Gaps };
                }"""
            )
            tel.assert_clean()
            assert gaps["totalExams"] > 231, f"Expected >231 exams after M3 expansion, found {gaps['totalExams']}"
            assert gaps["p1Gaps"] == 0 and gaps["p2Gaps"] == 0, gaps
            return {"cat_counts": {k: cat_counts[k] for k in thin_topics}, **gaps}
        finally:
            ctx.close()

    reporter.run_check(check_id="T1-F3-01", tier="T1", feature="F3", milestone_dep="baseline", title="Exam bank >100 solved exams (>=231) & synced random lobby", fn=f3_01_exam_bank_inventory_and_lobby_sync)
    reporter.run_check(check_id="T1-F3-02", tier="T1", feature="F3", milestone_dep="baseline", title="Catalog grade/topic/search filters & exam launch", fn=f3_02_catalog_filters_and_launch)
    reporter.run_check(check_id="T1-F3-03", tier="T1", feature="F3", milestone_dep="baseline", title="ABCD + T/F 4-statement submission & exact GDPT 2025 scoring", fn=f3_03_abcd_tf_submission_and_gdpt2025_scoring)
    reporter.run_check(check_id="T1-F3-04", tier="T1", feature="F3", milestone_dep="baseline", title="R4 4-layer solution, option explanations & citations rendered in DOM", fn=f3_04_r4_four_layer_solution_dom)
    reporter.run_check(check_id="T1-F3-05", tier="T1", feature="F3", milestone_dep="baseline", title="Word .doc & PDF export across full_solution / exam_key / exam_only", fn=f3_05_word_and_pdf_three_mode_export)
    reporter.run_check(check_id="T1-F3-06", tier="T1", feature="F3", milestone_dep="M3", title="M3 thin-topic expansion & 100% runtime R4 backfill", fn=f3_06_m3_exam_expansion_and_r4_backfill)

    # =========================================================================
    # F4 — Tàng Thư Các SGK Multimedia & New Subjects
    # =========================================================================
    def f4_01_ttc_lobby_tabs_search_and_mark_done() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=350)
            page.locator('#tabs [data-grade="11"]').click()
            g11_active = page.locator('#tabs [data-grade="11"].active').count() == 1
            page.locator('#tabs [data-grade="10"]').click()

            before_prog = page.locator("#progress").inner_text()
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active", timeout=5000)
            page.locator("#mark-done").click()
            after_prog = page.locator("#progress").inner_text()
            page.locator("#close").click()

            page.locator('#ttc-status-filters [data-status-filter="done"]').click()
            done_cards = page.locator("#topics .lesson").count()
            page.locator('#ttc-status-filters [data-status-filter="all"]').click()

            page.reload(wait_until="load")
            page.wait_for_function("() => document.documentElement.getAttribute('data-dcls-enterprise') === 'ready'", timeout=10000)
            persisted_prog = page.locator("#progress").inner_text()
            persisted_done = page.evaluate("JSON.parse(localStorage.getItem('dcls_completedLessons') || '[]').length")

            tel.assert_clean()
            assert g11_active, "Grade 11 tab did not activate"
            assert before_prog != after_prog and after_prog == persisted_prog and persisted_done >= 1, (before_prog, after_prog, persisted_prog, persisted_done)
            assert done_cards >= 1, done_cards
            return {"before": before_prog, "after": after_prog, "done_cards": done_cards}
        finally:
            ctx.close()

    def f4_02_history_sgk_hub_flipbook_and_quotes() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=400)
            assert page.locator("#dcls-sgk-top-banner").count() == 1, "Missing #dcls-sgk-top-banner"

            # Open lesson -> inspect 5 hub tabs
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            tabs = page.evaluate(
                """() => [...document.querySelectorAll('#dcls-sgk-lesson-hub .dcls-sgk-hub-tab')].map(b => b.getAttribute('data-hub-tab'))"""
            )
            assert tabs == ["sgk-visual", "sgk-video", "sgk-content", "sgk-expansion", "sgk-practice"], tabs
            for t in tabs:
                page.locator(f'#dcls-sgk-lesson-hub .dcls-sgk-hub-tab[data-hub-tab="{t}"]').click()
                assert page.locator(f"#hub-pane-{t}.active").count() == 1, f"Pane {t} did not activate"
            page.locator("#close").click()

            # Open Flipbook & step page
            page.locator("#btn-open-sgk-flipbook-12").click()
            page.wait_for_selector("#dcls-sgk-flipbook-modal.is-open", timeout=5000)
            p1_counter = page.locator("#fbk-page-counter").inner_text()
            page.locator("#fbk-next-btn").click()
            page.wait_for_timeout(200)
            p2_counter = page.locator("#fbk-page-counter").inner_text()
            fbk_img = page.evaluate(
                """async () => {
                    const im = document.getElementById('fbk-main-img');
                    if (im && !im.complete) await new Promise(r => { im.onload = r; im.onerror = r; setTimeout(r, 2500); });
                    return { src: im?.getAttribute('src') || '', w: im?.naturalWidth || 0 };
                }"""
            )
            page.locator("#fbk-close-btn").click()

            # Open Quotes modal & filter
            page.locator("#btn-open-sgk-quotes").click()
            page.wait_for_selector("#dcls-sgk-quotes-modal.is-open", timeout=5000)
            total_quotes = page.locator("#sgk-quotes-list > div").count()
            page.locator("#sgk-quotes-search").fill("Điện Biên Phủ")
            filtered_quotes = page.locator("#sgk-quotes-list > div").count()
            page.locator("#sgk-quotes-close").click()

            tel.assert_clean()
            assert p1_counter != p2_counter and fbk_img["w"] > 0, (p1_counter, p2_counter, fbk_img)
            assert total_quotes >= 100 and 1 <= filtered_quotes < total_quotes, (total_quotes, filtered_quotes)
            return {"tabs": tabs, "flipbook": [p1_counter, p2_counter, fbk_img["w"]], "quotes": [total_quotes, filtered_quotes]}
        finally:
            ctx.close()

    def f4_03_m1_sgk_bundle_130_lessons_8_books() -> dict[str, Any]:
        bundle = load_js_json_var(ROOT / "sgk-multimedia-bundle.js", "window.DCLS_SGK_MULTIMEDIA_BUNDLE")
        books = bundle.get("books") or []
        lessons_by_id = bundle.get("lessonsById") or {}
        assert len(books) == 8, f"Expected 8 books in sgk-multimedia-bundle.js, found {len(books)}"
        assert len(lessons_by_id) == 130, f"Expected 130 lessons in sgk-multimedia-bundle.js, found {len(lessons_by_id)}"

        book_codes = {b.get("book_code") for b in books} if isinstance(books, list) else set(books.keys())
        expected_books = {"su10", "su11", "su12", "toan11_t1", "toan12_t1", "vatli10", "vatli11", "vatli12"}
        assert book_codes == expected_books, f"Unexpected book codes: {book_codes}"

        group_counts = Counter(l.get("subject_group") for l in lessons_by_id.values())
        assert group_counts["lich_su"] == 43 and group_counts["toan"] == 40 and group_counts["vat_li"] == 47, group_counts

        missing_media: list[str] = []
        for lid, l in lessons_by_id.items():
            for key in ("infographic_image", "audio_lecture_mp3", "video_lecture_mp4"):
                rel = l.get(key)
                if not rel or not (ROOT / rel).is_file():
                    missing_media.append(f"{lid}:{key}:{rel}")
            for p_rel in (l.get("sgk_page_images") or []):
                if not (ROOT / p_rel).is_file():
                    missing_media.append(f"{lid}:page:{p_rel}")
            for fig in (l.get("sgk_cropped_figures") or []):
                f_rel = fig.get("image_path") if isinstance(fig, dict) else fig
                if not f_rel or not (ROOT / f_rel).is_file():
                    missing_media.append(f"{lid}:fig:{f_rel}")
        assert not missing_media, f"Missing synced media files: {missing_media[:10]}"
        return {"books": sorted(book_codes), "groups": dict(group_counts)}

    def f4_04_m4_multi_subject_ui_figures_mp4_anh_van() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=400)
            # Check subject tabs exist for Toán, Vật lí, Anh văn
            def click_subject_tab(patterns: list[str]) -> bool:
                return page.evaluate(
                    """(pats) => {
                        const btns = [...document.querySelectorAll('button, [role="tab"]')];
                        for (const p of pats) {
                            const re = new RegExp(p, 'i');
                            const hit = btns.find(b => re.test((b.textContent || '') + ' ' + (b.getAttribute('data-subject') || '')));
                            if (hit) { hit.click(); return true; }
                        }
                        return false;
                    }""",
                    patterns,
                )

            has_toan = click_subject_tab([r"^.*toán\s*học.*$", r"\btoan\b"])
            assert has_toan, "Missing Toán học subject tab in tang-thu-cac.html"
            page.wait_for_timeout(250)
            toan_lessons = page.locator("#topics .lesson").count()
            assert toan_lessons > 0, "Clicking Toán học rendered 0 lessons"

            # Open first Toán lesson and check cropped figures, local MP4, audio MP3, proof_basis_md / book_coverage_note
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            fig_imgs = page.locator('#modal-box img[src*="sgk_figures"]').count()
            # Switch to video tab if not visible yet
            if page.locator('#modal-box video[src*="media/videos/"], #modal-box video source[src*="media/videos/"]').count() == 0:
                page.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-video"]').click()
                page.wait_for_timeout(150)

            media_status = page.evaluate(
                """async () => {
                    const waitMedia = async (el) => {
                        if (!el) return { found: false, src: '', readyState: 0, hasError: true };
                        const src = el.getAttribute('src') || el.querySelector('source')?.getAttribute('src') || el.currentSrc || '';
                        if (el.readyState === 0 && typeof el.load === 'function') {
                            try { el.load(); } catch (_) {}
                        }
                        if (el.readyState < 1 && !el.error) {
                            const deadline = Date.now() + 5000;
                            await new Promise(resolve => {
                                let done = false;
                                const finish = () => { if (!done) { done = true; resolve(); } };
                                el.addEventListener('loadedmetadata', finish, { once: true });
                                el.addEventListener('canplay', finish, { once: true });
                                el.addEventListener('error', finish, { once: true });
                                const poll = () => {
                                    if (done) return;
                                    if (el.readyState >= 1 || el.error || Date.now() >= deadline) finish();
                                    else setTimeout(poll, 50);
                                };
                                setTimeout(poll, 50);
                            });
                        }
                        return { found: true, src, readyState: el.readyState, hasError: !!el.error };
                    };
                    const video = document.querySelector('#modal-box video');
                    const audio = document.querySelector('#modal-box audio');
                    return { video: await waitMedia(video), audio: await waitMedia(audio) };
                }"""
            )
            page.locator("#close").click()

            # Check 8-book flipbook options
            page.locator("#btn-open-sgk-flipbook-10, #btn-open-sgk-flipbook-12, [id^='btn-open-sgk-flipbook']").first.click()
            page.wait_for_selector("#dcls-sgk-flipbook-modal.is-open", timeout=5000)
            fbk_opts = page.locator("#fbk-book-select option").count()
            page.locator("#fbk-close-btn").click()

            # Check Anh văn honest awaiting-input state
            has_anh = click_subject_tab([r"anh\s*văn", r"tiếng\s*anh", r"\banh_van\b"])
            assert has_anh, "Missing Anh văn subject tab in tang-thu-cac.html"
            page.wait_for_timeout(200)
            anh_text = page.locator("main").inner_text()
            anh_lessons = page.locator("#topics .lesson").count()

            tel.assert_clean()
            assert fig_imgs > 0, "Expected sgk_cropped_figures rendered for Toán lesson"
            assert media_status["video"]["found"] and "media/videos/" in media_status["video"]["src"], media_status
            assert media_status["video"]["readyState"] >= 1 and not media_status["video"]["hasError"], media_status
            assert media_status["audio"]["found"] and "media/audio/" in media_status["audio"]["src"], media_status
            assert media_status["audio"]["readyState"] >= 1 and not media_status["audio"]["hasError"], media_status
            assert fbk_opts >= 8, f"Expected >=8 books in flipbook selector, found {fbk_opts}"
            assert anh_lessons == 0 and re.search(r"chưa có|đang chờ|chưa đồng bộ|sắp ra mắt", anh_text, re.I), anh_text[:200]
            return {"toan_lessons": toan_lessons, "fig_imgs": fig_imgs, "media": media_status, "fbk_opts": fbk_opts, "anh_lessons": anh_lessons}
        finally:
            ctx.close()

    def f4_05_m4_offline_katex_rendering() -> dict[str, Any]:
        katex_dir = ROOT / "ui-system/vendor/katex"
        assert katex_dir.is_dir(), f"Missing vendored KaTeX directory: {katex_dir}"

        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=400)
            has_katex_global = page.evaluate("() => typeof window.katex === 'object' || typeof window.renderMathInElement === 'function'")
            assert has_katex_global, "KaTeX runtime not loaded on tang-thu-cac.html"

            switched = page.evaluate(
                """() => {
                    const b = [...document.querySelectorAll('button, [role="tab"]')].find(x => /toán/i.test(x.textContent || ''));
                    if (b) { b.click(); return true; }
                    return false;
                }"""
            )
            assert switched, "Could not switch to Toán học tab"
            page.wait_for_timeout(250)
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            page.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-content"]').click()
            page.wait_for_timeout(250)

            katex_check = page.evaluate(
                """() => {
                    const box = document.getElementById('modal-box');
                    const katexNodes = box ? box.querySelectorAll('.katex').length : 0;
                    const katexErrs = box ? box.querySelectorAll('.katex-error').length : 0;
                    const clone = box.cloneNode(true);
                    clone.querySelectorAll('.katex, script, style').forEach(el => el.remove());
                    const visibleText = clone.textContent || '';
                    const rawDollarLeaks = (visibleText.match(/(?<!\\\\)\\$[^$\\n]{1,80}(?<!\\\\)\\$/g) || []).slice(0, 5);
                    return { katexNodes, katexErrs, rawDollarLeaks };
                }"""
            )
            tel.assert_clean()
            assert katex_check["katexNodes"] > 0, katex_check
            assert katex_check["katexErrs"] == 0, katex_check
            assert not katex_check["rawDollarLeaks"], katex_check
            return katex_check
        finally:
            ctx.close()

    reporter.run_check(check_id="T1-F4-01", tier="T1", feature="F4", milestone_dep="baseline", title="Tàng Thư Các lobby tabs, filters & mark-done persistence", fn=f4_01_ttc_lobby_tabs_search_and_mark_done)
    reporter.run_check(check_id="T1-F4-02", tier="T1", feature="F4", milestone_dep="baseline", title="History SGK 5-tab hub, 3-book flipbook & quotes search", fn=f4_02_history_sgk_hub_flipbook_and_quotes)
    reporter.run_check(check_id="T1-F4-03", tier="T1", feature="F4", milestone_dep="M1", title="M1 sgk-multimedia-bundle.js 130 lessons, 8 books & all media on disk", fn=f4_03_m1_sgk_bundle_130_lessons_8_books)
    reporter.run_check(check_id="T1-F4-04", tier="T1", feature="F4", milestone_dep="M4", title="M4 multi-subject UI (Toán/Vật lí/Anh văn), 8-book flipbook, figures & MP4", fn=f4_04_m4_multi_subject_ui_figures_mp4_anh_van)
    reporter.run_check(check_id="T1-F4-05", tier="T1", feature="F4", milestone_dep="M4", title="M4 offline local KaTeX rendering without raw $...$ leaks", fn=f4_05_m4_offline_katex_rendering)

    # =========================================================================
    # F5 — Static, R4 Schema & Read-Only Gates
    # =========================================================================
    def f5_01_guardian_check() -> dict[str, Any]:
        proc = _run_py_script(["agent1_constitution_guardian_check.py"])
        assert proc.returncode == 0, f"Guardian exit={proc.returncode}\n{proc.stdout}\n{proc.stderr}"
        return {"returncode": proc.returncode, "output_tail": proc.stdout.strip().splitlines()[-1] if proc.stdout.strip() else ""}

    def f5_02_enterprise_ui_audit() -> dict[str, Any]:
        proc = _run_py_script(["tools/enterprise_ui_audit.py", "--no-write", "--json-stdout", "--quiet-progress"])
        assert proc.returncode == 0, f"UI audit exit={proc.returncode}\n{proc.stderr}\n{proc.stdout[:500]}"
        payload = json.loads(proc.stdout)
        summary = payload.get("summary") or payload
        status = payload.get("overall_status") or summary.get("overall_status")
        errs = summary.get("error_count", summary.get("errors", 0))
        warns = summary.get("warning_count", summary.get("warnings", 0))
        assert status == "PASS" and errs == 0 and warns == 0, {"status": status, "errs": errs, "warns": warns}
        return {"overall_status": status, "errors": errs, "warnings": warns}

    def f5_03_baseline_r4_schema_112_and_kho_de() -> dict[str, Any]:
        bp_path = ROOT / "ui-system/kho-de-chuyen-sau-112.js"
        orig_mc = load_js_json_var(bp_path, "var ORIGINAL_MC =")
        orig_tf = load_js_json_var(bp_path, "var ORIGINAL_TF =")
        blueprints = load_js_json_var(bp_path, "var EXAM_BLUEPRINTS =")
        assert len(blueprints) == 112, f"Expected 112 blueprints, got {len(blueprints)}"

        issues: list[str] = []
        for idx, q in enumerate(orig_mc):
            issues.extend(validate_r4_part1_item(q, f"ORIGINAL_MC[{idx}]"))
        for idx, p in enumerate(orig_tf):
            issues.extend(validate_r4_part2_item(p, f"ORIGINAL_TF[{idx}]"))
        for b in blueprints:
            p1_ids = b.get("part1Ids") or []
            p2_ids = b.get("part2Ids") or []
            if len(p1_ids) != 24 or len(set(p1_ids)) != 24 or len(p2_ids) != 4 or len(set(p2_ids)) != 4:
                issues.append(f"blueprint:{b.get('id')}:bad_slot_counts({len(p1_ids)},{len(p2_ids)})")

        kd_exams = load_js_json_var(ROOT / "kho-de-tong-hop.js", "window.KHO_DE_TONG_HOP_EXAMS")
        assert len(kd_exams) >= 44, len(kd_exams)
        p1_count = 0
        p2_count = 0
        for ex in kd_exams:
            eid = ex.get("id", "?")
            for qi, q in enumerate(ex.get("part1") or []):
                p1_count += 1
                issues.extend(validate_r4_part1_item(q, f"{eid}.p1[{qi}]", require_4_opts=False))
            for pi, p in enumerate(ex.get("part2") or []):
                p2_count += 1
                issues.extend(validate_r4_part2_item(p, f"{eid}.p2[{pi}]", require_4_stmts=False))

        assert not issues, f"{len(issues)} baseline R4 issues, sample: {issues[:8]}"
        return {"blueprints": len(blueprints), "kho_de_exams": len(kd_exams), "p1": p1_count, "p2": p2_count}

    def f5_04_m3_r4_backfill_and_katex_balance() -> dict[str, Any]:
        issues: list[str] = []
        katex_issues: list[str] = []

        bundles = [
            ("grade10-exams.js", load_js_json_var(ROOT / "grade10-exams.js", "window.GRADE10_ARCHIVE_EXAMS")),
            ("grade11-exams.js", load_js_json_var(ROOT / "grade11-exams.js", "window.GRADE11_ARCHIVE_EXAMS")),
            ("thao-truong.html:EXAMS_DATA", load_inline_exams_from_html(ROOT / "thao-truong.html")),
        ]
        total_p1 = 0
        total_p2 = 0
        for bname, exams in bundles:
            for ex in exams:
                eid = ex.get("id", "?")
                for qi, q in enumerate(ex.get("part1") or []):
                    total_p1 += 1
                    issues.extend(validate_r4_part1_item(q, f"{bname}:{eid}.p1[{qi}]"))
                    p1_fields: list[Any] = [q.get("q"), q.get("question"), q.get("explanation_general")]
                    p1_fields.extend(q.get("options") if isinstance(q.get("options"), list) else (q.get("opts") or []))
                    if isinstance(q.get("option_explanations"), dict):
                        p1_fields.extend(q["option_explanations"].values())
                    for field_val in p1_fields:
                        ke = check_katex_balance(str(field_val or ""))
                        if ke:
                            katex_issues.append(f"{bname}:{eid}.p1[{qi}]:{ke}")
                for pi, p in enumerate(ex.get("part2") or []):
                    total_p2 += 1
                    issues.extend(validate_r4_part2_item(p, f"{bname}:{eid}.p2[{pi}]"))
                    p2_fields: list[Any] = [p.get("passage"), p.get("question"), p.get("stem"), p.get("explanation_general")]
                    for st in p.get("statements") or []:
                        if isinstance(st, dict):
                            p2_fields.extend([st.get("text"), st.get("explanation") or st.get("explain")])
                    for field_val in p2_fields:
                        ke = check_katex_balance(str(field_val or ""))
                        if ke:
                            katex_issues.append(f"{bname}:{eid}.p2[{pi}]:{ke}")

        assert not issues, f"{len(issues)} M3 R4 gaps remain, sample: {issues[:8]}"
        assert not katex_issues, f"{len(katex_issues)} KaTeX delimiter errors, sample: {katex_issues[:8]}"
        return {"checked_p1": total_p1, "checked_p2": total_p2, "r4_issues": 0, "katex_issues": 0}

    def f5_05_m1_tools_ast_and_kho_readonly_contract() -> dict[str, Any]:
        target_scripts = [
            ROOT / "tools/sync_kho_tai_lieu_to_web.py",
            ROOT / "tools/sync_sgk_to_tang_thu_cac.py",
            ROOT / "tools/build_112_solved_exams.py",
        ]
        violations: list[str] = []

        src_root_re = re.compile(r"\b(?:SRC_|SOURCE_|KHO_TAI_LIEU|DB_PATH|SHARDS_DIR)\w*")
        temp_or_web_root_re = re.compile(
            r"(?:\b(?:TemporaryDirectory|mkdtemp|NamedTemporaryFile)\s*\(|"
            r"(?:^\s*(?:Path\s*\(\s*)?|os\.path\.join\s*\(\s*)(?:tmp\w*|temp\w*|ROOT|WEB_PROJECT_DIR|TARGET_\w*|DST_\w*|OUT_\w*)\b)",
            re.I,
        )

        def _is_tainted_expr(expr_src: str, tainted_vars: set[str]) -> bool:
            if not expr_src:
                return False
            # Accessing .name only yields a filename string, not a path inside kho tài liệu
            cleaned = re.sub(r"\b[A-Za-z_][A-Za-z0-9_]*\.name\b", "", expr_src)
            if src_root_re.search(cleaned):
                return True
            tokens = set(re.findall(r"[A-Za-z_][A-Za-z0-9_]*", cleaned))
            if tokens & tainted_vars:
                return True
            low = cleaned.lower()
            if "kho tài liệu" in low or "exam_bank.db" in low:
                if temp_or_web_root_re.search(cleaned) and "kho tài liệu" not in low:
                    return False
                return True
            return False

        for sp in target_scripts:
            src = sp.read_text(encoding="utf-8")
            tree = ast.parse(src, filename=str(sp))
            uses_tempfile = ("tempfile" in src) and ("TemporaryDirectory" in src or "mkdtemp" in src or "NamedTemporaryFile" in src)

            # Fixed-point taint tracking for variables derived from kho tài liệu / SOURCE_DB / DB_PATH
            tainted_vars: set[str] = set()
            assign_nodes = [n for n in ast.walk(tree) if isinstance(n, (ast.Assign, ast.AnnAssign))]
            for _ in range(4):
                changed = False
                for node in assign_nodes:
                    val_node = node.value if isinstance(node, ast.Assign) else node.value
                    if val_node is None:
                        continue
                    val_src = ast.get_source_segment(src, val_node) or ""
                    if _is_tainted_expr(val_src, tainted_vars):
                        targets = node.targets if isinstance(node, ast.Assign) else [node.target]
                        for tgt in targets:
                            if isinstance(tgt, ast.Name):
                                if tgt.id not in tainted_vars:
                                    tainted_vars.add(tgt.id)
                                    changed = True
                if not changed:
                    break

            has_sqlite_connect = False
            has_wal_sidecar = False
            has_shm_sidecar = False

            for node in ast.walk(tree):
                if isinstance(node, ast.Constant) and isinstance(node.value, str):
                    if "-wal" in node.value:
                        has_wal_sidecar = True
                    if "-shm" in node.value:
                        has_shm_sidecar = True

                if isinstance(node, ast.Call):
                    fn_name = ""
                    if isinstance(node.func, ast.Attribute):
                        fn_name = node.func.attr
                    elif isinstance(node.func, ast.Name):
                        fn_name = node.func.id

                    if fn_name == "connect":
                        has_sqlite_connect = True
                        target_arg = node.args[0] if node.args else next((kw.value for kw in node.keywords if kw.arg == "database"), None)
                        arg_src = ast.get_source_segment(src, target_arg) if target_arg is not None else ""
                        call_src = ast.get_source_segment(src, node) or ""
                        if _is_tainted_expr(arg_src or call_src, tainted_vars):
                            violations.append(f"{sp.name}:{node.lineno}: sqlite3.connect on tainted kho tài liệu DB ({call_src})")
                        elif not uses_tempfile:
                            violations.append(f"{sp.name}:{node.lineno}: sqlite3.connect without tempfile snapshot pattern")

                    if fn_name == "open":
                        is_path_open = (
                            isinstance(node.func, ast.Attribute)
                            and not (isinstance(node.func.value, ast.Name) and node.func.value.id in ("io", "builtins", "codecs"))
                        )
                        if is_path_open:
                            target_node = node.func.value
                            mode_arg = node.args[0] if node.args else next((kw.value for kw in node.keywords if kw.arg == "mode"), None)
                            file_src = ast.get_source_segment(src, target_node) or ""
                            mode_val = mode_arg.value if isinstance(mode_arg, ast.Constant) and isinstance(mode_arg.value, str) else ""
                            if any(ch in mode_val for ch in ("w", "a", "x", "+")) and _is_tainted_expr(file_src, tainted_vars):
                                violations.append(f"{sp.name}:{node.lineno}: write-mode Path.open() on kho tài liệu path ({file_src}, mode={mode_val!r})")
                        else:
                            file_arg = node.args[0] if node.args else next((kw.value for kw in node.keywords if kw.arg == "file"), None)
                            mode_arg = node.args[1] if len(node.args) > 1 else next((kw.value for kw in node.keywords if kw.arg == "mode"), None)
                            file_src = ast.get_source_segment(src, file_arg) if file_arg is not None else ""
                            mode_val = mode_arg.value if isinstance(mode_arg, ast.Constant) and isinstance(mode_arg.value, str) else ""
                            if any(ch in mode_val for ch in ("w", "a", "x", "+")) and _is_tainted_expr(file_src, tainted_vars):
                                violations.append(f"{sp.name}:{node.lineno}: write-mode open() on kho tài liệu path ({file_src}, mode={mode_val!r})")

                    if fn_name in ("write_text", "write_bytes", "unlink", "rmdir", "mkdir", "rename", "replace", "copy", "copy2", "copyfile"):
                        call_src = ast.get_source_segment(src, node) or ""
                        recv_src = ast.get_source_segment(src, node.func.value) if isinstance(node.func, ast.Attribute) else ""
                        if fn_name in ("copy", "copy2", "copyfile"):
                            dst_arg = node.args[1] if len(node.args) > 1 else next((kw.value for kw in node.keywords if kw.arg == "dst"), None)
                            dst_src = ast.get_source_segment(src, dst_arg) if dst_arg is not None else ""
                            if _is_tainted_expr(dst_src, tainted_vars):
                                violations.append(f"{sp.name}:{node.lineno}: copy destination inside kho tài liệu ({call_src})")
                        elif _is_tainted_expr(recv_src, tainted_vars):
                            violations.append(f"{sp.name}:{node.lineno}: mutating {fn_name}() on kho tài liệu path ({call_src})")

            if has_sqlite_connect and uses_tempfile and not (has_wal_sidecar and has_shm_sidecar):
                violations.append(f"{sp.name}: temp-snapshot DB missing -wal/-shm sidecar copy")

        snap = snapshot_kho_tai_lieu(strict_full=False)
        assert not snap["stray_locks"], f"Stray lock/temp files found in kho tài liệu: {snap['stray_locks']}"
        assert not violations, f"Read-only DB/source contract violations: {violations}"
        return {"scripts_checked": len(target_scripts), "kho_files_observed": len(snap["files"]), "stray_locks": 0}

    reporter.run_check(check_id="T1-F5-01", tier="T1", feature="F5", milestone_dep="baseline", title="agent1_constitution_guardian_check.py exits 0", fn=f5_01_guardian_check)
    reporter.run_check(check_id="T1-F5-02", tier="T1", feature="F5", milestone_dep="baseline", title="tools/enterprise_ui_audit.py --no-write passes (0 err, 0 warn)", fn=f5_02_enterprise_ui_audit)
    reporter.run_check(check_id="T1-F5-03", tier="T1", feature="F5", milestone_dep="baseline", title="Baseline AGENTS.md R4 schema on 112-exam & 44-synced bundles", fn=f5_03_baseline_r4_schema_112_and_kho_de)
    reporter.run_check(check_id="T1-F5-04", tier="T1", feature="F5", milestone_dep="M3", title="M3 R4 backfill & KaTeX balance across G10/G11/inline G12", fn=f5_04_m3_r4_backfill_and_katex_balance)
    reporter.run_check(check_id="T1-F5-05", tier="T1", feature="F5", milestone_dep="M1", title="M1 AST temp-snapshot DB & strict read-only kho tài liệu contract", fn=f5_05_m1_tools_ast_and_kho_readonly_contract)
