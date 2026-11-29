#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Opaque-Box 4-Tier E2E Test Suite for Nhịp Đập Của Lịch Sử.

Tiers:
  1 — Feature Coverage (>=5 isolated checks per feature F1-F5)
  2 — Boundary & Corner Cases (>=5 checks per feature F1-F5)
  3 — Pairwise Cross-Feature Combinations (>=6 scenarios)
  4 — Real-World Application Scenarios (>=5 E2E user journeys)

Default execution runs strictly offline (blocking non-local http/https requests)
and exits 0 iff 100% of executed checks pass.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

from tests.e2e_suite.harness import (
    EXTERNAL_ANH12_PREFIXES,
    EXTERNAL_MONITOR_LIVE_FILES,
    LocalRepoServer,
    OfflineBrowserHarness,
    snapshot_kho_tai_lieu,
)
from tests.e2e_suite.reporting import SuiteReporter, VALID_MILESTONES
from tests.e2e_suite.tier1_features import run_tier1
from tests.e2e_suite.tier2_boundaries import run_tier2
from tests.e2e_suite.tier3_pairwise import run_tier3
from tests.e2e_suite.tier4_scenarios import run_tier4


def parse_tiers(raw: str) -> set[int]:
    txt = (raw or "all").strip().lower()
    if txt == "all":
        return {1, 2, 3, 4}
    tiers: set[int] = set()
    for part in txt.split(","):
        p = part.strip().lstrip("tT")
        if p not in {"1", "2", "3", "4"}:
            raise ValueError(f"Invalid tier specification: {part!r} (expected 1..4 or 'all')")
        tiers.add(int(p))
    return tiers


def parse_wip_milestones(raw: str) -> set[str]:
    if not raw or not raw.strip():
        return set()
    out: set[str] = set()
    for part in raw.split(","):
        m = part.strip().upper()
        if m == "BASELINE":
            m = "baseline"
        if m not in VALID_MILESTONES:
            raise ValueError(f"Invalid milestone {part!r}; expected one of {VALID_MILESTONES}")
        out.add(m)
    return out


def build_arg_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Run 4-tier offline-first E2E suite for Nhịp Đập Của Lịch Sử.")
    p.add_argument(
        "--tier",
        default="all",
        help="Tiers to run: 'all' or comma-separated list from 1,2,3,4 (default: all).",
    )
    p.add_argument(
        "--browser",
        choices=("chromium", "chrome"),
        default="chromium",
        help="Browser binary to launch via Playwright headless mode (default: chromium).",
    )
    p.add_argument(
        "--wip-milestones",
        default="",
        help="Comma-separated WIP milestones (e.g. M1,M2,M3,M4) to report as PENDING_MILESTONE on failure without failing exit code.",
    )
    p.add_argument(
        "--json-report",
        default="",
        help="Optional path to write structured JSON report (never written unless specified).",
    )
    non_strict_exclusions = ", ".join([*EXTERNAL_ANH12_PREFIXES, *sorted(EXTERNAL_MONITOR_LIVE_FILES)])
    p.add_argument(
        "--strict-readonly-full",
        action="store_true",
        help=(
            "Disable non-strict exclusions (include all external monitor and anh12/english pipeline "
            f"paths in kho tài liệu snapshot diff: {non_strict_exclusions})."
        ),
    )
    p.add_argument(
        "--quiet",
        action="store_true",
        help="Only print summary tables (suppress per-check progress lines).",
    )
    return p


def main(argv: list[str] | None = None) -> int:
    args = build_arg_parser().parse_args(argv)
    tiers = parse_tiers(args.tier)
    wip_milestones = parse_wip_milestones(args.wip_milestones)

    initial_kho_snap = snapshot_kho_tai_lieu(strict_full=args.strict_readonly_full)
    reporter = SuiteReporter(wip_milestones=wip_milestones, verbose=not args.quiet)

    with LocalRepoServer(ROOT) as server:
        with OfflineBrowserHarness(server, browser_kind=args.browser) as harness:
            if 1 in tiers:
                run_tier1(reporter, harness)
            if 2 in tiers:
                run_tier2(
                    reporter,
                    harness,
                    initial_kho_snapshot=initial_kho_snap,
                    strict_readonly_full=args.strict_readonly_full,
                )
            if 3 in tiers:
                run_tier3(reporter, harness)
            if 4 in tiers:
                run_tier4(reporter, harness)

    reporter.print_summary()
    if args.json_report:
        reporter.write_json(Path(args.json_report))

    return reporter.exit_code()


if __name__ == "__main__":
    raise SystemExit(main())
