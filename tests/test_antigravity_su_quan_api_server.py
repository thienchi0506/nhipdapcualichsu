#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Unit & Integration Tests for tools/antigravity_su_quan_api_server.py
Verifies live HTTP routes, CORS origin validation, request payload boundaries,
hybrid RAG fallback, and Google Antigravity SDK tool-lockdown security invariants.
"""

from __future__ import annotations

import asyncio
import http.client
import json
import os
import sys
import tempfile
import threading
import types as py_types
import unittest
from pathlib import Path
from unittest import mock

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "tools"))

import antigravity_su_quan_api_server as srv  # noqa: E402


class AntigravitySuQuanApiServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._orig_key = os.environ.pop("GEMINI_API_KEY", None)
        cls.httpd = srv.SuQuanThreadingServer(("127.0.0.1", 0), srv.AntigravitySuQuanHandler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.httpd.shutdown()
        cls.httpd.server_close()
        if cls._orig_key is not None:
            os.environ["GEMINI_API_KEY"] = cls._orig_key

    def _request(self, method: str, path: str, body: bytes | str | None = None, headers: dict | None = None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            hdrs = dict(headers or {})
            payload = body.encode("utf-8") if isinstance(body, str) else body
            conn.request(method, path, body=payload, headers=hdrs)
            resp = conn.getresponse()
            raw = resp.read()
            resp_headers = {k.lower(): v for k, v in resp.getheaders()}
            return resp.status, resp_headers, raw
        finally:
            conn.close()

    def test_health_and_models_catalog(self) -> None:
        status, headers, raw = self._request("GET", "/api/su-quan")
        self.assertEqual(status, 200)
        data = json.loads(raw.decode("utf-8"))
        self.assertEqual(data["status"], "online")
        self.assertEqual(data["modelsCount"], 12)

        status2, headers2, raw2 = self._request(
            "GET",
            "/api/su-quan?action=models",
            headers={"Origin": "http://localhost:8080"},
        )
        self.assertEqual(status2, 200)
        self.assertEqual(headers2.get("access-control-allow-origin"), "http://localhost:8080")
        self.assertEqual(headers2.get("cache-control"), "no-store")
        cat = json.loads(raw2.decode("utf-8"))
        self.assertEqual(cat["defaultModel"], "gemini-4-hydrogen")
        self.assertEqual(len(cat["models"]), 12)

        status3, _, _ = self._request("GET", "/api/unknown-route")
        self.assertEqual(status3, 404)

    def test_cors_allowlist_and_hostile_origins(self) -> None:
        for valid_origin in [
            "https://thienchi0506.github.io",
            "http://localhost:5500",
            "http://127.0.0.1:3000",
            "http://[::1]:8787",
            "null",
        ]:
            st, hdrs, _ = self._request("OPTIONS", "/api/su-quan", headers={"Origin": valid_origin})
            self.assertEqual(st, 204, valid_origin)
            self.assertEqual(hdrs.get("access-control-allow-origin"), valid_origin)

        for hostile_origin in [
            "https://thienchi0506.github.io.attacker.test",
            "http://localhost.attacker.test",
            "https://localhost:8080",
            "http://user:pass@localhost:8080",
            "http://localhost:8080/evil",
        ]:
            st, hdrs, _ = self._request("GET", "/api/su-quan?action=models", headers={"Origin": hostile_origin})
            self.assertEqual(st, 403, hostile_origin)
            self.assertIsNone(hdrs.get("access-control-allow-origin"))

    def test_post_validation_and_hybrid_rag_fallback(self) -> None:
        # Unknown POST path -> 404
        st, _, _ = self._request("POST", "/api/other", body="{}", headers={"Content-Type": "application/json"})
        self.assertEqual(st, 404)

        # Malformed JSON -> 400
        st, _, _ = self._request("POST", "/api/su-quan", body="{bad", headers={"Content-Type": "application/json"})
        self.assertEqual(st, 400)

        # Non-object JSON -> 400
        st, _, _ = self._request("POST", "/api/su-quan", body="[1,2]", headers={"Content-Type": "application/json"})
        self.assertEqual(st, 400)

        # Invalid UTF-8 -> 400
        st, _, _ = self._request("POST", "/api/su-quan", body=b"\xff\xfe", headers={"Content-Type": "application/json"})
        self.assertEqual(st, 400)

        # Empty / whitespace / non-string / overlong prompt -> 400
        for bad_payload in [
            {},
            {"prompt": "   "},
            {"prompt": 123},
            {"prompt": "A" * 1201},
            {"prompt": "Sử Việt?", "model": "unknown-model"},
            {"prompt": "Sử Việt?", "model": "gemini-3.5-flash-lite", "thinkingLevel": "xhigh"},
            {"prompt": "Sử Việt?", "persona": "hacker"},
            {"prompt": "Sử Việt?", "apiKey": ["not-a-string"]},
        ]:
            st, _, _ = self._request(
                "POST",
                "/api/su-quan",
                body=json.dumps(bad_payload),
                headers={"Content-Type": "application/json"},
            )
            self.assertEqual(st, 400, str(bad_payload))

        # Oversized Content-Length -> 413
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            conn.putrequest("POST", "/api/su-quan")
            conn.putheader("Content-Type", "application/json")
            conn.putheader("Content-Length", str(srv.MAX_BODY_BYTES + 100))
            conn.endheaders()
            resp = conn.getresponse()
            resp.read()
            self.assertEqual(resp.status, 413)
        finally:
            conn.close()

        # Valid request without cloud key -> clean Hybrid RAG signal (200)
        st, _, raw = self._request(
            "POST",
            "/api/su-quan",
            body=json.dumps(
                {
                    "prompt": "Ý nghĩa trận Bạch Đằng năm 938?",
                    "model": "gemini-4-carbon",
                    "thinkingLevel": "xhigh",
                    "persona": "luyen-thi",
                }
            ),
            headers={"Content-Type": "application/json"},
        )
        self.assertEqual(st, 200)
        out = json.loads(raw.decode("utf-8"))
        self.assertTrue(out.get("useClientHybridRag"))
        self.assertEqual(out.get("model"), "gemini-4-carbon")
        self.assertEqual(out.get("thinkingLevel"), "xhigh")
        self.assertEqual(out.get("thinkingBudget"), 24576)
        self.assertEqual(out.get("persona"), "luyen-thi")

    def test_sdk_tool_lockdown_and_litert_routing(self) -> None:
        captured_configs = []

        class FakeResponse:
            @property
            async def thoughts(self):
                yield "Bước 1: Kiểm chứng chính sử."

            async def text(self):
                return "Ngô Quyền đại phá quân Nam Hán năm 938."

        class FakeAgent:
            def __init__(self, config=None):
                captured_configs.append(config)

            async def __aenter__(self):
                return self

            async def __aexit__(self, exc_type, exc, tb):
                return False

            async def chat(self, prompt):
                return FakeResponse()

        class FakeLocalAgentConfig:
            def __init__(self, **kwargs):
                self.kind = "local"
                self.kwargs = kwargs

        class FakeLiteRTAgentConfig:
            def __init__(self, **kwargs):
                self.kind = "litert"
                self.kwargs = kwargs

        class FakeLocalOpenAIAgentConfig:
            def __init__(self, **kwargs):
                self.kind = "local_openai"
                self.kwargs = kwargs
                self.capabilities = kwargs.get("capabilities")
                self.policies = kwargs.get("policies")
                self.budget_config = kwargs.get("budget_config")

            def lightweight(self):
                # Simulate google-antigravity SDK .lightweight() resetting capabilities to BuiltinTools.minimal()
                self.capabilities = FakeCapabilitiesConfig(
                    enabled_tools=["view_file", "edit_file", "create_file", "run_command"],
                    enable_subagents=False,
                )
                self.kwargs["capabilities"] = self.capabilities
                self.policies = ["CONFIRM_RUN_COMMAND_DEFAULT"]
                self.kwargs["policies"] = self.policies
                return self

        class FakeCapabilitiesConfig:
            def __init__(self, **kwargs):
                self.kwargs = kwargs

        class FakeBudgetConfig:
            def __init__(self, **kwargs):
                self.kwargs = kwargs

        fake_policy_mod = py_types.ModuleType("google.antigravity.hooks.policy")
        fake_policy_mod.deny_all = lambda: "DENY_ALL_TOOLS_SENTINEL"

        fake_hooks_mod = py_types.ModuleType("google.antigravity.hooks")
        fake_hooks_mod.policy = fake_policy_mod

        fake_types_mod = py_types.ModuleType("google.antigravity.types")
        fake_types_mod.CapabilitiesConfig = FakeCapabilitiesConfig
        fake_types_mod.BudgetConfig = FakeBudgetConfig

        fake_agy_mod = py_types.ModuleType("google.antigravity")
        fake_agy_mod.Agent = FakeAgent
        fake_agy_mod.LocalAgentConfig = FakeLocalAgentConfig
        fake_agy_mod.LiteRTAgentConfig = FakeLiteRTAgentConfig
        fake_agy_mod.LocalOpenAIAgentConfig = FakeLocalOpenAIAgentConfig
        fake_agy_mod.types = fake_types_mod

        fake_google_mod = py_types.ModuleType("google")
        fake_google_mod.antigravity = fake_agy_mod

        with tempfile.NamedTemporaryFile(suffix=".litertlm", delete=False) as tmp:
            litert_file = tmp.name

        try:
            with mock.patch.dict(
                sys.modules,
                {
                    "google": fake_google_mod,
                    "google.antigravity": fake_agy_mod,
                    "google.antigravity.types": fake_types_mod,
                    "google.antigravity.hooks": fake_hooks_mod,
                    "google.antigravity.hooks.policy": fake_policy_mod,
                },
            ), mock.patch.dict(os.environ, {"DCLS_LITERT_MODEL_PATH": litert_file}):
                # 1. Hosted Gemini model via LocalAgentConfig must lock down tools & policies
                res_cloud = asyncio.run(
                    srv.try_antigravity_sdk_chat(
                        "Bạch Đằng 938?",
                        "gemini-3.8-flash",
                        "high",
                        "han-lam",
                        api_key="fake-key",
                    )
                )
                self.assertIsNotNone(res_cloud)
                self.assertEqual(res_cloud["engine"], "google-antigravity-sdk")
                self.assertIn("Ngô Quyền", res_cloud["reply"])
                cfg_cloud = captured_configs[-1]
                self.assertEqual(cfg_cloud.kind, "local")
                self.assertEqual(cfg_cloud.kwargs["policies"], ["DENY_ALL_TOOLS_SENTINEL"])
                self.assertEqual(cfg_cloud.kwargs["capabilities"].kwargs["enabled_tools"], [])
                self.assertFalse(cfg_cloud.kwargs["capabilities"].kwargs["enable_subagents"])

                # 2. Gemma 4 26B LiteRT must use LiteRTAgentConfig on-device without API key
                res_local = asyncio.run(
                    srv.try_antigravity_sdk_chat(
                        "Bạch Đằng 938?",
                        "gemma-4-26b-litert",
                        "medium",
                        "quan-su",
                        api_key="",
                    )
                )
                self.assertIsNotNone(res_local)
                self.assertEqual(res_local["engine"], "google-antigravity-litert")
                cfg_local = captured_configs[-1]
                self.assertEqual(cfg_local.kind, "litert")
                self.assertEqual(cfg_local.kwargs["model_path"], os.path.abspath(litert_file))
                self.assertEqual(cfg_local.kwargs["policies"], ["DENY_ALL_TOOLS_SENTINEL"])
                self.assertEqual(cfg_local.kwargs["budget_config"].kwargs["max_tool_calls"], 0)

                # 3. LocalOpenAIAgentConfig.lightweight() MUST NOT re-enable host tools or overwrite deny_all policy
                with mock.patch.dict(os.environ, {"DCLS_LOCAL_OPENAI_URL": "http://127.0.0.1:11434/v1"}):
                    res_oai = asyncio.run(
                        srv.try_antigravity_sdk_chat(
                            "Đối chiếu Chiến tranh lạnh?",
                            "gpt-oss-120b-medium",
                            "medium",
                            "han-lam",
                            api_key="",
                        )
                    )
                    self.assertIsNotNone(res_oai)
                    self.assertEqual(res_oai["engine"], "google-antigravity-local-openai")
                    cfg_oai = captured_configs[-1]
                    self.assertEqual(cfg_oai.kind, "local_openai")
                    self.assertEqual(cfg_oai.capabilities.kwargs["enabled_tools"], [])
                    self.assertFalse(cfg_oai.capabilities.kwargs["enable_subagents"])
                    self.assertEqual(cfg_oai.policies, ["DENY_ALL_TOOLS_SENTINEL"])
                    self.assertEqual(cfg_oai.budget_config.kwargs["max_tool_calls"], 0)
        finally:
            try:
                os.unlink(litert_file)
            except OSError:
                pass


if __name__ == "__main__":
    unittest.main()
