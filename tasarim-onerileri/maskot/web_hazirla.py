"""Render'ları sitenin poz dosyalarına çevirir: kırpar, kareye tamamlar, WebP yazar.
Kullanım: python3 web_hazirla.py <render klasörü> <public/images/maskot>
"""
import sys
from pathlib import Path

from PIL import Image

POZLAR = {'selam': 'waving', 'dusunen': 'thinking', 'kutlama': 'celebrate',
          'saskin': 'confused', 'calisan': 'study', 'uyuyan': 'sleep'}
BOY = 720


def hazirla(kaynak: Path, hedef: Path) -> None:
    img = Image.open(kaynak).convert('RGBA')
    # kare, görünür piksellere göre ortalanır ama asıl görüntüden kesilir:
    # yalnız sınır kutusu alınırsa soluklaşan gölge düz bir çizgiyle biter
    x0, y0, x1, y1 = img.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    kenar = round(max(x1 - x0, y1 - y0) * 1.03)
    kare = Image.new('RGBA', (kenar, kenar), (0, 0, 0, 0))
    kare.paste(img, ((kenar - x0 - x1) // 2, (kenar - y0 - y1) // 2))
    kare.resize((BOY, BOY), Image.LANCZOS).save(hedef, quality=88, method=6)


if __name__ == '__main__':
    girdi, cikti = Path(sys.argv[1]), Path(sys.argv[2])
    cikti.mkdir(parents=True, exist_ok=True)
    for ad, poz in POZLAR.items():
        hazirla(girdi / f'{ad}.png', cikti / f'{poz}.webp')
