#!/usr/bin/env python3
"""공유 카드(og.png 1200×630)와 아이콘을 만든다.

화면과 같은 팔레트를 쓰고, 외부 이미지 없이 Pillow 로만 그린다.
실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
ASSETS.mkdir(exist_ok=True)

FONT_SANS = [
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/nanum/NanumGothic.ttf",
]
FONT_SANS_B = [
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf",
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf",
]
FONT_SERIF_B = [
    "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf",
    "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf",
]
FONT_MONO = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]

PAPER = (246, 247, 250)
CARD = (255, 255, 255)
INK = (16, 23, 37)
INK2 = (43, 54, 72)
MUT = (70, 83, 106)
FAINT = (93, 106, 130)
RULE = (204, 214, 228)
NAVY = (23, 58, 104)
BLUE = (31, 78, 140)
RUST = (168, 57, 28)
AMBER = (240, 180, 90)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size): return _font(FONT_SANS, size)
def sans_b(size): return _font(FONT_SANS_B, size)
def serif_b(size): return _font(FONT_SERIF_B, size)
def mono(size): return _font(FONT_MONO, size)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 10], fill=NAVY)
    d.ellipse([-180, -240, 440, 280], fill=(233, 238, 247))

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.text((76, 70), "IA", font=mono(26), fill=(240, 244, 252))
    d.text((132, 62), "Inventory Audit", font=sans_b(30), fill=INK)
    d.text((132, 96), "소장현황 대장 진단", font=sans(20), fill=MUT)

    d.text((64, 158), "더한 값이 다르면,", font=serif_b(58), fill=INK)
    d.text((64, 226), "목록이 먼저 말해줍니다", font=serif_b(52), fill=NAVY)
    d.line([64, 306, 210, 306], fill=RUST, width=5)
    d.text((64, 326), "합계 재계산 · 공표 총계 대조 · 표기 편차 · 중복 · 기간 이상", font=sans(22), fill=INK2)
    d.text((64, 364), "붙여넣은 표는 브라우저 안에서만 처리합니다 (전송 0)", font=sans(21), fill=MUT)

    x, y, w = 660, 150, 476
    d.rounded_rectangle([x, y, x + w, y + 340], radius=16, fill=CARD, outline=RULE, width=2)
    d.line([x, y + 58, x + w, y + 58], fill=RULE, width=1)
    d.text((x + 22, y + 18), "진단 결과", font=sans_b(21), fill=INK)
    d.text((x + w - 190, y + 22), "합성 예시 · 12행", font=mono(15), fill=FAINT)
    d.text((x + 24, y + 78), "64", font=serif_b(72), fill=RUST)
    d.text((x + 120, y + 96), "C", font=serif_b(34), fill=INK2)
    d.text((x + 120, y + 136), "확인 11", font=mono(16), fill=MUT)
    items = [
        ("높음", "수량 합계 불일치  −2", (168, 57, 28)),
        ("높음", "식별번호 중복  HB-SR02", (168, 57, 28)),
        ("중간", "같은 대상의 다른 표기", (138, 90, 8)),
        ("참고", "수량이 유난히 큰 행 2", (31, 78, 140)),
    ]
    yy = y + 196
    for tag, text, color in items:
        d.rounded_rectangle([x + 22, yy, x + 96, yy + 30], radius=8, fill=(color[0], color[1], color[2], 255) if False else (245, 240, 235))
        d.text((x + 32, yy + 6), tag, font=sans_b(15), fill=color)
        d.text((x + 110, yy + 6), text, font=sans(18), fill=INK2)
        yy += 38

    img.save(ROOT / "og.png", optimize=True)
    print("og.png", img.size)


def icons() -> None:
    im = Image.new("RGB", (180, 180), NAVY)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([44, 52, 120, 60], radius=4, fill=(233, 238, 251))
    d.rounded_rectangle([44, 82, 136, 90], radius=4, fill=(157, 182, 222))
    d.rounded_rectangle([44, 112, 108, 120], radius=4, fill=(157, 182, 222))
    d.line([100, 140, 116, 156, 140, 118], fill=AMBER, width=10, joint="curve")
    im.save(ASSETS / "apple-touch-icon.png", optimize=True)
    im.resize((32, 32), Image.LANCZOS).save(ASSETS / "favicon-32.png", optimize=True)
    im.resize((192, 192), Image.LANCZOS).save(ASSETS / "icon-192.png", optimize=True)
    print("icons ok")


if __name__ == "__main__":
    og_card()
    icons()
