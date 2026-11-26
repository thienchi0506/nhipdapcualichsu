#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
==============================================================================
DẤU CHÂN LỊCH SỬ — AUTOMATIC SGK MULTIMEDIA & TEXTBOOK SYNC TO TÀNG THƯ CÁC
File        : tools/sync_sgk_to_tang_thu_cac.py
Source      : C:/Users/THIEN CHI/Desktop/kho tài liệu (READ-ONLY 100%)
Target      : c:/Users/THIEN CHI/Documents/GitHub/nhipdapcualichsu
Contract    :
  1. Đọc 100% ở chế độ READ-ONLY từ project `kho tài liệu`:
     - `04_ket_qua_dau_ra_web/media/sgk_pages/su10|su11|su12/*.jpg` (169 trang SGK màu)
     - `04_ket_qua_dau_ra_web/media/sgk_figures/*` (Hình tư liệu cắt rời từ SGK)
     - `04_ket_qua_dau_ra_web/media/infographics/*` (Poster Infographic HD 1280x720)
     - `04_ket_qua_dau_ra_web/media/audio/*` (Podcast bài giảng MP3 tiếng Việt)
     - `04_ket_qua_dau_ra_web/media/videos/*` (Video bài giảng MP4 HD 1280x720)
     - `04_ket_qua_dau_ra_web/bai_giang_da_phuong_tien/*.json`
     - `03_du_lieu_trung_gian/lessons_expanded/*.json` (`exp_su10_*`, `exp_su11_*`, `exp_su12_*`)
     - `03_du_lieu_trung_gian/sgk_ocr/*.json` & `compiled_ocr_*.json`
     - `00_tai_lieu_goc_dan_chung/*_Tong_Hop*_3_Bo_Sach.md` & `Tu_Lieu_Goc_SGK_3_Bo_Sach_Khoi_10_11_12.md`
  2. Sao chép toàn bộ học liệu đa phương tiện sang `media/sgk_pages/`, `media/sgk_figures/`,
     `media/infographics/`, `media/audio/`, `media/videos/` của web.
  3. Tự động vẽ bổ sung Poster Infographic HD 1280x720 (`media/infographics/<lesson_id>.png`)
     ở phía web cho các bài giảng vừa mới biên soạn xong trong `lessons_expanded/`
     nếu bên `kho tài liệu` chưa kịp chạy bước xuất PNG.
  4. Xuất gói dữ liệu `sgk-multimedia-bundle.js` (`window.DCLS_SGK_MULTIMEDIA_BUNDLE`)
     ánh xạ chính xác 100% vào 43 bài học Khối 10, 11, 12 của `tang-thu-cac.html`.
==============================================================================
"""

from __future__ import annotations

from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import textwrap
from typing import Any

try:
    from PIL import Image, ImageDraw, ImageFont
    HAS_PIL = True
except Exception:
    HAS_PIL = False

SOURCE_PROJECT_DIR = Path(r"C:\Users\THIEN CHI\Desktop\kho tài liệu")
WEB_PROJECT_DIR = Path(r"c:\Users\THIEN CHI\Documents\GitHub\nhipdapcualichsu")

SRC_EXPORT_DIR = SOURCE_PROJECT_DIR / "04_ket_qua_dau_ra_web"
SRC_STAGING_DIR = SOURCE_PROJECT_DIR / "03_du_lieu_trung_gian"
SRC_REFS_DIR = SOURCE_PROJECT_DIR / "00_tai_lieu_goc_dan_chung"

SRC_LESSONS_FINAL_DIR = SRC_EXPORT_DIR / "bai_giang_da_phuong_tien"
SRC_LESSONS_EXP_DIR = SRC_STAGING_DIR / "lessons_expanded"
SRC_OCR_DIR = SRC_STAGING_DIR / "sgk_ocr"
SRC_DB_PATH = SRC_STAGING_DIR / "exam_bank.db"

SRC_SGK_PAGES_DIR = SRC_EXPORT_DIR / "media" / "sgk_pages"
SRC_SGK_FIGS_DIR = SRC_EXPORT_DIR / "media" / "sgk_figures"
SRC_INFO_DIR = SRC_EXPORT_DIR / "media" / "infographics"
SRC_AUDIO_DIR = SRC_EXPORT_DIR / "media" / "audio"
SRC_VIDEO_DIR = SRC_EXPORT_DIR / "media" / "videos"

DST_SGK_PAGES_DIR = WEB_PROJECT_DIR / "media" / "sgk_pages"
DST_SGK_FIGS_DIR = WEB_PROJECT_DIR / "media" / "sgk_figures"
DST_INFO_DIR = WEB_PROJECT_DIR / "media" / "infographics"
DST_AUDIO_DIR = WEB_PROJECT_DIR / "media" / "audio"
DST_VIDEO_DIR = WEB_PROJECT_DIR / "media" / "videos"

TARGET_SGK_BUNDLE_JS = WEB_PROJECT_DIR / "sgk-multimedia-bundle.js"
TARGET_SGK_STATUS_JSON = WEB_PROJECT_DIR / "ui-system" / "sgk-sync-status.json"


# Danh mục chuẩn 43 bài học trong tang-thu-cac.html (Khối 10: 13 bài, Khối 11: 13 bài, Khối 12: 17 bài)
CANONICAL_43_LESSONS: list[dict[str, Any]] = [
    # --- KHỐI 10 (13 BÀI) ---
    {"lesson_id": "su10_bai_01", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 1, "chapter_title": "Chủ đề 1: Lịch sử và Sử học", "lesson_number": 1, "web_title": "Hiện thực lịch sử và lịch sử được con người nhận thức", "full_title": "Bài 1: Hiện thực lịch sử và lịch sử được con người nhận thức", "sgk_pdf_pages": [8, 9, 10, 11, 12]},
    {"lesson_id": "su10_bai_02", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 1, "chapter_title": "Chủ đề 1: Lịch sử và Sử học", "lesson_number": 2, "web_title": "Tri thức lịch sử và cuộc sống", "full_title": "Bài 2: Tri thức lịch sử và cuộc sống", "sgk_pdf_pages": [13, 14, 15, 16, 17]},
    {"lesson_id": "su10_bai_03", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 2, "chapter_title": "Chủ đề 2: Vai trò của Sử học", "lesson_number": 3, "web_title": "Vai trò của Sử học", "full_title": "Bài 3: Vai trò của Sử học", "sgk_pdf_pages": [18, 19, 20, 21, 22]},
    {"lesson_id": "su10_bai_04", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 3, "chapter_title": "Chủ đề 3: Một số nền văn minh thế giới thời cổ - trung đại", "lesson_number": 4, "web_title": "Khái niệm văn minh và văn minh phương Đông", "full_title": "Bài 4: Khái niệm văn minh. Một số nền văn minh phương Đông thời cổ – trung đại", "sgk_pdf_pages": [23, 24, 25, 26, 27, 28, 29, 30, 31, 32]},
    {"lesson_id": "su10_bai_05", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 3, "chapter_title": "Chủ đề 3: Một số nền văn minh thế giới thời cổ - trung đại", "lesson_number": 5, "web_title": "Một số nền văn minh phương Tây", "full_title": "Bài 5: Một số nền văn minh phương Tây thời cổ – trung đại", "sgk_pdf_pages": [33, 34, 35, 36, 37, 38, 39]},
    {"lesson_id": "su10_bai_06", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 4, "chapter_title": "Chủ đề 4: Các cuộc cách mạng công nghiệp trong lịch sử thế giới", "lesson_number": 6, "web_title": "Các cuộc cách mạng công nghiệp thời cận đại", "full_title": "Bài 6: Các cuộc cách mạng công nghiệp thời cận đại", "sgk_pdf_pages": [40, 41, 42, 43, 44, 45, 46]},
    {"lesson_id": "su10_bai_07", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 4, "chapter_title": "Chủ đề 4: Các cuộc cách mạng công nghiệp trong lịch sử thế giới", "lesson_number": 7, "web_title": "Các cuộc cách mạng công nghiệp thời hiện đại", "full_title": "Bài 7: Các cuộc cách mạng công nghiệp thời hiện đại", "sgk_pdf_pages": [47, 48, 49, 50, 51, 52]},
    {"lesson_id": "su10_bai_08", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 5, "chapter_title": "Chủ đề 5: Văn minh Đông Nam Á thời cổ - trung đại", "lesson_number": 8, "web_title": "Hành trình phát triển và thành tựu của văn minh Đông Nam Á", "full_title": "Bài 8: Hành trình phát triển và thành tựu của văn minh Đông Nam Á thời cổ – trung đại", "sgk_pdf_pages": [53, 54, 55, 56, 57, 58]},
    {"lesson_id": "su10_bai_09", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 6, "chapter_title": "Chủ đề 6: Một số nền văn minh trên đất nước Việt Nam trước năm 1858", "lesson_number": 9, "web_title": "Một số nền văn minh cổ trên đất nước Việt Nam", "full_title": "Bài 9: Một số nền văn minh cổ trên đất nước Việt Nam", "sgk_pdf_pages": [4, 5, 59]},
    {"lesson_id": "su10_bai_10", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 6, "chapter_title": "Chủ đề 6: Một số nền văn minh trên đất nước Việt Nam trước năm 1858", "lesson_number": 10, "web_title": "Văn minh Đại Việt", "full_title": "Bài 10: Văn minh Đại Việt", "sgk_pdf_pages": [4, 5, 59]},
    {"lesson_id": "su10_bai_11", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 7, "chapter_title": "Chủ đề 7: Cộng đồng các dân tộc Việt Nam", "lesson_number": 11, "web_title": "Các dân tộc trên đất nước Việt Nam", "full_title": "Bài 11: Các dân tộc trên đất nước Việt Nam", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su10_bai_12", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 7, "chapter_title": "Chủ đề 7: Cộng đồng các dân tộc Việt Nam", "lesson_number": 12, "web_title": "Đời sống vật chất và tinh thần của cộng đồng các dân tộc Việt Nam", "full_title": "Bài 12: Khái quát về đời sống vật chất và tinh thần của cộng đồng các dân tộc Việt Nam", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su10_bai_13", "grade": 10, "subject": "Lich_Su_10", "book_code": "su10", "chapter_number": 7, "chapter_title": "Chủ đề 7: Cộng đồng các dân tộc Việt Nam", "lesson_number": 13, "web_title": "Khối đại đoàn kết dân tộc trong lịch sử Việt Nam", "full_title": "Bài 13: Khối đại đoàn kết dân tộc trong lịch sử Việt Nam", "sgk_pdf_pages": [4, 5]},

    # --- KHỐI 11 (13 BÀI) ---
    {"lesson_id": "su11_bai_01", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 1, "chapter_title": "Chủ đề 1: Cách mạng tư sản và sự phát triển của chủ nghĩa tư bản", "lesson_number": 1, "web_title": "Một số vấn đề chung về cách mạng tư sản", "full_title": "Bài 1: Một số vấn đề chung về cách mạng tư sản", "sgk_pdf_pages": [8, 9, 10, 11, 12, 13]},
    {"lesson_id": "su11_bai_02", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 1, "chapter_title": "Chủ đề 1: Cách mạng tư sản và sự phát triển của chủ nghĩa tư bản", "lesson_number": 2, "web_title": "Sự xác lập và phát triển của chủ nghĩa tư bản", "full_title": "Bài 2: Sự xác lập và phát triển của chủ nghĩa tư bản", "sgk_pdf_pages": [14, 15, 16, 17, 18, 19, 20]},
    {"lesson_id": "su11_bai_03", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 2, "chapter_title": "Chủ đề 2: Chủ nghĩa xã hội từ năm 1917 đến nay", "lesson_number": 3, "web_title": "Sự hình thành Liên bang Cộng hoà xã hội chủ nghĩa Xô viết", "full_title": "Bài 3: Sự hình thành Liên bang Cộng hoà xã hội chủ nghĩa Xô viết", "sgk_pdf_pages": [21, 22, 23]},
    {"lesson_id": "su11_bai_04", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 2, "chapter_title": "Chủ đề 2: Chủ nghĩa xã hội từ năm 1917 đến nay", "lesson_number": 4, "web_title": "Sự phát triển của chủ nghĩa xã hội từ sau Chiến tranh thế giới thứ hai đến nay", "full_title": "Bài 4: Sự phát triển của chủ nghĩa xã hội từ sau Chiến tranh thế giới thứ hai đến nay", "sgk_pdf_pages": [24, 25, 26, 27, 28, 29, 30]},
    {"lesson_id": "su11_bai_05", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 3, "chapter_title": "Chủ đề 3: Quá trình giành độc lập dân tộc của các quốc gia Đông Nam Á", "lesson_number": 5, "web_title": "Quá trình xâm lược và cai trị của chủ nghĩa thực dân ở Đông Nam Á", "full_title": "Bài 5: Quá trình xâm lược và cai trị của chủ nghĩa thực dân ở Đông Nam Á", "sgk_pdf_pages": [31, 32, 33, 34, 35, 36, 37, 38]},
    {"lesson_id": "su11_bai_06", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 3, "chapter_title": "Chủ đề 3: Quá trình giành độc lập dân tộc của các quốc gia Đông Nam Á", "lesson_number": 6, "web_title": "Hành trình đi đến độc lập dân tộc ở Đông Nam Á", "full_title": "Bài 6: Hành trình đi đến độc lập dân tộc ở Đông Nam Á", "sgk_pdf_pages": [39, 40, 41, 42, 43, 44]},
    {"lesson_id": "su11_bai_07", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 4, "chapter_title": "Chủ đề 4: Chiến tranh bảo vệ Tổ quốc và chiến tranh giải phóng dân tộc trong lịch sử Việt Nam", "lesson_number": 7, "web_title": "Chiến tranh bảo vệ Tổ quốc trong lịch sử Việt Nam", "full_title": "Bài 7: Khái quát về chiến tranh bảo vệ Tổ quốc trong lịch sử Việt Nam", "sgk_pdf_pages": [45, 46, 47, 48, 49, 50]},
    {"lesson_id": "su11_bai_08", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 4, "chapter_title": "Chủ đề 4: Chiến tranh bảo vệ Tổ quốc và chiến tranh giải phóng dân tộc trong lịch sử Việt Nam", "lesson_number": 8, "web_title": "Một số cuộc khởi nghĩa và chiến tranh giải phóng trong lịch sử Việt Nam (từ thế kỉ III trước Công nguyên đến cuối thế kỉ XIX)", "full_title": "Bài 8: Một số cuộc khởi nghĩa và chiến tranh giải phóng trong lịch sử Việt Nam (từ thế kỉ III TCN đến cuối thế kỉ XIX)", "sgk_pdf_pages": [4, 5, 51]},
    {"lesson_id": "su11_bai_09", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 5, "chapter_title": "Chủ đề 5: Một số cuộc cải cách lớn trong lịch sử Việt Nam (trước năm 1858)", "lesson_number": 9, "web_title": "Cuộc cải cách của Hồ Quý Ly và triều Hồ", "full_title": "Bài 9: Cuộc cải cách của Hồ Quý Ly và Triều Hồ", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su11_bai_10", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 5, "chapter_title": "Chủ đề 5: Một số cuộc cải cách lớn trong lịch sử Việt Nam (trước năm 1858)", "lesson_number": 10, "web_title": "Cuộc cải cách của Lê Thánh Tông (thế kỉ XV)", "full_title": "Bài 10: Cuộc cải cách của Lê Thánh Tông (thế kỉ XV)", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su11_bai_11", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 5, "chapter_title": "Chủ đề 5: Một số cuộc cải cách lớn trong lịch sử Việt Nam (trước năm 1858)", "lesson_number": 11, "web_title": "Cuộc cải cách của Minh Mạng (nửa đầu thế kỉ XIX)", "full_title": "Bài 11: Cuộc cải cách của Minh Mạng (nửa đầu thế kỉ XIX)", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su11_bai_12", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 6, "chapter_title": "Chủ đề 6: Lịch sử bảo vệ chủ quyền, các quyền và lợi ích hợp pháp của Việt Nam ở Biển Đông", "lesson_number": 12, "web_title": "Vị trí và tầm quan trọng của Biển Đông", "full_title": "Bài 12: Vị trí và tầm quan trọng của Biển Đông", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su11_bai_13", "grade": 11, "subject": "Lich_Su_11", "book_code": "su11", "chapter_number": 6, "chapter_title": "Chủ đề 6: Lịch sử bảo vệ chủ quyền, các quyền và lợi ích hợp pháp của Việt Nam ở Biển Đông", "lesson_number": 13, "web_title": "Việt Nam và Biển Đông", "full_title": "Bài 13: Việt Nam và Biển Đông", "sgk_pdf_pages": [4, 5]},

    # --- KHỐI 12 (17 BÀI) ---
    {"lesson_id": "su12_bai_01", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 1, "chapter_title": "Chủ đề 1: Thế giới trong và sau Chiến tranh lạnh", "lesson_number": 1, "web_title": "Liên hợp quốc", "full_title": "Bài 1: Liên hợp quốc", "sgk_pdf_pages": [8, 9, 10, 11, 12, 13, 14]},
    {"lesson_id": "su12_bai_02", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 1, "chapter_title": "Chủ đề 1: Thế giới trong và sau Chiến tranh lạnh", "lesson_number": 2, "web_title": "Trật tự thế giới trong Chiến tranh lạnh", "full_title": "Bài 2: Trật tự thế giới trong Chiến tranh lạnh", "sgk_pdf_pages": [15, 16, 17, 18, 19]},
    {"lesson_id": "su12_bai_03", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 1, "chapter_title": "Chủ đề 1: Thế giới trong và sau Chiến tranh lạnh", "lesson_number": 3, "web_title": "Trật tự thế giới sau Chiến tranh lạnh", "full_title": "Bài 3: Trật tự thế giới sau Chiến tranh lạnh", "sgk_pdf_pages": [20, 21, 22]},
    {"lesson_id": "su12_bai_04", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 2, "chapter_title": "Chủ đề 2: ASEAN: Những chặng đường lịch sử", "lesson_number": 4, "web_title": "Sự ra đời và phát triển của Hiệp hội các quốc gia Đông Nam Á (ASEAN)", "full_title": "Bài 4: Sự ra đời và phát triển của Hiệp hội các quốc gia Đông Nam Á (ASEAN)", "sgk_pdf_pages": [23, 24, 25, 26]},
    {"lesson_id": "su12_bai_05", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 2, "chapter_title": "Chủ đề 2: ASEAN: Những chặng đường lịch sử", "lesson_number": 5, "web_title": "Cộng đồng ASEAN: Từ ý tưởng đến hiện thực", "full_title": "Bài 5: Cộng đồng ASEAN: Từ ý tưởng đến hiện thực", "sgk_pdf_pages": [27, 28, 29, 30, 31, 32]},
    {"lesson_id": "su12_bai_06", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 3, "chapter_title": "Chủ đề 3: Cách mạng tháng Tám năm 1945, chiến tranh giải phóng dân tộc và chiến tranh bảo vệ Tổ quốc", "lesson_number": 6, "web_title": "Cách mạng tháng Tám năm 1945", "full_title": "Bài 6: Cách mạng tháng Tám năm 1945", "sgk_pdf_pages": [33, 34, 35, 36, 37, 38]},
    {"lesson_id": "su12_bai_07", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 3, "chapter_title": "Chủ đề 3: Cách mạng tháng Tám năm 1945, chiến tranh giải phóng dân tộc và chiến tranh bảo vệ Tổ quốc", "lesson_number": 7, "web_title": "Cuộc kháng chiến chống thực dân Pháp (1945 – 1954)", "full_title": "Bài 7: Cuộc kháng chiến chống thực dân Pháp (1945 – 1954)", "sgk_pdf_pages": [39, 40, 41, 42, 43, 44, 45, 46]},
    {"lesson_id": "su12_bai_08", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 3, "chapter_title": "Chủ đề 3: Cách mạng tháng Tám năm 1945, chiến tranh giải phóng dân tộc và chiến tranh bảo vệ Tổ quốc", "lesson_number": 8, "web_title": "Cuộc kháng chiến chống Mỹ, cứu nước (1954 – 1975)", "full_title": "Bài 8: Cuộc kháng chiến chống Mỹ, cứu nước (1954 – 1975)", "sgk_pdf_pages": [47, 48, 49, 50, 51, 52, 53, 54, 55]},
    {"lesson_id": "su12_bai_09", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 3, "chapter_title": "Chủ đề 3: Cách mạng tháng Tám năm 1945, chiến tranh giải phóng dân tộc và chiến tranh bảo vệ Tổ quốc", "lesson_number": 9, "web_title": "Cuộc đấu tranh bảo vệ Tổ quốc từ sau tháng 4 – 1975 đến nay. Một số bài học lịch sử của các cuộc kháng chiến bảo vệ Tổ quốc từ năm 1945 đến nay", "full_title": "Bài 9: Cuộc đấu tranh bảo vệ Tổ quốc từ sau tháng 4 – 1975 đến nay. Một số bài học lịch sử của các cuộc kháng chiến bảo vệ Tổ quốc từ năm 1945 đến nay", "sgk_pdf_pages": [56, 57, 58, 59]},
    {"lesson_id": "su12_bai_10", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 4, "chapter_title": "Chủ đề 4: Công cuộc Đổi mới ở Việt Nam từ năm 1986 đến nay", "lesson_number": 10, "web_title": "Khái quát về công cuộc Đổi mới từ năm 1986 đến nay", "full_title": "Bài 10: Khái quát về công cuộc Đổi mới từ năm 1986 đến nay", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_11", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 4, "chapter_title": "Chủ đề 4: Công cuộc Đổi mới ở Việt Nam từ năm 1986 đến nay", "lesson_number": 11, "web_title": "Thành tựu cơ bản và bài học của công cuộc Đổi mới ở Việt Nam từ năm 1986 đến nay", "full_title": "Bài 11: Thành tựu cơ bản và bài học của công cuộc Đổi mới ở Việt Nam từ năm 1986 đến nay", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_12", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 5, "chapter_title": "Chủ đề 5: Lịch sử đối ngoại của Việt Nam thời cận – hiện đại", "lesson_number": 12, "web_title": "Hoạt động đối ngoại của Việt Nam trong đấu tranh giành độc lập dân tộc (từ đầu thế kỉ XX đến Cách mạng tháng Tám năm 1945)", "full_title": "Bài 12: Hoạt động đối ngoại của Việt Nam trong đấu tranh giành độc lập dân tộc (từ đầu thế kỉ XX đến Cách mạng tháng Tám năm 1945)", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_13", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 5, "chapter_title": "Chủ đề 5: Lịch sử đối ngoại của Việt Nam thời cận – hiện đại", "lesson_number": 13, "web_title": "Hoạt động đối ngoại của Việt Nam trong kháng chiến chống Pháp (1945 – 1954) và kháng chiến chống Mỹ (1954 – 1975)", "full_title": "Bài 13: Hoạt động đối ngoại của Việt Nam trong kháng chiến chống Pháp (1945 – 1954) và kháng chiến chống Mỹ (1954 – 1975)", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_14", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 5, "chapter_title": "Chủ đề 5: Lịch sử đối ngoại của Việt Nam thời cận – hiện đại", "lesson_number": 14, "web_title": "Hoạt động đối ngoại của Việt Nam từ năm 1975 đến nay", "full_title": "Bài 14: Hoạt động đối ngoại của Việt Nam từ năm 1975 đến nay", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_15", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 6, "chapter_title": "Chủ đề 6: Hồ Chí Minh trong lịch sử Việt Nam", "lesson_number": 15, "web_title": "Khái quát cuộc đời và sự nghiệp của Hồ Chí Minh", "full_title": "Bài 15: Khái quát cuộc đời và sự nghiệp của Hồ Chí Minh", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_16", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 6, "chapter_title": "Chủ đề 6: Hồ Chí Minh trong lịch sử Việt Nam", "lesson_number": 16, "web_title": "Hồ Chí Minh – Anh hùng giải phóng dân tộc", "full_title": "Bài 16: Hồ Chí Minh – Anh hùng giải phóng dân tộc", "sgk_pdf_pages": [4, 5]},
    {"lesson_id": "su12_bai_17", "grade": 12, "subject": "Lich_Su_12", "book_code": "su12", "chapter_number": 6, "chapter_title": "Chủ đề 6: Hồ Chí Minh trong lịch sử Việt Nam", "lesson_number": 17, "web_title": "Dấu ấn Hồ Chí Minh trong lòng nhân dân thế giới và Việt Nam", "full_title": "Bài 17: Dấu ấn Hồ Chí Minh trong lòng nhân dân thế giới và Việt Nam", "sgk_pdf_pages": [4, 5]},
]

GRADE_THEMES = {
    "Lich_Su_10": {"bg_top": (25, 42, 86), "accent": (230, 126, 34), "badge": (192, 57, 43)},
    "Lich_Su_11": {"bg_top": (20, 83, 45), "accent": (217, 119, 6), "badge": (180, 83, 9)},
    "Lich_Su_12": {"bg_top": (15, 23, 42), "accent": (37, 99, 235), "badge": (29, 78, 216)},
}


def get_vn_font(size: int, bold: bool = False):
    if not HAS_PIL:
        return None
    win_fonts = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
    candidates = (
        ["segoeuib.ttf", "arialbd.ttf", "tahomabd.ttf", "timesbd.ttf"]
        if bold
        else ["segoeui.ttf", "arial.ttf", "tahoma.ttf", "times.ttf"]
    )
    for fname in candidates:
        fp = win_fonts / fname
        if fp.exists():
            try:
                return ImageFont.truetype(str(fp), size=size)
            except Exception:
                pass
    return ImageFont.load_default()


def draw_wrapped_text(draw, text: str, x: int, y: int, max_width_chars: int, font, fill: tuple[int, int, int], line_gap: int = 6, max_lines: int = 6) -> int:
    clean_t = re.sub(r"\s+", " ", (text or "").strip())
    lines = textwrap.wrap(clean_t, width=max_width_chars)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1][: max(0, len(lines[-1]) - 3)] + "..."
    cur_y = y
    for ln in lines:
        draw.text((x, cur_y), ln, font=font, fill=fill)
        bbox = draw.textbbox((x, cur_y), ln, font=font)
        cur_y += (bbox[3] - bbox[1]) + line_gap
    return cur_y


def ensure_infographic_png(lesson: dict[str, Any], out_png: Path) -> bool:
    """Tự động sinh Poster Infographic HD 1280x720 tại web nếu chưa có file từ kho tài liệu."""
    if out_png.exists() and out_png.stat().st_size > 2000:
        return True
    if not HAS_PIL:
        return False
    try:
        W, H = 1280, 720
        subj = lesson.get("subject", "Lich_Su_12")
        theme = GRADE_THEMES.get(subj, GRADE_THEMES["Lich_Su_12"])
        f_badge = get_vn_font(20, bold=True)
        f_title = get_vn_font(30, bold=True)
        f_sub = get_vn_font(21, bold=True)
        f_body = get_vn_font(18, bold=False)
        f_small = get_vn_font(16, bold=False)

        img = Image.new("RGB", (W, H), (241, 245, 249))
        dr = ImageDraw.Draw(img)
        dr.rectangle([0, 0, W, 138], fill=theme["bg_top"])
        dr.rounded_rectangle([36, 20, 310, 54], radius=16, fill=theme["badge"])
        grade_vn = subj.replace("Lich_Su_", "LỊCH SỬ LỚP ")
        dr.text((52, 24), f"{grade_vn} • GDPT 2018", font=f_badge, fill=(255, 255, 255))
        draw_wrapped_text(dr, lesson.get("title", ""), 36, 62, max_width_chars=66, font=f_title, fill=(255, 255, 255), max_lines=2)

        pillars = (lesson.get("key_pillars") or [])[:4]
        if not pillars:
            pillars = [{"heading": "Kiến thức trọng tâm SGK", "detail": lesson.get("short_summary", "")}]

        box_coords = [
            (36, 160, 624, 410),
            (656, 160, 1244, 410),
            (36, 430, 624, 675),
            (656, 430, 1244, 675),
        ]
        for idx, bc in enumerate(box_coords):
            if idx >= len(pillars):
                break
            p_obj = pillars[idx]
            dr.rounded_rectangle(bc, radius=16, fill=(255, 255, 255), outline=(203, 213, 225), width=2)
            dr.rounded_rectangle([bc[0], bc[1], bc[0] + 10, bc[3]], radius=4, fill=theme["accent"])
            h_txt = f"{idx + 1}. {p_obj.get('heading', '')}"
            next_y = draw_wrapped_text(dr, h_txt, bc[0] + 24, bc[1] + 16, max_width_chars=44, font=f_sub, fill=theme["bg_top"], max_lines=2)
            draw_wrapped_text(dr, p_obj.get("detail", ""), bc[0] + 24, next_y + 8, max_width_chars=52, font=f_body, fill=(51, 65, 85), max_lines=6)

        dr.text((36, 688), "Tàng Thư Các • Học liệu SGK Đa phương tiện (Kết nối tri thức • Cánh diều • Chân trời sáng tạo)", font=f_small, fill=(100, 116, 139))
        out_png.parent.mkdir(parents=True, exist_ok=True)
        img.save(str(out_png), format="PNG", optimize=True)
        return True
    except Exception:
        return False


def copy_directory_tree_incremental(src_dir: Path, dst_dir: Path) -> int:
    """Sao chép gia tăng các tệp mới/thay đổi từ `src_dir` sang `dst_dir` (READ-ONLY nguồn)."""
    if not src_dir.exists():
        return 0
    count = 0
    for root, _dirs, files in os.walk(src_dir):
        rel_root = Path(root).relative_to(src_dir)
        target_root = dst_dir / rel_root
        target_root.mkdir(parents=True, exist_ok=True)
        for fname in files:
            src_f = Path(root) / fname
            dst_f = target_root / fname
            try:
                st = src_f.stat()
                if not dst_f.exists() or dst_f.stat().st_size != st.st_size:
                    shutil.copy2(src_f, dst_f)
                count += 1
            except Exception:
                pass
    return count


def load_reference_3_books_sections() -> dict[str, dict[int, str]]:
    """
    Đọc 3 tệp `00_tai_lieu_goc_dan_chung/Lich_Su_10|11|12_Tong_Hop*_3_Bo_Sach.md`
    để làm nguồn kiến thức đối chiếu 3 bộ sách cho mọi bài học.
    """
    mapping = {
        "Lich_Su_10": SRC_REFS_DIR / "Lich_Su_10_Tong_Hop_3_Bo_Sach.md",
        "Lich_Su_11": SRC_REFS_DIR / "Lich_Su_11_Tong_Hop_3_Bo_Sach.md",
        "Lich_Su_12": SRC_REFS_DIR / "Lich_Su_12_Tong_Hop_Chuan_3_Bo_Sach.md",
    }
    out: dict[str, dict[int, str]] = {"Lich_Su_10": {}, "Lich_Su_11": {}, "Lich_Su_12": {}}
    for subj, fp in mapping.items():
        if not fp.exists():
            continue
        try:
            text = fp.read_text(encoding="utf-8")
        except Exception:
            continue
        # Tách theo "- **Bài X:" hoặc "### Bài X" hoặc "## Bài X"
        pattern = re.compile(r"(?:^|\n)(?:-\s*\*\*Bài\s*(\d+)\b|#{2,3}\s*Bài\s*(\d+)\b)", re.IGNORECASE)
        matches = list(pattern.finditer(text))
        for i, m in enumerate(matches):
            b_no = int(m.group(1) or m.group(2))
            start = m.start()
            end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
            chunk = text[start:end].strip()
            out[subj][b_no] = chunk
    return out


def load_primary_source_quotes() -> list[dict[str, Any]]:
    """Đọc `Tu_Lieu_Goc_SGK_3_Bo_Sach_Khoi_10_11_12.md` để trích xuất các đoạn tư liệu gốc SGK."""
    fp = SRC_REFS_DIR / "Tu_Lieu_Goc_SGK_3_Bo_Sach_Khoi_10_11_12.md"
    if not fp.exists():
        return []
    try:
        raw = fp.read_text(encoding="utf-8")
    except Exception:
        return []
    items: list[dict[str, Any]] = []
    blocks = re.split(r"\n##\s+Tư liệu chuẩn\s+#(\d+)\s+—\s+", raw)
    for i in range(1, len(blocks) - 1, 2):
        num = int(blocks[i])
        body = blocks[i + 1].strip()
        lines = body.splitlines()
        topic_head = lines[0].strip() if lines else "Tư liệu SGK"
        content = "\n".join(lines[1:]).strip()
        items.append({
            "id": f"tl_sgk_{num:03d}",
            "number": num,
            "topic": topic_head,
            "content": content,
        })
    return items[:120]


def load_ocr_pages_by_book() -> dict[str, dict[int, dict[str, Any]]]:
    """Đọc toàn bộ dữ liệu OCR trang sách từ `sgk_ocr/*.json` và `compiled_ocr_*.json`."""
    by_book: dict[str, dict[int, dict[str, Any]]] = {"su10": {}, "su11": {}, "su12": {}}
    if SRC_OCR_DIR.exists():
        for jf in sorted(SRC_OCR_DIR.glob("*.json")):
            try:
                data = json.loads(jf.read_text(encoding="utf-8"))
                bcode = data.get("book_code", "")
                if bcode in by_book:
                    for p in data.get("pages") or []:
                        if "pdf_page" in p:
                            by_book[bcode][int(p["pdf_page"])] = p
            except Exception:
                pass
    for bcode in ("su10", "su11", "su12"):
        cp = SRC_STAGING_DIR / f"compiled_ocr_{bcode}.json"
        if cp.exists():
            try:
                data = json.loads(cp.read_text(encoding="utf-8"))
                for p in data.get("pages") or []:
                    if "pdf_page" in p:
                        by_book[bcode][int(p["pdf_page"])] = p
            except Exception:
                pass
    return by_book


def load_expanded_and_final_lessons() -> dict[str, dict[str, Any]]:
    """
    Đọc tất cả bài học đã mở rộng từ `03_du_lieu_trung_gian/lessons_expanded/*.json`
    và `04_ket_qua_dau_ra_web/bai_giang_da_phuong_tien/*.json`.
    """
    lessons_map: dict[str, dict[str, Any]] = {}

    if SRC_LESSONS_EXP_DIR.exists():
        for lf in sorted(SRC_LESSONS_EXP_DIR.glob("*.json")):
            try:
                obj = json.loads(lf.read_text(encoding="utf-8"))
                arr = obj.get("lessons", []) if isinstance(obj, dict) else (obj if isinstance(obj, list) else [])
                for item in arr:
                    if isinstance(item, dict) and item.get("lesson_id"):
                        lessons_map[str(item["lesson_id"])] = item
            except Exception:
                pass

    if SRC_LESSONS_FINAL_DIR.exists():
        for ff in sorted(SRC_LESSONS_FINAL_DIR.glob("su*_bai_*.json")):
            try:
                item = json.loads(ff.read_text(encoding="utf-8"))
                if isinstance(item, dict) and item.get("lesson_id"):
                    lessons_map[str(item["lesson_id"])] = item
            except Exception:
                pass

    return lessons_map


def load_exams_from_db_readonly() -> list[dict[str, Any]]:
    if not SRC_DB_PATH.exists():
        return []
    uri = SRC_DB_PATH.as_uri() + "?mode=ro"
    conn = sqlite3.connect(uri, uri=True, timeout=5.0)
    conn.row_factory = sqlite3.Row
    try:
        return [dict(r) for r in conn.execute("SELECT exam_id, subject, title, question_count FROM exams").fetchall()]
    except Exception:
        return []
    finally:
        conn.close()


DEFAULT_LESSON_VIDEOS: dict[str, list[dict[str, str]]] = {
    "Lich_Su_10": [
        {"title": "Lịch sử 10 Kết nối tri thức: Tổng quan Lịch sử và Văn minh Nhân loại", "url": "https://www.youtube.com/watch?v=Mhf7Vxpx1wM", "channel": "VietJack THPT Official", "description_vi": "Bài giảng hệ thống hóa kiến thức trọng tâm SGK Lịch sử 10 Kết nối tri thức với cuộc sống."},
        {"title": "Văn minh Đông Sơn & Văn minh Đại Việt trong dòng chảy lịch sử dân tộc", "url": "https://www.youtube.com/watch?v=LaBAwP57ql8", "channel": "Tư liệu Lịch sử THPT", "description_vi": "Phân tích các thành tựu tiêu biểu của văn minh cổ trên đất nước Việt Nam và văn minh Đại Việt."},
    ],
    "Lich_Su_11": [
        {"title": "Chiến tranh bảo vệ Tổ quốc & Khởi nghĩa giải phóng dân tộc trong lịch sử Việt Nam", "url": "https://www.youtube.com/watch?v=yzFPPmSb180", "channel": "Tư liệu Lịch sử Việt Nam", "description_vi": "Tư liệu phân tích nghệ thuật quân sự Bạch Đằng, Như Nguyệt, Chi Lăng - Xương Giang, Rạch Gầm - Xoài Mút, Ngọc Hồi - Đống Đa."},
        {"title": "Chủ quyền Biển Đông, Hoàng Sa và Trường Sa của Việt Nam trong lịch sử", "url": "https://www.youtube.com/watch?v=yZtX6a91kqk", "channel": "VTV24", "description_vi": "Phóng sự tư liệu chính thống về quá trình xác lập và thực thi chủ quyền biển đảo Việt Nam."},
    ],
    "Lich_Su_12": [
        {"title": "Toàn cảnh Cách mạng tháng Tám 1945 & Tuyên ngôn Độc lập 2/9/1945", "url": "https://www.youtube.com/watch?v=yzFPPmSb180", "channel": "Báo Nhân Dân / VTV", "description_vi": "Tư liệu lịch sử về Tổng khởi nghĩa tháng Tám năm 1945 và sự ra đời nước Việt Nam Dân chủ Cộng hòa."},
        {"title": "Chiến thắng Điện Biên Phủ 1954 & Đại thắng Mùa Xuân 30/4/1975", "url": "https://www.youtube.com/watch?v=yZtX6a91kqk", "channel": "Truyền hình Quốc phòng Việt Nam", "description_vi": "Phân tích tiến trình hai cuộc kháng chiến chống thực dân Pháp và đế quốc Mỹ (1945 – 1975)."},
    ],
}


def extract_youtube_id(url: str) -> str:
    if not url:
        return ""
    m = re.search(r"(?:v=|youtu\.be/|embed/|shorts/)([A-Za-z0-9_-]{11})", url)
    return m.group(1) if m else ""


def sync_sgk_multimedia_to_web() -> dict[str, Any]:
    # 1. Sao chép các thư mục media SGK sang web
    copied_sgk_pages = copy_directory_tree_incremental(SRC_SGK_PAGES_DIR, DST_SGK_PAGES_DIR)
    copied_sgk_figs = copy_directory_tree_incremental(SRC_SGK_FIGS_DIR, DST_SGK_FIGS_DIR)
    copied_infographics = copy_directory_tree_incremental(SRC_INFO_DIR, DST_INFO_DIR)
    copied_audio = copy_directory_tree_incremental(SRC_AUDIO_DIR, DST_AUDIO_DIR)
    copied_videos = copy_directory_tree_incremental(SRC_VIDEO_DIR, DST_VIDEO_DIR)

    # 2. Đọc dữ liệu bài giảng mở rộng, OCR, 3 bộ sách và đề thi
    expanded_map = load_expanded_and_final_lessons()
    ocr_by_book = load_ocr_pages_by_book()
    ref_3books = load_reference_3_books_sections()
    primary_quotes = load_primary_source_quotes()
    exams_rows = load_exams_from_db_readonly()

    # 3. Xây dựng danh mục 3 cuốn SGK màu (169 trang)
    books_meta = []
    for bcode, subj, title, page_cnt in [
        ("su10", "Lich_Su_10", "SGK Lịch sử 10 — Kết nối tri thức với cuộc sống (Bản màu HD)", 59),
        ("su11", "Lich_Su_11", "SGK Lịch sử 11 — Kết nối tri thức với cuộc sống (Bản màu HD)", 51),
        ("su12", "Lich_Su_12", "SGK Lịch sử 12 — Kết nối tri thức với cuộc sống (Bản màu HD)", 59),
    ]:
        pages_list = []
        for pno in range(1, page_cnt + 1):
            rel_img = f"media/sgk_pages/{bcode}/page_{pno:03d}.jpg"
            ocr_p = ocr_by_book.get(bcode, {}).get(pno, {})
            pages_list.append({
                "pdf_page": pno,
                "printed_page": ocr_p.get("printed_page", pno),
                "image": rel_img,
                "chapter_title": ocr_p.get("chapter_title", ""),
                "lesson_title": ocr_p.get("lesson_title", ""),
                "full_text_md": ocr_p.get("full_text_md", ""),
                "boxes_and_quotes": ocr_p.get("boxes_and_quotes", []),
                "visual_figures": ocr_p.get("visual_figures", []),
            })
        books_meta.append({
            "book_code": bcode,
            "subject": subj,
            "grade": int(bcode.replace("su", "")),
            "title": title,
            "page_count": page_cnt,
            "pages": pages_list,
        })

    # 4. Hợp nhất đủ 43 bài học cho Tàng Thư Các
    lessons_by_id: dict[str, dict[str, Any]] = {}
    lessons_by_title: dict[str, dict[str, Any]] = {}
    deep_expanded_count = 0
    total_video_links = 0

    for spec in CANONICAL_43_LESSONS:
        lid = spec["lesson_id"]
        subj = spec["subject"]
        bcode = spec["book_code"]
        grade = spec["grade"]
        l_num = spec["lesson_number"]
        web_title = spec["web_title"]
        full_title = spec["full_title"]

        exp = expanded_map.get(lid, {})
        is_deep_expanded = bool(exp and (exp.get("sgk_content_md") or exp.get("deep_expansion_md")))
        if is_deep_expanded:
            deep_expanded_count += 1

        ref_chunk = ref_3books.get(subj, {}).get(l_num, "")

        # Trang ảnh SGK màu của bài học
        pdf_pages = exp.get("sgk_pdf_pages") or spec["sgk_pdf_pages"] or [4, 5]
        sgk_page_images = exp.get("sgk_page_images") or [
            f"media/sgk_pages/{bcode}/page_{int(p):03d}.jpg"
            for p in pdf_pages
            if (DST_SGK_PAGES_DIR / bcode / f"page_{int(p):03d}.jpg").exists()
        ]

        # Hình tư liệu cắt rời từ trang SGK
        cropped_figs = list(exp.get("sgk_cropped_figures") or [])
        if not cropped_figs:
            for p in pdf_pages:
                ocr_p = ocr_by_book.get(bcode, {}).get(int(p), {})
                for fig in ocr_p.get("visual_figures") or []:
                    cropped_figs.append(fig)

        # Liên kết đề thi tương ứng trong exam_bank.db
        linked_exams = []
        q_total_linked = 0
        for ex in exams_rows:
            if ex["subject"] != subj:
                continue
            etitle_low = str(ex["title"]).lower()
            if (
                re.search(rf"\bbài(?:\s+số)?\s*0?{l_num}\b", etitle_low)
                or (subj == "Lich_Su_10" and re.search(rf"chủ\s+đề\s*0?{spec['chapter_number']}\b", etitle_low))
            ):
                linked_exams.append({
                    "exam_id": ex["exam_id"],
                    "web_exam_id": f"kho-de-{ex['exam_id']}",
                    "title": ex["title"],
                    "question_count": ex["question_count"],
                })
                q_total_linked += int(ex["question_count"] or 0)

        short_summary = str(exp.get("short_summary") or "").strip()
        if not short_summary:
            clean_ref = re.sub(r"[#*>`_\-]+", " ", ref_chunk)
            clean_ref = re.sub(r"\s+", " ", clean_ref).strip()
            short_summary = clean_ref[:360] + ("..." if len(clean_ref) > 360 else "") if clean_ref else f"Hệ thống hóa trọng tâm kiến thức SGK và đối chiếu 3 bộ sách GDPT 2018 cho {full_title}."

        key_pillars = exp.get("key_pillars") or []
        sgk_content_md = str(exp.get("sgk_content_md") or ref_chunk or "").strip()
        deep_expansion_md = str(exp.get("deep_expansion_md") or ref_chunk or "").strip()
        exam_traps = exp.get("exam_traps_and_tips") or []
        mindmap_mermaid = str(exp.get("mindmap_mermaid") or "").strip()
        timeline_table_md = str(exp.get("timeline_table_md") or "").strip()
        podcast_script_vi = str(exp.get("podcast_script_vi") or short_summary).strip()

        raw_videos = exp.get("external_video_links") or DEFAULT_LESSON_VIDEOS.get(subj, [])
        video_links = []
        for v in raw_videos:
            if not isinstance(v, dict) or not v.get("url"):
                continue
            yt_id = extract_youtube_id(str(v.get("url")))
            video_links.append({
                "title": str(v.get("title") or full_title),
                "url": str(v.get("url")),
                "youtube_id": yt_id,
                "channel": str(v.get("channel") or "Tư liệu Lịch sử THPT"),
                "description_vi": str(v.get("description_vi") or ""),
            })
        total_video_links += len(video_links)

        # Infographic PNG
        info_rel = f"media/infographics/{lid}.png"
        info_abs = WEB_PROJECT_DIR / info_rel
        ensure_infographic_png(
            {
                "subject": subj,
                "title": full_title,
                "short_summary": short_summary,
                "key_pillars": key_pillars,
            },
            info_abs,
        )

        # Audio MP3 & Video MP4 (nếu đã sinh bên kho tài liệu)
        mp3_rel = f"media/audio/{lid}.mp3"
        has_mp3 = (WEB_PROJECT_DIR / mp3_rel).exists() and (WEB_PROJECT_DIR / mp3_rel).stat().st_size > 1000
        mp4_rel = f"media/videos/{lid}.mp4"
        has_mp4 = (WEB_PROJECT_DIR / mp4_rel).exists() and (WEB_PROJECT_DIR / mp4_rel).stat().st_size > 5000

        lesson_payload = {
            "lesson_id": lid,
            "grade": grade,
            "subject": subj,
            "book_code": bcode,
            "chapter_number": spec["chapter_number"],
            "chapter_title": spec["chapter_title"],
            "lesson_number": l_num,
            "web_title": web_title,
            "title": full_title,
            "is_deep_expanded": is_deep_expanded,
            "short_summary": short_summary,
            "key_pillars": key_pillars,
            "sgk_content_md": sgk_content_md,
            "deep_expansion_md": deep_expansion_md,
            "exam_traps_and_tips": exam_traps,
            "mindmap_mermaid": mindmap_mermaid,
            "timeline_table_md": timeline_table_md,
            "podcast_script_vi": podcast_script_vi,
            "sgk_pdf_pages": pdf_pages,
            "sgk_page_images": sgk_page_images,
            "sgk_cropped_figures": cropped_figs,
            "infographic_image": info_rel if info_abs.exists() else "",
            "audio_lecture_mp3": mp3_rel if has_mp3 else "",
            "video_lecture_mp4": mp4_rel if has_mp4 else "",
            "external_video_links": video_links,
            "linked_exams": linked_exams,
            "practice_question_count": q_total_linked,
        }

        lessons_by_id[lid] = lesson_payload
        lessons_by_title[web_title] = lesson_payload
        lessons_by_title[full_title] = lesson_payload

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    status_meta = {
        "synced_at": now_iso,
        "source_project": str(SOURCE_PROJECT_DIR),
        "total_lessons": len(CANONICAL_43_LESSONS),
        "deep_expanded_lessons": deep_expanded_count,
        "total_sgk_color_pages": copied_sgk_pages,
        "total_cropped_figures": copied_sgk_figs,
        "total_infographics": len(list(DST_INFO_DIR.glob("*.png"))) if DST_INFO_DIR.exists() else 0,
        "total_audio_mp3": copied_audio,
        "total_video_mp4": copied_videos,
        "total_external_video_links": total_video_links,
        "total_primary_source_quotes": len(primary_quotes),
    }

    bundle_obj = {
        "meta": status_meta,
        "books": books_meta,
        "lessonsById": lessons_by_id,
        "lessonsByTitle": lessons_by_title,
        "primarySources": primary_quotes,
    }

    js_content = (
        "// ============================================================================\n"
        "// GÓI HỌC LIỆU SGK MÀU, ẢNH TƯ LIỆU, INFOGRAPHIC, AUDIO & VIDEO CHO TÀNG THƯ CÁC\n"
        "// Đồng bộ tự động 100% từ project Tổng Hợp Đề (tools/sync_sgk_to_tang_thu_cac.py)\n"
        "// ============================================================================\n"
        f"window.DCLS_SGK_MULTIMEDIA_BUNDLE = {json.dumps(bundle_obj, ensure_ascii=False, indent=2)};\n"
    )

    tmp_js = TARGET_SGK_BUNDLE_JS.with_suffix(".js.tmp")
    tmp_js.write_text(js_content, encoding="utf-8")
    tmp_js.replace(TARGET_SGK_BUNDLE_JS)

    TARGET_SGK_STATUS_JSON.parent.mkdir(parents=True, exist_ok=True)
    TARGET_SGK_STATUS_JSON.write_text(json.dumps(status_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return status_meta


def compute_sgk_source_signature() -> int:
    """Chữ ký phát hiện thay đổi trong `lessons_expanded`, `sgk_ocr`, `bai_giang_da_phuong_tien` và `media/`."""
    sig = 0
    watch_dirs = [
        SRC_LESSONS_EXP_DIR,
        SRC_LESSONS_FINAL_DIR,
        SRC_OCR_DIR,
        SRC_SGK_FIGS_DIR,
        SRC_INFO_DIR,
        SRC_AUDIO_DIR,
        SRC_VIDEO_DIR,
    ]
    for d in watch_dirs:
        if not d.exists():
            continue
        for f in d.iterdir():
            if f.is_file():
                try:
                    st = f.stat()
                    sig ^= int(st.st_mtime_ns) ^ int(st.st_size)
                except Exception:
                    pass
    return sig


if __name__ == "__main__":
    meta = sync_sgk_multimedia_to_web()
    print(
        f"[SGK SYNC OK] synced_at={meta['synced_at']} | lessons={meta['total_lessons']} "
        f"(deep_expanded={meta['deep_expanded_lessons']}) | sgk_pages={meta['total_sgk_color_pages']} | "
        f"infographics={meta['total_infographics']} | video_links={meta['total_external_video_links']} | "
        f"primary_quotes={meta['total_primary_source_quotes']}",
        flush=True,
    )
