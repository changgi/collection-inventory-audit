#!/usr/bin/env python3
"""화면 실조작 검증 (Playwright) — 20개 항목.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 샘플 진단·필터·검색·열 지정·
공표 총계 변경·내보내기까지 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--headed] [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")

from playwright.sync_api import sync_playwright  # noqa: E402


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.allow_reuse_address = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--headed", action="store_true")
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--disable-gpu", "--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url, wait_until="load")
        page.wait_for_timeout(400)

        # 1 랜딩
        check("랜딩 — h1 1개", page.locator("h1").count() == 1)
        check("랜딩 — 점수 대기", page.inner_text("#score") == "—")

        # 2 공개 55계열
        page.click("#load-seoul")
        page.wait_for_function("document.querySelector('#inv-input').value.length > 500", timeout=10000)
        page.wait_for_timeout(600)
        check("공개 표 — 55행", page.inner_text("#kpi-rows") == "55", page.inner_text("#kpi-rows"))
        check("공개 표 — 기록건 9,263", page.inner_text("#kpi-count") == "9,263", page.inner_text("#kpi-count"))
        check("공개 표 — 합계 차이 0", page.inner_text("#kpi-diff") == "0", page.inner_text("#kpi-diff"))
        check("공개 표 — 높은 항목 0", page.inner_text("#t-high") == "0", page.inner_text("#t-high"))
        check("공개 표 — 축별 분포 16행", page.locator("#axis-body tr").count() == 16, f"{page.locator('#axis-body tr').count()}행")

        # 3 합성 결함 표
        page.click("#load-broken")
        page.wait_for_function("document.querySelector('#inv-input').value.includes('HB-SR02')", timeout=10000)
        page.wait_for_timeout(600)
        check("결함 표 — 12행", page.inner_text("#kpi-rows") == "12", page.inner_text("#kpi-rows"))
        check("결함 표 — 합계 차이 −2", page.inner_text("#kpi-diff") == "-2", page.inner_text("#kpi-diff"))
        score = int(page.inner_text("#score"))
        check("결함 표 — 점수 90 미만", score < 90, str(score))
        check("결함 표 — 높은 항목 3", page.inner_text("#t-high") == "3", page.inner_text("#t-high"))
        body = page.inner_text("#findings")
        check("결함 표 — 합계 불일치 항목", "수량 합계 불일치" in body)
        check("결함 표 — 식별번호 중복 항목", "식별번호 중복" in body)
        check("결함 표 — 표기 편차 묶음", page.locator("#variants .variant").count() >= 1,
              str(page.locator("#variants .variant").count()))

        # 4 필터
        page.click('.chip[data-level="high"]')
        page.wait_for_timeout(200)
        check("필터 — 높은 3개", page.locator("#findings .finding").count() == 3, f"{page.locator('#findings .finding').count()}개")
        page.click('.chip[data-level="all"]')
        page.fill("#find-search", "역순")
        page.wait_for_timeout(200)
        check("검색 — 역순 1개", page.locator("#findings .finding").count() == 1, f"{page.locator('#findings .finding').count()}개")
        page.fill("#find-search", "")

        # 5 공표 총계 바꾸기
        page.fill("#declared-count", "1000")
        page.dispatch_event("#declared-count", "change")
        page.wait_for_timeout(300)
        check("총계 변경 — 차이 +140", page.inner_text("#kpi-diff") == "+140", page.inner_text("#kpi-diff"))
        page.fill("#declared-count", "1142")
        page.dispatch_event("#declared-count", "change")
        page.wait_for_timeout(300)

        # 6 내보내기
        with page.expect_download(timeout=8000) as dl:
            page.click("#exp-csv")
        check("내보내기 — CSV", dl.value.suggested_filename.endswith(".csv"), dl.value.suggested_filename)
        with page.expect_download(timeout=8000) as dl2:
            page.click("#exp-md")
        check("내보내기 — Markdown", dl2.value.suggested_filename.endswith(".md"), dl2.value.suggested_filename)

        # 7 콘솔·모바일
        check("콘솔·페이지 오류 0", not errors, "; ".join(errors[:2]))
        if shots:
            page.screenshot(path=str(shots / "e2e-result-1440.png"), full_page=True)
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(400)
        check("모바일 390 — 가로 넘침 0", page.evaluate("document.documentElement.scrollWidth") <= 390,
              f"{page.evaluate('document.documentElement.scrollWidth')}px")
        if shots:
            page.screenshot(path=str(shots / "e2e-result-390.png"), full_page=True)

        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    print(f"\n  {passed}/{total} 통과")
    for name, ok, detail in results:
        if not ok:
            print(f"    ✗ {name} {detail}")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
