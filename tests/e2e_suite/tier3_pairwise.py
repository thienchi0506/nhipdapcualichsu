"""Tier 3 — Pairwise Cross-Feature Combination tests (>=6 scenarios)."""

from __future__ import annotations

import re
import urllib.parse
from typing import Any

from .harness import OfflineBrowserHarness, audit_local_images, get_active_nav_scope
from .reporting import SuiteReporter


def run_tier3(reporter: SuiteReporter, harness: OfflineBrowserHarness) -> None:
    def t3_01_ctrl_k_to_ttc_toan_katex_flipbook() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=300)
            page.keyboard.press("Control+k")
            page.wait_for_selector("dialog#dcls-cmd-palette[open]", timeout=5000)
            page.locator("#dcls-cmd-input").fill("Toán học")
            page.wait_for_timeout(150)

            candidates = page.evaluate(
                """() => [...document.querySelectorAll('#dcls-cmd-listbox .dcls-cmd-item')].map(el => ({
                    id: el.getAttribute('data-cmd-id') || '',
                    title: (el.querySelector('.dcls-cmd-item__title')?.textContent || '').trim(),
                    subtitle: (el.querySelector('.dcls-cmd-item__subtitle')?.textContent || '').trim(),
                    text: (el.textContent || '').trim()
                }))"""
            )
            ttc_toan = [
                c
                for c in candidates
                if re.search(r"toán\s*học", c["title"], re.I)
                and (
                    "tang-thu-cac" in c["id"].lower()
                    or "tàng thư" in c["text"].lower()
                    or ("thao-truong" not in c["id"].lower() and "thao trường" not in c["text"].lower())
                )
            ]
            assert ttc_toan, f"No Toán học + Tàng Thư Các item in Ctrl+K Command Palette: {candidates}"
            target_id = ttc_toan[0]["id"]
            if target_id:
                page.locator(f'#dcls-cmd-listbox .dcls-cmd-item[data-cmd-id="{target_id}"]').first.click()
            else:
                page.locator("#dcls-cmd-listbox .dcls-cmd-item").first.click()

            scope = get_active_nav_scope(page, "tang-thu-cac.html", timeout_ms=20000)
            page.wait_for_timeout(300)

            # Ensure Toán học subject is active
            switched_toan = scope.evaluate(
                """() => {
                    const b = [...document.querySelectorAll('button, [role="tab"]')].find(x => /toán\\s*học|\\btoan\\b/i.test((x.textContent || '') + ' ' + (x.getAttribute('data-subject') || '')));
                    if (b) { b.click(); return true; }
                    return false;
                }"""
            )
            assert switched_toan, "Toán học subject tab not found in tang-thu-cac.html"
            page.wait_for_timeout(200)
            scope.locator("#topics .lesson button.study").first.click()
            scope.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            scope.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-content"]').click()
            page.wait_for_timeout(250)
            katex_count = scope.locator("#modal-box .katex").count()
            fig_count = scope.locator('#modal-box img[src*="sgk_figures"]').count()
            modal_text = scope.locator("#modal-box").inner_text()
            scope.locator("#close").click()

            # Switch flipbook to toan11_t1
            scope.locator("#btn-open-sgk-flipbook-10, [id^='btn-open-sgk-flipbook']").first.click()
            scope.wait_for_selector("#dcls-sgk-flipbook-modal.is-open", timeout=5000)
            scope.locator("#fbk-book-select").select_option("toan11_t1")
            page.wait_for_timeout(200)
            fbk_img = audit_local_images(scope)
            tel.assert_clean()
            assert katex_count > 0 and fig_count > 0, (katex_count, fig_count)
            assert not fbk_img["broken"], fbk_img
            assert len(modal_text) > 100
            return {"katex_count": katex_count, "fig_count": fig_count}
        finally:
            ctx.close()

    def t3_02_trang_chinh_thica_to_su_quan_ao_crosslink() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=350)
            page.locator("#btn-home-open-thica").click()
            page.wait_for_selector("#dcls-thica-modal.is-open", timeout=5000)
            page.locator('#dcls-thica-era-strip [data-era-key="cach-mang-bac-ho"]').click()
            page.locator("#dcls-thica-body .dcls-thica-card").first.click()
            page.wait_for_selector(".dcls-thica-reader", timeout=5000)
            poem_title = page.locator(".dcls-thica-reader-title").inner_text().strip()
            page.locator("#dcls-thica-close-btn").click()

            # Ask Sử Quán Ảo about poem and verify ?thica= cross-link
            rag = page.evaluate(
                """async (title) => {
                    window.moModalSuQuanAo();
                    const inp = document.getElementById('dcls-sq-input');
                    inp.value = 'Phân tích bài thơ ' + title;
                    await window.xuLyGuiCauHoi(new Event('submit'));
                    const msgs = [...document.querySelectorAll('.dcls-sq-msg.assistant')];
                    const last = msgs[msgs.length - 1];
                    const link = last?.querySelector('a[href*="?thica="]')?.getAttribute('href') || '';
                    return { link, len: (last?.innerText || '').length };
                }""",
                poem_title,
            )
            tel.assert_clean()
            assert rag["link"] and "trang-chinh.html?thica=" in rag["link"], rag
            return {"poem_title": poem_title, **rag}
        finally:
            ctx.close()

    def t3_03_ttc_poem_strip_and_practice_to_thao_truong() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=350)
            page.locator("#search").fill("Nam Quốc Sơn Hà")
            page.wait_for_timeout(150)
            poem_hits = page.locator("#dcls-ttc-poem-search-results [data-ttc-poem]").count()
            page.locator("#ttc-search-clear").click()

            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            page.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-practice"]').click()
            href = page.locator('#hub-pane-sgk-practice a[href*="thao-truong.html"]').first.get_attribute("href")
            assert href and "thao-truong.html" in href, href
            page.close()

            page2, tel2 = harness.open_page(ctx, href, wait_enterprise=True, settle_ms=350)
            ok = page2.evaluate("() => document.getElementById('screen-catalog')?.classList.contains('active') && EXAMS_DATA.length >= 231")
            tel.assert_clean()
            tel2.assert_clean()
            assert poem_hits >= 1 and ok, (poem_hits, ok)
            return {"poem_hits": poem_hits, "practice_href": href}
        finally:
            ctx.close()

    def t3_04_thao_truong_r4_widget_to_tang_thu_cac_deeplink() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.evaluate(
                """() => {
                    startExam('de-01', 'standard');
                    const a0 = currentExam.part1[0].ans ?? currentExam.part1[0].answer;
                    selectP1Option(0, (a0 + 1) % 4);
                }"""
            )
            page.locator("#btn-bottom-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)
            href = page.locator('.tang-thu-cac-widget a[href*="tang-thu-cac.html?grade="]').first.get_attribute("href")
            assert href and "tang-thu-cac.html?grade=" in href, href
            page.close()

            page2, tel2 = harness.open_page(ctx, href, wait_enterprise=True, settle_ms=700)
            opened = page2.evaluate(
                """() => ({
                    modalOpen: document.getElementById('modal')?.classList.contains('active') || false,
                    modalTitle: (document.getElementById('modal-title')?.textContent || '').trim(),
                    hasHub: !!document.getElementById('dcls-sgk-lesson-hub')
                })"""
            )
            tel.assert_clean()
            tel2.assert_clean()
            expected_lesson = urllib.parse.parse_qs(urllib.parse.urlparse(href).query).get("lesson", [""])[0].strip()
            assert expected_lesson, f"Missing lesson= query param in widget href: {href}"
            assert opened["modalOpen"] and len(opened["modalTitle"]) > 3, opened
            assert expected_lesson.lower() in opened["modalTitle"].lower(), (
                f"Expected modalTitle to match lesson={expected_lesson!r}, got {opened['modalTitle']!r}"
            )
            return {"widget_href": href, "expected_lesson": expected_lesson, **opened}
        finally:
            ctx.close()

    def t3_05_qah_theme_toggle_persists_to_thao_truong_export() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "quan-anh-hoi.html", wait_enterprise=True, settle_ms=300)
            page.locator("#theme-toggle").click()
            page.wait_for_timeout(150)
            theme_qah = page.evaluate("localStorage.getItem('dcls_theme_v2')")
            page.close()

            page2, tel2 = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            exp = page2.evaluate(
                """async () => {
                    const themeTT = localStorage.getItem('dcls_theme_v2');
                    moModalTaiDe('de-cs-thpt-01', 'full_solution');
                    thucThiTaiDeTuModal('pdf');
                    await new Promise(r => setTimeout(r, 150));
                    const pdfOk = !!document.getElementById('dcls-pdf-a4-sheet')?.innerHTML.includes('Dẫn chứng nguyên văn');
                    dongKhungXemTruocPdf();
                    return { themeTT, pdfOk, printCount: window.__printCalledCount };
                }"""
            )
            tel.assert_clean()
            tel2.assert_clean()
            assert exp["themeTT"] == theme_qah and exp["pdfOk"] and exp["printCount"] >= 1, (theme_qah, exp)
            return {"theme": theme_qah, **exp}
        finally:
            ctx.close()

    def t3_06_exam_mistakes_and_analytics_persistence() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.evaluate(
                """() => {
                    startExam('de-cs-11-03', 'standard');
                    const a0 = currentExam.part1[0].ans ?? currentExam.part1[0].answer;
                    selectP1Option(0, (a0 + 1) % 4);
                    const a1 = currentExam.part1[1].ans ?? currentExam.part1[1].answer;
                    selectP1Option(1, a1);
                }"""
            )
            page.locator("#btn-bottom-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)

            page.locator("#btn-back-to-catalog").click()
            page.locator("#btn-mode-mistakes").click()
            mistakes_cnt = int(page.locator("#mistakes-total-count").inner_text().strip())
            page.locator("#btn-mode-analytics").click()
            page.locator("#select-anl-grade").select_option("all")
            attempts_cnt = int(page.locator("#stat-anl-attempts").inner_text().strip())

            page.reload(wait_until="load")
            page.wait_for_function("() => document.documentElement.getAttribute('data-dcls-enterprise') === 'ready'", timeout=10000)
            page.wait_for_timeout(300)
            mistakes_after = int(page.locator("#mistakes-total-count").inner_text().strip())
            page.locator("#btn-mode-analytics").click()
            page.locator("#select-anl-grade").select_option("all")
            attempts_after = int(page.locator("#stat-anl-attempts").inner_text().strip())

            tel.assert_clean()
            assert mistakes_cnt >= 1 and attempts_cnt >= 1, (mistakes_cnt, attempts_cnt)
            assert mistakes_after == mistakes_cnt and attempts_after == attempts_cnt, (mistakes_after, attempts_after)
            return {"mistakes": mistakes_after, "attempts": attempts_after}
        finally:
            ctx.close()

    reporter.run_check(check_id="T3-01", tier="T3", feature="F1", milestone_dep="M4", title="Pairwise F1xF4: Ctrl+K -> Tàng Thư Các Toán -> KaTeX + Figures + 8-book Flipbook", fn=t3_01_ctrl_k_to_ttc_toan_katex_flipbook)
    reporter.run_check(check_id="T3-02", tier="T3", feature="F2", milestone_dep="baseline", title="Pairwise F1xF2: trang-chinh Thi Viện -> Reader -> Sử Quán Ảo RAG cross-link", fn=t3_02_trang_chinh_thica_to_su_quan_ao_crosslink)
    reporter.run_check(check_id="T3-03", tier="T3", feature="F4", milestone_dep="baseline", title="Pairwise F2xF3xF4: Tàng Thư Các poem search + lesson hub -> thao-truong.html", fn=t3_03_ttc_poem_strip_and_practice_to_thao_truong)
    reporter.run_check(check_id="T3-04", tier="T3", feature="F3", milestone_dep="baseline", title="Pairwise F3xF4: Thao Trường R4 .tang-thu-cac-widget -> deep-linked lesson modal", fn=t3_04_thao_truong_r4_widget_to_tang_thu_cac_deeplink)
    reporter.run_check(check_id="T3-05", tier="T3", feature="F1", milestone_dep="baseline", title="Pairwise F1xF3: quan-anh-hoi theme toggle persists to thao-truong PDF export", fn=t3_05_qah_theme_toggle_persists_to_thao_truong_export)
    reporter.run_check(check_id="T3-06", tier="T3", feature="F3", milestone_dep="baseline", title="Pairwise F1xF3: Exam submission populates Mistakes & Analytics tabs across reload", fn=t3_06_exam_mistakes_and_analytics_persistence)
