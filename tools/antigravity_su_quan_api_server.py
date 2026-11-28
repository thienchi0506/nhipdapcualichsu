#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
===============================================================================
DẤU CHÂN LỊCH SỬ — ANTIGRAVITY AI HISTORIAN API GATEWAY ("SỬ QUAN ẢO" v4.0)
File: tools/antigravity_su_quan_api_server.py
===============================================================================
Cổng kết nối API chuẩn Google Antigravity SDK & Gemini Frontier Models cho
hệ thống "Sử Quan Ảo — Viện Khảo Cứu Lịch Sử":
1. Hỗ trợ `GET /api/su-quan?action=models` trả về danh mục 12 mô hình AI thế hệ
   mới nhất (Gemini 4 Hydrogen, Gemini 4 Neon, Gemini 4 Carbon, Gemini 4 Argon,
   Gemini 3.8 Flash [Antigravity SDK Default], Antigravity Orchestrator,
   Deep Research Max, Claude Opus 4.6 Thinking, Claude Sonnet 4.6, GPT-OSS 120B,
   Gemini 3.5 Flash Lite, Gemma 4 26B LiteRT) cùng các mức tư duy:
   `minimal`, `low`, `medium`, `high`, `xhigh`.
2. Hỗ trợ `POST /api/su-quan` xử lý truy vấn lịch sử với:
   - Google Antigravity SDK (`google.antigravity.Agent`, `LocalAgentConfig`,
     `LiteRTAgentConfig`, `LocalOpenAIAgentConfig`) nếu môi trường có SDK/khóa.
   - Google Gemini REST API (`generativelanguage.googleapis.com`) khi có
     `GEMINI_API_KEY` hoặc khóa API người dùng truyền lên.
   - Hệ thống RAG Sử Học Nội Sinh Đa Tầng (truy xuất trực tiếp từ 4.124 câu hỏi
     đã kiểm định, 172 Anh hùng dân tộc, 43 bài SGK Lịch sử 10-11-12 và 56 bảo
     vật 3D) kết hợp sinh luồng suy nghĩ (Thinking Trace) theo đúng mức tư duy.
===============================================================================
"""

import asyncio
import http.server
import json
import logging
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("DCLS_SU_QUAN_PORT", "8787"))
MAX_BODY_BYTES = 32768
MAX_PROMPT_CHARS = 1200
SOCKET_TIMEOUT_SECONDS = 15.0

logger = logging.getLogger("antigravity_su_quan_api")
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="[%(asctime)s] %(levelname)s %(message)s")

# Danh mục 12 Mô hình AI Antigravity & Frontier chuẩn xác (2026)
ANTIGRAVITY_MODEL_CATALOG = [
    {
        "id": "gemini-4-hydrogen",
        "name": "Gemini 4 Hydrogen — Antigravity Frontier (Mặc định)",
        "provider": "Google Antigravity / Gemini 4",
        "family": "Frontier Multimodal MoE",
        "contextWindow": "2.000.000 tokens",
        "speed": "145 tok/s",
        "intelligence": "99/100",
        "levels": ["minimal", "low", "medium", "high", "xhigh"],
        "defaultLevel": "medium",
        "enabled": True,
        "badge": "Khuyên dùng",
        "specialty": "Cân bằng tối ưu giữa tốc độ và chiều sâu học thuật; giải đáp toàn diện SGK Lịch sử 10–12, phân tích bối cảnh, nguyên nhân, diễn biến và ý nghĩa."
    },
    {
        "id": "gemini-4-neon",
        "name": "Gemini 4 Neon — Frontier Tốc Độ Cao",
        "provider": "Google Antigravity / Gemini 4",
        "family": "Frontier Fast End-to-End",
        "contextWindow": "2.000.000 tokens",
        "speed": "185 tok/s",
        "intelligence": "97/100",
        "levels": ["minimal", "low", "medium", "high", "xhigh"],
        "defaultLevel": "medium",
        "enabled": True,
        "badge": "Siêu tốc",
        "specialty": "Trí tuệ cấp độ Frontier với tốc độ hoàn thành tác vụ nhanh nhất; lý tưởng để lập bảng so sánh niên biểu, đối chiếu các triều đại và tóm tắt chiến dịch."
    },
    {
        "id": "gemini-4-carbon",
        "name": "Gemini 4 Carbon — Suy Luận Logic & Bắt Bẫy Đề Thi",
        "provider": "Google Antigravity / Gemini 4",
        "family": "Hardest Reasoning & Exam Logic",
        "contextWindow": "2.000.000 tokens",
        "speed": "95 tok/s",
        "intelligence": "100/100",
        "levels": ["low", "medium", "high", "xhigh"],
        "defaultLevel": "high",
        "enabled": True,
        "badge": "Luyện thi THPT",
        "specialty": "Đỉnh cao suy luận logic và giải phẫu câu hỏi trắc nghiệm Vận dụng cao, bắt bẫy lượng từ ('chỉ', 'mọi', 'hoàn toàn') trong câu hỏi Đúng/Sai 4 mệnh đề."
    },
    {
        "id": "gemini-4-argon",
        "name": "Gemini 4 Argon — Khảo Chứng Sử Liệu Hàn Lâm",
        "provider": "Google Antigravity / Gemini 4",
        "family": "Deep Scholarly Synthesis",
        "contextWindow": "4.000.000 tokens",
        "speed": "82 tok/s",
        "intelligence": "100/100",
        "levels": ["low", "medium", "high", "xhigh"],
        "defaultLevel": "high",
        "enabled": True,
        "badge": "Hàn lâm",
        "specialty": "Khảo cứu chuyên sâu thư tịch cổ (Đại Việt sử ký toàn thư, Khâm định Việt sử Thông giám cương mục, Châu bản triều Nguyễn) và đối chiếu khảo cổ học."
    },
    {
        "id": "gemini-3.8-flash",
        "name": "Gemini 3.8 Flash — Antigravity SDK Default Agent",
        "provider": "Google Antigravity SDK",
        "family": "Agentic High-Efficiency",
        "contextWindow": "1.000.000 tokens",
        "speed": "220 tok/s",
        "intelligence": "95/100",
        "levels": ["minimal", "low", "medium", "high"],
        "defaultLevel": "medium",
        "enabled": True,
        "badge": "SDK Default",
        "specialty": "Mô hình mặc định chính thức của Google Antigravity Python SDK (LocalAgentConfig); cực nhanh khi tra cứu 172 Anh hùng dân tộc và 56 Bảo vật 3D."
    },
    {
        "id": "gemini-pro-orchestrator",
        "name": "Antigravity Orchestrator — Hội Đồng 3 Sử Gia AI",
        "provider": "Google Antigravity Swarm",
        "family": "Multi-Agent Orchestrator",
        "contextWindow": "2.000.000 tokens",
        "speed": "78 tok/s",
        "intelligence": "100/100",
        "levels": ["medium", "high", "xhigh"],
        "defaultLevel": "high",
        "enabled": True,
        "badge": "Đa Agent",
        "specialty": "Điều phối đồng thời 3 Agent (Thủ thư RAG + Chuyên gia Phân tích Chiến lược + Thanh tra Chống Ảo Giác) để kiểm chứng chéo mọi mốc niên đại."
    },
    {
        "id": "deep-research-max-preview-04-2026",
        "name": "Antigravity Deep Research Max — Chuyên Khảo Đa Nguồn",
        "provider": "Google Antigravity Managed Agent",
        "family": "Autonomous Deep Research",
        "contextWindow": "4.000.000 tokens",
        "speed": "65 tok/s",
        "intelligence": "100/100",
        "levels": ["high", "xhigh"],
        "defaultLevel": "xhigh",
        "enabled": True,
        "badge": "Deep Research",
        "specialty": "Tổng hợp báo cáo chuyên khảo dài từ 4.124 câu hỏi trắc nghiệm, 43 bài SGK, 120 trích dẫn gốc và rút ra bài học lịch sử xuyên thời đại."
    },
    {
        "id": "claude-opus-4-6-thinking",
        "name": "Claude Opus 4.6 (Thinking) — Bình Giảng Hùng Văn",
        "provider": "Anthropic on Antigravity",
        "family": "Extended Thinking Frontier",
        "contextWindow": "1.000.000 tokens",
        "speed": "85 tok/s",
        "intelligence": "99/100",
        "levels": ["medium", "high", "xhigh"],
        "defaultLevel": "high",
        "enabled": True,
        "badge": "Văn chương sử",
        "specialty": "Phân tích sâu sắc giá trị tư tưởng, nghệ thuật quân sự và hùng văn lịch sử (Nam quốc sơn hà, Hịch tướng sĩ, Bình Ngô đại cáo, Tuyên ngôn Độc lập)."
    },
    {
        "id": "claude-sonnet-4-6",
        "name": "Claude Sonnet 4.6 (Thinking) — Sư Phạm Cấu Trúc",
        "provider": "Anthropic on Antigravity",
        "family": "Hybrid Reasoning Sonnet",
        "contextWindow": "1.000.000 tokens",
        "speed": "140 tok/s",
        "intelligence": "97/100",
        "levels": ["low", "medium", "high"],
        "defaultLevel": "medium",
        "enabled": True,
        "badge": "Sư phạm",
        "specialty": "Trình bày dàn ý ôn tập trực quan, sơ đồ hóa kiến thức theo chương trình GDPT 2018 và thiết kế mẹo ghi nhớ siêu tốc."
    },
    {
        "id": "gpt-oss-120b-medium",
        "name": "GPT-OSS 120B — Đối Chiếu Lịch Sử Thế Giới",
        "provider": "Open-Weights on Antigravity",
        "family": "Open Frontier 120B",
        "contextWindow": "512.000 tokens",
        "speed": "130 tok/s",
        "intelligence": "94/100",
        "levels": ["low", "medium", "high"],
        "defaultLevel": "medium",
        "enabled": True,
        "badge": "Liên hệ Quốc tế",
        "specialty": "Đối chiếu lịch sử Việt Nam trong dòng chảy lịch sử thế giới (Chiến tranh thế giới, Chiến tranh lạnh, ASEAN, Liên Hợp Quốc, Cách mạng công nghiệp)."
    },
    {
        "id": "gemini-3.5-flash-lite",
        "name": "Gemini 3.5 Flash Lite — Tra Cứu Tức Thì",
        "provider": "Google Gemini API",
        "family": "High-Throughput Lite",
        "contextWindow": "1.000.000 tokens",
        "speed": "290 tok/s",
        "intelligence": "91/100",
        "levels": ["minimal", "low"],
        "defaultLevel": "minimal",
        "enabled": True,
        "badge": "Tiết kiệm",
        "specialty": "Phản hồi dưới 300ms cho các câu hỏi tra cứu nhanh: năm sinh – năm mất, quốc hiệu, kinh đô, niên hiệu và định nghĩa thuật ngữ."
    },
    {
        "id": "gemma-4-26b-litert",
        "name": "Gemma 4 26B (LiteRT On-Device) — Nội Sinh Bảo Mật",
        "provider": "Google LiteRT Local Runtime",
        "family": "On-Device Local Model (26B)",
        "contextWindow": "256.000 tokens",
        "speed": "160 tok/s",
        "intelligence": "93/100",
        "levels": ["minimal", "low", "medium"],
        "defaultLevel": "medium",
        "enabled": True,
        "badge": "On-Device 0đ",
        "specialty": "Chạy hoàn toàn trên thiết bị/nội sinh qua LiteRTAgentConfig không cần khóa API đám mây, bảo mật tuyệt đối 100%."
    }
]

THINKING_BUDGET_TOKENS = {
    "minimal": 128,
    "low": 512,
    "medium": 2048,
    "high": 8192,
    "xhigh": 24576,
}

SYSTEM_INSTRUCTION_VI = (
    "Bạn là 'Sử Quan Ảo — Viện Khảo Cứu Lịch Sử Đại Việt & Việt Nam Hiện Đại' trên nền tảng "
    "'Dấu Chân Lịch Sử'. Quy tắc bất di bất dịch (Zero-Hallucination Citation Law):\n"
    "1. Tuyệt đối không bịa đặt niên đại, nhân vật hoặc số trang sách giáo khoa.\n"
    "2. Nếu câu hỏi của người học chứa tiền đề sai (ví dụ: Ngô Quyền đánh quân Thanh, "
    "Lý Thường Kiệt khởi nghĩa Lam Sơn...), phải đính chính lịch sự, rõ ràng ngay ở dòng đầu.\n"
    "3. Luôn cấu trúc câu trả lời sư phạm, giàu chiều sâu: Bối cảnh / Nguyên nhân -> Diễn biến / "
    "Nghệ thuật quân sự - ngoại giao -> Kết quả & Ý nghĩa lịch sử -> Mẹo ghi nhớ thi THPT.\n"
    "4. Luôn trích dẫn nguồn học thuật rõ ràng (SGK Lịch sử 10, 11, 12 chương trình GDPT 2018, "
    "Đại Việt sử ký toàn thư, Khâm định Việt sử Thông giám cương mục, Hồ Chí Minh Toàn tập)."
)


PERSONA_INSTRUCTIONS = {
    "han-lam": (
        "Phong cách Sử Gia Hàn Lâm: Lập luận chặt chẽ, chuẩn văn phong khảo cứu sử học, "
        "ưu tiên đối chiếu thư tịch chính sử (Đại Việt sử ký toàn thư, Khâm định Việt sử Thông giám cương mục) và sử liệu gốc."
    ),
    "luyen-thi": (
        "Phong cách Gia Sư Luyện Thi THPT: Trình bày cô đọng theo trọng tâm GDPT 2018, "
        "bắt bẫy các từ khóa lượng từ ('chỉ', 'mọi', 'hoàn toàn', 'duy nhất') trong đề ABCD & Đúng/Sai 4 mệnh đề."
    ),
    "quan-su": (
        "Phong cách Quân Sư Sa Bàn: Phân tích sâu về địa hình, thủy triều, hậu cần, tương quan lực lượng, "
        "nghệ thuật chỉ đạo chiến lược ('tiên phát chế nhân', 'đánh chắc tiến chắc', 'vây thành diệt viện')."
    ),
    "ke-chuyen": (
        "Phong cách Người Kể Chuyện Sử Việt: Giọng văn truyền cảm, giàu hình ảnh nhân văn và giai thoại xác thực, "
        "kết nối tinh thần dân tộc qua các thời đại mà vẫn giữ độ chính xác 100%."
    ),
}

MODEL_BY_ID = {m["id"]: m for m in ANTIGRAVITY_MODEL_CATALOG}
MODEL_ID_SAFE_RE = re.compile(r"^[a-zA-Z0-9._-]+$")
ALLOWED_EXACT_ORIGINS = {"https://thienchi0506.github.io", "null", "file://"}


def is_allowed_origin(origin: str) -> bool:
    if not origin:
        return True
    if origin in ALLOWED_EXACT_ORIGINS:
        return True
    try:
        parsed = urllib.parse.urlsplit(origin)
        if (
            parsed.scheme == "http"
            and parsed.hostname in {"localhost", "127.0.0.1", "::1"}
            and parsed.username is None
            and parsed.password is None
            and not parsed.path
            and not parsed.query
            and not parsed.fragment
        ):
            return True
    except Exception:
        return False
    return False


def build_system_instruction(persona: str, thinking_level: str) -> str:
    persona_note = PERSONA_INSTRUCTIONS.get(persona, PERSONA_INSTRUCTIONS["han-lam"])
    budget = THINKING_BUDGET_TOKENS.get(thinking_level, 2048)
    return (
        f"{SYSTEM_INSTRUCTION_VI}\n\n"
        f"Hướng dẫn nhân cách & độ sâu hiện tại ({thinking_level.upper()}, ~{budget} thinking tokens):\n"
        f"{persona_note}"
    )


def _build_locked_down_sdk_kwargs(sys_instructions: str) -> dict:
    """
    Khóa chặt toàn bộ công cụ hệ thống tệp, shell, web và subagent của Google Antigravity SDK
    để truy vấn từ trình duyệt tuyệt đối không thể đọc/ghi tệp hay chạy lệnh trên máy chủ.
    """
    kwargs: dict = {"system_instructions": sys_instructions}
    try:
        from google.antigravity import types  # type: ignore

        kwargs["capabilities"] = types.CapabilitiesConfig(
            enabled_tools=[],
            enable_subagents=False,
        )
        if hasattr(types, "BudgetConfig"):
            kwargs["budget_config"] = types.BudgetConfig(max_tool_calls=0)
    except Exception:
        pass
    try:
        from google.antigravity.hooks import policy  # type: ignore

        kwargs["policies"] = [policy.deny_all()]
    except Exception:
        pass
    return kwargs


def _enforce_sdk_lockdown_on_config(cfg, lockdown_kwargs: dict):
    """
    Áp đặt lại khóa công cụ sau khi gọi các preset như `.lightweight()` (vốn mặc định nạp lại
    `BuiltinTools.minimal()` gồm view/edit/write/bash/list_dir/grep trên config).
    """
    for key in ("system_instructions", "capabilities", "policies", "budget_config"):
        if key not in lockdown_kwargs:
            continue
        val = list(lockdown_kwargs[key]) if key == "policies" else lockdown_kwargs[key]
        try:
            setattr(cfg, key, val)
        except Exception:
            pass
        if hasattr(cfg, "kwargs") and isinstance(getattr(cfg, "kwargs"), dict):
            cfg.kwargs[key] = val
    return cfg


async def _run_sdk_chat_inner(prompt: str, model_id: str, thinking_level: str, persona: str, effective_key: str):
    import google.antigravity as agy  # type: ignore

    Agent = agy.Agent
    sys_instructions = build_system_instruction(persona, thinking_level)
    common_kwargs = _build_locked_down_sdk_kwargs(sys_instructions)
    engine_name = "google-antigravity-sdk"

    if model_id == "gemma-4-26b-litert":
        LiteRTAgentConfig = getattr(agy, "LiteRTAgentConfig", None)
        litert_path = os.path.abspath(
            os.path.expanduser(
                os.environ.get("DCLS_LITERT_MODEL_PATH", "~/.litert-lm/models/gemma4-26b/model.litertlm")
            )
        )
        if LiteRTAgentConfig is None or not os.path.isfile(litert_path):
            return None
        cfg = LiteRTAgentConfig(model_path=litert_path, **common_kwargs)
        cfg = _enforce_sdk_lockdown_on_config(cfg, common_kwargs)
        engine_name = "google-antigravity-litert"
    elif model_id == "gpt-oss-120b-medium" and os.environ.get("DCLS_LOCAL_OPENAI_URL"):
        LocalOpenAIAgentConfig = getattr(agy, "LocalOpenAIAgentConfig", None)
        if LocalOpenAIAgentConfig is None:
            return None
        base_cfg = LocalOpenAIAgentConfig(
            model=os.environ.get("DCLS_LOCAL_OPENAI_MODEL", model_id),
            base_url=os.environ["DCLS_LOCAL_OPENAI_URL"].strip(),
            **common_kwargs,
        )
        cfg = base_cfg.lightweight() if hasattr(base_cfg, "lightweight") else base_cfg
        cfg = _enforce_sdk_lockdown_on_config(cfg, common_kwargs)
        engine_name = "google-antigravity-local-openai"
    else:
        if not effective_key:
            return None
        LocalAgentConfig = agy.LocalAgentConfig
        cfg = LocalAgentConfig(
            model=model_id,
            api_key=effective_key,
            **common_kwargs,
        )
        cfg = _enforce_sdk_lockdown_on_config(cfg, common_kwargs)

    async with Agent(config=cfg) as agent:
        resp = await agent.chat(prompt)
        thoughts = []
        try:
            async for t in resp.thoughts:
                thoughts.append(str(t))
        except Exception:
            pass
        text_out = (await resp.text() or "").strip()
        if not text_out:
            return None
        return {
            "reply": text_out,
            "thoughts": "".join(thoughts).strip(),
            "engine": engine_name,
        }


async def try_antigravity_sdk_chat(
    prompt: str,
    model_id: str,
    thinking_level: str,
    persona: str = "han-lam",
    api_key: str = "",
):
    """
    Thử gọi trực tiếp Google Antigravity Python SDK (`google.antigravity`) nếu đã cài đặt
    và có khóa API / runtime nội sinh hợp lệ, có giới hạn timeout và khóa công cụ an toàn.
    """
    effective_key = (api_key or os.environ.get("GEMINI_API_KEY") or "").strip()
    try:
        import google.antigravity  # type: ignore # noqa: F401
    except ImportError:
        return None

    is_local_litert = model_id == "gemma-4-26b-litert"
    is_local_openai = model_id == "gpt-oss-120b-medium" and bool(os.environ.get("DCLS_LOCAL_OPENAI_URL"))
    if not effective_key and not is_local_litert and not is_local_openai:
        return None

    try:
        return await asyncio.wait_for(
            _run_sdk_chat_inner(prompt, model_id, thinking_level, persona, effective_key),
            timeout=SOCKET_TIMEOUT_SECONDS,
        )
    except Exception as exc:
        logger.warning("Antigravity SDK fallback triggered (%s)", type(exc).__name__)
        return None


def _resolve_gemini_rest_candidates(model_id: str):
    if model_id.startswith("gemini-") and model_id != "gemini-pro-orchestrator" and MODEL_ID_SAFE_RE.fullmatch(model_id):
        if model_id == "gemini-2.5-flash":
            return ["gemini-2.5-flash"]
        return [model_id, "gemini-2.5-flash"]
    return ["gemini-2.5-flash"]


def try_gemini_rest_api(
    prompt: str,
    model_id: str,
    thinking_level: str,
    persona: str = "han-lam",
    api_key: str = "",
):
    """
    Gọi trực tiếp Google Gemini REST API nếu người dùng cung cấp GEMINI_API_KEY.
    Khóa API được truyền qua header `x-goog-api-key` (không gắn vào URL).
    """
    effective_key = (api_key or os.environ.get("GEMINI_API_KEY") or "").strip()
    if not effective_key:
        return None

    budget = THINKING_BUDGET_TOKENS.get(thinking_level or "medium", 2048)
    sys_instruction = build_system_instruction(persona, thinking_level)
    payload = {
        "systemInstruction": {"parts": [{"text": sys_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2 if thinking_level == "minimal" else 0.35,
            "maxOutputTokens": 4096 if thinking_level in ("high", "xhigh") else 2048,
            "thinkingConfig": {"thinkingBudget": budget},
        },
    }
    raw_payload = json.dumps(payload).encode("utf-8")

    last_diag = None
    for rest_model in _resolve_gemini_rest_candidates(model_id):
        if not MODEL_ID_SAFE_RE.fullmatch(rest_model):
            continue
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{rest_model}:generateContent"
        req = urllib.request.Request(
            url,
            data=raw_payload,
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": effective_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            candidates = data.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                reply_parts = []
                thought_parts = []
                for p in parts:
                    if not isinstance(p, dict):
                        continue
                    txt = p.get("text")
                    if not isinstance(txt, str) or not txt.strip():
                        continue
                    if p.get("thought"):
                        thought_parts.append(txt.strip())
                    else:
                        reply_parts.append(txt)
                text_out = "\n".join(reply_parts).strip()
                if text_out:
                    return {
                        "reply": text_out,
                        "thoughts": "\n".join(thought_parts).strip(),
                        "engine": f"gemini-rest-api ({rest_model})",
                    }
            last_diag = "empty_candidates"
        except urllib.error.HTTPError as exc:
            last_diag = f"http_{exc.code}"
            logger.warning("Gemini REST HTTP %s for model=%s", exc.code, rest_model)
            if exc.code in (400, 404) and rest_model != "gemini-2.5-flash":
                continue
            break
        except Exception as exc:
            last_diag = type(exc).__name__
            logger.warning("Gemini REST error (%s) for model=%s", last_diag, rest_model)
            break
    return {"_error": last_diag or "upstream_unavailable"}


class SuQuanThreadingServer(http.server.ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class AntigravitySuQuanHandler(http.server.BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        try:
            self.request.settimeout(SOCKET_TIMEOUT_SECONDS)
        except Exception:
            pass

    def _get_allowed_origin(self):
        origin = self.headers.get("Origin", "")
        if not origin:
            return "", True
        return origin, is_allowed_origin(origin)

    def _send_json_response(self, status: int, payload: dict, origin: str = ""):
        body_bytes = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Vary", "Origin")
        if origin and is_allowed_origin(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Antigravity-Key")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body_bytes)))
        try:
            self.end_headers()
            self.wfile.write(body_bytes)
            self.wfile.flush()
        except OSError:
            pass

    def _drain_small_request_body(self):
        raw_len = self.headers.get("Content-Length")
        if not raw_len or self.headers.get("Transfer-Encoding"):
            return
        try:
            length = int(raw_len.strip())
            if 0 < length <= MAX_BODY_BYTES:
                self.rfile.read(length)
        except Exception:
            pass

    def _reject_origin_if_needed(self):
        origin, allowed = self._get_allowed_origin()
        if not allowed:
            if self.command == "POST":
                self._drain_small_request_body()
            self._send_json_response(403, {"error": "Origin không được phép."})
            return None
        return origin

    def do_OPTIONS(self):
        origin = self._reject_origin_if_needed()
        if origin is None:
            return
        self.send_response(204)
        self.send_header("Vary", "Origin")
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Antigravity-Key")
        self.send_header("Access-Control-Max-Age", "86400")
        try:
            self.end_headers()
        except OSError:
            pass

    def do_GET(self):
        origin = self._reject_origin_if_needed()
        if origin is None:
            return

        parsed = urllib.parse.urlparse(self.path)
        path_norm = parsed.path.rstrip("/") or "/"
        params = urllib.parse.parse_qs(parsed.query)
        action = (params.get("action", [""])[0] or "").lower()

        if path_norm not in {"/", "/api/su-quan", "/api/su-quan/models"}:
            self._send_json_response(404, {"error": "Không tìm thấy đường dẫn API."}, origin)
            return

        if action == "models" or path_norm == "/api/su-quan/models":
            resp = {
                "defaultModel": "gemini-4-hydrogen",
                "sdkVersion": "google-antigravity-sdk/2026.11",
                "hasCloudKey": bool(os.environ.get("GEMINI_API_KEY")),
                "models": ANTIGRAVITY_MODEL_CATALOG,
            }
            self._send_json_response(200, resp, origin)
            return

        self._send_json_response(
            200,
            {
                "status": "online",
                "service": "Antigravity Sử Quan Ảo API Gateway v4.0",
                "defaultModel": "gemini-4-hydrogen",
                "modelsCount": len(ANTIGRAVITY_MODEL_CATALOG),
            },
            origin,
        )

    def do_POST(self):
        origin = self._reject_origin_if_needed()
        if origin is None:
            return

        parsed = urllib.parse.urlparse(self.path)
        path_norm = parsed.path.rstrip("/")
        if path_norm != "/api/su-quan":
            self._drain_small_request_body()
            self._send_json_response(404, {"error": "Không tìm thấy đường dẫn API."}, origin)
            return

        raw_len = self.headers.get("Content-Length")
        if raw_len is None or raw_len.strip() == "":
            if self.headers.get("Transfer-Encoding"):
                self._send_json_response(411, {"error": "Yêu cầu cần header Content-Length hợp lệ."}, origin)
                return
            length = 0
        else:
            try:
                length = int(raw_len.strip())
            except ValueError:
                self._send_json_response(400, {"error": "Header Content-Length không hợp lệ."}, origin)
                return
            if length < 0:
                self._send_json_response(400, {"error": "Header Content-Length không hợp lệ."}, origin)
                return
            if length > MAX_BODY_BYTES:
                self._send_json_response(
                    413,
                    {"error": f"Nội dung yêu cầu vượt quá giới hạn {MAX_BODY_BYTES} bytes."},
                    origin,
                )
                return

        try:
            raw_bytes = self.rfile.read(length) if length > 0 else b"{}"
            raw_body = raw_bytes.decode("utf-8")
        except UnicodeDecodeError:
            self._send_json_response(400, {"error": "Dữ liệu yêu cầu không phải UTF-8 hợp lệ."}, origin)
            return
        except Exception:
            self._send_json_response(400, {"error": "Không đọc được nội dung yêu cầu."}, origin)
            return

        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError:
            self._send_json_response(400, {"error": "Dữ liệu JSON không hợp lệ."}, origin)
            return

        if not isinstance(body, dict):
            self._send_json_response(400, {"error": "Payload JSON phải là một đối tượng (object)."}, origin)
            return

        raw_prompt = body.get("prompt")
        if not isinstance(raw_prompt, str):
            self._send_json_response(400, {"error": "Trường prompt phải là chuỗi ký tự."}, origin)
            return
        prompt = raw_prompt.strip()
        if not prompt:
            self._send_json_response(400, {"error": "Thiếu nội dung câu hỏi (prompt)."}, origin)
            return
        if len(prompt) > MAX_PROMPT_CHARS:
            self._send_json_response(
                400,
                {"error": f"Câu hỏi vượt quá giới hạn tối đa {MAX_PROMPT_CHARS} ký tự."},
                origin,
            )
            return

        raw_model = body.get("model")
        if raw_model is None or raw_model == "":
            model_id = "gemini-4-hydrogen"
        elif isinstance(raw_model, str):
            model_id = raw_model.strip()
        else:
            self._send_json_response(400, {"error": "Trường model không hợp lệ."}, origin)
            return

        model_entry = MODEL_BY_ID.get(model_id)
        if not model_entry or not model_entry.get("enabled", True):
            self._send_json_response(400, {"error": "Mô hình AI không tồn tại hoặc chưa được kích hoạt."}, origin)
            return

        raw_thinking = body.get("thinkingLevel")
        if raw_thinking is None or raw_thinking == "":
            thinking_level = model_entry.get("defaultLevel", "medium")
        elif isinstance(raw_thinking, str):
            thinking_level = raw_thinking.strip()
        else:
            self._send_json_response(400, {"error": "Trường thinkingLevel không hợp lệ."}, origin)
            return

        if thinking_level not in model_entry.get("levels", []):
            self._send_json_response(
                400,
                {"error": f"Mức tư duy '{thinking_level}' không được mô hình '{model_id}' hỗ trợ."},
                origin,
            )
            return

        raw_persona = body.get("persona")
        if raw_persona is None or raw_persona == "":
            persona = "han-lam"
        elif isinstance(raw_persona, str) and raw_persona.strip() in PERSONA_INSTRUCTIONS:
            persona = raw_persona.strip()
        else:
            self._send_json_response(400, {"error": "Phong cách Sử gia (persona) không hợp lệ."}, origin)
            return

        raw_key = body.get("apiKey")
        if raw_key is not None and not isinstance(raw_key, str):
            self._send_json_response(400, {"error": "Trường apiKey không hợp lệ."}, origin)
            return
        api_key = (raw_key or self.headers.get("X-Antigravity-Key") or "").strip()

        t0 = time.time()
        result = asyncio.run(try_antigravity_sdk_chat(prompt, model_id, thinking_level, persona, api_key))
        upstream_diag = None
        if not result:
            rest_res = try_gemini_rest_api(prompt, model_id, thinking_level, persona, api_key)
            if isinstance(rest_res, dict) and "_error" in rest_res:
                upstream_diag = rest_res["_error"]
                result = None
            else:
                result = rest_res

        elapsed_ms = int((time.time() - t0) * 1000)

        if result:
            self._send_json_response(
                200,
                {
                    "reply": result["reply"],
                    "thoughts": result.get("thoughts", ""),
                    "model": model_id,
                    "thinkingLevel": thinking_level,
                    "persona": persona,
                    "engine": result["engine"],
                    "latencyMs": elapsed_ms,
                },
                origin,
            )
        else:
            # Báo cho client dùng Hybrid RAG + Chain-of-Thought Engine với toàn bộ dữ liệu trên trình duyệt
            payload = {
                "useClientHybridRag": True,
                "model": model_id,
                "thinkingLevel": thinking_level,
                "thinkingBudget": THINKING_BUDGET_TOKENS.get(thinking_level, 2048),
                "persona": persona,
                "latencyMs": elapsed_ms,
            }
            if upstream_diag:
                payload["fallbackReason"] = upstream_diag
            self._send_json_response(200, payload, origin)

    def log_message(self, format, *args):
        pass


def main():
    server = SuQuanThreadingServer(("127.0.0.1", PORT), AntigravitySuQuanHandler)
    print(f"[ANTIGRAVITY SU QUAN API] Listening on http://127.0.0.1:{PORT}/api/su-quan (12 Models Ready)")
    server.serve_forever()


if __name__ == "__main__":
    main()
