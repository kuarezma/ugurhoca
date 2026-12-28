# 2026–2027 1. Dönem Genel Online Deneme 1 (5–8. Sınıf)

Her sınıf düzeyi için 1. dönem (15. hafta / 28 Aralık 2026 itibarıyla işlenen) kazanımları kapsayan, %100 özgün, **4 × 10 = 40 görselli çoktan seçmeli soru** üretim ve yayın paketi.

| Sınıf | Soru / Süre | Blender 3B | 2B SVG/PNG | Canlı Quiz Bağlantısı |
|---|---|---|---|---|
| 5. Sınıf | 10 soru / 25 dk | 5 | 5 | `/test-coz/beb9fb7c-fac7-4455-9a6e-0a3d6a93238e` |
| 6. Sınıf | 10 soru / 25 dk | 5 | 5 | `/test-coz/64be8bc4-8b3b-4fbe-bd71-f314dfbc4b34` |
| 7. Sınıf | 10 soru / 25 dk | 5 | 5 | `/test-coz/9ec7c1c2-d590-44f2-9c9b-f391df0677d9` |
| 8. Sınıf | 10 soru / 30 dk | 4 | 6 | `/test-coz/64fdcd27-ac48-40ba-9eeb-8f6faff5267c` |

## Dosyalar

- `data/denemeler.json` — Tek veri kaynağı (40 özgün soru, çözümler, kazanım kodları ve görsel tarifler)
- `blender_deneme.py` — 19 adet Blender 5.3.0 (Cycles Metal GPU) 3B sahne üretici
- `blender_etiketle.py` — Render PNG'lerine yüksek kontrastlı etiket, lider çizgisi ve ölçü oku ekleyici
- `gorsel_2d_uret.py` — 21 adet veri-kilitli SVG → Typst 0.15.1 PNG diyagram/grafik üretici
- `icerik_kapisi.py` — Şema, cevap dağılımı, gizlilik ve görsel kalite kapısı + 4 sınıf contact sheet üretici
- `yayinla_denemeler.mjs` — `quiz-images` bucket + `public.quizzes` + `public.quiz_questions` yayın betiği (`--dry-run` / `--confirm`)
- `quiz_ids.json` — Canlı Supabase kimlikleri

## Yeniden Üretim

```bash
python3 scripts/online_deneme_2026_1d/gorsel_2d_uret.py
blender -b --factory-startup -P scripts/online_deneme_2026_1d/blender_deneme.py
python3 scripts/online_deneme_2026_1d/blender_etiketle.py
python3 scripts/online_deneme_2026_1d/icerik_kapisi.py
NODE_USE_SYSTEM_CA=1 node scripts/online_deneme_2026_1d/yayinla_denemeler.mjs
```

> Not: Tüm metin alanları yayın öncesi `scripts/lib/privacy-guard.mjs` gizlilik filtresinden geçirilmiştir. Kişisel veri, özel ders veya okul müdürü adı içermez.
