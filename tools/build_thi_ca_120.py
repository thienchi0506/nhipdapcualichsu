#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Builds `ui-system/thi-ca-lich-su-120.js`:
Authentic Vietnamese Historical Poems & Heroic Proclamations with Images,
Interactive Modal Gallery, Sớ Lụa Reader, AI Voice Recitation, Search & 8-Era Filter.
"""

from __future__ import annotations
import copy
import json
import os
from pathlib import Path
import re
import sys
import unicodedata
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from tools.poems_part1 import POEMS_PART_1
from tools.poems_part2 import POEMS_PART_2

ROOT = Path(__file__).resolve().parent.parent
OUT_JS = ROOT / "ui-system" / "thi-ca-lich-su-120.js"

ERA_META = [
    {"key": "all", "label": "📜 Tất Cả (__POEM_COUNT__ Bài)", "short": "Tất cả"},
    {"key": "ngo-dinh-le-ly", "label": "🏛️ Ngô – Đinh – Tiền Lê – Lý", "short": "Ngô – Đinh – Lê – Lý"},
    {"key": "dong-a-tran", "label": "⚔️ Hào Khí Đông A Thời Trần – Hồ", "short": "Trần – Hồ"},
    {"key": "lam-son-le", "label": "🛡️ Bình Ngô & Lê Sơ – Mạc", "short": "Lam Sơn – Lê – Mạc"},
    {"key": "tay-son-nom", "label": "🚩 Lê Trung Hưng – Tây Sơn & Cổ Điển", "short": "Tây Sơn & Cổ Điển"},
    {"key": "nguyen-can-vuong", "label": "🔥 Triều Nguyễn, Cần Vương & Đông Du", "short": "Cần Vương – Đông Du"},
    {"key": "cach-mang-bac-ho", "label": "⭐ Cách Mạng & Nhật Ký Trong Tù", "short": "Nhật Ký Trong Tù"},
    {"key": "khang-chien-phap", "label": "🎺 Kháng Chiến Chống Pháp (1945–1954)", "short": "Chống Pháp"},
    {"key": "khang-chien-my-bien-dao", "label": "🌊 Chống Mỹ, Đổi Mới & Biển Đảo", "short": "Chống Mỹ & Biển Đảo"},
]

CANONICAL_ERA_LABELS = {
    "ngo-dinh-le-ly": "Ngô – Đinh – Tiền Lê – Lý",
    "dong-a-tran": "Hào Khí Đông A Thời Trần – Hồ",
    "lam-son-le": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "tay-son-nom": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "nguyen-can-vuong": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "cach-mang-bac-ho": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "khang-chien-phap": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "khang-chien-my-bien-dao": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
}


def _check_case_exact_path(rel_path: str) -> Path:
    parts = Path(rel_path).parts
    assert parts and not Path(rel_path).is_absolute(), f"Path must be relative: {rel_path}"
    cur = ROOT
    for part in parts:
        entries = os.listdir(cur)
        assert part in entries, f"Case-sensitive path mismatch or missing segment {part!r} in {rel_path}"
        cur = cur / part
    assert cur.is_file() and cur.stat().st_size > 0, f"Empty or non-file image: {rel_path}"
    return cur


def _is_forbidden_phien_am_cp(cp: int) -> bool:
    return (
        0x2E80 <= cp <= 0x2FFF
        or 0x3000 <= cp <= 0x303F
        or 0x3400 <= cp <= 0x4DBF
        or 0x4E00 <= cp <= 0x9FFF
        or 0xF900 <= cp <= 0xFAFF
        or 0xFF00 <= cp <= 0xFFEF
        or 0x20000 <= cp <= 0x2FA1F
    )


def validate_poems(poems: list[dict]) -> None:
    assert len(poems) >= 120, f"Expected >= 120 poems, got {len(poems)}"
    valid_era_keys = {e["key"] for e in ERA_META if e["key"] != "all"}
    era_counts = {k: 0 for k in valid_era_keys}
    seen_ids = set()
    seen_titles = set()
    required_fields = (
        "id", "title", "author", "year", "eraKey", "eraLabel",
        "genre", "image", "imageCaption", "verses", "hoanCanh", "giaTri", "nguon",
    )
    single_line_fields = (
        "id", "hanTitle", "title", "author", "year", "eraKey", "eraLabel", "genre", "image",
    )

    for p in poems:
        raw_id = p.get("id")
        assert isinstance(raw_id, str), f"Non-string poem id: {raw_id!r}"
        assert raw_id and raw_id == raw_id.strip(), f"Blank or whitespace-padded poem id: {raw_id!r}"
        pid = raw_id
        assert re.fullmatch(r"[a-z0-9-]+", pid), f"Invalid poem id format (must match ^[a-z0-9-]+$): {pid!r}"
        assert pid not in seen_ids, f"Duplicate poem id: {pid}"
        seen_ids.add(pid)

        for field_name, raw_val in p.items():
            assert isinstance(raw_val, str), f"Non-string field {field_name!r} in {pid}: {raw_val!r}"
            assert "\r" not in raw_val and "\t" not in raw_val, (
                f"Forbidden CR/TAB control char in field {field_name!r} of {pid}"
            )
            if raw_val:
                assert raw_val == raw_val.strip(), (
                    f"Leading/trailing whitespace forbidden in field {field_name!r} of {pid}: {raw_val!r}"
                )

        for sl_field in single_line_fields:
            sl_val = p.get(sl_field, "")
            assert "\n" not in sl_val, f"Newline forbidden in single-line field {sl_field!r} of {pid}"

        for req in required_fields:
            val = p.get(req)
            assert isinstance(val, str) and val != "", f"Missing {req} in {pid}"

        norm_title = " ".join(p["title"].split()).casefold()
        norm_author = " ".join(p["author"].split()).casefold()
        key_title = (norm_title, norm_author)
        assert key_title not in seen_titles, f"Duplicate normalized poem title+author: {key_title}"
        seen_titles.add(key_title)

        era_key = p["eraKey"]
        assert era_key in valid_era_keys, f"Invalid eraKey {era_key!r} in {pid}"
        expected_label = CANONICAL_ERA_LABELS.get(era_key)
        assert p["eraLabel"] == expected_label, (
            f"Mismatched eraLabel in {pid}: {p['eraLabel']!r} != {expected_label!r}"
        )
        era_counts[era_key] += 1

        img_rel = p["image"]
        assert "\\" not in img_rel, f"Backslash in image path forbidden in {pid}: {img_rel}"
        assert not img_rel.startswith(("http://", "https://")), f"External image URL forbidden in {pid}: {img_rel}"
        img_path = _check_case_exact_path(img_rel)
        try:
            with Image.open(img_path) as im:
                im.verify()
            with Image.open(img_path) as im_load:
                im_load.load()
        except Exception as exc:
            raise AssertionError(f"Invalid or non-raster image in {pid} ({img_rel}): {exc}") from exc

        chu_han = p.get("chuHan", "")
        phien_am = p.get("phienAm", "")
        if chu_han and phien_am:
            assert len(chu_han.splitlines()) == len(phien_am.splitlines()), (
                f"chuHan/phienAm line count mismatch in {pid}: "
                f"{len(chu_han.splitlines())} != {len(phien_am.splitlines())}"
            )

        for ch in phien_am:
            cp = ord(ch)
            assert not _is_forbidden_phien_am_cp(cp), (
                f"Forbidden CJK/Kangxi/Fullwidth codepoint U+{cp:04X} ({ch!r}) in phienAm of {pid}"
            )
            name = unicodedata.name(ch, "")
            assert not name.startswith("CJK"), f"CJK ideograph {ch!r} ({name}) forbidden in phienAm of {pid}"

        # Ensure no stray exotic scripts, replacement chars, or Unicode control/format chars (Cc/Cf/Cs/Co/Cn)
        all_text = " ".join(p.values())
        for ch in all_text:
            if ch == "\n":
                continue
            assert ch != "\ufffd", f"Replacement char U+FFFD in {pid}"
            cat = unicodedata.category(ch)
            assert not cat.startswith("C"), f"Forbidden Unicode control/format char U+{ord(ch):04X} ({cat}) in {pid}"
            name = unicodedata.name(ch, "")
            for bad in ("KATAKANA", "HIRAGANA", "HANGUL", "CYRILLIC", "ARABIC", "MYANMAR", "DEVANAGARI", "THAI", "HEBREW"):
                assert bad not in name, f"Stray {bad} char {ch!r} ({name}) in {pid}"

    for ek, cnt in era_counts.items():
        assert cnt >= 16, f"Era {ek!r} has only {cnt} poems (< 16)"


JS_CONTROLLER_TEMPLATE = r"""/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — THI VIỆN LỊCH SỬ & HÙNG VĂN ĐẠI VIỆT (__POEM_COUNT__ BÀI THƠ CÓ ẢNH)
   File        : ui-system/thi-ca-lich-su-120.js
   Generated   : tools/build_thi_ca_120.py
   ========================================================================== */
(function (window, document) {
  'use strict';
  if (!window || !document) return;
  if (window.__DCLS_THI_CA_120_BOOTED__) return;
  window.__DCLS_THI_CA_120_BOOTED__ = true;

  var ERAS = __ERAS_JSON__;
  var POEMS = __POEMS_JSON__;

  window.DCLS_THI_CA_ERAS = ERAS;
  window.DCLS_THI_CA_LICH_SU = POEMS;

  var state = {
    era: 'all',
    genre: 'all',
    query: '',
    activePoemId: null,
    fontRem: 1.08,
    speaking: false
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normVi(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildScrollFallbackSvg(poem) {
    var title = String((poem && poem.title) || 'Thi Ca Lịch Sử').slice(0, 34);
    var author = String((poem && poem.author) || 'Đại Việt').slice(0, 36);
    var year = String((poem && poem.year) || '');
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#3b120e"/><stop offset="55%" stop-color="#6b1d16"/><stop offset="100%" stop-color="#1f110b"/>' +
      '</linearGradient></defs>' +
      '<rect width="640" height="380" fill="url(#g)"/>' +
      '<rect x="18" y="18" width="604" height="344" rx="14" fill="none" stroke="#d4af37" stroke-width="2.5" stroke-opacity="0.75"/>' +
      '<circle cx="320" cy="145" r="78" fill="none" stroke="#d4af37" stroke-width="1.4" stroke-opacity="0.32"/>' +
      '<circle cx="320" cy="145" r="52" fill="#d4af37" fill-opacity="0.12" stroke="#ffd978" stroke-width="1.2" stroke-opacity="0.45"/>' +
      '<text x="320" y="156" text-anchor="middle" fill="#ffd978" font-family="Georgia,serif" font-size="34" font-weight="bold">詩</text>' +
      '<text x="320" y="246" text-anchor="middle" fill="#fff6e3" font-family="Georgia,serif" font-size="22" font-weight="bold">' + esc(title) + '</text>' +
      '<text x="320" y="280" text-anchor="middle" fill="#f0d7a7" font-family="Georgia,serif" font-size="15">' + esc(author) + '</text>' +
      '<text x="320" y="314" text-anchor="middle" fill="#ffd978" font-family="Georgia,serif" font-size="13">' + esc(year) + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  window.__dclsPoemImgFallback = function (imgEl, poemId) {
    if (!imgEl || imgEl.dataset.fallbackApplied === '1') return;
    imgEl.dataset.fallbackApplied = '1';
    var found = null;
    for (var i = 0; i < POEMS.length; i++) {
      if (POEMS[i].id === poemId) {
        found = POEMS[i];
        break;
      }
    }
    imgEl.src = buildScrollFallbackSvg(found);
  };

  function getFilteredPoems() {
    var q = normVi(state.query);
    return POEMS.filter(function (p) {
      if (state.era !== 'all' && p.eraKey !== state.era) return false;
      if (state.genre !== 'all') {
        var gNorm = normVi(p.genre);
        var isModernEra = p.eraKey === 'cach-mang-bac-ho' || p.eraKey === 'khang-chien-phap' || p.eraKey === 'khang-chien-my-bien-dao';
        if (state.genre === 'tu-tuyet' && gNorm.indexOf('tu tuyet') === -1) return false;
        if (state.genre === 'bat-cu' && gNorm.indexOf('bat cu') === -1 && gNorm.indexOf('co phong') === -1) return false;
        if (state.genre === 'luc-bat' && gNorm.indexOf('luc bat') === -1 && gNorm.indexOf('khuc ngam') === -1) return false;
        if (state.genre === 'hung-van' && gNorm.indexOf('hich') === -1 && gNorm.indexOf('cao') === -1 && gNorm.indexOf('chieu') === -1 && gNorm.indexOf('tuyen ngon') === -1 && gNorm.indexOf('phu') === -1 && gNorm.indexOf('van te') === -1 && gNorm.indexOf('hieu du') === -1) return false;
        if (state.genre === 'hien-dai') {
          var isClassicalTang = gNorm.indexOf('tu tuyet') !== -1 || gNorm.indexOf('bat cu') !== -1 || gNorm.indexOf('co phong') !== -1 || gNorm.indexOf('ke thien') !== -1;
          var hasModernMarker = gNorm.indexOf('tu do') !== -1 || gNorm.indexOf('7 chu') !== -1 || gNorm.indexOf('8 chu') !== -1 || gNorm.indexOf('5 chu') !== -1 || gNorm.indexOf('ngu ngon') !== -1 || gNorm.indexOf('truong ca') !== -1 || gNorm.indexOf('tho moi') !== -1 || gNorm.indexOf('hien dai') !== -1;
          if (!isModernEra || isClassicalTang || !hasModernMarker) return false;
        }
      }
      if (!q) return true;
      var hay = normVi(p.title + ' ' + (p.hanTitle || '') + ' ' + p.author + ' ' + p.year + ' ' + p.eraLabel + ' ' + p.genre + ' ' + p.verses + ' ' + (p.phienAm || '') + ' ' + p.hoanCanh);
      return hay.indexOf(q) !== -1;
    });
  }

  function stopPoemSpeech() {
    state.speaking = false;
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
    var btn = document.getElementById('dcls-thica-speak-btn');
    if (btn) btn.innerHTML = '🎙️ Ngâm / Đọc Diễn Cảm AI';
  }

  function ensureModal() {
    var existing = document.getElementById('dcls-thica-modal');
    if (existing) return existing;

    var overlay = document.createElement('div');
    overlay.id = 'dcls-thica-modal';
    overlay.className = 'dcls-thica-modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Thi Viện Lịch Sử & Hùng Văn Đại Việt — ' + POEMS.length + ' Bài Thơ Có Ảnh Tư Liệu');

    overlay.innerHTML =
      '<div class="dcls-thica-modal-shell">' +
        '<header class="dcls-thica-header">' +
          '<div class="dcls-thica-header-brand">' +
            '<div class="dcls-thica-header-seal" aria-hidden="true">✍️</div>' +
            '<div>' +
              '<h2 class="dcls-thica-header-title">Thi Viện Lịch Sử &amp; Hùng Văn Đại Việt (' + POEMS.length + ' Thi Phẩm Có Ảnh)</h2>' +
              '<p class="dcls-thica-header-sub">Từ Quốc Tộ (980), Nam Quốc Sơn Hà (1077), Hào Khí Đông A, Bình Ngô, Thơ Nôm đến Nhật Ký Trong Tù, Điện Biên, Trường Sơn &amp; Biển Đảo</p>' +
            '</div>' +
          '</div>' +
          '<div class="dcls-thica-header-actions">' +
            '<button type="button" class="dcls-thica-hdr-btn" id="dcls-thica-random-btn">🎲 Đọc Ngẫu Nhiên 1 Bài</button>' +
            '<button type="button" class="dcls-thica-hdr-btn dcls-thica-hdr-btn--close" id="dcls-thica-close-btn">✕ Đóng Thi Viện</button>' +
          '</div>' +
        '</header>' +
        '<div class="dcls-thica-toolbar" id="dcls-thica-toolbar">' +
          '<div class="dcls-thica-search-row">' +
            '<div class="dcls-thica-search-box">' +
              '<input type="search" id="dcls-thica-search" class="dcls-thica-search-input" placeholder="🔍 Tìm tên bài thơ, câu thơ, tác giả (Lý Thường Kiệt, Nguyễn Trãi, Hồ Chí Minh, Tố Hữu, Quang Dũng...)"/>' +
              '<button type="button" class="dcls-thica-search-clear" id="dcls-thica-clear" aria-label="Xóa tìm kiếm">×</button>' +
            '</div>' +
            '<select id="dcls-thica-genre" class="dcls-thica-genre-select" aria-label="Lọc theo thể loại thơ văn">' +
              '<option value="all">📚 Tất cả thể loại</option>' +
              '<option value="hung-van">📜 Tuyên ngôn · Hịch · Cáo · Chiếu · Phú</option>' +
              '<option value="tu-tuyet">🀄 Tứ tuyệt (Ngũ ngôn &amp; Thất ngôn)</option>' +
              '<option value="bat-cu">🏛️ Bát cú Đường luật (Hán &amp; Nôm)</option>' +
              '<option value="luc-bat">🌾 Lục bát &amp; Song thất lục bát</option>' +
              '<option value="hien-dai">🔥 Thơ Mới, Tự do &amp; Trường ca kháng chiến</option>' +
            '</select>' +
            '<span class="dcls-thica-count-label" id="dcls-thica-count">Hiển thị ' + POEMS.length + ' / ' + POEMS.length + ' thi phẩm</span>' +
          '</div>' +
          '<div class="dcls-thica-era-strip" id="dcls-thica-era-strip" role="tablist" aria-label="Lọc theo thời đại lịch sử">' +
            ERAS.map(function (e) {
              return '<button type="button" class="dcls-thica-era-chip' + (e.key === 'all' ? ' active' : '') + '" data-era-key="' + esc(e.key) + '">' + esc(e.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="dcls-thica-body" id="dcls-thica-body"></div>' +
      '</div>';

    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) closeModal();
    });

    document.getElementById('dcls-thica-close-btn').addEventListener('click', closeModal);

    document.getElementById('dcls-thica-random-btn').addEventListener('click', function () {
      var pool = getFilteredPoems();
      if (!pool.length) pool = POEMS;
      var pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) openPoemDetail(pick.id);
    });

    var searchEl = document.getElementById('dcls-thica-search');
    var clearBtn = document.getElementById('dcls-thica-clear');
    searchEl.addEventListener('input', function () {
      state.query = this.value || '';
      state.activePoemId = null;
      clearBtn.style.display = state.query ? 'inline-flex' : 'none';
      renderModalBody();
    });
    clearBtn.addEventListener('click', function () {
      searchEl.value = '';
      state.query = '';
      clearBtn.style.display = 'none';
      state.activePoemId = null;
      renderModalBody();
      searchEl.focus();
    });

    document.getElementById('dcls-thica-genre').addEventListener('change', function () {
      state.genre = this.value || 'all';
      state.activePoemId = null;
      renderModalBody();
    });

    document.getElementById('dcls-thica-era-strip').addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-era-key]');
      if (!chip) return;
      state.era = chip.getAttribute('data-era-key') || 'all';
      state.activePoemId = null;
      syncEraChips();
      renderModalBody();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && overlay.classList.contains('is-open')) {
        if (state.activePoemId) {
          stopPoemSpeech();
          state.activePoemId = null;
          renderModalBody();
        } else {
          closeModal();
        }
      }
    });

    return overlay;
  }

  function syncEraChips() {
    var strip = document.getElementById('dcls-thica-era-strip');
    if (!strip) return;
    strip.querySelectorAll('[data-era-key]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-era-key') === state.era);
    });
  }

  function renderModalBody() {
    var body = document.getElementById('dcls-thica-body');
    var toolbar = document.getElementById('dcls-thica-toolbar');
    var countEl = document.getElementById('dcls-thica-count');
    if (!body) return;

    var list = getFilteredPoems();
    if (countEl) {
      countEl.textContent = 'Hiển thị ' + list.length + ' / ' + POEMS.length + ' thi phẩm';
    }

    if (state.activePoemId) {
      if (toolbar) toolbar.style.display = 'none';
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === state.activePoemId) { idx = i; break; }
      }
      var poem = idx >= 0 ? list[idx] : POEMS.find(function (x) { return x.id === state.activePoemId; });
      if (!poem) {
        state.activePoemId = null;
        if (toolbar) toolbar.style.display = 'flex';
      } else {
        var prevPoem = list.length > 1 && idx >= 0 ? list[(idx - 1 + list.length) % list.length] : null;
        var nextPoem = list.length > 1 && idx >= 0 ? list[(idx + 1) % list.length] : null;
        body.innerHTML = renderReaderHtml(poem, prevPoem, nextPoem);
        body.scrollTop = 0;
        bindReaderEvents(poem, prevPoem, nextPoem);
        return;
      }
    }

    if (toolbar) toolbar.style.display = 'flex';
    if (!list.length) {
      body.innerHTML =
        '<div style="text-align:center;padding:48px 20px;color:#5c3a21;">' +
          '<p style="font-size:16px;font-weight:700;margin-bottom:10px;">🔍 Không tìm thấy bài thơ nào khớp với bộ lọc hiện tại.</p>' +
          '<button type="button" class="dcls-thica-btn dcls-thica-btn--primary" id="dcls-thica-reset-filter">Đặt lại bộ lọc để xem trọn bộ ' + POEMS.length + ' bài thơ</button>' +
        '</div>';
      var resetBtn = document.getElementById('dcls-thica-reset-filter');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.era = 'all';
          state.genre = 'all';
          state.query = '';
          var s = document.getElementById('dcls-thica-search');
          var g = document.getElementById('dcls-thica-genre');
          if (s) s.value = '';
          if (g) g.value = 'all';
          syncEraChips();
          renderModalBody();
        });
      }
      return;
    }

    body.innerHTML =
      '<div class="dcls-thica-grid">' +
        list.map(function (p, i) {
          var num = String(i + 1).padStart(3, '0');
          return (
            '<article class="dcls-thica-card" data-poem-id="' + esc(p.id) + '" tabindex="0" role="button" aria-label="Đọc bài thơ ' + esc(p.title) + '">' +
              '<div class="dcls-thica-card-media">' +
                '<img class="dcls-thica-card-img" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
                '<span class="dcls-thica-card-era-badge">#' + num + ' · ' + esc(p.eraLabel) + '</span>' +
                '<span class="dcls-thica-card-year-badge">' + esc(p.year) + '</span>' +
              '</div>' +
              '<div class="dcls-thica-card-content">' +
                '<div class="dcls-thica-card-genre">' + esc(p.genre) + '</div>' +
                '<h3 class="dcls-thica-card-title">' + esc(p.title) + (p.hanTitle ? ' <span style="font-weight:600;font-size:0.9em;color:#8b5a19;">(' + esc(p.hanTitle) + ')</span>' : '') + '</h3>' +
                '<div class="dcls-thica-card-author">✒️ ' + esc(p.author) + '</div>' +
                '<div class="dcls-thica-card-excerpt">' + esc(p.verses) + '</div>' +
                '<div class="dcls-thica-card-footer">' +
                  '<span>📜 Xem nguyên tác &amp; phân tích</span>' +
                  '<span>Đọc ngay ➔</span>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    body.querySelectorAll('.dcls-thica-card').forEach(function (card) {
      card.addEventListener('click', function () {
        openPoemDetail(this.getAttribute('data-poem-id'));
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPoemDetail(this.getAttribute('data-poem-id'));
        }
      });
    });
  }

  function renderReaderHtml(p, prevPoem, nextPoem) {
    var hasHan = Boolean((p.chuHan && p.chuHan.trim()) || (p.phienAm && p.phienAm.trim()));
    return (
      '<div class="dcls-thica-reader" style="--dcls-poem-font-size:' + state.fontRem.toFixed(2) + 'rem;">' +
        '<div class="dcls-thica-reader-topbar">' +
          '<button type="button" class="dcls-thica-btn" id="dcls-thica-back-list">← Quay về danh sách ' + POEMS.length + ' bài thơ</button>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-font-dec" title="Giảm cỡ chữ thơ">A−</button>' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-font-inc" title="Tăng cỡ chữ thơ">A+</button>' +
            '<button type="button" class="dcls-thica-btn dcls-thica-btn--primary" id="dcls-thica-speak-btn">🎙️ Ngâm / Đọc Diễn Cảm AI</button>' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-copy-btn">📋 Sao chép &amp; Dẫn chứng</button>' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-ask-ai">📜 Hỏi Sử Quan Ảo</button>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-thica-reader-hero">' +
          '<figure class="dcls-thica-reader-figure">' +
            '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
            '<figcaption>🖼️ ' + esc(p.imageCaption) + '</figcaption>' +
          '</figure>' +
          '<div>' +
            '<span class="dcls-thica-kicker" style="background:rgba(123,30,30,0.1);border-color:#8b1e1e;color:#7b1e1e;">' + esc(p.eraLabel) + '</span>' +
            '<h3 class="dcls-thica-reader-title">' + esc(p.title) + (p.hanTitle ? ' (' + esc(p.hanTitle) + ')' : '') + '</h3>' +
            '<div class="dcls-thica-reader-meta-grid">' +
              '<div class="dcls-thica-meta-item"><span>Tác giả</span><strong>' + esc(p.author) + '</strong></div>' +
              '<div class="dcls-thica-meta-item"><span>Niên đại sáng tác</span><strong>' + esc(p.year) + '</strong></div>' +
              '<div class="dcls-thica-meta-item"><span>Thể loại</span><strong>' + esc(p.genre) + '</strong></div>' +
            '</div>' +
            '<div class="dcls-thica-analysis-box" style="margin-top:8px;">' +
              '<h4>🏛️ Hoàn Cảnh Lịch Sử Ra Đời</h4>' +
              '<div>' + esc(p.hoanCanh) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-thica-scroll-box">' +
          (hasHan
            ? '<div class="dcls-thica-han-grid">' +
                (p.chuHan ? '<div class="dcls-thica-han-col"><h5>🀄 Nguyên Văn Chữ Hán</h5><div class="dcls-thica-verse-block">' + esc(p.chuHan) + '</div></div>' : '') +
                (p.phienAm ? '<div class="dcls-thica-han-col"><h5>🔤 Phiên Âm Hán – Việt</h5><div class="dcls-thica-verse-block" style="font-style:italic;">' + esc(p.phienAm) + '</div></div>' : '') +
              '</div>'
            : '') +
          '<h4 class="dcls-thica-scroll-heading">📜 ' + (hasHan ? 'Bản Dịch Thơ / Dịch Văn Kinh Điển' : 'Nguyên Tác Thi Phẩm') + '</h4>' +
          '<div class="dcls-thica-verse-block" style="font-weight:600;color:#4a1210;">' + esc(p.verses) + '</div>' +
        '</div>' +
        '<div class="dcls-thica-analysis-box">' +
          '<h4>✨ Giá Trị Tư Tưởng, Lịch Sử &amp; Nghệ Thuật</h4>' +
          '<p style="margin:0 0 10px;">' + esc(p.giaTri) + '</p>' +
          '<div style="font-size:13px;color:#6e4726;border-top:1px dashed #d8c39a;padding-top:8px;"><strong>📚 Nguồn tư liệu &amp; dẫn chứng học thuật:</strong> ' + esc(p.nguon) + '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid #e4d4b4;">' +
          (prevPoem ? '<button type="button" class="dcls-thica-btn" id="dcls-thica-prev-poem">◀ ' + esc(prevPoem.title) + '</button>' : '<span></span>') +
          (nextPoem ? '<button type="button" class="dcls-thica-btn dcls-thica-btn--primary" id="dcls-thica-next-poem">' + esc(nextPoem.title) + ' ▶</button>' : '<span></span>') +
        '</div>' +
      '</div>'
    );
  }

  function bindReaderEvents(poem, prevPoem, nextPoem) {
    var backBtn = document.getElementById('dcls-thica-back-list');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        stopPoemSpeech();
        state.activePoemId = null;
        renderModalBody();
      });
    }

    var decBtn = document.getElementById('dcls-thica-font-dec');
    var incBtn = document.getElementById('dcls-thica-font-inc');
    var readerEl = document.querySelector('.dcls-thica-reader');
    if (decBtn && readerEl) {
      decBtn.addEventListener('click', function () {
        state.fontRem = Math.max(0.9, state.fontRem - 0.1);
        readerEl.style.setProperty('--dcls-poem-font-size', state.fontRem.toFixed(2) + 'rem');
      });
    }
    if (incBtn && readerEl) {
      incBtn.addEventListener('click', function () {
        state.fontRem = Math.min(1.55, state.fontRem + 0.1);
        readerEl.style.setProperty('--dcls-poem-font-size', state.fontRem.toFixed(2) + 'rem');
      });
    }

    var speakBtn = document.getElementById('dcls-thica-speak-btn');
    if (speakBtn) {
      speakBtn.addEventListener('click', function () {
        if (!window.speechSynthesis) return;
        if (state.speaking) {
          stopPoemSpeech();
          return;
        }
        window.speechSynthesis.cancel();
        var spoken = poem.title + '. Tác giả: ' + poem.author + '. ' +
          (poem.phienAm ? 'Phiên âm: ' + poem.phienAm + '. ' : '') +
          poem.verses + '. Hoàn cảnh lịch sử: ' + poem.hoanCanh;
        var u = new SpeechSynthesisUtterance(spoken);
        u.lang = 'vi-VN';
        u.rate = 0.96;
        state.speaking = true;
        speakBtn.innerHTML = '⏹️ Dừng Ngâm Thơ';
        u.onend = stopPoemSpeech;
        u.onerror = stopPoemSpeech;
        window.speechSynthesis.speak(u);
      });
    }

    var copyBtn = document.getElementById('dcls-thica-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = poem.title + ' — ' + poem.author + ' (' + poem.year + ')\n\n' +
          (poem.phienAm ? poem.phienAm + '\n\n' : '') +
          poem.verses + '\n\nHoàn cảnh: ' + poem.hoanCanh + '\nNguồn dẫn chứng: ' + poem.nguon;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.innerHTML = '✅ Đã sao chép!';
            setTimeout(function () { copyBtn.innerHTML = '📋 Sao chép &amp; Dẫn chứng'; }, 2000);
          });
        }
      });
    }

    var askBtn = document.getElementById('dcls-thica-ask-ai');
    if (askBtn) {
      askBtn.addEventListener('click', function () {
        closeModal();
        if (typeof window.moModalSuQuanAo === 'function') {
          window.moModalSuQuanAo();
          setTimeout(function () {
            var inp = document.getElementById('dcls-sq-input');
            if (inp) {
              inp.value = 'Phân tích hoàn cảnh lịch sử ra đời, ý nghĩa tư tưởng và nghệ thuật của tác phẩm "' + poem.title + '" (' + poem.author + ', ' + poem.year + ').';
              inp.focus();
            }
          }, 260);
        }
      });
    }

    var prevBtn = document.getElementById('dcls-thica-prev-poem');
    if (prevBtn && prevPoem) {
      prevBtn.addEventListener('click', function () {
        stopPoemSpeech();
        openPoemDetail(prevPoem.id);
      });
    }
    var nextBtn = document.getElementById('dcls-thica-next-poem');
    if (nextBtn && nextPoem) {
      nextBtn.addEventListener('click', function () {
        stopPoemSpeech();
        openPoemDetail(nextPoem.id);
      });
    }
  }

  function openPoemDetail(poemId) {
    ensureModal();
    state.activePoemId = poemId;
    var overlay = document.getElementById('dcls-thica-modal');
    if (overlay) overlay.classList.add('is-open');
    renderModalBody();
  }

  function openModal(eraOrPoemId) {
    stopPoemSpeech();
    var overlay = ensureModal();
    if (eraOrPoemId) {
      var byId = POEMS.find(function (p) { return p.id === eraOrPoemId; });
      if (byId) {
        state.activePoemId = byId.id;
      } else {
        var byEra = ERAS.find(function (e) { return e.key === eraOrPoemId; });
        if (byEra) {
          state.era = byEra.key;
          state.activePoemId = null;
          syncEraChips();
        }
      }
    } else {
      state.activePoemId = null;
    }
    overlay.classList.add('is-open');
    renderModalBody();
  }

  function closeModal() {
    stopPoemSpeech();
    var overlay = document.getElementById('dcls-thica-modal');
    if (overlay) overlay.classList.remove('is-open');
  }

  /* ------------------------------------------------------------------------
     AUTO-MOUNT SHOWCASE & NAVIGATION ENTRIES ON TRANG-CHINH & TANG-THU-CAC
     ------------------------------------------------------------------------ */
  function mountTrangChinhIntegrations() {
    // 1. Add item to dropdown-kham-pha & dropdown-bao-tang
    var kpDropdown = document.getElementById('dropdown-kham-pha');
    if (kpDropdown && !document.getElementById('nav-kham-pha-thica')) {
      var li = document.createElement('li');
      li.id = 'nav-kham-pha-thica';
      li.innerHTML =
        '<a href="javascript:void(0)" id="link-kham-pha-thica">' +
          '<span class="dropdown-item-icon">✍️</span>' +
          '<span class="dropdown-item-text">Thi Ca Lịch Sử (' + POEMS.length + ' Bài Thơ)</span>' +
        '</a>';
      kpDropdown.appendChild(li);
      document.getElementById('link-kham-pha-thica').addEventListener('click', function () {
        if (typeof window.dongTatCaDropdown === 'function') window.dongTatCaDropdown();
        openModal();
      });
    }

    var btDropdown = document.getElementById('dropdown-bao-tang');
    if (btDropdown && !document.getElementById('nav-bao-tang-thica')) {
      var liBt = document.createElement('li');
      liBt.id = 'nav-bao-tang-thica';
      liBt.innerHTML =
        '<a href="javascript:void(0)" id="link-bao-tang-thica">✍️ Thi Viện Lịch Sử (' + POEMS.length + ' Bài Thơ Có Ảnh)</a>';
      btDropdown.insertBefore(liBt, btDropdown.lastElementChild);
      document.getElementById('link-bao-tang-thica').addEventListener('click', function () {
        if (typeof window.dongTatCaDropdown === 'function') window.dongTatCaDropdown();
        openModal();
      });
    }

    // 2. Mount rich showcase banner on trang-chinh.html below interactive-timeline
    var timelineSec = document.getElementById('interactive-timeline');
    if (timelineSec && !document.getElementById('dcls-thica-home-showcase')) {
      var featuredIds = ['tc-001', 'tc-016', 'tc-033', 'tc-086', 'tc-102', 'tc-112', 'tc-107', 'tc-122'];
      var featured = featuredIds.map(function (id) {
        return POEMS.find(function (p) { return p.id === id; });
      }).filter(Boolean);

      var sec = document.createElement('section');
      sec.id = 'dcls-thica-home-showcase';
      sec.className = 'dcls-thica-showcase-banner';
      sec.setAttribute('aria-label', 'Thi Viện Lịch Sử & Hùng Văn Đại Việt');
      sec.innerHTML =
        '<div class="dcls-thica-showcase-inner">' +
          '<div class="dcls-thica-showcase-top">' +
            '<div>' +
              '<span class="dcls-thica-kicker">✍️ THI VIỆN DI SẢN SỐ · TUYỂN TẬP ĐẶC BIỆT</span>' +
              '<h2 class="dcls-thica-showcase-title">Thi Viện Lịch Sử &amp; Hùng Văn Đại Việt — ' + POEMS.length + ' Bài Thơ Bất Hủ Có Ảnh Tư Liệu</h2>' +
              '<p class="dcls-thica-showcase-desc">Khám phá trọn vẹn dòng chảy thi ca hào hùng hơn 1.000 năm của dân tộc: từ Quốc Tộ, Nam Quốc Sơn Hà, Hịch Tướng Sĩ, Bình Ngô Đại Cáo, Thơ Nôm Nguyễn Trãi – Hồ Xuân Hương – Nguyễn Du đến Nhật Ký Trong Tù của Bác Hồ, Tây Tiến, Điện Biên, Trường Sơn và Chủ quyền Biển Đảo. Đầy đủ hình ảnh tư liệu, chữ Hán – phiên âm – dịch thơ, hoàn cảnh ra đời và giọng ngâm đọc AI.</p>' +
            '</div>' +
            '<button type="button" class="dcls-thica-cta-btn" id="btn-home-open-thica">' +
              '<span>📜</span><span>Khám Phá ' + POEMS.length + ' Bài Thơ Lịch Sử ➔</span>' +
            '</button>' +
          '</div>' +
          '<div class="dcls-thica-showcase-stats">' +
            '<span class="dcls-thica-stat-pill">✍️ <strong>' + POEMS.length + '</strong> Bài Thơ &amp; Hùng Văn</span>' +
            '<span class="dcls-thica-stat-pill">🖼️ <strong>100%</strong> Có Ảnh Tư Liệu Minh Họa</span>' +
            '<span class="dcls-thica-stat-pill">🏛️ <strong>8</strong> Thời Kỳ Lịch Sử (938 – Nay)</span>' +
            '<span class="dcls-thica-stat-pill">🎙️ <strong>AI</strong> Ngâm Đọc &amp; Phân Tích Học Thuật</span>' +
          '</div>' +
          '<div class="dcls-thica-preview-strip">' +
            featured.map(function (p) {
              return (
                '<button type="button" class="dcls-thica-mini-card" data-mini-poem="' + esc(p.id) + '">' +
                  '<img class="dcls-thica-mini-thumb" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
                  '<span class="dcls-thica-mini-meta">' +
                    '<span class="dcls-thica-mini-era">' + esc(p.year) + ' · ' + esc(p.eraLabel) + '</span>' +
                    '<span class="dcls-thica-mini-title">' + esc(p.title) + '</span>' +
                    '<span class="dcls-thica-mini-author">' + esc(p.author) + '</span>' +
                  '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>';

      timelineSec.insertAdjacentElement('afterend', sec);

      document.getElementById('btn-home-open-thica').addEventListener('click', function () {
        openModal();
      });
      sec.querySelectorAll('[data-mini-poem]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openPoemDetail(this.getAttribute('data-mini-poem'));
        });
      });
    }
  }

  function renderTangThuCacPoemSearchResults() {
    var searchInput = document.getElementById('search');
    var topicsEl = document.getElementById('topics');
    if (!searchInput || !topicsEl || !topicsEl.parentNode) return;

    var box = document.getElementById('dcls-ttc-poem-search-results');
    var q = normVi(searchInput.value || '');
    if (!q || q.length < 2) {
      if (box) box.style.display = 'none';
      return;
    }

    var matched = POEMS.filter(function (p) {
      var hay = normVi(p.title + ' ' + (p.hanTitle || '') + ' ' + p.author + ' ' + p.year + ' ' + p.eraLabel + ' ' + p.verses + ' ' + (p.phienAm || ''));
      return hay.indexOf(q) !== -1;
    }).slice(0, 8);

    if (!matched.length) {
      if (box) box.style.display = 'none';
      return;
    }

    if (!box) {
      box = document.createElement('section');
      box.id = 'dcls-ttc-poem-search-results';
      box.style.cssText = 'margin: 0 0 18px; padding: 14px 16px; border-radius: 12px; background: linear-gradient(135deg, rgba(59,18,14,0.94), rgba(109,27,22,0.92)); border: 1.5px solid #d4af37; color: #fff8ea;';
      topicsEl.parentNode.insertBefore(box, topicsEl);
    }

    box.style.display = 'block';
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<strong style="color:#ffe08a;font-size:14.5px;">✍️ Tìm thấy ' + matched.length + ' thi phẩm trong Thi Viện Lịch Sử khớp từ khóa "' + esc(searchInput.value.trim()) + '"</strong>' +
        '<button type="button" class="dcls-thica-cta-btn" id="btn-ttc-search-open-all" style="padding:6px 13px;font-size:12.5px;">📜 Xem Toàn Bộ ' + POEMS.length + ' Bài Thơ ➔</button>' +
      '</div>' +
      '<div class="dcls-thica-preview-strip">' +
        matched.map(function (p) {
          return (
            '<button type="button" class="dcls-thica-mini-card" data-ttc-poem="' + esc(p.id) + '">' +
              '<img class="dcls-thica-mini-thumb" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
              '<span class="dcls-thica-mini-meta">' +
                '<span class="dcls-thica-mini-era">' + esc(p.year) + ' · ' + esc(p.eraLabel) + '</span>' +
                '<span class="dcls-thica-mini-title">' + esc(p.title) + '</span>' +
                '<span class="dcls-thica-mini-author">' + esc(p.author) + '</span>' +
              '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>';

    var openAllBtn = document.getElementById('btn-ttc-search-open-all');
    if (openAllBtn) {
      openAllBtn.addEventListener('click', function () {
        state.query = searchInput.value || '';
        openModal();
        var modalSearch = document.getElementById('dcls-thica-search');
        if (modalSearch) modalSearch.value = state.query;
        renderModalBody();
      });
    }

    box.querySelectorAll('[data-ttc-poem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openPoemDetail(this.getAttribute('data-ttc-poem'));
      });
    });
  }

  function mountTangThuCacIntegration() {
    var actionsRow = document.querySelector('#dcls-sgk-top-banner .dcls-sgk-actions-row');
    if (actionsRow && !document.getElementById('btn-ttc-open-thica')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-ttc-open-thica';
      btn.className = 'dcls-sgk-action-btn dcls-sgk-action-btn--primary';
      btn.style.background = 'linear-gradient(135deg, #7b1e1e, #991b1b)';
      btn.style.borderColor = '#fde68a';
      btn.innerHTML = '<span>✍️</span><span>Thi Viện Lịch Sử (' + POEMS.length + ' Bài Thơ Có Ảnh)</span>';
      btn.addEventListener('click', function () {
        openModal();
      });
      actionsRow.appendChild(btn);
    }

    var isTangThuCac = document.querySelector('html[data-dcls-page="tang-thu-cac"]') || document.getElementById('topics');
    var mainEl = document.querySelector('main');
    var tabsEl = document.getElementById('tabs');
    if (isTangThuCac && mainEl && tabsEl && !document.getElementById('dcls-ttc-thica-strip')) {
      var featuredTtc = ['tc-001', 'tc-003', 'tc-016', 'tc-033', 'tc-086', 'tc-102'].map(function (id) {
        return POEMS.find(function (p) { return p.id === id; });
      }).filter(Boolean);

      var bar = document.createElement('section');
      bar.id = 'dcls-ttc-thica-strip';
      bar.style.cssText = 'margin: 0 0 18px; padding: 14px 18px; border-radius: 12px; background: linear-gradient(135deg, #3b120e, #6d1b16); border: 1.5px solid #d4af37; color: #fff8ea;';
      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<div><strong style="color:#ffe08a;">✍️ THI VIỆN LỊCH SỬ &amp; HÙNG VĂN ĐẠI VIỆT (' + POEMS.length + ' BÀI THƠ CÓ ẢNH):</strong> Đọc nguyên tác chữ Hán – phiên âm – dịch thơ, ảnh tư liệu và ngâm đọc AI qua 8 thời kỳ lịch sử.</div>' +
          '<button type="button" class="dcls-thica-cta-btn" id="btn-ttc-strip-thica" style="padding:8px 16px;font-size:13px;">📜 Mở Thi Viện ' + POEMS.length + ' Bài Thơ ➔</button>' +
        '</div>' +
        '<div class="dcls-thica-preview-strip">' +
          featuredTtc.map(function (p) {
            return (
              '<button type="button" class="dcls-thica-mini-card" data-ttc-feat-poem="' + esc(p.id) + '">' +
                '<img class="dcls-thica-mini-thumb" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
                '<span class="dcls-thica-mini-meta">' +
                  '<span class="dcls-thica-mini-era">' + esc(p.year) + ' · ' + esc(p.eraLabel) + '</span>' +
                  '<span class="dcls-thica-mini-title">' + esc(p.title) + '</span>' +
                  '<span class="dcls-thica-mini-author">' + esc(p.author) + '</span>' +
                '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';
      mainEl.insertBefore(bar, tabsEl);
      document.getElementById('btn-ttc-strip-thica').addEventListener('click', function () {
        openModal();
      });
      bar.querySelectorAll('[data-ttc-feat-poem]').forEach(function (b) {
        b.addEventListener('click', function () {
          openPoemDetail(this.getAttribute('data-ttc-feat-poem'));
        });
      });
    }

    var searchEl = document.getElementById('search');
    if (isTangThuCac && searchEl && !searchEl.dataset.dclsThicaSearchBound) {
      searchEl.dataset.dclsThicaSearchBound = '1';
      searchEl.addEventListener('input', renderTangThuCacPoemSearchResults);
      if (searchEl.value) renderTangThuCacPoemSearchResults();
    }
  }

  function handleDeepLinkIfPresent() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var thicaTarget = params.get('thica');
      if (thicaTarget) {
        openModal(thicaTarget);
        return;
      }
      if (window.location.hash === '#thica') {
        openModal();
      }
    } catch (_) {}
  }

  function boot() {
    mountTrangChinhIntegrations();
    mountTangThuCacIntegration();
    setTimeout(mountTangThuCacIntegration, 400);
    handleDeepLinkIfPresent();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.moModalThiCaLichSu = openModal;
  window.DclsThiCaLichSu = {
    openModal: openModal,
    openPoem: openPoemDetail,
    closeModal: closeModal,
    getPoems: function () { return POEMS.slice(); }
  };
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
"""


def main() -> int:
    poems = POEMS_PART_1 + POEMS_PART_2
    validate_poems(poems)

    eras_for_js = copy.deepcopy(ERA_META)
    eras_for_js[0]["label"] = f"📜 Tất Cả ({len(poems)} Bài)"

    js_out = (
        JS_CONTROLLER_TEMPLATE
        .replace("__POEM_COUNT__", str(len(poems)))
        .replace("__ERAS_JSON__", json.dumps(eras_for_js, ensure_ascii=False, indent=2))
        .replace("__POEMS_JSON__", json.dumps(poems, ensure_ascii=False, indent=2))
    )

    OUT_JS.write_text(js_out, encoding="utf-8")
    print(f"[OK] Generated {OUT_JS} ({OUT_JS.stat().st_size:,} bytes) with {len(poems)} verified historical poems.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
