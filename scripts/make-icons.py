# Draws the app icon (white dumbbell on blue) at every size the phone app and
# the installable web app need. Run: python3 scripts/make-icons.py
from PIL import Image, ImageDraw

BLUE = (31, 111, 235)
BG = (246, 247, 249)
WHITE = (255, 255, 255)


def dumbbell(draw, cx, cy, s, fill):
    """Horizontal dumbbell centred on (cx, cy); s = overall width."""
    r = lambda x0, y0, x1, y1, rad: draw.rounded_rectangle(
        [cx + x0 * s, cy + y0 * s, cx + x1 * s, cy + y1 * s], radius=rad * s, fill=fill)
    r(-0.30, -0.045, 0.30, 0.045, 0.02)  # bar
    for side in (-1, 1):
        def plate(a, b, h, rad=0.03):
            x0, x1 = sorted((side * a, side * b))
            r(x0, -h, x1, h, rad)
        plate(0.20, 0.30, 0.30)  # big plate
        plate(0.32, 0.42, 0.21)  # small plate
        plate(0.44, 0.50, 0.07, 0.02)  # end cap


def tile(size, bg, fg, scale, radius=0.0):
    img = Image.new('RGBA', (size * 4, size * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    S = size * 4
    if bg:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * radius), fill=bg)
    dumbbell(d, S / 2, S / 2, S * scale, fg)
    return img.resize((size, size), Image.LANCZOS)


def save(img, path, rgb=False):
    (img.convert('RGB') if rgb else img).save(path)
    print('wrote', path)


save(tile(1024, BLUE, WHITE, 0.78), 'assets/icon.png', rgb=True)
save(tile(512, None, WHITE, 0.52), 'assets/android-icon-foreground.png')
save(Image.new('RGBA', (512, 512), BLUE + (255,)), 'assets/android-icon-background.png')
save(tile(432, None, WHITE, 0.52), 'assets/android-icon-monochrome.png')
save(tile(96, None, WHITE, 0.9), 'assets/notification-icon.png')
save(tile(512, None, BLUE, 0.7), 'assets/splash-icon.png')
save(tile(48, BLUE, WHITE, 0.8, 0.22), 'assets/favicon.png')
# Installable web app (PWA)
save(tile(192, BLUE, WHITE, 0.78, 0.22), 'assets/pwa/icon-192.png')
save(tile(512, BLUE, WHITE, 0.78, 0.22), 'assets/pwa/icon-512.png')
save(tile(512, BLUE, WHITE, 0.6), 'assets/pwa/maskable-512.png', rgb=True)
save(tile(180, BLUE, WHITE, 0.78), 'assets/pwa/apple-touch-icon.png', rgb=True)
