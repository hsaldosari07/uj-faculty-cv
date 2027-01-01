"""App icon: the University of Jeddah sails mark on a white tile, with a navy CV page badge
so it reads as "the university's CV builder". Writes every size the web, Windows, Linux and macOS builds use."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'web' / 'assets'
BUILD = ROOT / 'build'
S = 1024
NAVY, SKY, SLATE = (0, 79, 110, 255), (131, 204, 234, 255), (110, 150, 162, 255)


def rounded(size, box, r, fill):
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle(box, r, fill=fill)
    return layer


def build():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    # soft shadow + white tile (macOS-style safe area: 824px tile centred)
    m = 100
    shadow = rounded((S, S), (m, m + 18, S - m, S - m + 18), 185, (0, 40, 60, 70)).filter(ImageFilter.GaussianBlur(22))
    img.alpha_composite(shadow)
    img.alpha_composite(rounded((S, S), (m, m, S - m, S - m), 185, (255, 255, 255, 255)))
    # thin sky rim
    rim = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(rim).rounded_rectangle((m, m, S - m, S - m), 185, outline=(205, 232, 244, 255), width=6)
    img.alpha_composite(rim)

    # sails mark from the official logo (top part, without the wordmark)
    logo = Image.open(ASSETS / 'logo-color.png').convert('RGBA')
    w, h = logo.size
    mark = logo.crop((0, 0, w, int(h * 0.62)))
    mark = mark.crop(mark.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox())
    target_w = 620
    mark = mark.resize((target_w, int(mark.height * target_w / mark.width)), Image.LANCZOS)
    img.alpha_composite(mark, (140, (S - mark.height) // 2 - 40))

    # CV page badge (bottom-right): navy page, folded corner, photo circle and text lines
    bx, by, bw, bh = 580, 560, 300, 330
    badge = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(badge)
    d.rounded_rectangle((bx - 14, by - 14, bx + bw + 14, by + bh + 14), 52, fill=(255, 255, 255, 255))  # white keyline
    d.rounded_rectangle((bx, by, bx + bw, by + bh), 40, fill=NAVY)
    fold = 78
    d.polygon([(bx + bw - fold, by), (bx + bw, by + fold), (bx + bw - fold, by + fold)], fill=SKY)
    d.ellipse((bx + 42, by + 50, bx + 132, by + 140), fill=SKY)
    d.rounded_rectangle((bx + 150, by + 66, bx + bw - 96, by + 86), 10, fill=(255, 255, 255, 255))
    d.rounded_rectangle((bx + 150, by + 104, bx + bw - 130, by + 120), 8, fill=SLATE)
    for i, inset in enumerate((40, 80, 40)):
        y = by + 175 + i * 46
        d.rounded_rectangle((bx + 42, y, bx + bw - inset, y + 18), 9, fill=(255, 255, 255, 235 if i % 2 == 0 else 170))
    shadow2 = badge.copy().filter(ImageFilter.GaussianBlur(14))
    alpha = shadow2.getchannel('A').point(lambda a: int(a * 0.35))
    sh = Image.new('RGBA', (S, S), (0, 30, 45, 255))
    sh.putalpha(alpha)
    img.alpha_composite(sh, (0, 10))
    img.alpha_composite(badge)
    return img


if __name__ == '__main__':
    icon = build()
    BUILD.mkdir(exist_ok=True)
    icon.save(BUILD / 'icon-1024.png')
    icon.resize((512, 512), Image.LANCZOS).save(BUILD / 'icon.png')
    icon.save(BUILD / 'icon.ico', sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (24, 24), (16, 16)])
    icon.save(BUILD / 'icon.icns')
    icon.resize((512, 512), Image.LANCZOS).save(ASSETS / 'icon-512.png')
    icon.resize((192, 192), Image.LANCZOS).save(ASSETS / 'icon-192.png')
    print('icons written')
