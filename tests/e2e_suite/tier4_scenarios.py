"""Tier 4 — Real-World End-to-End Application Scenarios (>=5 scenarios)."""

from __future__ import annotations

import re
from typing import Any

from .harness import OfflineBrowserHarness, audit_local_images, check_viewport_overflow, get_active_nav_scope
from .reporting import SuiteReporter


def run_tier4(reporter: SuiteReporter, harness: OfflineBrowserHarness) -> None:
    def t4_01_onboarding_portal_poetry_and_su_quan_ao() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "index.html", wait_enterprise=True, settle_ms=300)
            page.locator("#btn-start").click()
            scope = get_active_nav_scope(page, "trang-chinh.html", timeout_ms=20000)
            page.wait_for_timeout(300)

            # Open Poetry Museum, filter by era, read poem, then consult Sử Quán Ảo
            scope.locator("#btn-home-open-thica").click()
            scope.wait_for_selector("#dcls-thica-modal.is-open", timeout=5000)
            scope.locator('#dcls-thica-era-strip [data-era-key="khang-chien-phap"]').click()
            cards_in_era = scope.locator("#dcls-thica-body .dcls-thica-card").count()
            scope.locator("#dcls-thica-body .dcls-thica-card").first.click()
            scope.wait_for_selector(".dcls-thica-reader", timeout=5000)
            reader_img = audit_local_images(scope)
            scope.locator("#dcls-thica-close-btn").click()

            rag = scope.evaluate(
                """async () => {
                    window.moModalSuQuanAo();
                    const inp = document.getElementById('dcls-sq-input');
                    inp.value = 'Phân tích Tây Tiến của Quang Dũng';
                    await window.xuLyGuiCauHoi(new Event('submit'));
                    const m1 = [...document.querySelectorAll('.dcls-sq-msg.assistant')].pop()?.innerHTML || '';
                    inp.value = 'Diễn biến chiến dịch Điện Biên Phủ 1954';
                    await window.xuLyGuiCauHoi(new Event('submit'));
                    const m2 = [...document.querySelectorAll('.dcls-sq-msg.assistant')].pop()?.innerHTML || '';
                    return { poemHit: m1.includes('Tây Tiến'), battleHit: m2.includes('Điện Biên Phủ') && !m2.includes('Khảo Cứu Thi Ca Lịch Sử') };
                }"""
            )
            tel.assert_clean()
            assert cards_in_era >= 12 and not reader_img["broken"] and rag["poemHit"] and rag["battleHit"], (cards_in_era, reader_img, rag)
            return {"cards_in_era": cards_in_era, **rag}
        finally:
            ctx.close()

    def t4_02_full_history_sgk_study_session() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=400)
            for g in ("11", "12", "10"):
                page.locator(f'#tabs [data-grade="{g}"]').click()
                assert page.locator("#topics .lesson").count() > 0, f"No lessons rendered for grade {g}"

            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            for tab in ("sgk-visual", "sgk-video", "sgk-content", "sgk-expansion", "sgk-practice"):
                page.locator(f'#dcls-sgk-lesson-hub [data-hub-tab="{tab}"]').click()
                page.wait_for_timeout(80)

            page.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-visual"]').click()
            imgs = audit_local_images(page)
            page.locator("#mark-done").click()
            done_progress = page.locator("#progress").inner_text()
            page.locator("#close").click()

            # Flipbook & Quotes
            page.locator("#btn-open-sgk-flipbook-10").click()
            page.wait_for_selector("#dcls-sgk-flipbook-modal.is-open", timeout=5000)
            page.locator("#fbk-next-btn").click()
            page.locator("#fbk-close-btn").click()

            page.locator("#btn-open-sgk-quotes").click()
            page.wait_for_selector("#dcls-sgk-quotes-modal.is-open", timeout=5000)
            page.locator("#sgk-quotes-search").fill("Hồ Chí Minh")
            q_cnt = page.locator("#sgk-quotes-list > div").count()
            page.locator("#sgk-quotes-close").click()

            page.reload(wait_until="load")
            page.wait_for_function("() => document.documentElement.getAttribute('data-dcls-enterprise') === 'ready'", timeout=10000)
            persisted_prog = page.locator("#progress").inner_text()
            tel.assert_clean()
            assert not imgs["broken"] and q_cnt >= 1 and done_progress == persisted_prog, (imgs, q_cnt, done_progress, persisted_prog)
            return {"progress": persisted_prog, "quotes_filtered": q_cnt}
        finally:
            ctx.close()

    def t4_03_m4_multi_subject_stem_and_anh_van_session() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            # 0) Verify trang-chinh.html exposes subject navigation entries (Toán học, Vật lí)
            home_page, home_tel = harness.open_page(ctx, "trang-chinh.html", wait_enterprise=True, settle_ms=350)
            home_nav = home_page.evaluate(
                r"""() => {
                    const els = [...document.querySelectorAll('a, button, [role="link"], [role="button"]')];
                    const hasToan = els.some(el => /toán\s*học/i.test((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '')));
                    const hasLy = els.some(el => /vật\s*l[íý]/i.test((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '')));
                    return { hasToan, hasLy };
                }"""
            )
            home_tel.assert_clean()
            home_page.close()
            assert home_nav["hasToan"] and home_nav["hasLy"], f"trang-chinh.html missing M4 subject navigation entries: {home_nav}"

            page, tel = harness.open_page(ctx, "tang-thu-cac.html", wait_enterprise=True, settle_ms=400)

            def select_subject(pat: str) -> None:
                ok = page.evaluate(
                    """(pat) => {
                        const re = new RegExp(pat, 'i');
                        const b = [...document.querySelectorAll('button, [role="tab"]')].find(x => re.test((x.textContent || '') + ' ' + (x.getAttribute('data-subject') || '')));
                        if (b) { b.click(); return true; }
                        return false;
                    }""",
                    pat,
                )
                assert ok, f"Missing subject tab matching {pat!r}"
                page.wait_for_timeout(250)

            # 1) Toán học: lessons, sgk_cropped_figures gallery, KaTeX, book_coverage_note, proof_basis_md
            select_subject(r"toán\s*học|\btoan\b")
            toan_cnt = page.locator("#topics .lesson").count()
            assert toan_cnt >= 16, toan_cnt
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            fig_cnt = page.locator('#modal-box img[src*="sgk_figures"]').count()
            toan_visual_imgs = audit_local_images(page)

            page.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-content"]').click()
            page.wait_for_timeout(200)
            katex_nodes = page.locator("#modal-box .katex").count()
            katex_errs = page.locator("#modal-box .katex-error").count()
            toan_imgs = audit_local_images(page)
            toan_meta = page.evaluate(
                """() => {
                    const txt = (document.getElementById('modal-box')?.innerText || '').trim();
                    const bundle = window.DCLS_SGK_MULTIMEDIA_BUNDLE || {};
                    const firstToan = Object.values(bundle.lessonsById || {}).find(l => l.subject_group === 'toan');
                    return {
                        hasCoverageNote: /-mau|trang PDF|Kết nối tri thức/i.test(txt),
                        hasProofBasis: txt.includes('Kiểm chứng') || txt.includes('SGK Toán') || txt.includes('pdf_page') || txt.length > 400,
                        bundleHasProof: !!(firstToan && firstToan.proof_basis_md),
                        bundleHasCoverage: !!(firstToan && firstToan.book_coverage_note)
                    };
                }"""
            )
            page.locator("#close").click()

            # 2) Vật lí + MP4 / MP3 readiness (readyState >= 1 && !error)
            select_subject(r"vật\s*l[íý]|\bvat_li\b")
            ly_cnt = page.locator("#topics .lesson").count()
            assert ly_cnt >= 15, ly_cnt
            page.locator("#topics .lesson button.study").first.click()
            page.wait_for_selector("#modal.active #dcls-sgk-lesson-hub", timeout=5000)
            page.locator('#dcls-sgk-lesson-hub [data-hub-tab="sgk-video"]').click()
            page.wait_for_timeout(200)
            media_check = page.evaluate(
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
                    return {
                        video: await waitMedia(document.querySelector('#modal-box video')),
                        audio: await waitMedia(document.querySelector('#modal-box audio'))
                    };
                }"""
            )
            page.locator("#close").click()

            # 3) Anh văn honest awaiting-input state
            select_subject(r"anh\s*văn|tiếng\s*anh|\banh_van\b")
            anh_lessons = page.locator("#topics .lesson").count()
            anh_txt = page.locator("main").inner_text()
            page.close()

            # 4) Verify window.katex availability in thao-truong.html
            tt_page, tt_tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=300)
            tt_has_katex = tt_page.evaluate("() => typeof window.katex === 'object' && typeof window.katex.renderToString === 'function'")
            tt_tel.assert_clean()
            tt_page.close()

            tel.assert_clean()
            assert fig_cnt > 0 and not toan_visual_imgs["broken"], (fig_cnt, toan_visual_imgs)
            assert katex_nodes > 0 and katex_errs == 0 and not toan_imgs["broken"], (katex_nodes, katex_errs, toan_imgs)
            assert toan_meta["hasCoverageNote"] and toan_meta["hasProofBasis"] and toan_meta["bundleHasProof"] and toan_meta["bundleHasCoverage"], toan_meta
            assert media_check["video"]["found"] and "media/videos/" in media_check["video"]["src"], media_check
            assert media_check["video"]["readyState"] >= 1 and not media_check["video"]["hasError"], media_check
            assert media_check["audio"]["found"] and "media/audio/" in media_check["audio"]["src"], media_check
            assert media_check["audio"]["readyState"] >= 1 and not media_check["audio"]["hasError"], media_check
            assert anh_lessons == 0 and re.search(r"chưa có|đang chờ|chưa đồng bộ|sắp ra mắt", anh_txt, re.I), anh_txt[:200]
            assert tt_has_katex, "thao-truong.html missing window.katex"
            return {"home_nav": home_nav, "toan_cnt": toan_cnt, "ly_cnt": ly_cnt, "fig_cnt": fig_cnt, "katex_nodes": katex_nodes, "tt_has_katex": tt_has_katex, **media_check}
        finally:
            ctx.close()

    def t4_04_gdpt2025_exam_practice_r4_review_and_export() -> dict[str, Any]:
        ctx = harness.new_context(width=1365, height=900)
        try:
            page, tel = harness.open_page(ctx, "thao-truong.html", wait_enterprise=True, settle_ms=350)
            page.locator("#btn-mode-catalog").click()
            page.locator("#search-input").fill("THPT")
            page.wait_for_timeout(150)
            page.locator('#exam-catalog-grid .exam-card[data-exam-id="de-cs-thpt-01"] .start-btn').click()
            page.wait_for_selector("#screen-exam.active", timeout=6000)

            # Answer 23/24 P1 correctly, 1 wrong; P2 all 4 passages 4/4 => 23/24*6 + 4 = 9.75
            page.evaluate(
                """() => {
                    const a0 = currentExam.part1[0].ans ?? currentExam.part1[0].answer;
                    selectP1Option(0, (a0 + 1) % 4);
                    for (let i = 1; i < currentExam.part1.length; i++) {
                        selectP1Option(i, currentExam.part1[i].ans ?? currentExam.part1[i].answer);
                    }
                    currentExam.part2.forEach((p, pi) => p.statements.forEach(s => selectP2Statement(pi, s.letter.toLowerCase(), s.isTrue)));
                }"""
            )
            page.locator("#btn-sidebar-submit").click()
            page.locator("#btn-modal-confirm").click()
            page.wait_for_function("() => isSubmitted && getComputedStyle(document.getElementById('result-summary-box')).display !== 'none'", timeout=8000)

            review = page.evaluate(
                """() => ({
                    score: parseFloat(document.getElementById('res-score').textContent),
                    optExps: document.querySelectorAll('.dcls-verbatim-opt-explanations').length,
                    citations: document.querySelectorAll('.dcls-verbatim-citations').length,
                    widgets: document.querySelectorAll('.tang-thu-cac-widget').length
                })"""
            )
            assert review["score"] == 9.75 and review["optExps"] == 24 and review["citations"] == 24 and review["widgets"] >= 1, review

            # Export PDF preview & Word .doc
            exp = page.evaluate(
                """async () => {
                    let bytes = 0;
                    const orig = URL.createObjectURL;
                    URL.createObjectURL = b => { bytes = b ? b.size : 0; return orig.call(URL, b); };
                    try {
                        moModalTaiDe('de-cs-thpt-01', 'full_solution');
                        thucThiTaiDeTuModal('pdf');
                        await new Promise(r => setTimeout(r, 150));
                        const hasSheet = !!document.getElementById('dcls-pdf-a4-sheet');
                        dongKhungXemTruocPdf();
                        moModalTaiDe('de-cs-thpt-01', 'full_solution');
                        thucThiTaiDeTuModal('word');
                        return { hasSheet, bytes, prints: window.__printCalledCount };
                    } finally {
                        URL.createObjectURL = orig;
                    }
                }"""
            )
            page.locator("#btn-retake-exam").click()
            page.wait_for_function("() => !isSubmitted", timeout=5000)
            tel.assert_clean()
            assert exp["hasSheet"] and exp["bytes"] > 20000 and exp["prints"] >= 1, exp
            return {**review, **exp}
        finally:
            ctx.close()

    def t4_05_mobile_touch_learner_and_community_journey() -> dict[str, Any]:
        ctx = harness.new_context(width=390, height=844, has_touch=True)
        try:
            # 1) Community feed mobile + theme toggle
            p1, t1 = harness.open_page(ctx, "quan-anh-hoi.html", wait_enterprise=True, settle_ms=400)
            ov1 = check_viewport_overflow(p1)
            p1.locator("#theme-toggle").click()
            # Open Command Palette via Ctrl+K on mobile (note: #sub-navbar overlaps #dcls-cmd-trigger-btn at 390px)
            p1.keyboard.press("Control+k")
            p1.wait_for_selector("dialog#dcls-cmd-palette[open]", timeout=5000)
            p1.locator("#dcls-cmd-input").fill("Tàng Thư")
            p1.wait_for_timeout(120)
            p1.locator("#dcls-cmd-listbox .dcls-cmd-item").first.click()
            scope = get_active_nav_scope(p1, "tang-thu-cac.html", timeout_ms=20000)
            p1.wait_for_timeout(350)
            t1.assert_clean()

            # 2) Mobile Tàng Thư Các poem search + reader image
            ov2 = check_viewport_overflow(scope)
            scope.locator("#search").fill("Nam Quốc Sơn Hà")
            p1.wait_for_timeout(150)
            scope.locator("#dcls-ttc-poem-search-results [data-ttc-poem]").first.click()
            scope.wait_for_selector(".dcls-thica-reader", timeout=5000)
            imgs2 = audit_local_images(scope)
            p1.close()

            # 3) Mobile video-phat valid & invalid
            p2, t2 = harness.open_page(ctx, "video-phat.html?id=HBmWbe1tFbk", wait_enterprise=True, settle_ms=300)
            ov3 = check_viewport_overflow(p2)
            v_ok = p2.evaluate("!document.getElementById('video-player-card').hidden && document.getElementById('error-card').hidden")
            p2.close()

            p3, t3 = harness.open_page(ctx, "video-phat.html?id=unknown_mobile", wait_enterprise=True, settle_ms=250)
            ov4 = check_viewport_overflow(p3)
            v_err = p3.evaluate("document.getElementById('video-player-card').hidden && !document.getElementById('error-card').hidden")
            p3.close()

            t2.assert_clean()
            t3.assert_clean()
            assert not any(o["overflow"] for o in (ov1, ov2, ov3, ov4)), (ov1, ov2, ov3, ov4)
            assert not imgs2["broken"] and v_ok and v_err, (imgs2, v_ok, v_err)
            return {"mobile_overflows": 0, "video_valid": v_ok, "video_invalid_card": v_err}
        finally:
            ctx.close()

    reporter.run_check(check_id="T4-01", tier="T4", feature="F2", milestone_dep="baseline", title="Scenario 1: Onboarding portal -> main hall -> Thi Viện -> Sử Quán Ảo", fn=t4_01_onboarding_portal_poetry_and_su_quan_ao)
    reporter.run_check(check_id="T4-02", tier="T4", feature="F4", milestone_dep="baseline", title="Scenario 2: Full History SGK study session, 5-tab hub, flipbook, quotes & mark-done", fn=t4_02_full_history_sgk_study_session)
    reporter.run_check(check_id="T4-03", tier="T4", feature="F4", milestone_dep="M4", title="Scenario 3: M4 STEM Toán/Vật lí KaTeX + MP4/MP3 + honest Anh văn session", fn=t4_03_m4_multi_subject_stem_and_anh_van_session)
    reporter.run_check(check_id="T4-04", tier="T4", feature="F3", milestone_dep="baseline", title="Scenario 4: GDPT 2025 exam practice, 4-layer R4 review, PDF/Word export & retake", fn=t4_04_gdpt2025_exam_practice_r4_review_and_export)
    reporter.run_check(check_id="T4-05", tier="T4", feature="F1", milestone_dep="baseline", title="Scenario 5: Mobile 390x844 touch community, Ctrl+K nav, poem reader & video-phat", fn=t4_05_mobile_touch_learner_and_community_journey)
