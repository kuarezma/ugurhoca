# 2026–2027 1. Dönem 2. Yazılıya Hazırlık Sınavı 5 (5–8. Sınıf)

MEB 2026–2027 senaryolarına tam uyumlu, kolay–orta düzey, %100 özgün açık uçlu yazılıya hazırlık sınavı üretim paketi.

| Sınıf | Senaryo | Soru / Puan | Öğrenci / Öğretmen PDF |
|---|---|---|---|
| 5. Sınıf | Senaryo 4 | 6 soru / 100 puan | 3 sf / 3 sf |
| 6. Sınıf | Senaryo 5 | 6 soru / 100 puan | 3 sf / 3 sf |
| 7. Sınıf | Senaryo 5 | 7 soru / 100 puan | 4 sf / 3 sf |
| 8. Sınıf | Senaryo 1 | 11 soru / 100 puan | 6 sf / 4 sf |

## Dosyalar

- `sinav_5_tum.json` — 30 özgün soru (60 alt madde), çözümler ve puanlama rubrikleri
- `blender_sinav5.py` — 23 adet Blender 5.3.0 (Cycles Metal) 3B sahne üreticisi
- `svg_uret.py` — 7 adet veri tabanlı kesin 2B SVG diyagram üreticisi
- `yazili_typst_uret.py` — Typst öğrenci ve çözümlü öğretmen PDF derleyicisi
- `drive_ids.json` — Google Drive senkron kimlikleri (`public.documents` kayıtlarıyla eşleşir)

## Yeniden Üretim

```bash
mkdir -p /tmp/sinav5/assets /tmp/sinav5/out_pdf
python3 svg_uret.py
blender --background --factory-startup --python blender_sinav5.py -- /tmp/sinav5/assets
python3 yazili_typst_uret.py sinav_5_tum.json /tmp/sinav5/assets /tmp/sinav5/out_pdf
```

> Not: Öğrenci nüshalarında kesikli veya dolgulu kutu kullanılmaz; yalnızca temiz beyaz yazım alanı bırakılır. Tüm PDF ve veritabanı alanları gizlilik filtresinden (müdür adı, özel ders ve öğrenci/veli kişisel verisi içermez) geçirilmiştir.
