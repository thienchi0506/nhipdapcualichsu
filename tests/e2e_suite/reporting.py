"""Structured reporting for the 4-tier opaque-box E2E test suite."""

from __future__ import annotations

import json
import time
import traceback
from collections import defaultdict
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable


VALID_MILESTONES = ("baseline", "M1", "M2", "M3", "M4")
VALID_TIERS = ("T1", "T2", "T3", "T4")
VALID_FEATURES = ("F1", "F2", "F3", "F4", "F5")


@dataclass
class CheckResult:
    id: str
    tier: str
    feature: str
    milestone_dep: str
    title: str
    status: str  # "PASS" | "FAIL" | "PENDING_MILESTONE"
    duration_ms: float
    details: dict[str, Any] = field(default_factory=dict)
    error: str | None = None


class SuiteReporter:
    """Collects per-check outcomes and renders Per-Tier, Per-Feature, and Per-Milestone summaries."""

    def __init__(self, wip_milestones: set[str] | None = None, verbose: bool = True) -> None:
        self.wip_milestones: set[str] = set(wip_milestones or set())
        self.verbose = verbose
        self.results: list[CheckResult] = []
        self.started_at = datetime.now(timezone.utc).isoformat()

    def run_check(
        self,
        *,
        check_id: str,
        tier: str,
        feature: str,
        milestone_dep: str,
        title: str,
        fn: Callable[[], dict[str, Any] | None],
    ) -> CheckResult:
        if tier not in VALID_TIERS:
            raise ValueError(f"Invalid tier {tier!r}")
        if feature not in VALID_FEATURES:
            raise ValueError(f"Invalid feature {feature!r}")
        if milestone_dep not in VALID_MILESTONES:
            raise ValueError(f"Invalid milestone_dep {milestone_dep!r}")

        t0 = time.perf_counter()
        details: dict[str, Any] = {}
        error_msg: str | None = None
        status = "PASS"

        try:
            ret = fn()
            if isinstance(ret, dict):
                details = ret
        except Exception as exc:
            error_msg = f"{type(exc).__name__}: {exc}"
            if self.verbose:
                tb = traceback.format_exc(limit=4).strip()
                details["traceback_tail"] = tb.splitlines()[-1] if tb else error_msg
            status = "PENDING_MILESTONE" if milestone_dep in self.wip_milestones else "FAIL"

        duration_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        res = CheckResult(
            id=check_id,
            tier=tier,
            feature=feature,
            milestone_dep=milestone_dep,
            title=title,
            status=status,
            duration_ms=duration_ms,
            details=details,
            error=error_msg,
        )
        self.results.append(res)

        if self.verbose:
            tag = status if status != "PENDING_MILESTONE" else f"PENDING:{milestone_dep}"
            line = f"[{tag:<11}] {check_id} ({tier}/{feature}/{milestone_dep}) {title} [{duration_ms:.0f}ms]"
            if error_msg:
                line += f" -> {error_msg}"
            print(line, flush=True)

        return res

    def _aggregate(self, key_fn: Callable[[CheckResult], str], ordered_keys: tuple[str, ...]) -> list[dict[str, Any]]:
        buckets: dict[str, list[CheckResult]] = defaultdict(list)
        for r in self.results:
            buckets[key_fn(r)].append(r)

        rows: list[dict[str, Any]] = []
        for k in ordered_keys:
            items = buckets.get(k, [])
            if not items:
                continue
            rows.append(
                {
                    "key": k,
                    "total": len(items),
                    "pass": sum(1 for x in items if x.status == "PASS"),
                    "fail": sum(1 for x in items if x.status == "FAIL"),
                    "pending": sum(1 for x in items if x.status == "PENDING_MILESTONE"),
                    "duration_ms": round(sum(x.duration_ms for x in items), 1),
                }
            )
        return rows

    def summary_dict(self) -> dict[str, Any]:
        total = len(self.results)
        passed = sum(1 for r in self.results if r.status == "PASS")
        failed = sum(1 for r in self.results if r.status == "FAIL")
        pending = sum(1 for r in self.results if r.status == "PENDING_MILESTONE")
        return {
            "started_at": self.started_at,
            "finished_at": datetime.now(timezone.utc).isoformat(),
            "wip_milestones": sorted(self.wip_milestones),
            "total": total,
            "pass": passed,
            "fail": failed,
            "pending_milestone": pending,
            "exit_code": 0 if failed == 0 else 1,
            "by_tier": self._aggregate(lambda r: r.tier, VALID_TIERS),
            "by_feature": self._aggregate(lambda r: r.feature, VALID_FEATURES),
            "by_milestone": self._aggregate(lambda r: r.milestone_dep, VALID_MILESTONES),
        }

    def print_summary(self) -> None:
        s = self.summary_dict()
        print("\n" + "=" * 76, flush=True)
        print("E2E TEST SUITE SUMMARY (TIERS 1-4)", flush=True)
        if self.wip_milestones:
            print(f"WIP Milestone Exemptions Active: {', '.join(sorted(self.wip_milestones))}", flush=True)
        print("=" * 76, flush=True)

        for label, rows in (
            ("Per-Tier", s["by_tier"]),
            ("Per-Feature", s["by_feature"]),
            ("Per-Milestone", s["by_milestone"]),
        ):
            print(f"\n--- {label} ---", flush=True)
            print(f"{'Bucket':<14} {'Total':>6} {'Pass':>6} {'Fail':>6} {'WIP-Pend':>9} {'Time(ms)':>10}", flush=True)
            for row in rows:
                print(
                    f"{row['key']:<14} {row['total']:>6} {row['pass']:>6} "
                    f"{row['fail']:>6} {row['pending']:>9} {row['duration_ms']:>10.1f}",
                    flush=True,
                )

        print(
            f"\nTOTAL: {s['total']} checks | PASS={s['pass']} | FAIL={s['fail']} | "
            f"PENDING_MILESTONE={s['pending_milestone']} | EXIT={s['exit_code']}",
            flush=True,
        )
        print("=" * 76, flush=True)

    def write_json(self, output_path: Path) -> None:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        payload = self.summary_dict()
        payload["checks"] = [asdict(r) for r in self.results]
        output_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    def exit_code(self) -> int:
        return 0 if all(r.status != "FAIL" for r in self.results) else 1
