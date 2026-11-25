#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
==============================================================================
DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI AUTOMATED AUDIT SUITE
==============================================================================
Tệp công cụ : tools/enterprise_ui_audit.py
Mã Agent    : A50 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
Mục Chính   : 5 (Quản lý bởi Tổng Công Trình Sư LEAD-05)
Gói việc    : T1030–T1050
Phụ thuộc   : 100% Python Standard Library (0 thư viện ngoài, Python >= 3.9)

Nhiệm vụ kiểm định toàn diện:
  1) Quét toàn bộ 13 trang HTML mục tiêu của dự án `nhipdapcualichsu`:
       - index.html
       - dang-nhap.html
       - trang-chinh.html
       - tang-thu-cac.html
       - thao-truong.html
       - quan-anh-hoi.html
       - sanh-game.html
       - sa-ban.html
       - sa-ban-3d.html
       - sa-ban-nhu-nguyet.html
       - tran-do-nhap-vai.html
       - video-phat.html
       - game-bach-dang-938/index.html
     Kiểm tra mọi đường dẫn `<link href>` và `<script src>` cục bộ đều tồn tại
     thật trên ổ đĩa (kèm đối chiếu phân biệt hoa-thường chuẩn Linux/GitHub Pages
     để đạt 0 lỗi 404).
  2) Quét toàn bộ tệp CSS mới trong `ui-system/` và `ui-pages/`:
     - Phân tích từ vựng CSS (bỏ qua chú thích `/* ... */`, chuỗi ký tự `'...'`,
       `"..."`, ký tự thoát `\\` và `url(...)` không ngoặc kép) để kiểm tra cân bằng
       tuyệt đối dấu ngoặc nhọn `{}` theo ngăn xếp độ sâu (stack depth) tới từng
       dòng/cột.
     - Cấm tuyệt đối `transition: all` / `transition-property: all` (kể cả tiền tố
       trình duyệt và danh sách thuộc tính phân tách bằng dấu phẩy).
     - Cảnh báo bổ sung nếu phát hiện animate `scrollbar-color`, dùng
       `::-webkit-scrollbar` ngoài `@supports not (scrollbar-color: auto)`, hoặc
       `@import` cục bộ trỏ tới tệp chưa tồn tại.
  3) Kiểm tra hợp đồng `<head>` Enterprise trên cả 13 trang HTML:
     - Thẻ `<meta name="color-scheme" content="...">` hợp lệ.
     - Liên kết `<link rel="stylesheet" href="...ui-system/enterprise-core.css">`
       trỏ đúng về `ui-system/enterprise-core.css` (tự động kiểm chứng cả `./` lẫn
       `../` cho trang con `game-bach-dang-938/index.html`).
     - Liên kết `<script src="...ui-system/enterprise-core.js">` trỏ đúng về
       `ui-system/enterprise-core.js`.
  4) Xuất báo cáo JSON chi tiết ra `ui-system/audit-report.json` (mặc định) và in
     bảng kết quả rõ ràng từng trang + từng tệp CSS lên `stdout`, kèm luồng tiến độ
     chuẩn hóa trên `stderr` để phục vụ truy vết lỗi tức thời.
==============================================================================
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import html.parser
import json
import os
from pathlib import Path
import re
import sys
import time
from typing import Any, Optional, Sequence
from urllib.parse import parse_qsl, unquote, urlencode, urlsplit, urlunsplit

# ---------------------------------------------------------------------------
# HẰNG SỐ ĐỊNH DANH & CẤU HÌNH HỢP ĐỒNG KIỂM ĐỊNH TOÀN CỤC (A50 · T1030-T1050)
# ---------------------------------------------------------------------------
AGENT_ID = "A50"
MUC_CHINH = 5
LEAD_ID = "LEAD-05"
TASK_RANGE = "T1030-T1050"
SCHEMA_VERSION = "1.0.0"

TARGET_HTML_PAGES: tuple[str, ...] = (
    "index.html",
    "dang-nhap.html",
    "trang-chinh.html",
    "tang-thu-cac.html",
    "thao-truong.html",
    "quan-anh-hoi.html",
    "sanh-game.html",
    "sa-ban.html",
    "sa-ban-3d.html",
    "sa-ban-nhu-nguyet.html",
    "tran-do-nhap-vai.html",
    "video-phat.html",
    "game-bach-dang-938/index.html",
)

CSS_AUDIT_DIRECTORIES: tuple[str, ...] = (
    "ui-system",
    "ui-pages",
)

ENTERPRISE_CORE_CSS_REL = "ui-system/enterprise-core.css"
ENTERPRISE_CORE_JS_REL = "ui-system/enterprise-core.js"
DEFAULT_REPORT_REL = "ui-system/audit-report.json"

EXTERNAL_OR_VIRTUAL_SCHEMES: frozenset[str] = frozenset(
    {
        "http",
        "https",
        "data",
        "blob",
        "javascript",
        "mailto",
        "tel",
        "about",
        "ws",
        "wss",
        "chrome-extension",
        "moz-extension",
    }
)

EXECUTABLE_SCRIPT_TYPES: frozenset[str] = frozenset(
    {
        "",
        "module",
        "text/javascript",
        "application/javascript",
        "application/ecmascript",
        "text/ecmascript",
    }
)

SENSITIVE_QUERY_KEYS_RE = re.compile(
    r"(?:token|key|secret|password|passwd|sig|signature|auth|credential|session)",
    re.IGNORECASE,
)

# Khớp khai báo transition / transition-property ngoài chuỗi & chú thích CSS
CSS_TRANSITION_DECL_RE = re.compile(
    r"(?<![\w-])((?:-(?:webkit|moz|o)-)?transition(?:-property)?)\s*:\s*([^;{}]+)",
    re.IGNORECASE,
)
CSS_KEYWORD_ALL_RE = re.compile(r"(?<![\w-])all(?![\w-])", re.IGNORECASE)
CSS_SCROLLBAR_COLOR_PROP_RE = re.compile(
    r"(?<![\w-])scrollbar-color(?![\w-])",
    re.IGNORECASE,
)
CSS_IMPORT_RULE_RE = re.compile(
    r"""@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)|"([^"]*)"|'([^']*)')""",
    re.IGNORECASE,
)
CSS_WEBKIT_SCROLLBAR_RE = re.compile(r"::-webkit-scrollbar(?![\w-])", re.IGNORECASE)
CSS_SUPPORTS_NOT_SCROLLBAR_RE = re.compile(
    r"@supports\s+not\s*\(\s*scrollbar-color\s*:",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# TIỆN ÍCH DÒNG LỆNH, BẢO MẬT CHUỖI & PHÂN GIẢI ĐƯỜNG DẪN CHÍNH XÁC HOA-THƯỜNG
# ---------------------------------------------------------------------------
def configure_utf8_streams() -> None:
    """Đảm bảo stdout/stderr hiển thị trọn vẹn tiếng Việt có dấu trên Windows."""
    for stream in (sys.stdout, sys.stderr):
        reconfigure = getattr(stream, "reconfigure", None)
        if callable(reconfigure):
            try:
                reconfigure(encoding="utf-8", errors="replace")
            except Exception:
                pass


def sanitize_url_for_report(raw_url: str) -> str:
    """Che giấu tham số nhạy cảm (nếu có) trước khi ghi nhật ký hoặc báo cáo JSON."""
    cleaned = raw_url.strip()
    if "?" not in cleaned:
        return cleaned
    try:
        parts = urlsplit(cleaned)
        if not parts.query:
            return cleaned
        pairs = parse_qsl(parts.query, keep_blank_values=True)
        redacted_pairs = [
            (k, "REDACTED" if SENSITIVE_QUERY_KEYS_RE.search(k) else v)
            for k, v in pairs
        ]
        return urlunsplit(
            (
                parts.scheme,
                parts.netloc,
                parts.path,
                urlencode(redacted_pairs, doseq=True),
                parts.fragment,
            )
        )
    except Exception:
        return cleaned.split("?", 1)[0] + "?<redacted>"


class CaseAwarePathResolver:
    """
    Kiểm tra sự tồn tại thực tế trên ổ đĩa KÈM khớp chính xác chữ hoa/thường từng
    cấp thư mục (ngăn ngừa lỗi chạy được trên Windows NTFS nhưng 404 trên Linux /
    GitHub Pages / Cloudflare). Có bộ nhớ đệm `os.listdir` để đạt tốc độ O(1).
    """

    def __init__(self, root_dir: Path) -> None:
        self.root_dir = root_dir.resolve()
        self._dir_cache: dict[Path, tuple[set[str], dict[str, str]]] = {}

    def _list_dir_entries(self, directory: Path) -> tuple[set[str], dict[str, str]]:
        cached = self._dir_cache.get(directory)
        if cached is not None:
            return cached
        try:
            entries = os.listdir(directory)
        except OSError:
            result: tuple[set[str], dict[str, str]] = (set(), {})
            self._dir_cache[directory] = result
            return result
        exact_set = set(entries)
        lower_map = {name.lower(): name for name in entries}
        result = (exact_set, lower_map)
        self._dir_cache[directory] = result
        return result

    def verify_local_file(
        self,
        candidate: Path,
        *,
        allow_directory_index: bool = False,
    ) -> tuple[bool, str, Optional[str]]:
        """
        Trả về `(ok, status_reason, canonical_rel_posix)`:
          - ok=True: Tệp tồn tại thật trong `root_dir` và khớp 100% hoa/thường.
          - ok=False: `outside_root` | `not_found` | `is_directory` | `case_mismatch:...`
        """
        try:
            resolved = candidate.resolve()
        except OSError:
            return False, "invalid_path", None

        try:
            rel_parts = resolved.relative_to(self.root_dir).parts
        except ValueError:
            # Kiểm tra cả đường dẫn tương đối chưa resolve phòng trường hợp symlink
            try:
                rel_parts = os.path.normpath(str(candidate)).split(os.sep)
                if ".." in rel_parts:
                    return False, "outside_root", None
            except Exception:
                pass
            return False, "outside_root", None

        # Khôi phục các thành phần đường dẫn theo đúng tên đã truyền vào trước khi
        # hệ điều hành Windows tự chuẩn hóa hoa-thường trong `.resolve()`.
        try:
            raw_norm = Path(os.path.normpath(str(candidate)))
            root_norm = Path(os.path.normpath(str(self.root_dir)))
            requested_parts = raw_norm.relative_to(root_norm).parts
        except ValueError:
            requested_parts = rel_parts

        current = self.root_dir
        actual_parts: list[str] = []
        for part in requested_parts:
            if part in ("", "."):
                continue
            exact_set, lower_map = self._list_dir_entries(current)
            if part in exact_set:
                actual_parts.append(part)
                current = current / part
            elif part.lower() in lower_map:
                actual_name = lower_map[part.lower()]
                actual_parts.append(actual_name)
                return (
                    False,
                    f"case_mismatch ('{part}' != '{actual_name}')",
                    "/".join(actual_parts),
                )
            else:
                return False, "not_found", None

        if current.is_file():
            return True, "ok", "/".join(actual_parts)

        if current.is_dir():
            if allow_directory_index and (current / "index.html").is_file():
                idx_rel = "/".join([*actual_parts, "index.html"]).strip("/")
                return True, "ok_dir_index", idx_rel
            return False, "is_directory", "/".join(actual_parts)

        return False, "not_found", None


class BatchProgressReporter:
    """
    Bộ phát tín hiệu tiến độ chuẩn trên `stderr` (tách biệt hoàn toàn khỏi bảng/JSON
    kết quả trên `stdout`), dùng `time.monotonic()` và đảm bảo bất biến:
      processed == succeeded + failed + skipped
    """

    def __init__(self, *, total: int, enabled: bool = True, interval_sec: float = 0.25) -> None:
        self.total = max(0, total)
        self.enabled = enabled
        self.interval_sec = interval_sec
        self.started_at = time.monotonic()
        self.last_emit_at = self.started_at
        self.processed = 0
        self.succeeded = 0
        self.failed = 0
        self.skipped = 0
        self._summary_emitted = False

    def elapsed_ms(self) -> float:
        return round((time.monotonic() - self.started_at) * 1000.0, 2)

    def _emit(self, line: str) -> None:
        if not self.enabled:
            return
        print(line, file=sys.stderr, flush=True)

    def emit_start(self) -> None:
        self._emit(
            f"[AUDIT START] op=enterprise_ui_audit total={self.total} "
            f"processed=0 succeeded=0 failed=0 skipped=0"
        )

    def record_outcome(
        self,
        *,
        item_id: str,
        kind: str,
        ok: bool,
        skipped: bool = False,
        failure_reason: str = "",
        force_progress: bool = False,
    ) -> None:
        if skipped:
            self.skipped += 1
        elif ok:
            self.succeeded += 1
        else:
            self.failed += 1
        self.processed = self.succeeded + self.failed + self.skipped

        if not ok and not skipped:
            safe_reason = failure_reason.replace("\n", " ").replace("\r", " ").strip()
            self._emit(
                f"[AUDIT ITEM FAIL] item={item_id} kind={kind} "
                f"reason=\"{safe_reason}\" continue=true"
            )

        now = time.monotonic()
        if (
            force_progress
            or self.processed == self.total
            or (self.processed % 10 == 0)
            or (now - self.last_emit_at >= self.interval_sec)
        ):
            self.last_emit_at = now
            self._emit(
                f"[AUDIT PROGRESS] processed={self.processed}/{self.total} "
                f"succeeded={self.succeeded} failed={self.failed} skipped={self.skipped} "
                f"elapsed_ms={self.elapsed_ms():.1f} current={item_id}"
            )

    def emit_summary(self, *, outcome: str, overall_status: str, exit_code: int) -> None:
        if self._summary_emitted:
            return
        self._summary_emitted = True
        unprocessed = max(0, self.total - self.processed)
        self._emit(
            f"[AUDIT SUMMARY] outcome={outcome} overall_status={overall_status} "
            f"processed={self.processed} succeeded={self.succeeded} "
            f"failed={self.failed} skipped={self.skipped} "
            f"unprocessed={unprocessed} total={self.total} "
            f"elapsed_ms={self.elapsed_ms():.1f} exit_code={exit_code}"
        )


# ---------------------------------------------------------------------------
# BỘ PHÂN TÍCH CÚ PHÁP TRANG HTML (KIỂM ĐỊNH MỤC 1 & MỤC 3)
# ---------------------------------------------------------------------------
class EnterpriseHTMLParser(html.parser.HTMLParser):
    """
    Trình quét HTML5 dựa trên thư viện chuẩn `html.parser`:
      - Tự động bỏ qua mã bên trong `<script>...</script>`, `<style>...</style>`
        và chú thích HTML `<!-- ... -->` (không bao giờ báo nhầm chuỗi template JS).
      - Ghi nhận chính xác số dòng `(line, col)` của từng thẻ `<link>`, `<script>`,
        `<meta>` và `<base>`.
    """

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.base_href: Optional[tuple[int, str]] = None
        self.links: list[dict[str, Any]] = []
        self.scripts: list[dict[str, Any]] = []
        self.metas: list[dict[str, Any]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]) -> None:
        tag_low = tag.lower()
        if tag_low not in ("link", "script", "meta", "base"):
            return

        line, col = self.getpos()
        # Theo chuẩn HTML5, nếu một thuộc tính bị lặp lại trên cùng thẻ thì lần xuất hiện đầu tiên có hiệu lực.
        attr_map: dict[str, Optional[str]] = {}
        for k, v in attrs:
            k_low = k.lower()
            if k_low not in attr_map:
                attr_map[k_low] = v

        if tag_low == "base" and self.base_href is None and "href" in attr_map:
            self.base_href = (line, attr_map["href"] or "")
        elif tag_low == "link":
            if "href" in attr_map or "stylesheet" in (attr_map.get("rel") or "").lower().split():
                self.links.append(
                    {
                        "line": line,
                        "col": col + 1,
                        "has_href_attr": "href" in attr_map,
                        "href": attr_map.get("href") or "",
                        "rel": attr_map.get("rel") or "",
                        "as": attr_map.get("as") or "",
                    }
                )
        elif tag_low == "script":
            if "src" in attr_map:
                self.scripts.append(
                    {
                        "line": line,
                        "col": col + 1,
                        "src": attr_map.get("src") or "",
                        "type": (attr_map.get("type") or "").strip().lower(),
                        "defer": "defer" in attr_map,
                        "async": "async" in attr_map,
                    }
                )
        elif tag_low == "meta":
            self.metas.append(
                {
                    "line": line,
                    "col": col + 1,
                    "name": (attr_map.get("name") or "").strip(),
                    "content": attr_map.get("content"),
                    "charset": attr_map.get("charset"),
                }
            )


def classify_and_resolve_asset_url(
    raw_url: str,
    *,
    base_dir: Path,
    root_dir: Path,
) -> tuple[str, Optional[Path], Optional[str]]:
    """
    Phân loại URL tài nguyên trên thẻ `<link href>` hoặc `<script src>`:
      - Trả về `("external", None, None)` nếu là URL ngoại tuyến (`https://`, `//`, `data:`, `#`, ...).
      - Trả về `("empty", None, "Thuộc tính đường dẫn rỗng")` nếu chuỗi rỗng.
      - Trả về `("local", candidate_path, warning_note)` nếu là tệp cục bộ.
    """
    stripped = raw_url.strip()
    if not stripped:
        return "empty", None, "Thuộc tính đường dẫn rỗng ('')"

    if stripped.startswith("//") or stripped.startswith("#"):
        return "external", None, None

    split = urlsplit(stripped)
    scheme_low = split.scheme.lower()
    if scheme_low in EXTERNAL_OR_VIRTUAL_SCHEMES:
        return "external", None, None
    # Đường dẫn kiểu ổ đĩa Windows `C:\...` không hợp lệ trên web
    if len(scheme_low) == 1 and scheme_low.isalpha():
        return "invalid_scheme", None, f"Đường dẫn ổ đĩa cục bộ không hợp lệ trên Web: '{stripped}'"
    if scheme_low:
        return "external", None, None

    raw_path_part = unquote(split.path)
    backslash_note: Optional[str] = None
    if "\\" in raw_path_part:
        backslash_note = "Chứa dấu gạch chéo ngược '\\' thay vì '/' chuẩn URL"
        raw_path_part = raw_path_part.replace("\\", "/")

    if not raw_path_part:
        # Trường hợp chỉ có `?query` trên chính trang hiện hành
        return "external", None, None

    if raw_path_part.startswith("/"):
        candidate = root_dir / raw_path_part.lstrip("/")
    else:
        candidate = base_dir / raw_path_part

    return "local", candidate, backslash_note


def expected_relative_core_prefix(rel_page_posix: str) -> str:
    """Gợi ý tiền tố đường dẫn chuẩn (`ui-system/` hoặc `../ui-system/`) cho thông báo sửa lỗi."""
    depth = len(Path(rel_page_posix).parent.parts)
    if depth <= 0:
        return ""
    return "../" * depth


def audit_html_page(
    rel_page: str,
    *,
    root_dir: Path,
    resolver: CaseAwarePathResolver,
    expected_core_css: Path,
    expected_core_js: Path,
    strict: bool = False,
) -> dict[str, Any]:
    """Kiểm định toàn diện 1 trang HTML mục tiêu theo Mục (1) và Mục (3)."""
    page_path = root_dir / rel_page
    prefix_hint = expected_relative_core_prefix(rel_page)

    errors: list[dict[str, Any]] = []
    warnings: list[dict[str, Any]] = []
    missing_assets: list[dict[str, Any]] = []

    if not page_path.is_file():
        err = {
            "code": "HTML_PAGE_MISSING",
            "target": rel_page,
            "line": 1,
            "message": f"Không tìm thấy trang HTML bắt buộc trên ổ đĩa: {rel_page}",
        }
        errors.append(err)
        return {
            "page": rel_page,
            "exists": False,
            "status": "FAIL",
            "line_count": 0,
            "local_links_checked": 0,
            "local_scripts_checked": 0,
            "local_assets_total": 0,
            "external_assets_skipped": 0,
            "missing_assets_404": [],
            "meta_color_scheme": {
                "present": False,
                "valid": False,
                "content": None,
                "line": None,
            },
            "enterprise_core_css": {
                "linked": False,
                "href": None,
                "resolved_exists": False,
                "line": None,
            },
            "enterprise_core_js": {
                "linked": False,
                "src": None,
                "resolved_exists": False,
                "line": None,
            },
            "errors": errors,
            "warnings": warnings,
        }

    try:
        html_text = page_path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        errors.append(
            {
                "code": "HTML_ENCODING_ERROR",
                "target": rel_page,
                "line": 1,
                "message": f"Tệp HTML không đạt chuẩn mã hóa UTF-8: {exc}",
            }
        )
        html_text = page_path.read_text(encoding="utf-8", errors="replace")

    line_count = html_text.count("\n") + 1
    parser = EnterpriseHTMLParser()
    parser.feed(html_text)
    parser.close()

    # Xác định thư mục cơ sở phân giải đường dẫn tương đối (hỗ trợ <base href> nếu có)
    base_dir = page_path.parent
    if parser.base_href is not None:
        _, raw_base = parser.base_href
        base_kind, base_candidate, _ = classify_and_resolve_asset_url(
            raw_base, base_dir=page_path.parent, root_dir=root_dir
        )
        if base_kind == "local" and base_candidate is not None:
            base_dir = base_candidate if base_candidate.is_dir() else base_candidate.parent

    local_links_checked = 0
    local_scripts_checked = 0
    external_assets_skipped = 0

    core_css_info: dict[str, Any] = {
        "linked": False,
        "href": None,
        "resolved_exists": False,
        "line": None,
    }
    core_js_info: dict[str, Any] = {
        "linked": False,
        "src": None,
        "resolved_exists": False,
        "line": None,
    }

    # 1A. Kiểm tra toàn bộ <link href>
    for link_item in parser.links:
        ln = int(link_item["line"])
        raw_href = str(link_item["href"])
        safe_href = sanitize_url_for_report(raw_href)
        rel_tokens = {tok.lower() for tok in str(link_item["rel"]).split() if tok}

        if not link_item["has_href_attr"]:
            local_links_checked += 1
            rec = {
                "tag": "link",
                "attribute": "href",
                "raw_value": "",
                "line": ln,
                "reason": "missing_href_attribute",
            }
            missing_assets.append(rec)
            errors.append(
                {
                    "code": "HTML_ASSET_404",
                    "target": rel_page,
                    "line": ln,
                    "message": "<link rel=\"stylesheet\"> thiếu thuộc tính href.",
                }
            )
            continue

        kind, candidate, backslash_note = classify_and_resolve_asset_url(
            raw_href, base_dir=base_dir, root_dir=root_dir
        )
        if kind == "external":
            external_assets_skipped += 1
            continue

        local_links_checked += 1
        if backslash_note:
            warnings.append(
                {
                    "code": "HTML_URL_BACKSLASH",
                    "target": rel_page,
                    "line": ln,
                    "message": f"<link href=\"{safe_href}\">: {backslash_note}",
                }
            )

        if kind in ("empty", "invalid_scheme") or candidate is None:
            rec = {
                "tag": "link",
                "attribute": "href",
                "raw_value": safe_href,
                "line": ln,
                "reason": kind,
            }
            missing_assets.append(rec)
            errors.append(
                {
                    "code": "HTML_ASSET_404",
                    "target": rel_page,
                    "line": ln,
                    "message": f"<link href=\"{safe_href}\"> không hợp lệ hoặc để trống ({kind}).",
                }
            )
            continue

        allow_dir_idx = bool(rel_tokens) and rel_tokens.issubset({"canonical", "alternate"})
        file_ok, reason, canonical_rel = resolver.verify_local_file(
            candidate, allow_directory_index=allow_dir_idx
        )
        if not file_ok:
            rec = {
                "tag": "link",
                "attribute": "href",
                "raw_value": safe_href,
                "line": ln,
                "reason": reason,
            }
            missing_assets.append(rec)
            errors.append(
                {
                    "code": "HTML_ASSET_404",
                    "target": rel_page,
                    "line": ln,
                    "message": f"404 <link href=\"{safe_href}\"> không tồn tại trên ổ đĩa ({reason}).",
                }
            )

        # Kiểm tra xem thẻ <link> này có nạp đúng ui-system/enterprise-core.css không
        try:
            is_target_core_css = candidate.resolve() == expected_core_css
        except OSError:
            is_target_core_css = False

        if is_target_core_css:
            if "stylesheet" in rel_tokens:
                core_css_info = {
                    "linked": True,
                    "href": safe_href,
                    "resolved_exists": file_ok,
                    "canonical_target": canonical_rel or ENTERPRISE_CORE_CSS_REL,
                    "line": ln,
                }
            else:
                warnings.append(
                    {
                        "code": "ENTERPRISE_CORE_CSS_NON_STYLESHEET_REL",
                        "target": rel_page,
                        "line": ln,
                        "message": (
                            f"Thẻ <link href=\"{safe_href}\"> trỏ tới {ENTERPRISE_CORE_CSS_REL} "
                            f"nhưng thiếu rel=\"stylesheet\" (rel hiện tại: \"{link_item['rel']}\")."
                        ),
                    }
                )

    # 1B. Kiểm tra toàn bộ <script src>
    for script_item in parser.scripts:
        ln = int(script_item["line"])
        raw_src = str(script_item["src"])
        safe_src = sanitize_url_for_report(raw_src)
        script_type = str(script_item["type"])

        kind, candidate, backslash_note = classify_and_resolve_asset_url(
            raw_src, base_dir=base_dir, root_dir=root_dir
        )
        if kind == "external":
            external_assets_skipped += 1
            continue

        local_scripts_checked += 1
        if backslash_note:
            warnings.append(
                {
                    "code": "HTML_URL_BACKSLASH",
                    "target": rel_page,
                    "line": ln,
                    "message": f"<script src=\"{safe_src}\">: {backslash_note}",
                }
            )

        if kind in ("empty", "invalid_scheme") or candidate is None:
            rec = {
                "tag": "script",
                "attribute": "src",
                "raw_value": safe_src,
                "line": ln,
                "reason": kind,
            }
            missing_assets.append(rec)
            errors.append(
                {
                    "code": "HTML_ASSET_404",
                    "target": rel_page,
                    "line": ln,
                    "message": f"<script src=\"{safe_src}\"> không hợp lệ hoặc để trống ({kind}).",
                }
            )
            continue

        file_ok, reason, canonical_rel = resolver.verify_local_file(candidate)
        if not file_ok:
            rec = {
                "tag": "script",
                "attribute": "src",
                "raw_value": safe_src,
                "line": ln,
                "reason": reason,
            }
            missing_assets.append(rec)
            errors.append(
                {
                    "code": "HTML_ASSET_404",
                    "target": rel_page,
                    "line": ln,
                    "message": f"404 <script src=\"{safe_src}\"> không tồn tại trên ổ đĩa ({reason}).",
                }
            )

        # Kiểm tra xem thẻ <script> này có nạp đúng ui-system/enterprise-core.js không
        try:
            is_target_core_js = candidate.resolve() == expected_core_js
        except OSError:
            is_target_core_js = False

        if is_target_core_js:
            if script_type in EXECUTABLE_SCRIPT_TYPES:
                core_js_info = {
                    "linked": True,
                    "src": safe_src,
                    "resolved_exists": file_ok,
                    "canonical_target": canonical_rel or ENTERPRISE_CORE_JS_REL,
                    "line": ln,
                }
            else:
                warnings.append(
                    {
                        "code": "ENTERPRISE_CORE_JS_NON_EXEC_TYPE",
                        "target": rel_page,
                        "line": ln,
                        "message": (
                            f"Thẻ <script src=\"{safe_src}\"> trỏ tới {ENTERPRISE_CORE_JS_REL} "
                            f"nhưng có type=\"{script_type}\" không thực thi JavaScript."
                        ),
                    }
                )

    # 3A. Kiểm tra <meta name="color-scheme" content="...">
    color_scheme_metas = [
        m for m in parser.metas if m["name"].lower() == "color-scheme"
    ]
    if not color_scheme_metas:
        meta_info: dict[str, Any] = {
            "present": False,
            "valid": False,
            "content": None,
            "line": None,
        }
        errors.append(
            {
                "code": "MISSING_META_COLOR_SCHEME",
                "target": rel_page,
                "line": 1,
                "message": (
                    "Thiếu thẻ <meta name=\"color-scheme\" content=\"dark light\"> "
                    "trong <head>."
                ),
            }
        )
    else:
        first_meta = color_scheme_metas[0]
        raw_content = (first_meta["content"] or "").strip()
        is_valid_meta = bool(raw_content)
        meta_info = {
            "present": True,
            "valid": is_valid_meta,
            "content": raw_content,
            "line": int(first_meta["line"]),
        }
        if not is_valid_meta:
            errors.append(
                {
                    "code": "INVALID_META_COLOR_SCHEME",
                    "target": rel_page,
                    "line": int(first_meta["line"]),
                    "message": (
                        "Thẻ <meta name=\"color-scheme\"> tồn tại nhưng thuộc tính "
                        "content rỗng (khuyến nghị content=\"dark light\")."
                    ),
                }
            )
        else:
            tokens_low = {t.lower() for t in re.split(r"[\s,]+", raw_content) if t}
            if not ({"dark", "light"} <= tokens_low):
                warnings.append(
                    {
                        "code": "PARTIAL_META_COLOR_SCHEME",
                        "target": rel_page,
                        "line": int(first_meta["line"]),
                        "message": (
                            f"<meta name=\"color-scheme\" content=\"{raw_content}\"> nên khai báo "
                            "đồng thời cả 'dark' và 'light' (Sơn Mài Hoàng Kim & Trúc Thư Giấy Điệp)."
                        ),
                    }
                )

    # 3B. Kiểm tra liên kết tới ui-system/enterprise-core.css
    if not (core_css_info["linked"] and core_css_info["resolved_exists"]):
        suggested_href = f"{prefix_hint}{ENTERPRISE_CORE_CSS_REL}"
        errors.append(
            {
                "code": "MISSING_ENTERPRISE_CORE_CSS",
                "target": rel_page,
                "line": core_css_info["line"] or 1,
                "message": (
                    f"Chưa liên kết hợp lệ tới '{ENTERPRISE_CORE_CSS_REL}'. "
                    f"Cần nhúng <link rel=\"stylesheet\" href=\"{suggested_href}\">."
                ),
            }
        )

    # 3C. Kiểm tra liên kết tới ui-system/enterprise-core.js
    if not (core_js_info["linked"] and core_js_info["resolved_exists"]):
        suggested_src = f"{prefix_hint}{ENTERPRISE_CORE_JS_REL}"
        errors.append(
            {
                "code": "MISSING_ENTERPRISE_CORE_JS",
                "target": rel_page,
                "line": core_js_info["line"] or 1,
                "message": (
                    f"Chưa liên kết hợp lệ tới '{ENTERPRISE_CORE_JS_REL}'. "
                    f"Cần nhúng <script src=\"{suggested_src}\" defer></script>."
                ),
            }
        )

    if strict and warnings:
        for w in warnings:
            errors.append(
                {
                    "code": f"STRICT_{w['code']}",
                    "target": w["target"],
                    "line": w["line"],
                    "message": w["message"],
                }
            )

    page_status = "PASS" if not errors else "FAIL"
    return {
        "page": rel_page,
        "exists": True,
        "status": page_status,
        "line_count": line_count,
        "local_links_checked": local_links_checked,
        "local_scripts_checked": local_scripts_checked,
        "local_assets_total": local_links_checked + local_scripts_checked,
        "external_assets_skipped": external_assets_skipped,
        "missing_assets_404": missing_assets,
        "meta_color_scheme": meta_info,
        "enterprise_core_css": core_css_info,
        "enterprise_core_js": core_js_info,
        "errors": errors,
        "warnings": warnings,
    }


# ---------------------------------------------------------------------------
# BỘ PHÂN TÍCH TỪ VỰNG & QUY CHUẨN CSS (KIỂM ĐỊNH MỤC 2)
# ---------------------------------------------------------------------------
def lex_css_views_and_braces(css_text: str) -> dict[str, Any]:
    """
    Quét đơn luồng O(N) toàn bộ tệp CSS theo chuẩn CSS Syntax Level 3:
      - Tách chú thích `/* ... */`, chuỗi `'...'` / `"..."`, ký tự thoát `\\`,
        và `url(...)` không dấu ngoặc kép để đếm chính xác ngoặc nhọn `{}` theo
        ngăn xếp độ sâu (stack depth) tới từng `(line, col)`.
      - Sinh đồng thời:
          + `comment_free_css`: giữ nguyên chuỗi ký tự để trích xuất `@import`.
          + `code_only_css`: xóa rỗng cả chú thích lẫn nội dung chuỗi/`url(...)`
            (giữ nguyên `\\n`) để dò `transition: all`, `scrollbar-color` và
            `@supports` với 0% dương tính giả.
    """
    n = len(css_text)
    i = 0
    line = 1
    col = 1

    comment_free_chars: list[str] = []
    code_only_chars: list[str] = []

    open_braces = 0
    close_braces = 0
    brace_stack: list[tuple[int, int]] = []
    unexpected_close_braces: list[dict[str, int]] = []
    lexical_errors: list[dict[str, Any]] = []

    def advance_one(ch: str, *, emit_comment_free: str, emit_code_only: str) -> None:
        nonlocal line, col
        comment_free_chars.append(emit_comment_free)
        code_only_chars.append(emit_code_only)
        if ch == "\n":
            line += 1
            col = 1
        else:
            col += 1

    while i < n:
        ch = css_text[i]

        # 1. Chú thích khối CSS /* ... */
        if ch == "/" and i + 1 < n and css_text[i + 1] == "*":
            start_line, start_col = line, col
            advance_one("/", emit_comment_free=" ", emit_code_only=" ")
            advance_one("*", emit_comment_free=" ", emit_code_only=" ")
            i += 2
            closed = False
            while i < n:
                if css_text[i] == "*" and i + 1 < n and css_text[i + 1] == "/":
                    advance_one("*", emit_comment_free=" ", emit_code_only=" ")
                    advance_one("/", emit_comment_free=" ", emit_code_only=" ")
                    i += 2
                    closed = True
                    break
                c_inner = css_text[i]
                mask = "\n" if c_inner == "\n" else " "
                advance_one(c_inner, emit_comment_free=mask, emit_code_only=mask)
                i += 1
            if not closed:
                lexical_errors.append(
                    {
                        "type": "unclosed_comment",
                        "line": start_line,
                        "col": start_col,
                        "message": f"Chú thích CSS '/*' mở tại dòng {start_line}:{start_col} chưa được đóng '*/'.",
                    }
                )
            continue

        # 2. Chuỗi ký tự có dấu ngoặc kép hoặc ngoặc đơn
        if ch in ('"', "'"):
            quote = ch
            start_line, start_col = line, col
            advance_one(quote, emit_comment_free=quote, emit_code_only=quote)
            i += 1
            closed = False
            while i < n:
                c_str = css_text[i]
                if c_str == "\\" and i + 1 < n:
                    nxt = css_text[i + 1]
                    advance_one("\\", emit_comment_free="\\", emit_code_only=" ")
                    advance_one(
                        nxt,
                        emit_comment_free=nxt,
                        emit_code_only="\n" if nxt == "\n" else " ",
                    )
                    i += 2
                    continue
                if c_str == quote:
                    advance_one(quote, emit_comment_free=quote, emit_code_only=quote)
                    i += 1
                    closed = True
                    break
                if c_str == "\n":
                    lexical_errors.append(
                        {
                            "type": "unclosed_string",
                            "line": start_line,
                            "col": start_col,
                            "message": f"Chuỗi CSS ({quote}) mở tại dòng {start_line}:{start_col} bị ngắt dòng khi chưa đóng.",
                        }
                    )
                    advance_one("\n", emit_comment_free="\n", emit_code_only="\n")
                    i += 1
                    closed = True
                    break
                advance_one(c_str, emit_comment_free=c_str, emit_code_only=" ")
                i += 1
            if not closed:
                lexical_errors.append(
                    {
                        "type": "unclosed_string",
                        "line": start_line,
                        "col": start_col,
                        "message": f"Chuỗi CSS ({quote}) mở tại dòng {start_line}:{start_col} chưa được đóng tới cuối tệp.",
                    }
                )
            continue

        # 3. Ký tự thoát ngoài chuỗi (vd: selector `.foo\{bar`)
        if ch == "\\" and i + 1 < n:
            nxt = css_text[i + 1]
            advance_one("\\", emit_comment_free="\\", emit_code_only=" ")
            advance_one(
                nxt,
                emit_comment_free=nxt,
                emit_code_only="\n" if nxt == "\n" else " ",
            )
            i += 2
            continue

        # 4. Token `url(...)` không đặt trong ngoặc đơn/ngoặc kép
        if (
            ch in ("u", "U")
            and i + 4 <= n
            and css_text[i : i + 4].lower() == "url("
            and (i == 0 or not (css_text[i - 1].isalnum() or css_text[i - 1] in ("-", "_")))
        ):
            # Nhìn trước sau `url(` bỏ qua khoảng trắng xem có phải chuỗi có dấu nháy không
            j = i + 4
            while j < n and css_text[j] in (" ", "\t", "\r", "\n"):
                j += 1
            if j < n and css_text[j] not in ('"', "'", ")"):
                for k_char in css_text[i : i + 4]:
                    advance_one(k_char, emit_comment_free=k_char, emit_code_only=k_char)
                i += 4
                while i < n:
                    c_url = css_text[i]
                    if c_url == "\\" and i + 1 < n:
                        nxt = css_text[i + 1]
                        advance_one("\\", emit_comment_free="\\", emit_code_only=" ")
                        advance_one(
                            nxt,
                            emit_comment_free=nxt,
                            emit_code_only="\n" if nxt == "\n" else " ",
                        )
                        i += 2
                        continue
                    if c_url == ")":
                        advance_one(")", emit_comment_free=")", emit_code_only=")")
                        i += 1
                        break
                    mask = "\n" if c_url == "\n" else " "
                    advance_one(c_url, emit_comment_free=c_url, emit_code_only=mask)
                    i += 1
                continue

        # 5. Đếm & đối khớp ngăn xếp ngoặc nhọn `{` và `}`
        if ch == "{":
            open_braces += 1
            brace_stack.append((line, col))
        elif ch == "}":
            close_braces += 1
            if brace_stack:
                brace_stack.pop()
            else:
                unexpected_close_braces.append({"line": line, "col": col})

        advance_one(ch, emit_comment_free=ch, emit_code_only=ch)
        i += 1

    unclosed_open_braces = [
        {"line": ln, "col": cl} for (ln, cl) in brace_stack
    ]
    braces_balanced = (
        open_braces == close_braces
        and not unexpected_close_braces
        and not unclosed_open_braces
        and not lexical_errors
    )

    return {
        "open_braces": open_braces,
        "close_braces": close_braces,
        "braces_balanced": braces_balanced,
        "unexpected_close_braces": unexpected_close_braces,
        "unclosed_open_braces": unclosed_open_braces,
        "lexical_errors": lexical_errors,
        "comment_free_css": "".join(comment_free_chars),
        "code_only_css": "".join(code_only_chars),
    }


def _offset_to_line_col(text: str, offset: int) -> tuple[int, int]:
    line = text.count("\n", 0, offset) + 1
    last_nl = text.rfind("\n", 0, offset)
    col = offset + 1 if last_nl == -1 else offset - last_nl
    return line, col


def find_unguarded_webkit_scrollbars(code_only_css: str) -> list[dict[str, int]]:
    """
    Kiểm tra mọi selector `::-webkit-scrollbar` trong CSS có nằm bên trong khối
    `@supports not (scrollbar-color: ...)` hay không (theo độ sâu ngoặc nhọn `{}`).
    """
    guarded_intervals: list[tuple[int, int]] = []
    n = len(code_only_css)
    for m in CSS_SUPPORTS_NOT_SCROLLBAR_RE.finditer(code_only_css):
        brace_open = code_only_css.find("{", m.start())
        if brace_open == -1:
            continue
        depth = 0
        pos = brace_open
        while pos < n:
            c = code_only_css[pos]
            if c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    guarded_intervals.append((brace_open, pos))
                    break
            pos += 1

    unguarded: list[dict[str, int]] = []
    for wm in CSS_WEBKIT_SCROLLBAR_RE.finditer(code_only_css):
        idx = wm.start()
        in_guard = any(start <= idx <= end for start, end in guarded_intervals)
        if not in_guard:
            ln, cl = _offset_to_line_col(code_only_css, idx)
            unguarded.append({"line": ln, "col": cl})
    return unguarded


def audit_css_file(
    css_path: Path,
    *,
    root_dir: Path,
    directory_group: str,
    resolver: CaseAwarePathResolver,
    strict: bool = False,
) -> dict[str, Any]:
    """Kiểm định 1 tệp CSS trong `ui-system/` hoặc `ui-pages/` theo Mục (2)."""
    rel_css = css_path.relative_to(root_dir).as_posix()
    errors: list[dict[str, Any]] = []
    warnings: list[dict[str, Any]] = []

    try:
        raw_css = css_path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        errors.append(
            {
                "code": "CSS_ENCODING_ERROR",
                "target": rel_css,
                "line": 1,
                "message": f"Tệp CSS không đạt chuẩn mã hóa UTF-8: {exc}",
            }
        )
        raw_css = css_path.read_text(encoding="utf-8", errors="replace")

    raw_lines = raw_css.splitlines()
    line_count = raw_css.count("\n") + 1
    lex = lex_css_views_and_braces(raw_css)

    brace_errors: list[dict[str, Any]] = []
    for lex_err in lex["lexical_errors"]:
        brace_errors.append(lex_err)
        errors.append(
            {
                "code": "CSS_LEXICAL_ERROR",
                "target": rel_css,
                "line": int(lex_err["line"]),
                "message": str(lex_err["message"]),
            }
        )

    for uc in lex["unexpected_close_braces"]:
        msg = f"Dấu đóng ngoặc nhọn '}}' dư thừa tại dòng {uc['line']}:{uc['col']}."
        brace_errors.append({"type": "unexpected_close_brace", **uc, "message": msg})
        errors.append(
            {
                "code": "CSS_BRACE_MISMATCH",
                "target": rel_css,
                "line": int(uc["line"]),
                "message": msg,
            }
        )

    for uo in lex["unclosed_open_braces"]:
        msg = f"Dấu mở ngoặc nhọn '{{' tại dòng {uo['line']}:{uo['col']} chưa được đóng."
        brace_errors.append({"type": "unclosed_open_brace", **uo, "message": msg})
        errors.append(
            {
                "code": "CSS_BRACE_MISMATCH",
                "target": rel_css,
                "line": int(uo["line"]),
                "message": msg,
            }
        )

    # Dò `transition: all` / `transition-property: all` và `transition: scrollbar-color`
    code_only = lex["code_only_css"]
    transition_all_violations: list[dict[str, Any]] = []
    scrollbar_transition_violations: list[dict[str, Any]] = []

    for m in CSS_TRANSITION_DECL_RE.finditer(code_only):
        prop_name = m.group(1)
        prop_value = m.group(2)

        all_match = CSS_KEYWORD_ALL_RE.search(prop_value)
        if all_match is not None:
            abs_pos = m.start(2) + all_match.start()
            ln, cl = _offset_to_line_col(code_only, abs_pos)
            snippet = raw_lines[ln - 1].strip() if 1 <= ln <= len(raw_lines) else prop_value.strip()
            violation = {
                "line": ln,
                "col": cl,
                "property": prop_name,
                "snippet": snippet[:160],
            }
            transition_all_violations.append(violation)
            errors.append(
                {
                    "code": "CSS_TRANSITION_ALL_FORBIDDEN",
                    "target": rel_css,
                    "line": ln,
                    "message": (
                        f"Cấm tuyệt đối dùng '{prop_name}: all' tại dòng {ln}:{cl} "
                        f"(`{snippet[:100]}`). Hãy chỉ định tường minh transform, opacity, "
                        "background-color, border-color, color, box-shadow."
                    ),
                }
            )

        sb_match = CSS_SCROLLBAR_COLOR_PROP_RE.search(prop_value)
        if sb_match is not None:
            abs_pos = m.start(2) + sb_match.start()
            ln, cl = _offset_to_line_col(code_only, abs_pos)
            snippet = raw_lines[ln - 1].strip() if 1 <= ln <= len(raw_lines) else prop_value.strip()
            sb_violation = {
                "line": ln,
                "col": cl,
                "property": prop_name,
                "snippet": snippet[:160],
            }
            scrollbar_transition_violations.append(sb_violation)
            warnings.append(
                {
                    "code": "CSS_SCROLLBAR_COLOR_TRANSITION",
                    "target": rel_css,
                    "line": ln,
                    "message": (
                        f"Không được transition 'scrollbar-color' tại dòng {ln}:{cl} "
                        f"(`{snippet[:100]}`) vì gây lỗi nhấp nháy WebKit."
                    ),
                }
            )

    # Cảnh báo nếu `::-webkit-scrollbar` không nằm trong `@supports not (scrollbar-color: auto)`
    unguarded_scrollbars = find_unguarded_webkit_scrollbars(code_only)
    for item in unguarded_scrollbars:
        warnings.append(
            {
                "code": "CSS_WEBKIT_SCROLLBAR_UNGUARDED",
                "target": rel_css,
                "line": item["line"],
                "message": (
                    f"Selector '::-webkit-scrollbar' tại dòng {item['line']} nên được bọc trong "
                    "'@supports not (scrollbar-color: auto) { ... }'."
                ),
            }
        )

    # Cảnh báo nếu `@import` cục bộ trong CSS trỏ tới tệp chưa tồn tại trên ổ đĩa
    broken_local_imports: list[dict[str, Any]] = []
    comment_free = lex["comment_free_css"]
    for imp in CSS_IMPORT_RULE_RE.finditer(comment_free):
        raw_imp_url = next((g for g in imp.groups() if g is not None), "")
        safe_imp_url = sanitize_url_for_report(raw_imp_url)
        ln, _ = _offset_to_line_col(comment_free, imp.start())
        kind, candidate, _ = classify_and_resolve_asset_url(
            raw_imp_url, base_dir=css_path.parent, root_dir=root_dir
        )
        if kind == "external":
            continue
        if kind != "local" or candidate is None:
            broken_local_imports.append(
                {"line": ln, "import_url": safe_imp_url, "reason": kind}
            )
            warnings.append(
                {
                    "code": "CSS_IMPORT_404",
                    "target": rel_css,
                    "line": ln,
                    "message": f"@import '{safe_imp_url}' không hợp lệ ({kind}).",
                }
            )
            continue
        imp_ok, imp_reason, _ = resolver.verify_local_file(candidate)
        if not imp_ok:
            broken_local_imports.append(
                {"line": ln, "import_url": safe_imp_url, "reason": imp_reason}
            )
            warnings.append(
                {
                    "code": "CSS_IMPORT_404",
                    "target": rel_css,
                    "line": ln,
                    "message": (
                        f"@import '{safe_imp_url}' tại dòng {ln} chưa tồn tại trên ổ đĩa "
                        f"({imp_reason})."
                    ),
                }
            )

    if strict and warnings:
        for w in warnings:
            errors.append(
                {
                    "code": f"STRICT_{w['code']}",
                    "target": w["target"],
                    "line": w["line"],
                    "message": w["message"],
                }
            )

    file_status = "PASS" if not errors else "FAIL"
    return {
        "file": rel_css,
        "directory_group": directory_group,
        "status": file_status,
        "line_count": line_count,
        "open_braces": lex["open_braces"],
        "close_braces": lex["close_braces"],
        "braces_balanced": lex["braces_balanced"],
        "brace_errors": brace_errors,
        "lexical_errors": lex["lexical_errors"],
        "transition_all_count": len(transition_all_violations),
        "transition_all_violations": transition_all_violations,
        "scrollbar_transition_violations": scrollbar_transition_violations,
        "webkit_scrollbar_unguarded": unguarded_scrollbars,
        "broken_local_imports": broken_local_imports,
        "errors": errors,
        "warnings": warnings,
    }


# ---------------------------------------------------------------------------
# ĐIỀU PHỐI KIỂM ĐỊNH TỔNG THỂ & ĐỊNH DẠNG BẢNG KẾT QUẢ TRUY VẾT TỨC THỜI
# ---------------------------------------------------------------------------
def run_enterprise_audit(
    root_dir: Path,
    *,
    strict: bool = False,
    reporter: Optional[BatchProgressReporter] = None,
) -> dict[str, Any]:
    """Thực thi trọn bộ 4 hạng mục kiểm định A50 và tổng hợp báo cáo chuẩn JSON."""
    started_mono = time.monotonic()
    resolved_root = root_dir.resolve()
    resolver = CaseAwarePathResolver(resolved_root)

    expected_core_css = (resolved_root / ENTERPRISE_CORE_CSS_REL).resolve()
    expected_core_js = (resolved_root / ENTERPRISE_CORE_JS_REL).resolve()

    # Thu thập danh sách tệp CSS trong `ui-system/` và `ui-pages/`
    discovered_css: list[tuple[str, Path]] = []
    missing_css_dirs: list[str] = []
    for folder_name in CSS_AUDIT_DIRECTORIES:
        folder_path = resolved_root / folder_name
        if not folder_path.is_dir():
            missing_css_dirs.append(folder_name)
            continue
        for css_file in sorted(folder_path.rglob("*.css")):
            if css_file.is_file():
                discovered_css.append((folder_name, css_file))

    total_units = len(TARGET_HTML_PAGES) + len(discovered_css)
    if reporter is not None:
        reporter.total = total_units
        reporter.emit_start()

    page_reports: list[dict[str, Any]] = []
    css_reports: list[dict[str, Any]] = []
    all_errors: list[dict[str, Any]] = []
    all_warnings: list[dict[str, Any]] = []

    for missing_dir in missing_css_dirs:
        all_errors.append(
            {
                "code": "CSS_DIRECTORY_MISSING",
                "target": missing_dir,
                "line": 1,
                "message": f"Thư mục CSS bắt buộc '{missing_dir}/' không tồn tại trong kho mã nguồn.",
            }
        )

    if not discovered_css and not missing_css_dirs:
        all_errors.append(
            {
                "code": "CSS_FILES_EMPTY",
                "target": "ui-system",
                "line": 1,
                "message": "Không tìm thấy bất kỳ tệp .css nào trong ui-system/ và ui-pages/.",
            }
        )

    # Quét 13 trang HTML
    for idx, rel_page in enumerate(TARGET_HTML_PAGES):
        page_res = audit_html_page(
            rel_page,
            root_dir=resolved_root,
            resolver=resolver,
            expected_core_css=expected_core_css,
            expected_core_js=expected_core_js,
            strict=strict,
        )
        page_reports.append(page_res)
        all_errors.extend(page_res["errors"])
        all_warnings.extend(page_res["warnings"])

        if reporter is not None:
            first_err = page_res["errors"][0]["code"] if page_res["errors"] else ""
            reporter.record_outcome(
                item_id=rel_page,
                kind="html",
                ok=(page_res["status"] == "PASS"),
                failure_reason=f"{len(page_res['errors'])}_errors:{first_err}",
                force_progress=(idx == len(TARGET_HTML_PAGES) - 1),
            )

    # Quét toàn bộ tệp CSS trong `ui-system/` và `ui-pages/`
    for idx, (group_name, css_path) in enumerate(discovered_css):
        css_res = audit_css_file(
            css_path,
            root_dir=resolved_root,
            directory_group=group_name,
            resolver=resolver,
            strict=strict,
        )
        css_reports.append(css_res)
        all_errors.extend(css_res["errors"])
        all_warnings.extend(css_res["warnings"])

        if reporter is not None:
            first_err = css_res["errors"][0]["code"] if css_res["errors"] else ""
            reporter.record_outcome(
                item_id=css_res["file"],
                kind="css",
                ok=(css_res["status"] == "PASS"),
                failure_reason=f"{len(css_res['errors'])}_errors:{first_err}",
                force_progress=(idx == len(discovered_css) - 1),
            )

    # Tổng hợp các chỉ số kiểm định
    html_found = sum(1 for p in page_reports if p["exists"])
    html_passed = sum(1 for p in page_reports if p["status"] == "PASS")
    html_failed = len(page_reports) - html_passed

    local_assets_checked = sum(p["local_assets_total"] for p in page_reports)
    local_assets_404 = sum(len(p["missing_assets_404"]) for p in page_reports)
    external_assets_skipped = sum(p["external_assets_skipped"] for p in page_reports)

    meta_ok_count = sum(1 for p in page_reports if p["meta_color_scheme"]["valid"])
    core_css_ok_count = sum(
        1
        for p in page_reports
        if p["enterprise_core_css"]["linked"] and p["enterprise_core_css"]["resolved_exists"]
    )
    core_js_ok_count = sum(
        1
        for p in page_reports
        if p["enterprise_core_js"]["linked"] and p["enterprise_core_js"]["resolved_exists"]
    )

    css_checked = len(css_reports)
    css_passed = sum(1 for c in css_reports if c["status"] == "PASS")
    css_failed = css_checked - css_passed
    css_unbalanced_count = sum(1 for c in css_reports if not c["braces_balanced"])
    css_transition_all_total = sum(c["transition_all_count"] for c in css_reports)

    check_1_pass = (html_found == len(TARGET_HTML_PAGES)) and (local_assets_404 == 0)
    check_2_pass = (
        not missing_css_dirs
        and css_checked > 0
        and css_unbalanced_count == 0
        and css_transition_all_total == 0
    )
    check_3_pass = (
        html_found == len(TARGET_HTML_PAGES)
        and meta_ok_count == len(TARGET_HTML_PAGES)
        and core_css_ok_count == len(TARGET_HTML_PAGES)
        and core_js_ok_count == len(TARGET_HTML_PAGES)
    )

    overall_status = (
        "PASS"
        if (check_1_pass and check_2_pass and check_3_pass and len(all_errors) == 0)
        else "FAIL"
    )
    elapsed_ms = round((time.monotonic() - started_mono) * 1000.0, 2)

    return {
        "schema_version": SCHEMA_VERSION,
        "tool": "tools/enterprise_ui_audit.py",
        "agent_metadata": {
            "agent_id": AGENT_ID,
            "muc_chinh": MUC_CHINH,
            "lead_id": LEAD_ID,
            "task_range": TASK_RANGE,
        },
        "generated_at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
        "elapsed_ms": elapsed_ms,
        "root_dir": resolved_root.as_posix(),
        "strict_mode": strict,
        "overall_status": overall_status,
        "summary": {
            "html_pages_expected": len(TARGET_HTML_PAGES),
            "html_pages_found": html_found,
            "html_pages_passed": html_passed,
            "html_pages_failed": html_failed,
            "local_assets_checked": local_assets_checked,
            "local_assets_missing_404": local_assets_404,
            "external_assets_skipped": external_assets_skipped,
            "pages_with_color_scheme_meta": meta_ok_count,
            "pages_with_enterprise_core_css": core_css_ok_count,
            "pages_with_enterprise_core_js": core_js_ok_count,
            "css_files_checked": css_checked,
            "css_files_passed": css_passed,
            "css_files_failed": css_failed,
            "css_unbalanced_brace_files": css_unbalanced_count,
            "css_transition_all_violations": css_transition_all_total,
            "total_errors": len(all_errors),
            "total_warnings": len(all_warnings),
        },
        "checks": {
            "check_1_local_assets_zero_404": {
                "status": "PASS" if check_1_pass else "FAIL",
                "pages_found": html_found,
                "pages_expected": len(TARGET_HTML_PAGES),
                "local_assets_checked": local_assets_checked,
                "missing_404_count": local_assets_404,
            },
            "check_2_css_braces_and_zero_transition_all": {
                "status": "PASS" if check_2_pass else "FAIL",
                "directories": list(CSS_AUDIT_DIRECTORIES),
                "missing_directories": missing_css_dirs,
                "css_files_checked": css_checked,
                "unbalanced_brace_files": css_unbalanced_count,
                "transition_all_violations": css_transition_all_total,
            },
            "check_3_enterprise_head_contract_13_pages": {
                "status": "PASS" if check_3_pass else "FAIL",
                "pages_expected": len(TARGET_HTML_PAGES),
                "meta_color_scheme_ok": meta_ok_count,
                "enterprise_core_css_ok": core_css_ok_count,
                "enterprise_core_js_ok": core_js_ok_count,
            },
        },
        "pages": page_reports,
        "css_audit": {
            "directories_scanned": list(CSS_AUDIT_DIRECTORIES),
            "missing_directories": missing_css_dirs,
            "files": css_reports,
        },
        "errors": all_errors,
        "warnings": all_warnings,
    }


def format_audit_tables(report: dict[str, Any], *, report_output_path: Optional[Path]) -> str:
    """Định dạng bảng kết quả rõ ràng từng trang & từng tệp CSS để truy vết lỗi tức thời."""
    lines: list[str] = []
    sep_heavy = "=" * 108
    sep_light = "-" * 108

    lines.append(sep_heavy)
    lines.append(
        f"DẤU CHÂN LỊCH SỬ — ENTERPRISE UI AUDIT REPORT "
        f"[{AGENT_ID} · Mục Chính {MUC_CHINH} · {LEAD_ID} · {TASK_RANGE}]"
    )
    lines.append(
        f"Thời điểm: {report['generated_at']} | Thư mục gốc: {report['root_dir']} "
        f"| Thời gian quét: {report['elapsed_ms']:.2f} ms"
    )
    lines.append(sep_heavy)
    lines.append("")

    # BẢNG 1: 13 TRANG HTML
    lines.append("1. BẢNG KIỂM ĐỊNH 13 TRANG HTML (LOCAL ASSETS 404 & ENTERPRISE HEAD CONTRACT)")
    lines.append(sep_light)
    header_html = (
        f"{'#':>2} | {'Trang HTML':<30} | {'Local OK/Tổng':>13} | {'404':>4} | "
        f"{'color-scheme':^12} | {'core.css':^10} | {'core.js':^10} | {'Kết quả':^7}"
    )
    lines.append(header_html)
    lines.append(sep_light)

    for idx, p in enumerate(report["pages"], 1):
        if not p["exists"]:
            lines.append(
                f"{idx:02d} | {p['page']:<30} | {'MISSING FILE':>13} | {'-':>4} | "
                f"{'MISSING':^12} | {'MISSING':^10} | {'MISSING':^10} | {'FAIL':^7}"
            )
            continue

        total_loc = p["local_assets_total"]
        miss_cnt = len(p["missing_assets_404"])
        ok_loc = total_loc - miss_cnt
        loc_cell = f"{ok_loc}/{total_loc}"
        meta_cell = "OK" if p["meta_color_scheme"]["valid"] else "MISSING"
        css_cell = (
            "OK"
            if (p["enterprise_core_css"]["linked"] and p["enterprise_core_css"]["resolved_exists"])
            else "MISSING"
        )
        js_cell = (
            "OK"
            if (p["enterprise_core_js"]["linked"] and p["enterprise_core_js"]["resolved_exists"])
            else "MISSING"
        )
        lines.append(
            f"{idx:02d} | {p['page']:<30} | {loc_cell:>13} | {miss_cnt:>4} | "
            f"{meta_cell:^12} | {css_cell:^10} | {js_cell:^10} | {p['status']:^7}"
        )

    lines.append(sep_light)
    s = report["summary"]
    lines.append(
        f"Tổng hợp HTML: {s['html_pages_passed']}/{s['html_pages_expected']} trang PASS | "
        f"Local assets: {s['local_assets_checked'] - s['local_assets_missing_404']}/{s['local_assets_checked']} OK "
        f"(404: {s['local_assets_missing_404']}, ngoại tuyến bỏ qua: {s['external_assets_skipped']}) | "
        f"color-scheme: {s['pages_with_color_scheme_meta']}/13 | "
        f"core.css: {s['pages_with_enterprise_core_css']}/13 | "
        f"core.js: {s['pages_with_enterprise_core_js']}/13"
    )
    lines.append("")

    # BẢNG 2: HỆ THỐNG CSS (`ui-system/` & `ui-pages/`)
    lines.append("2. BẢNG KIỂM ĐỊNH TỆP CSS MỚI (`ui-system/` & `ui-pages/` — CÂN BẰNG `{}` & CẤM `transition: all`)")
    lines.append(sep_light)
    header_css = (
        f"{'#':>2} | {'Tệp CSS':<44} | {'Dòng':>6} | {'Ngoặc {} (Mở/Đóng)':>18} | "
        f"{'transition:all':>14} | {'Warn':>4} | {'Kết quả':^7}"
    )
    lines.append(header_css)
    lines.append(sep_light)

    css_files = report["css_audit"]["files"]
    if not css_files:
        lines.append("   (Không tìm thấy tệp CSS nào trong ui-system/ và ui-pages/)")
    else:
        for idx, c in enumerate(css_files, 1):
            brace_tag = "OK" if c["braces_balanced"] else "ERR"
            brace_cell = f"{c['open_braces']}/{c['close_braces']} {brace_tag}"
            warn_cnt = len(c["warnings"])
            lines.append(
                f"{idx:02d} | {c['file']:<44} | {c['line_count']:>6} | {brace_cell:>18} | "
                f"{c['transition_all_count']:>14} | {warn_cnt:>4} | {c['status']:^7}"
            )

    lines.append(sep_light)
    lines.append(
        f"Tổng hợp CSS : {s['css_files_passed']}/{s['css_files_checked']} tệp PASS | "
        f"Lệch ngoặc {{}}: {s['css_unbalanced_brace_files']} tệp | "
        f"Vi phạm transition:all: {s['css_transition_all_violations']} lỗi"
    )
    lines.append("")

    # BẢNG 3: TRUY VẾT LỖI TỨC THỜI (INSTANT FAULT TRACE)
    lines.append("3. DANH SÁCH TRUY VẾT LỖI TỨC THỜI (INSTANT FAULT TRACE)")
    lines.append(sep_light)
    if not report["errors"]:
        lines.append("  [0 LỖI] Toàn bộ 13 trang HTML và toàn bộ tệp CSS đạt chuẩn kiểm định Enterprise 100%.")
    else:
        for idx, err in enumerate(report["errors"], 1):
            lines.append(
                f"  [ERR #{idx:02d}] [{err['code']}] {err['target']}:L{err['line']} -> {err['message']}"
            )

    if report["warnings"]:
        lines.append("")
        lines.append(f"  Ghi chú / Cảnh báo kỹ thuật ({len(report['warnings'])} mục):")
        for idx, warn in enumerate(report["warnings"], 1):
            lines.append(
                f"    [WARN #{idx:02d}] [{warn['code']}] {warn['target']}:L{warn['line']} -> {warn['message']}"
            )

    lines.append("")
    lines.append(sep_heavy)
    chk = report["checks"]
    lines.append(
        f"CỔNG KIỂM ĐỊNH: "
        f"[Mục 1 - Local Assets 0x404: {chk['check_1_local_assets_zero_404']['status']}] | "
        f"[Mục 2 - CSS Braces & No transition:all: {chk['check_2_css_braces_and_zero_transition_all']['status']}] | "
        f"[Mục 3 - Enterprise Head 13 trang: {chk['check_3_enterprise_head_contract_13_pages']['status']}]"
    )
    if report_output_path is not None:
        lines.append(f"BÁO CÁO JSON  : {report_output_path.as_posix()}")
    else:
        lines.append("BÁO CÁO JSON  : (Chế độ --no-write, không ghi tệp ra đĩa)")
    lines.append(
        f"KẾT LUẬN CHUNG: {report['overall_status']} "
        f"(Tổng lỗi: {s['total_errors']} | Cảnh báo: {s['total_warnings']})"
    )
    lines.append(sep_heavy)
    return "\n".join(lines)


def write_json_report_atomic(output_path: Path, report: dict[str, Any]) -> None:
    """Ghi báo cáo JSON UTF-8 an toàn ra ổ đĩa (tạo thư mục cha nếu cần)."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    temp_path = output_path.with_name(f".{output_path.name}.{os.getpid()}.tmp")
    try:
        temp_path.write_text(serialized, encoding="utf-8")
        os.replace(temp_path, output_path)
    finally:
        if temp_path.exists():
            try:
                temp_path.unlink()
            except OSError:
                pass


# ---------------------------------------------------------------------------
# GIAO DIỆN DÒNG LỆNH CLI (ENTRYPOINT CHUẨN PYTHON)
# ---------------------------------------------------------------------------
def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="enterprise_ui_audit.py",
        description=(
            "Công cụ kiểm định tự động toàn diện 13 trang HTML và hệ thống CSS "
            "Enterprise Heritage Design System (A50 · T1030-T1050)."
        ),
    )
    parser.add_argument(
        "--root",
        type=str,
        default=None,
        help="Đường dẫn thư mục gốc của kho mã nguồn (mặc định: tự suy ra từ vị trí tools/).",
    )
    parser.add_argument(
        "--output",
        type=str,
        default=None,
        help=f"Đường dẫn tệp báo cáo JSON đầu ra (mặc định: <root>/{DEFAULT_REPORT_REL}).",
    )
    parser.add_argument(
        "--no-write",
        action="store_true",
        help="Chỉ in bảng kiểm định, không ghi tệp JSON xuống ổ đĩa.",
    )
    parser.add_argument(
        "--json-stdout",
        action="store_true",
        help="In trực tiếp đối tượng JSON ra stdout thay cho bảng văn bản.",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Nâng mọi cảnh báo kỹ thuật (@import thiếu, scrollbar-color transition, ...) thành lỗi.",
    )
    parser.add_argument(
        "--warn-only",
        "--exit-zero",
        dest="warn_only",
        action="store_true",
        help="Luôn trả mã thoát 0 kể cả khi phát hiện lỗi (phục vụ chụp ảnh hiện trạng trước tích hợp).",
    )
    parser.add_argument(
        "--quiet-progress",
        action="store_true",
        help="Tắt luồng thông báo tiến độ [AUDIT ...] trên stderr.",
    )
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    configure_utf8_streams()
    args = build_arg_parser().parse_args(argv)

    default_root = Path(__file__).resolve().parents[1]
    root_dir = Path(args.root).resolve() if args.root else default_root

    if args.no_write:
        output_path: Optional[Path] = None
    elif args.output:
        output_path = Path(args.output).resolve()
    else:
        output_path = (root_dir / DEFAULT_REPORT_REL).resolve()

    reporter = BatchProgressReporter(total=0, enabled=(not args.quiet_progress))
    try:
        report = run_enterprise_audit(
            root_dir,
            strict=bool(args.strict),
            reporter=reporter,
        )

        if output_path is not None:
            report["report_file"] = output_path.as_posix()
            write_json_report_atomic(output_path, report)
        else:
            report["report_file"] = None

        if args.json_stdout:
            print(json.dumps(report, ensure_ascii=False, indent=2), flush=True)
        else:
            print(format_audit_tables(report, report_output_path=output_path), flush=True)

        passed = report["overall_status"] == "PASS"
        exit_code = 0 if (passed or args.warn_only) else 1
        outcome = (
            "completed"
            if passed
            else ("partial" if report["summary"]["html_pages_passed"] > 0 or report["summary"]["css_files_passed"] > 0 else "failed")
        )
        reporter.emit_summary(
            outcome=outcome,
            overall_status=report["overall_status"],
            exit_code=exit_code,
        )
        return exit_code

    except KeyboardInterrupt:
        reporter.emit_summary(
            outcome="cancelled",
            overall_status="CANCELLED",
            exit_code=130,
        )
        return 130
    except Exception as exc:
        print(
            f"[AUDIT FATAL] Không thể hoàn tất kiểm định hoặc ghi báo cáo: {exc}",
            file=sys.stderr,
            flush=True,
        )
        reporter.emit_summary(
            outcome="failed",
            overall_status="ERROR",
            exit_code=2,
        )
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
