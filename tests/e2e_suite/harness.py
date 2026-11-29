"""Offline-first Playwright + ephemeral HTTP Range server harness and Python bundle/schema helpers."""

from __future__ import annotations

import json
import mimetypes
import os
import re
import threading
import time
import urllib.parse
from dataclasses import dataclass, field
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from playwright.sync_api import Browser, BrowserContext, ConsoleMessage, Frame, Page, Playwright, Request, Response, Route, sync_playwright


ROOT = Path(__file__).resolve().parents[2]
KHO_TAI_LIEU_DIR = Path(r"C:\Users\THIEN CHI\Desktop\kho tài liệu")

AUDITED_HTML_PAGES: tuple[str, ...] = (
    "index.html",
    "dang-nhap.html",
    "trang-chinh.html",
    "tang-thu-cac.html",
    "thao-truong.html",
    "quan-anh-hoi.html",
    "video-phat.html",
)

ALLOWED_R4_SOURCE_TYPES: frozenset[str] = frozenset(
    {
        "local_reference",
        "exam_passage",
        "curriculum_standard",
        "legal_statute",
        "scientific_principle",
        "textbook_verbatim",
        "primary_document",
    }
)

PLACEHOLDER_QUOTES: frozenset[str] = frozenset({"", "...", "n/a", "tbd", "none", "null", "todo"})

EXOTIC_MOJIBAKE_RE = re.compile(
    r"[\u0600-\u06FF\u0900-\u097F\u0E00-\u0E7F\u1000-\u109F\u0590-\u05FF]"
)

STRAY_LOCK_SUFFIXES = (".lock", ".tmp", ".lck", ".bak", "-journal")


def _ensure_mimetypes() -> None:
    extra = {
        ".woff2": "font/woff2",
        ".woff": "font/woff",
        ".ttf": "font/ttf",
        ".otf": "font/otf",
        ".svg": "image/svg+xml",
        ".webp": "image/webp",
        ".mp4": "video/mp4",
        ".mp3": "audio/mpeg",
        ".json": "application/json; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
    }
    for ext, mime in extra.items():
        mimetypes.add_type(mime, ext)


_ensure_mimetypes()


class RangeQuietHandler(SimpleHTTPRequestHandler):
    """Static handler with HTTP 206 Partial Content byte-range support and quiet logging."""

    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        pass

    def copyfile(self, source: Any, outputfile: Any) -> None:
        try:
            super().copyfile(source, outputfile)
        except (ConnectionResetError, BrokenPipeError, OSError):
            pass

    def end_headers(self) -> None:
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self) -> Any:
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()

        ctype = self.guess_type(path)
        try:
            f = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        try:
            fs = os.fstat(f.fileno())
            size = fs.st_size
            range_header = self.headers.get("Range")
            if range_header and range_header.startswith("bytes="):
                spec = range_header[6:].split(",", 1)[0].strip()
                m = re.fullmatch(r"(\d*)-(\d*)", spec)
                if not m or (m.group(1) == "" and m.group(2) == ""):
                    f.close()
                    self.send_error(416, "Requested Range Not Satisfiable")
                    return None
                if m.group(1) == "":
                    suffix = int(m.group(2))
                    start = max(0, size - suffix)
                    end = size - 1
                else:
                    start = int(m.group(1))
                    end = int(m.group(2)) if m.group(2) else size - 1
                if start >= size or start > end:
                    f.close()
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return None
                end = min(end, size - 1)
                length = end - start + 1
                f.seek(start)
                self.send_response(206)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
                self.send_header("Content-Length", str(length))
                self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
                self.end_headers()
                return _RangeSliceReader(f, length)

            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(size))
            self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
            self.end_headers()
            return f
        except Exception:
            f.close()
            raise


class _RangeSliceReader:
    def __init__(self, raw: Any, remaining: int) -> None:
        self._raw = raw
        self._remaining = remaining

    def read(self, amt: int = 65536) -> bytes:
        if self._remaining <= 0:
            return b""
        chunk = self._raw.read(min(amt, self._remaining))
        self._remaining -= len(chunk)
        return chunk

    def close(self) -> None:
        self._raw.close()


class _QuietThreadingHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request: Any, client_address: Any) -> None:
        pass


class LocalRepoServer:
    """Ephemeral 127.0.0.1:0 HTTP server serving the repository root."""

    def __init__(self, root: Path = ROOT) -> None:
        self.root = root
        self._httpd: _QuietThreadingHTTPServer | None = None
        self._thread: threading.Thread | None = None
        self.port: int = 0

    @property
    def base_url(self) -> str:
        return f"http://127.0.0.1:{self.port}"

    def start(self) -> "LocalRepoServer":
        handler = partial(RangeQuietHandler, directory=str(self.root))
        self._httpd = _QuietThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = int(self._httpd.server_address[1])
        self._thread = threading.Thread(target=self._httpd.serve_forever, daemon=True)
        self._thread.start()
        return self

    def stop(self) -> None:
        if self._httpd is not None:
            self._httpd.shutdown()
            self._httpd.server_close()
            self._httpd = None

    def __enter__(self) -> "LocalRepoServer":
        return self.start()

    def __exit__(self, *args: Any) -> None:
        self.stop()


@dataclass
class PageTelemetry:
    page_label: str
    pageerrors: list[str] = field(default_factory=list)
    console_errors: list[str] = field(default_factory=list)
    suppressed_external_console_errors: list[str] = field(default_factory=list)
    optional_media_fallbacks: list[str] = field(default_factory=list)
    local_http_errors: list[dict[str, Any]] = field(default_factory=list)
    local_request_failed: list[dict[str, Any]] = field(default_factory=list)
    blocked_external_requests: list[str] = field(default_factory=list)

    def assert_clean(self) -> None:
        assert not self.pageerrors, f"[{self.page_label}] Uncaught pageerror(s): {self.pageerrors}"
        assert not self.console_errors, f"[{self.page_label}] Console error(s): {self.console_errors}"
        assert not self.local_http_errors, f"[{self.page_label}] Local HTTP >=400: {self.local_http_errors}"
        assert not self.local_request_failed, f"[{self.page_label}] Local requestfailed: {self.local_request_failed}"


def is_local_url(url: str, server_port: int) -> bool:
    if url.startswith(("data:", "blob:", "about:", "javascript:")):
        return True
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "http":
        return False
    host = (parsed.hostname or "").lower()
    if host not in ("127.0.0.1", "localhost"):
        return False
    return parsed.port == server_port


def _find_chrome_executable() -> str | None:
    candidates = [
        Path(os.environ.get("PROGRAMFILES", r"C:\Program Files")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("LOCALAPPDATA", "")) / "Google/Chrome/Application/chrome.exe",
    ]
    for p in candidates:
        if p and p.is_file():
            return str(p)
    return None


class OfflineBrowserHarness:
    """Manages Playwright browser lifecycle, offline route blocking, and per-page telemetry."""

    def __init__(self, server: LocalRepoServer, browser_kind: str = "chromium") -> None:
        self.server = server
        self.browser_kind = browser_kind
        self._pw: Playwright | None = None
        self._browser: Browser | None = None

    def start(self) -> "OfflineBrowserHarness":
        self._pw = sync_playwright().start()
        launch_kwargs: dict[str, Any] = {
            "headless": True,
            "args": ["--enable-unsafe-swiftshader", "--disable-gpu-sandbox"],
        }
        if self.browser_kind == "chrome":
            chrome_path = _find_chrome_executable()
            if chrome_path:
                launch_kwargs["executable_path"] = chrome_path
            else:
                launch_kwargs["channel"] = "chrome"
        self._browser = self._pw.chromium.launch(**launch_kwargs)
        return self

    def stop(self) -> None:
        if self._browser is not None:
            self._browser.close()
            self._browser = None
        if self._pw is not None:
            self._pw.stop()
            self._pw = None

    def __enter__(self) -> "OfflineBrowserHarness":
        return self.start()

    def __exit__(self, *args: Any) -> None:
        self.stop()

    def new_context(
        self,
        *,
        width: int = 1365,
        height: int = 900,
        has_touch: bool = False,
        extra_init_script: str | None = None,
    ) -> BrowserContext:
        assert self._browser is not None
        ctx = self._browser.new_context(
            viewport={"width": width, "height": height},
            has_touch=has_touch,
            device_scale_factor=1,
            accept_downloads=True,
        )
        ctx.set_default_navigation_timeout(120000)
        init_js = """
        (() => {
            window.__printCalledCount = 0;
            window.print = function() { window.__printCalledCount++; };
            try {
                if (localStorage.getItem('giongDocBat') === null) {
                    localStorage.setItem('giongDocBat', 'false');
                }
            } catch (_) {}
        })();
        """
        if extra_init_script:
            init_js += "\n" + extra_init_script
        ctx.add_init_script(init_js)

        blocked_log: list[str] = []

        def _offline_route(route: Route) -> None:
            url = route.request.url
            if is_local_url(url, self.server.port):
                route.continue_()
            else:
                blocked_log.append(url)
                route.abort("failed")

        ctx.route("**/*", _offline_route)
        setattr(ctx, "_blocked_external_requests", blocked_log)
        return ctx

    def attach_telemetry(self, page: Page, context: BrowserContext, label: str) -> PageTelemetry:
        tel = PageTelemetry(page_label=label)
        blocked_ref: list[str] = getattr(context, "_blocked_external_requests", [])
        tel.blocked_external_requests = blocked_ref

        def on_pageerror(err: Exception) -> None:
            tel.pageerrors.append(str(err))

        def on_console(msg: ConsoleMessage) -> None:
            if msg.type != "error":
                return
            loc_url = ""
            try:
                loc_url = (msg.location or {}).get("url", "") or ""
            except Exception:
                loc_url = ""
            text = msg.text or ""
            is_local_loc = bool(loc_url) and is_local_url(loc_url, self.server.port)
            is_external_loc = (not is_local_loc) and loc_url.startswith(("http://", "https://"))
            is_optional_hero_404 = (
                "404" in text
                and tel.page_label.startswith("index.html")
                and ("hero-loop.mp4" in text or "hero-loop.mp4" in loc_url)
            )
            is_network_abort_msg = (
                ("Failed to load resource" in text or "ERR_FAILED" in text or "Failed to fetch" in text)
                and "127.0.0.1" not in text
                and "localhost" not in text
                and not is_local_loc
                and "status of 4" not in text
                and "status of 5" not in text
                and len(blocked_ref) > 0
            )
            if is_optional_hero_404:
                tel.optional_media_fallbacks.append(text)
            elif is_external_loc or is_network_abort_msg:
                tel.suppressed_external_console_errors.append(f"{text} ({loc_url})")
            else:
                tel.console_errors.append(f"{text} ({loc_url})" if loc_url else text)

        def on_response(resp: Response) -> None:
            if is_local_url(resp.url, self.server.port) and resp.status >= 400:
                # index.html intentionally falls back to #hero-animated-canvas when optional hero-loop.mp4 is absent
                if resp.status == 404 and resp.url.endswith("/hero-loop.mp4") and tel.page_label.startswith("index.html"):
                    tel.optional_media_fallbacks.append(f"404:{resp.url}")
                    return
                tel.local_http_errors.append({"url": resp.url, "status": resp.status})

        def on_requestfailed(req: Request) -> None:
            if is_local_url(req.url, self.server.port):
                failure = req.failure or "failed"
                # Media elements canceled on navigation are benign if aborted by browser
                if "ERR_ABORTED" in str(failure) and req.resource_type in ("media", "audio", "video"):
                    return
                tel.local_request_failed.append({"url": req.url, "resource_type": req.resource_type, "failure": failure})

        page.on("pageerror", on_pageerror)
        page.on("console", on_console)
        page.on("response", on_response)
        page.on("requestfailed", on_requestfailed)
        return tel

    def open_page(
        self,
        context: BrowserContext,
        path_with_query: str,
        *,
        wait_enterprise: bool = True,
        settle_ms: int = 350,
        timeout_ms: int = 120000,
    ) -> tuple[Page, PageTelemetry]:
        page = context.new_page()
        tel = self.attach_telemetry(page, context, path_with_query)
        url = f"{self.server.base_url}/{path_with_query.lstrip('/')}"
        page.goto(url, wait_until="load", timeout=timeout_ms)
        if wait_enterprise:
            page.wait_for_function(
                "() => document.documentElement.getAttribute('data-dcls-enterprise') === 'ready'",
                timeout=20000,
            )
        if settle_ms > 0:
            page.wait_for_timeout(settle_ms)
        return page, tel


def get_active_nav_scope(page: Page, expected_path_part: str, timeout_ms: int = 30000) -> Page | Frame:
    """Resolve active navigation target (top-level Page or SiteMusic #site-nav-frame Frame)."""
    page.wait_for_function(
        """(part) => {
            if (!window.location.href.includes(part)) return false;
            const frame = document.getElementById('site-nav-frame');
            if (frame && getComputedStyle(frame).display !== 'none') {
                const src = frame.getAttribute('src') || frame.src || '';
                if (!src.includes(part)) return false;
                try {
                    const doc = frame.contentDocument;
                    if (!doc) return false;
                    const chref = (frame.contentWindow && frame.contentWindow.location && frame.contentWindow.location.href) || '';
                    if (!chref.includes(part)) return false;
                    return doc.readyState === 'complete'
                        && !!doc.documentElement
                        && doc.documentElement.getAttribute('data-dcls-enterprise') === 'ready';
                } catch (_) {
                    return false;
                }
            }
            return document.readyState === 'complete'
                && !!document.documentElement
                && document.documentElement.getAttribute('data-dcls-enterprise') === 'ready';
        }""",
        arg=expected_path_part,
        timeout=timeout_ms,
    )
    is_iframe = page.evaluate(
        """() => {
            const f = document.getElementById('site-nav-frame');
            return !!(f && getComputedStyle(f).display !== 'none');
        }"""
    )
    if is_iframe:
        frame_el = page.locator("#site-nav-frame").element_handle()
        if frame_el is not None:
            frame = frame_el.content_frame()
            if frame is not None:
                return frame
    return page


def audit_local_images(page: Page | Frame, *, include_hidden_lazy: bool = False) -> dict[str, Any]:
    """Verify all local <img> tags in DOM load with naturalWidth > 0 (scrolls visible lazy images into view)."""
    return page.evaluate(
        """async ({ includeHiddenLazy }) => {
            const imgs = [...document.querySelectorAll('img')];
            const origX = window.scrollX;
            const origY = window.scrollY;
            let didScroll = false;
            const broken = [];
            let checked = 0;
            let skippedExternal = 0;
            let skippedLazyNotLoaded = 0;
            for (const img of imgs) {
                const rawSrc = img.getAttribute('src') || '';
                const curSrc = img.currentSrc || img.src || '';
                if (!rawSrc || rawSrc.startsWith('data:') || rawSrc.startsWith('blob:')) continue;
                if (/^https?:\\/\\//i.test(rawSrc) && !rawSrc.includes('127.0.0.1') && !rawSrc.includes('localhost')) {
                    skippedExternal++;
                    continue;
                }
                if (/^https?:\\/\\//i.test(curSrc) && !curSrc.includes('127.0.0.1') && !curSrc.includes('localhost')) {
                    skippedExternal++;
                    continue;
                }
                const cs = getComputedStyle(img);
                let isHiddenLayout = false;
                let cur = img;
                while (cur && cur.nodeType === 1) {
                    const curCs = cur === img ? cs : getComputedStyle(cur);
                    if (cur.hidden || curCs.display === 'none' || curCs.visibility === 'hidden') {
                        isHiddenLayout = true;
                        break;
                    }
                    cur = cur.parentElement;
                }
                if (!img.complete && img.loading === 'lazy') {
                    if (isHiddenLayout) {
                        if (!includeHiddenLazy) {
                            skippedLazyNotLoaded++;
                            continue;
                        }
                    } else {
                        img.scrollIntoView({ block: 'center', behavior: 'instant' });
                        didScroll = true;
                    }
                }
                if (!img.complete) {
                    const deadline = Date.now() + 5000;
                    await new Promise(resolve => {
                        let done = false;
                        const finish = () => {
                            if (done) return;
                            done = true;
                            resolve();
                        };
                        img.addEventListener('load', finish, { once: true });
                        img.addEventListener('error', finish, { once: true });
                        const poll = () => {
                            if (done) return;
                            if (img.complete || Date.now() >= deadline) {
                                finish();
                            } else {
                                setTimeout(poll, 50);
                            }
                        };
                        setTimeout(poll, 50);
                    });
                }
                checked++;
                if (!img.complete || img.naturalWidth === 0) {
                    broken.push({ src: rawSrc, complete: img.complete, naturalWidth: img.naturalWidth });
                }
            }
            if (didScroll) {
                window.scrollTo(origX, origY);
            }
            return { totalImgs: imgs.length, checked, skippedExternal, skippedLazyNotLoaded, broken };
        }""",
        {"includeHiddenLazy": include_hidden_lazy},
    )


def check_viewport_overflow(page: Page | Frame, tolerance_px: int = 2) -> dict[str, Any]:
    return page.evaluate(
        """(tol) => {
            const sw = document.documentElement.scrollWidth;
            const iw = window.innerWidth;
            return { scrollWidth: sw, innerWidth: iw, overflow: sw > iw + tol };
        }""",
        tolerance_px,
    )


def load_js_json_var(file_path: Path, marker: str) -> Any:
    """Safely extract RFC-8259 JSON payload following `marker` via json.JSONDecoder().raw_decode()."""
    text = file_path.read_text(encoding="utf-8")
    idx = text.index(marker) + len(marker)
    while idx < len(text) and text[idx] in " \t\r\n=":
        idx += 1
    obj, _ = json.JSONDecoder().raw_decode(text, idx)
    return obj


def load_inline_exams_from_html(html_path: Path = ROOT / "thao-truong.html") -> list[dict[str, Any]]:
    return load_js_json_var(html_path, "const EXAMS_DATA =")


def check_katex_balance(text: str) -> list[str]:
    """Check balanced unescaped $$ and $ math delimiters in a string."""
    if not text or "$" not in text:
        return []
    errors: list[str] = []
    # Strip escaped \$ (even count of preceding backslashes leaves $ unescaped, odd count escapes $)
    cleaned = re.sub(r"(?<!\\)(?:\\\\)*\\\$", lambda m: m.group(0)[:-2], text)
    # Count $$ occurrences
    dd_matches = [m.start() for m in re.finditer(r"\$\$", cleaned)]
    if len(dd_matches) % 2 != 0:
        errors.append(f"unbalanced_display_math_dd(count={len(dd_matches)})")
    # Remove $$ pairs to count inline $ delimiters
    no_dd = cleaned.replace("$$", "")
    # Ignore obvious currency like $100 or $50.00? In STEM/VN curriculum, unescaped $ precedes math or closes math
    single_count = no_dd.count("$")
    if single_count % 2 != 0:
        errors.append(f"unbalanced_inline_math_dollar(count={single_count})")
    return errors


def _validate_citation_list(cits: Any, ctx: str) -> list[str]:
    issues: list[str] = []
    if not isinstance(cits, list) or len(cits) < 1:
        issues.append(f"{ctx}: missing_evidence_citations")
        return issues
    for ci, cit in enumerate(cits):
        if not isinstance(cit, dict):
            issues.append(f"{ctx}: citation[{ci}]_not_dict")
            continue
        st = str(cit.get("source_type") or "").strip()
        sn = str(cit.get("source_name") or "").strip()
        vq = str(cit.get("verbatim_quote") or "").strip()
        if st not in ALLOWED_R4_SOURCE_TYPES:
            issues.append(f"{ctx}: citation[{ci}]_invalid_source_type({st!r})")
        if not sn:
            issues.append(f"{ctx}: citation[{ci}]_empty_source_name")
        if vq.lower() in PLACEHOLDER_QUOTES or len(vq) < 5:
            issues.append(f"{ctx}: citation[{ci}]_placeholder_or_short_quote")
        if "confidence" in cit and cit.get("confidence") is not None:
            conf = cit.get("confidence")
            if isinstance(conf, bool) or not isinstance(conf, (int, float)) or not (0.0 <= float(conf) <= 1.0):
                issues.append(f"{ctx}: citation[{ci}]_invalid_confidence({conf!r})")
    return issues


def validate_r4_part1_item(q: dict[str, Any], ctx: str, *, require_4_opts: bool = True) -> list[str]:
    issues: list[str] = []
    opts = q.get("options") if isinstance(q.get("options"), list) else q.get("opts")
    if not isinstance(opts, list) or len(opts) < (4 if require_4_opts else 3):
        issues.append(f"{ctx}: invalid_options_count({0 if not isinstance(opts, list) else len(opts)})")
    else:
        ans = q.get("ans") if q.get("ans") is not None else q.get("answer")
        if not isinstance(ans, int) or isinstance(ans, bool) or not (0 <= ans < len(opts)):
            issues.append(f"{ctx}: invalid_ans({ans!r})")
        elif q.get("correct_answer") is not None and str(q.get("correct_answer")).strip().upper() != chr(65 + ans):
            issues.append(f"{ctx}: correct_answer_mismatch({q.get('correct_answer')!r} != {chr(65 + ans)})")

    exp_gen = str(q.get("explanation_general") or "").strip()
    if len(exp_gen) < 15:
        issues.append(f"{ctx}: explanation_general_too_short({len(exp_gen)})")

    opt_exp = q.get("option_explanations")
    if not isinstance(opt_exp, dict) or not opt_exp:
        issues.append(f"{ctx}: missing_option_explanations")
    else:
        expected_keys = [chr(65 + idx) for idx in range(len(opts) if isinstance(opts, list) else 4)]
        missing_keys = [k for k in expected_keys if not str(opt_exp.get(k) or "").strip()]
        if missing_keys:
            issues.append(f"{ctx}: missing_opt_exp_keys({missing_keys})")

    issues.extend(_validate_citation_list(q.get("evidence_citations"), ctx))
    return issues


def validate_r4_part2_item(p: dict[str, Any], ctx: str, *, require_4_stmts: bool = True) -> list[str]:
    issues: list[str] = []
    stmts = p.get("statements")
    if not isinstance(stmts, list) or len(stmts) < (4 if require_4_stmts else 2):
        issues.append(f"{ctx}: invalid_statements_count({0 if not isinstance(stmts, list) else len(stmts)})")
    else:
        seen_keys: set[str] = set()
        for si, st in enumerate(stmts):
            if not isinstance(st, dict):
                issues.append(f"{ctx}: stmt[{si}]_not_dict")
                continue
            key = str(st.get("letter") or st.get("key") or "").strip()
            norm_key = key.lower()
            txt = str(st.get("text") or "").strip()
            is_true = st.get("isTrue") if "isTrue" in st else st.get("is_true")
            exp = str(st.get("explanation") or st.get("explain") or "").strip()
            cq = str(st.get("citation_quote") or "").strip()
            if not key:
                issues.append(f"{ctx}: stmt[{si}]_missing_key")
            elif norm_key not in {"a", "b", "c", "d"}:
                issues.append(f"{ctx}: stmt[{si}]_invalid_key({key!r})")
            elif norm_key in seen_keys:
                issues.append(f"{ctx}: stmt[{si}]_duplicate_key({norm_key!r})")
            seen_keys.add(norm_key)
            if not txt:
                issues.append(f"{ctx}: stmt[{si}]_empty_text")
            if not isinstance(is_true, bool):
                issues.append(f"{ctx}: stmt[{si}]_non_bool_is_true({is_true!r})")
            if not exp:
                issues.append(f"{ctx}: stmt[{si}]_missing_explanation")
            elif len(exp) < 6:
                issues.append(f"{ctx}: stmt[{si}]_explanation_too_short({len(exp)})")
            if cq.lower() in PLACEHOLDER_QUOTES or len(cq) < 5:
                issues.append(f"{ctx}: stmt[{si}]_missing_or_short_citation_quote")

    exp_gen = str(p.get("explanation_general") or "").strip()
    if len(exp_gen) < 15:
        issues.append(f"{ctx}: explanation_general_too_short({len(exp_gen)})")

    issues.extend(_validate_citation_list(p.get("evidence_citations"), ctx))
    return issues


EXTERNAL_MONITOR_LIVE_FILES = frozenset(
    {
        "03_du_lieu_trung_gian/exam_bank.db-shm",
        "03_du_lieu_trung_gian/exam_bank.db-wal",
        "03_du_lieu_trung_gian/pipeline_v2_checkpoint.json",
        "03_du_lieu_trung_gian/progress_v2_monitor.log",
        "03_du_lieu_trung_gian/english_intake_status.json",
        "03_du_lieu_trung_gian/ENGLISH_RECEIVER_GUIDE.md",
        "TIEN_DO_CONG_VIEC.md",
    }
)

EXTERNAL_ANH12_PREFIXES: tuple[str, ...] = (
    "03_du_lieu_trung_gian/english_raw_png/",
    "03_du_lieu_trung_gian/english_book/",
    "03_du_lieu_trung_gian/sgk_ocr/anh12_",
    "03_du_lieu_trung_gian/compiled_ocr_anh12",
    "03_du_lieu_trung_gian/lessons_expanded/exp_anh12_",
    "03_du_lieu_trung_gian/video_slides/anh12",
    "04_ket_qua_dau_ra_web/media/sgk_pages/anh12",
    "04_ket_qua_dau_ra_web/media/sgk_figures/anh12_",
    "04_ket_qua_dau_ra_web/media/infographics/anh12",
    "04_ket_qua_dau_ra_web/media/audio/anh12",
    "04_ket_qua_dau_ra_web/media/videos/anh12",
    "04_ket_qua_dau_ra_web/bai_giang_da_phuong_tien/anh12",
    "04_ket_qua_dau_ra_web/bai_giang_da_phuong_tien/Dich_100_Phan_Tram_Sach_Anh_Van.md",
)


def snapshot_kho_tai_lieu(*, strict_full: bool = False) -> dict[str, Any]:
    """Read-only directory/stat snapshot of KHO_TAI_LIEU_DIR (never opens exam_bank.db)."""
    if not KHO_TAI_LIEU_DIR.exists():
        return {"exists": False, "files": {}, "stray_locks": []}

    files: dict[str, tuple[int, int]] = {}
    stray_locks: list[str] = []

    for dirpath, _dirnames, filenames in os.walk(KHO_TAI_LIEU_DIR):
        dp = Path(dirpath)
        for fn in filenames:
            fp = dp / fn
            rel = str(fp.relative_to(KHO_TAI_LIEU_DIR)).replace("\\", "/")
            lower_fn = fn.lower()
            if lower_fn.startswith("~$") or lower_fn.endswith(STRAY_LOCK_SUFFIXES):
                stray_locks.append(rel)
            if not strict_full and (
                rel.startswith(EXTERNAL_ANH12_PREFIXES)
                or rel in EXTERNAL_MONITOR_LIVE_FILES
            ):
                continue
            try:
                st = fp.stat()
                files[rel] = (st.st_size, st.st_mtime_ns)
            except OSError as exc:
                stray_locks.append(f"STAT_ERR:{rel}:{exc}")

    return {"exists": True, "files": files, "stray_locks": stray_locks}


def diff_kho_snapshots(before: dict[str, Any], after: dict[str, Any]) -> dict[str, Any]:
    b_files = before.get("files", {})
    a_files = after.get("files", {})
    added = sorted(set(a_files) - set(b_files))
    removed = sorted(set(b_files) - set(a_files))
    modified = sorted(k for k in (set(b_files) & set(a_files)) if b_files[k] != a_files[k])
    return {
        "added": added,
        "removed": removed,
        "modified": modified,
        "stray_locks_before": before.get("stray_locks", []),
        "stray_locks_after": after.get("stray_locks", []),
    }
