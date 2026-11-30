"""Tier 2 — Boundary & Corner-Case checks (>=5 checks per feature F1-F5)."""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.request
import urllib.error
from pathlib import Path
from typing import Any

from .harness import (
    AUDITED_HTML_PAGES,
    KHO_TAI_LIEU_DIR,
    PLACEHOLDER_QUOTES,
    ROOT,
    OfflineBrowserHarness,
    check_katex_balance,
    check_viewport_overflow,
    diff_kho_snapshots,
    load_inline_exams_from_html,
    load_js_json_var,
    snapshot_kho_tai_lieu,
)
from .reporting import SuiteReporter


def _case_exact_exists(root: Path, rel_path: str) -> bool:
    clean = rel_path.strip().lstrip("./").replace("\\", "/")
    if not clean:
        return False
    cur = root
    for part in clean.split("/"):
        if not cur.is_dir():
            return False
        try:
            entries = os.listdir(cur)
        except OSError:
            return False
        if part not in entries:
            return False
        cur = cur / part
    return cur.is_file()


def run_tier2(
    reporter: SuiteReporter,
    harness: OfflineBrowserHarness,
    *,
    initial_kho_snapshot: dict[str, Any],
    strict_readonly_full: bool = False,
) -> None:
    # =========================================================================
    # F1 Boundaries
    # =========================================================================
    def f1_01_desktop_and_mobile_zero_overflow() -> dict[str, Any]:
        results: dict[str, Any] = {}
        for vp_name, w, h, touch in (
            ("desktop_1365", 1365, 900, False),
            ("mobile_390", 390, 844, True),
        ):
            ctx = harness.new_context(width=w, height=h, has_touch=touch)
            try:
                vp_map: dict[str, Any] = {}
                for raw_page in AUDITED_HTML_PAGES:
                    target = "video-phat.html?id=HBmWbe1tFbk" if raw_page == "video-phat.html" else raw_page
                    page, tel = harness.open_page(ctx, target, wait_enterprise=True, settle_ms=300)
                    try:
                        ov = check_viewport_overflow(page, tolerance_px=2)
                        tel.assert_clean()
                        assert not ov["overflow"], f"{vp_name} {raw_page} horizontal overflow: {ov}"
                        vp_map[raw_page] = ov
                    finally:
                        page.close()
                results[vp_name] = vp_map
            finally:
                ctx.close()
        return results

    def f1_02_video_phat_missing_and_invalid_id() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            out: dict[str, Any] = {}
            for query in ("video-phat.html", "video-phat.html?id=INVALID_VIDEO_999"):
                page, tel = harness.open_page(ctx, query, wait_enterprise=True, settle_ms=250)
                try:
                    state = page.evaluate(
                        """() => ({
                            errHidden: document.getElementById('error-card').hidden,
                            playerHidden: document.getElementById('video-player-card').hidden,
                            errText: document.getElementById('error-desc-text')?.textContent.trim() || '',
                            iframeCount: document.querySelectorAll('#player-viewport iframe').length
                        })"""
                    )
                    tel.assert_clean()
                    assert state["errHidden"] is False and state["playerHidden"] is True, state
                    assert len(state["errText"]) > 10 and state["iframeCount"] == 0, state
                    out[query] = state
                finally:
                    page.close()
            return out
        finally:
            ctx.close()

    def f1_03_quan_anh_hoi_stale_storage_and_theme_persistence() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "quan-anh-hoi.html", wait_enterprise=True, settle_ms=350)
            page.evaluate(
                """() => {
                    const stale = [
                        { id: 'user_custom_post_1', author: 'Bạn Đọc Yêu Sử', topic: 'Thi Ca Lịch Sử', content: 'Bài viết riêng của người dùng!', createdAt: new Date().toISOString(), likes: 5, commentsCount: 0 },
                        { id: 'post_sample_1', author: 'Thái Úy Lý Thường Kiệt', topic: 'Như Nguyệt 1077', content: 'Bản cũ', media: { type: 'image', url: 'https://upload.wikimedia.org/old_broken.jpg' }, createdAt: new Date().toISOString(), likes: 99, commentsCount: 2 }
                    ];
                    localStorage.setItem('quanAnhHoi_posts', JSON.stringify(stale));
                }"""
            )
            page.reload(wait_until="load")
            page.wait_for_function("() => document.documentElement.getAttribute('data-dcls-enterprise') === 'ready'", timeout=10000)
            page.wait_for_timeout(400)
            qah = page.evaluate(
                """() => {
                    const stored = JSON.parse(localStorage.getItem('quanAnhHoi_posts') || '[]');
                    const custom = stored.some(p => p.id === 'user_custom_post_1');
                    const sample1 = stored.find(p => p.id === 'post_sample_1');
                    const extCount = stored.filter(p => p.media && /^https?:\\/\\//i.test(p.media.url || '')).length;
                    return {
                        storedCount: stored.length,
                        custom,
                        upgradedLocal: !!(sample1 && sample1.media && !sample1.media.url.startsWith('http')),
                        preservedLikes: !!(sample1 && sample1.likes === 99),
                        extCount,
                        cards: document.querySelectorAll('.scroll-post-card').length
                    };
                }"""
            )
            # Toggle theme & verify persistence onto thao-truong.html
            theme_before = page.evaluate("document.documentElement.getAttribute('data-theme') || ''")
            page.locator("#theme-toggle").click()
            page.wait_for_timeout(150)
            theme_after = page.evaluate("({ attr: document.documentElement.getAttribute('data-theme'), ls: localStorage.getItem('dcls_theme_v2') })")
            page.close()

            page2, tel2 = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=300)
            persisted_theme = page2.evaluate("({ attr: document.documentElement.getAttribute('data-theme'), ls: localStorage.getItem('dcls_theme_v2') })")
            tel.assert_clean()
            tel2.assert_clean()

            assert qah["storedCount"] >= 11 and qah["custom"] and qah["upgradedLocal"] and qah["preservedLikes"] and qah["extCount"] == 0, qah
            assert theme_after["attr"] != theme_before and persisted_theme["ls"] == theme_after["ls"], (theme_before, theme_after, persisted_theme)
            return {"qah": qah, "theme_after": theme_after, "persisted_theme": persisted_theme}
        finally:
            ctx.close()

    def f1_04_command_palette_filter_empty_and_escape() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=300)
            page.keyboard.press("Control+k")
            page.wait_for_selector("dialog#dcls-cmd-palette[open]", timeout=5000)

            page.locator('#dcls-cmd-filters [data-cmd-cat="eras"]').click()
            era_items = page.locator("#dcls-cmd-listbox .dcls-cmd-item").count()
            page.locator('#dcls-cmd-filters [data-cmd-cat="all"]').click()

            page.locator("#dcls-cmd-input").fill("zzzz_khong_co_999")
            page.wait_for_timeout(100)
            zero_items = page.locator("#dcls-cmd-listbox .dcls-cmd-item").count()
            count_text = page.locator("#dcls-cmd-count").inner_text()

            # First Escape clears <input type="search">; second Escape closes <dialog>
            page.keyboard.press("Escape")
            page.keyboard.press("Escape")
            is_open_after_esc = page.evaluate("document.getElementById('dcls-cmd-palette').open")
            tel.assert_clean()
            assert era_items >= 6 and zero_items == 0 and not is_open_after_esc, (era_items, zero_items, count_text, is_open_after_esc)
            return {"era_items": era_items, "zero_items": zero_items, "count_text": count_text}
        finally:
            ctx.close()

    def f1_05_offline_external_block_resilience() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            blocked_summary: dict[str, int] = {}
            for target in ("dang-nhap.html", "quan-anh-hoi.html", "video-phat.html?id=HBmWbe1tFbk"):
                page, tel = harness.open_page(ctx, target, wait_enterprise=True, settle_ms=350)
                try:
                    tel.assert_clean()
                    blocked_summary[target] = len(tel.blocked_external_requests)
                finally:
                    page.close()
            assert sum(blocked_summary.values()) > 0, "Expected offline route interceptor to block external CDN/YouTube URLs"
            return blocked_summary
        finally:
            ctx.close()

    reporter.run_check(check_id="T2-F1-01", tier="T2", feature="F1", milestone_dep="baseline", title="Zero horizontal overflow at 1365x900 & 390x844 across all 7 pages", fn=f1_01_desktop_and_mobile_zero_overflow)
    reporter.run_check(check_id="T2-F1-02", tier="T2", feature="F1", milestone_dep="baseline", title="video-phat.html missing/invalid ?id shows #error-card with 0 iframes", fn=f1_02_video_phat_missing_and_invalid_id)
    reporter.run_check(check_id="T2-F1-03", tier="T2", feature="F1", milestone_dep="baseline", title="quan-anh-hoi.html stale localStorage upgrade & cross-page theme persistence", fn=f1_03_quan_anh_hoi_stale_storage_and_theme_persistence)
    reporter.run_check(check_id="T2-F1-04", tier="T2", feature="F1", milestone_dep="baseline", title="Ctrl+K Command Palette category filter, empty query & Escape close", fn=f1_04_command_palette_filter_empty_and_escape)
    reporter.run_check(check_id="T2-F1-05", tier="T2", feature="F1", milestone_dep="baseline", title="Offline https://* block resilience on Firebase/YouTube pages", fn=f1_05_offline_external_block_resilience)

    # =========================================================================
    # F2 Boundaries
    # =========================================================================
    def f2_01_thica_empty_search_and_reset() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=300)
            res = page.evaluate(
                """() => {
                    window.moModalThiCaLichSu();
                    const modal = document.getElementById('dcls-thica-modal');
                    const total = modal.querySelectorAll('.dcls-thica-card').length;
                    const sInp = document.getElementById('dcls-thica-search');
                    sInp.value = 'khongtontaibaithonay99999';
                    sInp.dispatchEvent(new Event('input', { bubbles: true }));
                    const emptyCount = modal.querySelectorAll('.dcls-thica-card').length;
                    const resetBtn = document.getElementById('dcls-thica-reset-filter');
                    const hasReset = !!resetBtn;
                    if (resetBtn) resetBtn.click();
                    const afterReset = modal.querySelectorAll('.dcls-thica-card').length;
                    sInp.value = 'Tây Tiến';
                    sInp.dispatchEvent(new Event('input', { bubbles: true }));
                    document.getElementById('dcls-thica-clear')?.click();
                    const afterClear = modal.querySelectorAll('.dcls-thica-card').length;
                    return { total, emptyCount, hasReset, afterReset, afterClear };
                }"""
            )
            tel.assert_clean()
            assert res["emptyCount"] == 0 and res["hasReset"] and res["afterReset"] == res["total"] and res["afterClear"] == res["total"], res
            return res
        finally:
            ctx.close()

    def f2_02_poem_reader_font_bounds() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html?thica=tc-001", wait_enterprise=True, settle_ms=300)
            bounds = page.evaluate(
                """() => {
                    const dec = document.getElementById('dcls-thica-font-dec');
                    const inc = document.getElementById('dcls-thica-font-inc');
                    const reader = document.querySelector('.dcls-thica-reader');
                    for (let i = 0; i < 12; i++) dec.click();
                    const minFont = reader.style.getPropertyValue('--dcls-poem-font-size');
                    for (let i = 0; i < 16; i++) inc.click();
                    const maxFont = reader.style.getPropertyValue('--dcls-poem-font-size');
                    return { minFont, maxFont };
                }"""
            )
            tel.assert_clean()
            assert bounds["minFont"] == "0.90rem" and bounds["maxFont"] == "1.55rem", bounds
            return bounds
        finally:
            ctx.close()

    def f2_03_invalid_thica_deeplink_graceful() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html?thica=invalid_poem_999", wait_enterprise=True, settle_ms=350)
            st = page.evaluate(
                """() => ({
                    hasReader: !!document.querySelector('.dcls-thica-reader'),
                    bodyLen: (document.body?.innerText || '').trim().length
                })"""
            )
            tel.assert_clean()
            assert not st["hasReader"] and st["bodyLen"] > 100, st
            return st
        finally:
            ctx.close()

    def f2_04_su_quan_ao_battle_vs_poem_guard() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=350)
            res = page.evaluate(
                """async () => {
                    window.moModalSuQuanAo();
                    const inp = document.getElementById('dcls-sq-input');
                    inp.value = 'Hoàn cảnh ra đời Tiểu đội xe không kính';
                    await window.xuLyGuiCauHoi(new Event('submit'));
                    let msgs = [...document.querySelectorAll('.dcls-sq-msg.assistant')];
                    const poemAns = msgs[msgs.length - 1]?.innerHTML || '';

                    inp.value = 'Diễn biến chiến dịch Điện Biên Phủ 1954';
                    await window.xuLyGuiCauHoi(new Event('submit'));
                    msgs = [...document.querySelectorAll('.dcls-sq-msg.assistant')];
                    const battleAns = msgs[msgs.length - 1]?.innerHTML || '';

                    return {
                        matchedPoem: poemAns.includes('Khảo Cứu Thi Ca Lịch Sử') && poemAns.includes('Phạm Tiến Duật'),
                        battleNotHijacked: !battleAns.includes('Khảo Cứu Thi Ca Lịch Sử') && battleAns.includes('Điện Biên Phủ')
                    };
                }"""
            )
            tel.assert_clean()
            assert res["matchedPoem"] and res["battleNotHijacked"], res
            return res
        finally:
            ctx.close()

    def f2_05_ttc_search_min_len_and_svg_fallback() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=350)
            res = page.evaluate(
                """() => {
                    const s = document.getElementById('search');
                    s.value = 'a';
                    s.dispatchEvent(new Event('input', { bubbles: true }));
                    const oneCharBox = document.getElementById('dcls-ttc-poem-search-results');
                    const oneCharMatches = oneCharBox ? oneCharBox.querySelectorAll('[data-ttc-poem]').length : 0;

                    s.value = 'Nam';
                    s.dispatchEvent(new Event('input', { bubbles: true }));
                    const threeCharBox = document.getElementById('dcls-ttc-poem-search-results');
                    const threeCharMatches = threeCharBox ? threeCharBox.querySelectorAll('[data-ttc-poem]').length : 0;

                    const dummy = document.createElement('img');
                    window.__dclsPoemImgFallback(dummy, 'tc-001');
                    return { oneCharMatches, threeCharMatches, fallbackDataSvg: dummy.src.startsWith('data:image/svg+xml') };
                }"""
            )
            tel.assert_clean()
            assert res["oneCharMatches"] == 0 and res["threeCharMatches"] >= 1 and res["fallbackDataSvg"], res
            return res
        finally:
            ctx.close()

    reporter.run_check(check_id="T2-F2-01", tier="T2", feature="F2", milestone_dep="baseline", title="Thi Viện empty search renders reset button & clears cleanly", fn=f2_01_thica_empty_search_and_reset)
    reporter.run_check(check_id="T2-F2-02", tier="T2", feature="F2", milestone_dep="baseline", title="Poem reader font-size clamping bounds (0.90rem .. 1.55rem)", fn=f2_02_poem_reader_font_bounds)
    reporter.run_check(check_id="T2-F2-03", tier="T2", feature="F2", milestone_dep="baseline", title="Invalid deep-link ?thica=invalid_poem_999 degrades gracefully", fn=f2_03_invalid_thica_deeplink_graceful)
    reporter.run_check(check_id="T2-F2-04", tier="T2", feature="F2", milestone_dep="baseline", title="Sử Quán Ảo battle query guard prevents false poem hijacking", fn=f2_04_su_quan_ao_battle_vs_poem_guard)
    reporter.run_check(check_id="T2-F2-05", tier="T2", feature="F2", milestone_dep="baseline", title="Tàng Thư Các #search 1-char vs >=2-char poem threshold & SVG fallback", fn=f2_05_ttc_search_min_len_and_svg_fallback)

    # =========================================================================
    # F3 Boundaries
    # =========================================================================
    def f3_01_zero_submit_double_submit_and_retake_reset() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.evaluate("startExam('de-01', 'practice')")
            page.locator("#btn-bottom-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)

            peace_before = page.evaluate("localStorage.getItem('dcls_peaceScore')")
            score_zero = page.evaluate("document.getElementById('res-score').textContent")
            page.evaluate("executeSubmitExam(); executeSubmitExam();")
            peace_after = page.evaluate("localStorage.getItem('dcls_peaceScore')")

            page.locator("#btn-retake-exam").click()
            page.wait_for_function("() => !isSubmitted", timeout=5000)
            retake = page.evaluate(
                """() => ({
                    isSubmitted,
                    allNullP1: userAnswersP1.every(a => a === null),
                    resultDisplay: getComputedStyle(document.getElementById('result-summary-box')).display
                })"""
            )
            tel.assert_clean()
            assert float(score_zero) == 0.0 and peace_before == peace_after, (score_zero, peace_before, peace_after)
            assert not retake["isSubmitted"] and retake["allNullP1"] and retake["resultDisplay"] == "none", retake
            return {"score_zero": score_zero, "idempotent_peace": peace_before == peace_after, **retake}
        finally:
            ctx.close()

    def f3_02_gdpt2025_p2_scale_0_1_2_3_4_boundaries() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)

            def run_with_correct_counts(counts: list[int]) -> float:
                page.evaluate(
                    """(counts) => {
                        startExam('de-cs-thpt-01', 'standard');
                        // Leave all Part 1 unanswered (0.00 P1)
                        counts.forEach((k, pIdx) => {
                            const stmts = currentExam.part2[pIdx].statements;
                            stmts.forEach((st, sIdx) => {
                                const pick = sIdx < k ? st.isTrue : !st.isTrue;
                                selectP2Statement(pIdx, st.letter.toLowerCase(), pick);
                            });
                        });
                    }""",
                    counts,
                )
                page.locator("#btn-bottom-submit").click()
                page.locator("#btn-modal-confirm").click()
                page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)
                return float(page.evaluate("document.getElementById('res-score').textContent"))

            # Isolated [k, 0, 0, 0] for k = 0..4 => [0.00, 0.10, 0.25, 0.50, 1.00]
            isolated_expected = {0: 0.0, 1: 0.1, 2: 0.25, 3: 0.5, 4: 1.0}
            isolated_scores: dict[int, float] = {}
            for k, exp_score in isolated_expected.items():
                got = run_with_correct_counts([k, 0, 0, 0])
                assert got == exp_score, f"Expected {exp_score} for [{k},0,0,0], got {got}"
                isolated_scores[k] = got

            # [0, 1, 2, 3] => (0 + 0.1 + 0.25 + 0.5) / 4 * 4.0 = 0.85
            s_0123 = run_with_correct_counts([0, 1, 2, 3])
            # [0, 1, 2, 4] => (0 + 0.1 + 0.25 + 1.0) / 4 * 4.0 = 1.35
            s_0124 = run_with_correct_counts([0, 1, 2, 4])
            tel.assert_clean()
            assert s_0123 == 0.85, f"Expected 0.85 for [0,1,2,3], got {s_0123}"
            assert s_0124 == 1.35, f"Expected 1.35 for [0,1,2,4], got {s_0124}"
            return {"isolated": isolated_scores, "score_0_1_2_3": s_0123, "score_0_1_2_4": s_0124}
        finally:
            ctx.close()

    def f3_03_timer_expiry_auto_submit() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.evaluate("window.alert = () => {}; startExam('de-01', 'standard'); timerSeconds = 1;")
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)
            score = page.evaluate("document.getElementById('res-score').textContent")
            tel.assert_clean()
            assert score == "0.00", score
            return {"auto_submit_score": score}
        finally:
            ctx.close()

    def f3_04_catalog_empty_search_and_hsg_grade_isolation() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.locator("#btn-mode-catalog").click()
            total_before = page.locator("#exam-catalog-grid .exam-card").count()
            page.locator("#search-input").fill("khongco_bo_de_nao_999")
            page.wait_for_timeout(120)
            empty_cards = page.locator("#exam-catalog-grid .exam-card").count()
            has_empty_box = page.locator("#exam-catalog-grid .dcls-catalog-empty").count() == 1
            page.locator("#search-clear-btn").click()
            total_after = page.locator("#exam-catalog-grid .exam-card").count()

            # Grade 12 HSG isolation between catalog grid and lesson download modal
            page.locator("#select-filter-grade").select_option("12")
            page.locator("#select-filter-topic").select_option("hsg")
            g12_hsg_count = page.locator("#exam-catalog-grid .exam-card").count()
            hsg_modal_specs = page.evaluate(
                """() => {
                    moModalTaiDeTheoBai('12');
                    const txt = document.querySelector('.dcls-lesson-dl-row[data-topic-key="hsg"] .dcls-lesson-dl-specs')?.textContent || '';
                    dongModalTaiDeTheoBai();
                    return txt;
                }"""
            )
            tel.assert_clean()
            assert empty_cards == 0 and has_empty_box and total_after == total_before, (total_before, empty_cards, total_after)
            assert f"Gộp từ {g12_hsg_count} đề" in hsg_modal_specs, (g12_hsg_count, hsg_modal_specs)
            return {"total_before": total_before, "g12_hsg_count": g12_hsg_count, "hsg_modal_specs": hsg_modal_specs}
        finally:
            ctx.close()

    def f3_05_kho_de_upstream_3opt_and_2stmt_edge_integrity() -> dict[str, Any]:
        kd = load_js_json_var(ROOT / "kho-de-tong-hop.js", "window.KHO_DE_TONG_HOP_EXAMS")
        short_opts: list[str] = []
        short_stmts: list[str] = []
        bad_bounds: list[str] = []
        for ex in kd:
            for q in ex.get("part1") or []:
                opts = q.get("options") or []
                ans = q.get("ans")
                if not isinstance(ans, int) or not (0 <= ans < len(opts)):
                    bad_bounds.append(f"{q.get('question_id')}:ans={ans}/len={len(opts)}")
                if len(opts) < 4:
                    short_opts.append(f"{q.get('question_id')}(len={len(opts)})")
            for p in ex.get("part2") or []:
                stmts = p.get("statements") or []
                if len(stmts) < 2:
                    bad_bounds.append(f"{p.get('question_id')}:stmts={len(stmts)}")
                elif len(stmts) < 4:
                    short_stmts.append(f"{p.get('question_id')}(len={len(stmts)})")
        assert not bad_bounds, bad_bounds
        return {"upstream_3opt_count": len(short_opts), "upstream_short_tf": short_stmts}

    def f3_06_m4_thao_truong_grade_query_param_boundary() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html?grade=11", wait_enterprise=True, settle_ms=350)
            g11_state = page.evaluate(
                """() => ({
                    gradeCard11Active: document.getElementById('grade-card-11')?.classList.contains('active') || false,
                    gradeSelVal: document.getElementById('select-filter-grade')?.value || ''
                })"""
            )
            tel.assert_clean()
            page.close()

            page2, tel2 = harness.open_page(ctx, "thao-truong.html?grade=99", wait_enterprise=True, settle_ms=300)
            g99_ok = page2.evaluate("Array.isArray(EXAMS_DATA) && EXAMS_DATA.length >= 231")
            tel2.assert_clean()

            assert g11_state["gradeCard11Active"] or g11_state["gradeSelVal"] == "11", f"thao-truong.html?grade=11 did not pre-select grade 11: {g11_state}"
            assert g99_ok
            return {"g11_state": g11_state, "g99_fallback": g99_ok}
        finally:
            ctx.close()

    reporter.run_check(check_id="T2-F3-01", tier="T2", feature="F3", milestone_dep="baseline", title="0.00 empty submit, double-submit idempotency & retake state reset", fn=f3_01_zero_submit_double_submit_and_retake_reset)
    reporter.run_check(check_id="T2-F3-02", tier="T2", feature="F3", milestone_dep="baseline", title="GDPT 2025 Part II [0, 0.1, 0.25, 0.5, 1.0] scale boundaries", fn=f3_02_gdpt2025_p2_scale_0_1_2_3_4_boundaries)
    reporter.run_check(check_id="T2-F3-03", tier="T2", feature="F3", milestone_dep="baseline", title="Timer expiry (timerSeconds=1) auto-submits cleanly", fn=f3_03_timer_expiry_auto_submit)
    reporter.run_check(check_id="T2-F3-04", tier="T2", feature="F3", milestone_dep="baseline", title="Catalog empty search reset & G12 HSG grade isolation", fn=f3_04_catalog_empty_search_and_hsg_grade_isolation)
    reporter.run_check(check_id="T2-F3-05", tier="T2", feature="F3", milestone_dep="baseline", title="Upstream 3-option / 2-statement boundary index safety", fn=f3_05_kho_de_upstream_3opt_and_2stmt_edge_integrity)
    reporter.run_check(check_id="T2-F3-06", tier="T2", feature="F3", milestone_dep="M4", title="M4 thao-truong.html?grade=11 & ?grade=99 query routing boundary", fn=f3_06_m4_thao_truong_grade_query_param_boundary)

    # =========================================================================
    # F4 Boundaries
    # =========================================================================
    def f4_01_ttc_invalid_grade_and_lesson_params() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html?grade=99&lesson=khong_ton_tai_999", wait_enterprise=True, settle_ms=500)
            st = page.evaluate(
                """() => ({
                    activeGradeTab: document.querySelector('#tabs .tab.active')?.getAttribute('data-grade') || '',
                    modalOpen: document.getElementById('modal')?.classList.contains('open') || getComputedStyle(document.getElementById('modal')).display !== 'none',
                    topicsCount: document.querySelectorAll('#topics .topic').length
                })"""
            )
            tel.assert_clean()
            assert st["activeGradeTab"] in ("10", "11", "12") and not st["modalOpen"] and st["topicsCount"] > 0, st
            return st
        finally:
            ctx.close()

    def f4_02_flipbook_wraparound_and_quotes_empty_query() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=350)
            page.locator("#btn-open-sgk-flipbook-10").click()
            page.wait_for_selector("#dcls-sgk-flipbook-modal.is-open", timeout=5000)
            p1 = page.locator("#fbk-page-counter").inner_text()
            page.locator("#fbk-prev-btn").click()
            p_last = page.locator("#fbk-page-counter").inner_text()
            page.locator("#fbk-next-btn").click()
            p_wrap = page.locator("#fbk-page-counter").inner_text()
            page.locator("#fbk-close-btn").click()

            page.locator("#btn-open-sgk-quotes").click()
            page.wait_for_selector("#dcls-sgk-quotes-modal.is-open", timeout=5000)
            page.locator("#sgk-quotes-search").fill("zzz_no_quote_match_999")
            empty_quotes = page.locator("#sgk-quotes-list > div").count()
            page.locator("#sgk-quotes-close").click()

            tel.assert_clean()
            assert p1.startswith("Trang 1 / ") and p_last != p1 and p_wrap == p1, (p1, p_last, p_wrap)
            assert empty_quotes == 0, empty_quotes
            return {"p1": p1, "p_last": p_last, "empty_quotes": empty_quotes}
        finally:
            ctx.close()

    def f4_03_http_206_range_mp4_mp3_and_416() -> dict[str, Any]:
        base = harness.server.base_url
        out: dict[str, Any] = {}
        for rel in ("media/audio/su10_bai_01.mp3", "media/videos/su10_bai_01.mp4"):
            req = urllib.request.Request(f"{base}/{rel}", headers={"Range": "bytes=0-1023"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                body = resp.read()
                assert resp.status == 206, f"Expected 206 for {rel}, got {resp.status}"
                cr = resp.headers.get("Content-Range", "")
                assert cr.startswith("bytes 0-1023/"), f"Unexpected Content-Range for {rel}: {cr}"
                assert len(body) == 1024, len(body)
                out[rel] = {"status": resp.status, "content_range": cr}

        # Verify out-of-bounds range returns 416
        req_416 = urllib.request.Request(f"{base}/media/audio/su10_bai_01.mp3", headers={"Range": "bytes=999999999-"})
        try:
            urllib.request.urlopen(req_416, timeout=10)
            raise AssertionError("Expected 416 for out-of-range byte request")
        except urllib.error.HTTPError as err:
            assert err.code == 416, err.code
            out["range_416"] = err.code
        return out

    def f4_04_m4_toan10_scope_mau_disclosure_and_anh_van() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=350)
            # Switch to Toán học and ensure Toán 10 is not fabricated
            switched_toan = page.evaluate(
                """() => {
                    const b = [...document.querySelectorAll('button, [role="tab"]')].find(x => /toán/i.test((x.textContent || '') + ' ' + (x.getAttribute('data-subject') || '')));
                    if (b) { b.click(); return true; }
                    return false;
                }"""
            )
            assert switched_toan, "Missing Toán subject tab in tang-thu-cac.html"
            page.wait_for_timeout(200)
            toan_grade10_lessons = page.evaluate(
                """() => {
                    const bundle = window.DCLS_SGK_MULTIMEDIA_BUNDLE || {};
                    const toan10 = Object.values(bundle.lessonsById || {}).filter(l => l.subject_group === 'toan' && l.grade === 10);
                    return toan10.length;
                }"""
            )
            assert toan_grade10_lessons == 0, f"Toán 10 must not be fabricated; found {toan_grade10_lessons}"

            # Switch to Vật lí, open vatli10 lesson and check book_coverage_note (-mau) is disclosed in modal
            switched_ly = page.evaluate(
                r"""() => {
                    const b = [...document.querySelectorAll('button, [role="tab"]')].find(x => /vật\s*l[íý]|\bvat_li\b/i.test((x.textContent || '') + ' ' + (x.getAttribute('data-subject') || '')));
                    if (b) { b.click(); return true; }
                    return false;
                }"""
            )
            assert switched_ly, "Missing Vật lí subject tab in tang-thu-cac.html"
            page.wait_for_timeout(200)
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #modal-box", timeout=5000)
            coverage_info = page.evaluate(
                """() => {
                    const box = document.getElementById('modal-box');
                    const covNodes = [...box.querySelectorAll('[data-coverage-note], [class*="coverage"], .dcls-sgk-coverage-note')];
                    const covNodeText = covNodes.map(n => n.innerText || n.textContent || '').join(' ').trim();
                    const modalText = (box.innerText || '').trim();
                    const bundle = window.DCLS_SGK_MULTIMEDIA_BUNDLE || {};
                    const vatli10 = Object.values(bundle.lessonsById || {}).find(l => l.book_code === 'vatli10');
                    const bundleNote = vatli10?.book_coverage_note || '';
                    return { covNodeText, modalText, bundleNote };
                }"""
            )
            tel.assert_clean()
            target_text = coverage_info["covNodeText"] or coverage_info["modalText"]
            assert re.search(r"-mau|chương\s+[ivx\d]+|phạm vi phủ|bản mẫu\s+\d+\s+trang", target_text, re.I), (
                f"Missing book_coverage_note disclosure in Vật lí 10 modal: {target_text[:250]}"
            )
            if coverage_info["bundleNote"]:
                assert ("-mau" in coverage_info["modalText"]) or ("72 trang" in coverage_info["modalText"]), (
                    "Vật lí 10 modal does not surface vatli10 book_coverage_note details"
                )
            return {"toan10_count": toan_grade10_lessons, "vatli_disclosure_present": True}
        finally:
            ctx.close()

    def f4_05_m4_katex_escaped_dollar_and_zero_katex_errors() -> dict[str, Any]:
        katex_dir = ROOT / "ui-system/vendor/katex"
        katex_css = katex_dir / "katex.min.css"
        katex_js = katex_dir / "katex.min.js"
        assert katex_dir.is_dir() and katex_css.is_file() and katex_js.is_file(), (
            f"Missing vendored M4 KaTeX assets under {katex_dir}"
        )

        bundle = load_js_json_var(ROOT / "sgk-multimedia-bundle.js", "window.DCLS_SGK_MULTIMEDIA_BUNDLE")
        lessons = bundle.get("lessonsById") or {}
        assert len(lessons) >= 130, f"M1/M4 bundle expected >=130 lessons before KaTeX boundary check, found {len(lessons)}"
        # Verify escaped \$ and \\$ boundary handling
        assert not check_katex_balance(r"Giá sách là 15\$ và công thức là $E = mc^2$."), "Escaped \\$ false positive"
        assert not check_katex_balance(r"Path C:\\$x^2$ ok"), "Escaped backslash before $ false positive"
        imbalanced: list[str] = []
        for lid, l in lessons.items():
            for field in ("short_summary", "sgk_content_md", "deep_expansion_md", "proof_basis_md"):
                errs = check_katex_balance(str(l.get(field) or ""))
                if errs:
                    imbalanced.append(f"{lid}.{field}:{errs}")
        assert not imbalanced, f"Unbalanced KaTeX delimiters in bundle: {imbalanced[:8]}"

        # Verify live window.katex rendering and escaped \$15 handling in both tang-thu-cac.html and thao-truong.html
        ctx = harness.new_context(width=1365, height=900)
        page_results: dict[str, Any] = {}
        try:
            for target_page in ("tang-thu-cac.html", "thao-truong.html"):
                page, tel = harness.open_page(ctx, target_page, wait_enterprise=True, settle_ms=350)
                try:
                    probe = page.evaluate(
                        r"""() => {
                            const hasKatex = typeof window.katex === 'object' && typeof window.katex.renderToString === 'function';
                            if (!hasKatex) return { hasKatex: false };
                            const host = document.createElement('div');
                            host.style.display = 'none';
                            document.body.appendChild(host);
                            try {
                                if (typeof window.renderMathInElement === 'function') {
                                    host.textContent = 'Giá sách là \\$15 và công thức là $E = mc^2$.';
                                    window.renderMathInElement(host, {
                                        delimiters: [
                                            { left: '$$', right: '$$', display: true },
                                            { left: '$', right: '$', display: false }
                                        ],
                                        throwOnError: false
                                    });
                                } else {
                                    host.innerHTML = 'Giá sách là $15 và công thức là ' + window.katex.renderToString('E = mc^2', { throwOnError: true });
                                }
                                const katexCount = host.querySelectorAll('.katex').length;
                                const katexErrCount = host.querySelectorAll('.katex-error').length;
                                const clone = host.cloneNode(true);
                                clone.querySelectorAll('.katex').forEach(n => n.remove());
                                const plainText = clone.textContent || '';
                                return {
                                    hasKatex: true,
                                    katexCount,
                                    katexErrCount,
                                    literalCurrencyKept: plainText.includes('$15')
                                };
                            } finally {
                                host.remove();
                            }
                        }"""
                    )
                    tel.assert_clean()
                    assert probe.get("hasKatex"), f"{target_page} missing window.katex runtime"
                    assert probe["katexCount"] >= 1 and probe["katexErrCount"] == 0 and probe["literalCurrencyKept"], (
                        target_page,
                        probe,
                    )
                    page_results[target_page] = probe
                finally:
                    page.close()
        finally:
            ctx.close()

        return {"checked_lessons": len(lessons), "imbalanced": 0, "pages": page_results}

    reporter.run_check(check_id="T2-F4-01", tier="T2", feature="F4", milestone_dep="baseline", title="tang-thu-cac.html?grade=99&lesson=unknown safe fallback", fn=f4_01_ttc_invalid_grade_and_lesson_params)
    reporter.run_check(check_id="T2-F4-02", tier="T2", feature="F4", milestone_dep="baseline", title="Flipbook page wrap-around (1 <-> N) & quotes empty search", fn=f4_02_flipbook_wraparound_and_quotes_empty_query)
    reporter.run_check(check_id="T2-F4-03", tier="T2", feature="F4", milestone_dep="baseline", title="HTTP 206 Partial Content byte-range MP3/MP4 & 416 boundary", fn=f4_03_http_206_range_mp4_mp3_and_416)
    reporter.run_check(check_id="T2-F4-04", tier="T2", feature="F4", milestone_dep="M4", title="M4 Toán 10 non-fabrication & Vật lí -mau coverage note disclosure", fn=f4_04_m4_toan10_scope_mau_disclosure_and_anh_van)
    reporter.run_check(check_id="T2-F4-05", tier="T2", feature="F4", milestone_dep="M4", title="M4 KaTeX escaped \\$ & balanced delimiter check across 130 lessons", fn=f4_05_m4_katex_escaped_dollar_and_zero_katex_errors)

    # =========================================================================
    # F5 Boundaries
    # =========================================================================
    def f5_01_runtime_kho_tai_lieu_invariance() -> dict[str, Any]:
        after = snapshot_kho_tai_lieu(strict_full=strict_readonly_full)
        diff = diff_kho_snapshots(initial_kho_snapshot, after)
        assert not diff["stray_locks_after"], f"Stray lock/temp files in kho tài liệu: {diff['stray_locks_after']}"
        assert not diff["added"] and not diff["removed"] and not diff["modified"], f"kho tài liệu changed during test run: {diff}"
        return {"files_verified": len(after["files"]), "stray_locks": 0, "diff_clean": True}

    def f5_02_enterprise_ui_audit_strict_mode() -> dict[str, Any]:
        env = os.environ.copy()
        env["PYTHONUTF8"] = "1"
        proc = subprocess.run(
            [sys.executable, "tools/enterprise_ui_audit.py", "--strict", "--no-write", "--json-stdout", "--quiet-progress"],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=120,
            env=env,
        )
        assert proc.returncode == 0, f"Strict UI audit failed (exit={proc.returncode}): {proc.stdout[:500]}"
        payload = json.loads(proc.stdout)
        summary = payload.get("summary") or payload
        assert payload.get("overall_status") == "PASS" and summary.get("error_count", 0) == 0 and summary.get("warning_count", 0) == 0, summary
        return {"strict_status": payload.get("overall_status"), "css_files": summary.get("css_files_audited", summary.get("total_css_files"))}

    def f5_03_case_sensitive_media_and_image_paths() -> dict[str, Any]:
        missing_or_case_mismatch: list[str] = []

        poems = load_js_json_var(ROOT / "ui-system/thi-ca-lich-su-120.js", "var POEMS =")
        for p in poems:
            img = str(p.get("image") or "")
            if not _case_exact_exists(ROOT, img):
                missing_or_case_mismatch.append(f"poem:{p.get('id')}:{img}")

        bundle = load_js_json_var(ROOT / "sgk-multimedia-bundle.js", "window.DCLS_SGK_MULTIMEDIA_BUNDLE")
        for lid, l in (bundle.get("lessonsById") or {}).items():
            for k in ("infographic_image", "audio_lecture_mp3", "video_lecture_mp4"):
                rel = l.get(k)
                if rel and not _case_exact_exists(ROOT, str(rel)):
                    missing_or_case_mismatch.append(f"sgk:{lid}:{k}:{rel}")
            for p_rel in (l.get("sgk_page_images") or []):
                if not _case_exact_exists(ROOT, str(p_rel)):
                    missing_or_case_mismatch.append(f"sgk:{lid}:page:{p_rel}")

        assert not missing_or_case_mismatch, missing_or_case_mismatch[:10]
        return {"poems_checked": len(poems), "sgk_lessons_checked": len(bundle.get("lessonsById") or {})}

    def f5_04_m1_sgk_bundle_vs_index_lessons_parity() -> dict[str, Any]:
        idx_path = KHO_TAI_LIEU_DIR / "04_ket_qua_dau_ra_web/bai_giang_da_phuong_tien/index_lessons.json"
        idx_data = json.loads(idx_path.read_text(encoding="utf-8"))
        bundle = load_js_json_var(ROOT / "sgk-multimedia-bundle.js", "window.DCLS_SGK_MULTIMEDIA_BUNDLE")
        web_lessons = bundle.get("lessonsById") or {}
        # The delivered bundle has a fixed eight-book scope. The external factory
        # may add books (for example anh12) while this offline release is audited.
        # All lessons of every delivered book must still match the live source.
        delivered_books = {book["book_code"] for book in bundle.get("books") or []}
        assert delivered_books, "No delivered books declared in bundle"
        src_lessons = {l["lesson_id"]: l for l in idx_data["lessons"] if l.get("book_code") in delivered_books}

        missing_ids = sorted(set(src_lessons) - set(web_lessons))
        assert not missing_ids, f"Missing lesson_ids from sgk-multimedia-bundle.js: {missing_ids[:10]}"
        unexpected_ids = sorted(set(web_lessons) - set(src_lessons))
        assert not unexpected_ids, f"Web lessons absent from delivered source books: {unexpected_ids[:10]}"

        mismatches: list[str] = []
        for lid, src in src_lessons.items():
            web = web_lessons[lid]
            if src.get("proof_basis_md") and not str(web.get("proof_basis_md") or "").strip():
                mismatches.append(f"{lid}:lost_proof_basis_md")
            if src.get("book_coverage_note") and not str(web.get("book_coverage_note") or "").strip():
                mismatches.append(f"{lid}:lost_book_coverage_note")
            if bool(src.get("has_katex")) and web.get("has_katex") is not True:
                mismatches.append(f"{lid}:lost_has_katex")
            exp_figs = int(src.get("cropped_figure_count") or 0)
            got_figs = len(web.get("sgk_cropped_figures") or [])
            if exp_figs > 0 and got_figs < exp_figs:
                mismatches.append(f"{lid}:cropped_figures({got_figs}<{exp_figs})")

        assert not mismatches, mismatches[:10]
        return {"parity_lessons": len(src_lessons), "delivered_books": sorted(delivered_books), "other_source_lessons": len(idx_data["lessons"]) - len(src_lessons), "mismatches": 0}

    def f5_05_m3_cross_exam_dedup_and_no_placeholder_quotes() -> dict[str, Any]:
        def norm_stem(s: str) -> str:
            s = re.sub(r"^(?:câu\s*\d+\s*[\.\:\)]\s*)", "", str(s or "").strip(), flags=re.I)
            return re.sub(r"\s+", " ", s.lower()).strip()

        issues: list[str] = []
        bundles = (
            ("grade10-exams.js", load_js_json_var(ROOT / "grade10-exams.js", "window.GRADE10_ARCHIVE_EXAMS")),
            ("grade11-exams.js", load_js_json_var(ROOT / "grade11-exams.js", "window.GRADE11_ARCHIVE_EXAMS")),
            ("thao-truong.html:EXAMS_DATA", load_inline_exams_from_html(ROOT / "thao-truong.html")),
        )
        for fname, exams in bundles:
            for ex in exams:
                eid = ex.get("id", "?")
                seen: set[tuple[str, tuple[str, ...]]] = set()
                for qi, q in enumerate(ex.get("part1") or []):
                    st = norm_stem(q.get("q") or q.get("question") or "")
                    # A shared stem with different options is a distinct MCQ.
                    # Ignore option order so shuffling cannot hide a duplicate.
                    content_key = (st, tuple(sorted(norm_stem(option) for option in q.get("options") or [])))
                    if content_key in seen:
                        issues.append(f"{fname}:{eid}.p1[{qi}]:duplicate_question_and_options")
                    seen.add(content_key)
                    for cit in (q.get("evidence_citations") or []):
                        vq = str(cit.get("verbatim_quote") or "").strip().lower()
                        if vq in PLACEHOLDER_QUOTES:
                            issues.append(f"{fname}:{eid}.p1[{qi}]:placeholder_quote")
                for pi, p in enumerate(ex.get("part2") or []):
                    for cit in (p.get("evidence_citations") or []):
                        vq = str(cit.get("verbatim_quote") or "").strip().lower()
                        if vq in PLACEHOLDER_QUOTES:
                            issues.append(f"{fname}:{eid}.p2[{pi}]:placeholder_quote")
                    for si, stmt in enumerate(p.get("statements") or []):
                        if isinstance(stmt, dict) and "citation_quote" in stmt:
                            cq = str(stmt.get("citation_quote") or "").strip().lower()
                            if cq in PLACEHOLDER_QUOTES:
                                issues.append(f"{fname}:{eid}.p2[{pi}].s[{si}]:placeholder_quote")
        assert not issues, f"{len(issues)} dedup/placeholder issues, sample: {issues[:10]}"
        return {"issues": 0}

    reporter.run_check(check_id="T2-F5-01", tier="T2", feature="F5", milestone_dep="baseline", title="Runtime kho tài liệu strict read-only invariance (0 locks, 0 diffs)", fn=f5_01_runtime_kho_tai_lieu_invariance)
    reporter.run_check(check_id="T2-F5-02", tier="T2", feature="F5", milestone_dep="baseline", title="tools/enterprise_ui_audit.py --strict --no-write passes (0 err/warn)", fn=f5_02_enterprise_ui_audit_strict_mode)
    reporter.run_check(check_id="T2-F5-03", tier="T2", feature="F5", milestone_dep="baseline", title="Case-sensitive on-disk asset parity for poems & SGK media", fn=f5_03_case_sensitive_media_and_image_paths)
    reporter.run_check(check_id="T2-F5-04", tier="T2", feature="F5", milestone_dep="M1", title="M1 sgk-multimedia-bundle.js vs index_lessons.json full field parity", fn=f5_04_m1_sgk_bundle_vs_index_lessons_parity)
    reporter.run_check(check_id="T2-F5-05", tier="T2", feature="F5", milestone_dep="M3", title="M3 intra-exam stem deduplication & anti-placeholder citation check", fn=f5_05_m3_cross_exam_dedup_and_no_placeholder_quotes)
