"""Build the hub's small app pictures from full-size sources.

Usage: python3 scripts/build-app-art.py <screenshots_dir>

<screenshots_dir> holds one 2560x1600 PNG per app (a 1280x800 screenshot of
the app's first screen at 2x), named <app-id>.png.
Writes public/assets/apps/icons/<id>.webp (192x192 picture icon) and
public/assets/apps/shots/<id>.webp (800x500 gallery screenshot).
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/assets/apps'
SHOTS_IN = Path(sys.argv[1])
ICONS = ART / 'icons'
SHOTS = ART / 'shots'
ICONS.mkdir(exist_ok=True)
SHOTS.mkdir(exist_ok=True)

# Apps that already have a drawn character: source file in public/assets/apps.
DRAWN = {
    'mathlagoon': 'mathlagoon', 'math-explorer': 'explorer', 'maths-worksheets': 'mathsheets',
    'math-market': 'mathmarket', 'robocalc': 'robocalc', 'bloomora': 'bloomora',
    'oceanlearn': 'english', 'oceanplay': 'play', 'atollingo-worksheets': 'worksheets',
    'wordquest': 'wordquest', 'oceanarabic': 'arabic', 'robot': 'robot',
    'codequest': 'codequest', 'colorwood': 'colorwood',
}
# Apps without one: a square cut from the app's own first screen (2x pixels).
CROPS = {
    'math-game-zone': (1000, 560, 1470, 1030),     # Island Market and the dhoni
    'science-game-zone': (700, 330, 1900, 1530),   # the island map with its volcano
    'solar': (1500, 150, 1860, 510),               # Jupiter and Mars
    'habitat': (450, 690, 810, 1050),              # the palm-tree island
    'material-mission': (1500, 520, 2160, 1180),   # the island school
    'raindrop': (1110, 590, 1570, 1050),           # the raindrop character
}
# Science Lagoon's first screen is all text, so it gets a drawn emoji.
EMOJI = {'science-lagoon': '🔬'}

def trim(img):
    """Crop away a plain white or transparent border."""
    rgba = img.convert('RGBA')
    white = Image.new('RGBA', rgba.size, (255, 255, 255, 255))
    diff = ImageChops.difference(rgba, white).convert('L').point(lambda v: 255 if v > 18 else 0)
    alpha = rgba.getchannel('A').point(lambda v: 255 if v > 18 else 0)
    box = ImageChops.multiply(diff, alpha).getbbox()
    return rgba.crop(box) if box else rgba

def square(img, size=192, pad=0.04):
    img = trim(img)
    side = max(img.size)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2), img)
    inner = round(size * (1 - 2 * pad))
    canvas = canvas.resize((inner, inner), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(canvas, ((size - inner) // 2, (size - inner) // 2), canvas)
    return out

def rounded(img, radius=36):
    mask = Image.new('L', img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, img.width - 1, img.height - 1), radius, fill=255)
    img = img.convert('RGBA')
    img.putalpha(mask)
    return img

def emoji(char, size=192):
    font = ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 109)
    tile = Image.new('RGBA', (136, 136), (0, 0, 0, 0))
    ImageDraw.Draw(tile).text((68, 68), char, font=font, embedded_color=True, anchor='mm')
    return square(tile, size)

for app, name in DRAWN.items():
    square(Image.open(ART / f'{name}.png')).save(ICONS / f'{app}.webp', quality=88, method=6)
for app, box in CROPS.items():
    shot = Image.open(SHOTS_IN / f'{app}.png').convert('RGB')
    rounded(shot.crop(box).resize((192, 192), Image.LANCZOS)).save(ICONS / f'{app}.webp', quality=88, method=6)
for app, char in EMOJI.items():
    emoji(char).save(ICONS / f'{app}.webp', quality=90, method=6)

for png in sorted(SHOTS_IN.glob('*.png')):
    img = Image.open(png).convert('RGB').resize((800, 500), Image.LANCZOS)
    img.save(SHOTS / f'{png.stem}.webp', quality=72, method=6)
print('icons', len(list(ICONS.glob('*.webp'))), 'shots', len(list(SHOTS.glob('*.webp'))))
