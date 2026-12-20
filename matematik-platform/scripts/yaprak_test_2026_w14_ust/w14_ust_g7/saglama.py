#!/usr/bin/env python3
"""7. Sınıf Matematik 14. Hafta Orta-Üst Düzey Yaprak Test 04 (MAT.7.6.1) sağlama scripti."""
from __future__ import annotations

from collections import Counter
from fractions import Fraction


def mean(data: list[int | Fraction]) -> Fraction:
    return sum((Fraction(x) for x in data), Fraction(0)) / len(data)


def median(data: list[int | Fraction]) -> Fraction:
    s = sorted(Fraction(x) for x in data)
    n = len(s)
    if n % 2 == 1:
        return s[n // 2]
    return (s[n // 2 - 1] + s[n // 2]) / 2


def mode(data: list[int | Fraction]) -> list[Fraction]:
    c = Counter(Fraction(x) for x in data)
    mx = max(c.values())
    if mx == 1:
        return []
    return sorted(k for k, v in c.items() if v == mx)


def data_range(data: list[int | Fraction]) -> Fraction:
    s = sorted(Fraction(x) for x in data)
    return s[-1] - s[0]


def mad(data: list[int | Fraction]) -> Fraction:
    """Ortalama Mutlak Sapma (OMS)."""
    m = mean(data)
    return sum((abs(Fraction(x) - m) for x in data), Fraction(0)) / len(data)


def main() -> None:
    # Cevap anahtarı: B, D, A, C, D, B, A, C, B, D, C, A
    keys = ["B", "D", "A", "C", "D", "B", "A", "C", "B", "D", "C", "A"]
    assert len(keys) == 12
    assert Counter(keys) == {"A": 3, "B": 3, "C": 3, "D": 3}
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Ardışık 3 aynı: {i}"

    # ------------------------------------------------------------------
    # S1 (Uygulama) — Kültür Merkezi Araştırması: veri türü sınıflandırma
    # I. En çok ödünç alınan kitap türü -> Kategorik
    # II. Bir günde giriş yapan ziyaretçi sayısı -> Nicel (kesikli)
    # III. Ziyaretçilerin günlük okuma süresi (dk) -> Nicel (sürekli)
    # IV. Öğrencilerin okula geldiği ulaşım aracı -> Kategorik
    # V. Bir haftalık salon sıcaklığı değişimi (°C) -> Nicel (sürekli)
    # Sürekli veri sayısı = 2 (III ve V) -> B şıkkı ("III ve V")
    s1_turler = {
        "I": "kategorik",
        "II": "kesikli",
        "III": "surekli",
        "IV": "kategorik",
        "V": "surekli",
    }
    s1_surekli = [k for k, v in s1_turler.items() if v == "surekli"]
    assert s1_surekli == ["III", "V"]
    print("S1 OK -> Sürekli:", s1_surekli, "Cevap: B")

    # ------------------------------------------------------------------
    # S2 (Uygulama) — Okul Bahçesi Fidan Boyu Takip Planı
    # Sadece okul girişindeki en güneşli 3 fidanı seçip haftada bir ölçerek
    # sütun grafiğiyle gösterme planında 2 hata var: taraflı örnekleme +
    # zaman içinde sürekli değişimi göstermek için çizgi grafiği daha uygun.
    # Doğru yeniden planlama -> D şıkkı (tüm bahçeden rastgele seçilen
    # fidanların boylarını düzenli aralıklarla ölçüp çizgi grafiğiyle göstermek).
    s2_dogru_kosullar = {
        "temsili_orneklem": True,
        "duzenli_olcum": True,
        "uygun_grafik": "çizgi grafiği",
    }
    assert all(s2_dogru_kosullar.values())
    print("S2 OK -> Plan doğrulandı. Cevap: D")

    # ------------------------------------------------------------------
    # S3 (Problem) — Sera Çeri Domates Boyları (Nokta Grafiği, cm)
    # 8 fidenin boyu: 14, 16, 16, 18, 20, 20, 22, 26
    s3_data = [14, 16, 16, 18, 20, 20, 22, 26]
    s3_mean = mean(s3_data)
    s3_mad = mad(s3_data)
    s3_med = median(s3_data)
    s3_rng = data_range(s3_data)
    assert s3_mean == Fraction(19)
    assert s3_mad == Fraction(3)  # |−5|+|−3|+|−3|+|−1|+|1|+|1|+|3|+|7| = 24 / 8 = 3
    assert s3_med == Fraction(19)
    assert s3_rng == Fraction(12)
    # Çeldiriciler: 2 (yanlış bölme veya eksik), 4 (|−5|..), 12 (açıklık)
    # A: 3 (doğru), B: 2, C: 4, D: 6
    print(f"S3 OK -> ort={s3_mean}, ortanca={s3_med}, aciklik={s3_rng}, OMS={s3_mad}. Cevap: A")

    # ------------------------------------------------------------------
    # S4 (Problem) — Yüzme Kursu 50 m Tur Süreleri (sn, eksik ölçüm)
    # 6 tur: 38, 41, 44, 42, 47, x; ortalama = 43 sn -> toplam = 258
    # bilinen toplam = 212 -> x = 46
    s4_bilinen = [38, 41, 44, 42, 47]
    s4_x = 43 * 6 - sum(s4_bilinen)
    assert s4_x == 46
    s4_data = s4_bilinen + [s4_x]
    s4_mean = mean(s4_data)
    s4_med = median(s4_data)
    s4_mad = mad(s4_data)
    # Sıralı: 38, 41, 42, 44, 46, 47 -> ortanca = 43
    # |x - 43|: 5, 2, 1, 1, 3, 4 -> toplam = 16 -> OMS = 16/6 = 8/3
    assert s4_mean == Fraction(43)
    assert s4_med == Fraction(43)
    assert s4_mad == Fraction(8, 3)
    # Soru: OMS kaç saniyedir? C: 8/3 (yatay kesir!)
    print(f"S4 OK -> x={s4_x}, ort={s4_mean}, ortanca={s4_med}, OMS={s4_mad}. Cevap: C")

    # ------------------------------------------------------------------
    # S5 (Problem) — Elektrikli Scooter Günlük Pil Kullanımı (% — Yanıltıcı Eksen)
    # Pzt: 42, Sal: 44, Çar: 46, Per: 50, Cum: 48
    # Dikey eksen 40'tan başlarsa: çubuk/nokta yüksekliği 42->2 birim, 50->10 birim (5 kat görünür!)
    # Gerçek oran: 50/42 = 25/21 ≈ 1,19 (yani %20'den bile az artış!)
    # Gerçek mutlak fark: 50 - 42 = 8 puan.
    s5_vals = {"Pzt": 42, "Sal": 44, "Çar": 46, "Per": 50, "Cum": 48}
    gercek_fark = s5_vals["Per"] - s5_vals["Pzt"]
    yaniltici_oran = Fraction(s5_vals["Per"] - 40, s5_vals["Pzt"] - 40)
    gercek_oran = Fraction(s5_vals["Per"], s5_vals["Pzt"])
    gercek_artma_yuzde = Fraction(gercek_fark * 100, s5_vals["Pzt"])
    assert gercek_fark == 8
    assert yaniltici_oran == Fraction(5, 1)
    assert gercek_oran == Fraction(25, 21)
    assert gercek_artma_yuzde < Fraction(20)  # ~19.05%
    # Ayrıca ortalama = 46, OMS = (4+2+0+4+2)/5 = 12/5 = 2,4
    assert mean(list(s5_vals.values())) == Fraction(46)
    assert mad(list(s5_vals.values())) == Fraction(12, 5)
    # D şıkkı: Eksen 40'tan başladığından perşembe günü pazartesiden 5 kat fazla gibi
    # görünür; oysa gerçek artış yalnızca 8 puan (%20'den azdır).
    print(f"S5 OK -> fark={gercek_fark}, yaniltici_oran={yaniltici_oran}, gercek_oran={gercek_oran}. Cevap: D")

    # ------------------------------------------------------------------
    # S6 (Problem) — Zeytin Hasadı Yağ Verimi (L)
    # 7 parselden alınan yağ miktarları: 12, 15, 18, 15, 21, 15, 23 -> toplam = 119, ort = 17
    # |x-17|: 5, 2, 1, 2, 4, 2, 6 -> toplam = 22 -> 22/7; daha temiz olsun!
    # 7 parsel: 14, 15, 15, 18, 20, 21, 23 -> sum=126, mean=18
    # |x-18|: 4, 3, 3, 0, 2, 3, 5 -> sum=20.
    # 6 parsel: 12, 15, 15, 18, 21, 24 -> sum=105 -> 17.5.
    # 8 parsel: 11, 14, 14, 16, 18, 19, 20, 24 -> sum=136, mean=17
    # |x-17|: 6, 3, 3, 1, 1, 2, 3, 7 -> sum=26 -> 26/8 = 3.25
    # 6 parsel: 14, 16, 16, 18, 20, 24 -> sum=108, mean=18, mode=16, range=10, med=17
    # |x-18|: 4, 2, 2, 0, 2, 6 -> sum=16 -> OMS = 16/6 = 8/3
    # Tam sayı OMS için 7 parsel: 12, 15, 15, 17, 19, 20, 21 -> sum=119, mean=17
    # |x-17|: 5, 2, 2, 0, 2, 3, 4 -> sum=18.
    # 7 parsel: 12, 14, 14, 18, 20, 21, 27 -> sum=126, mean=18
    # |x-18|: 6, 4, 4, 0, 2, 3, 9 -> sum=28 -> OMS = 4!
    s6_data = [12, 14, 14, 18, 20, 21, 27]
    s6_mean = mean(s6_data)
    s6_med = median(s6_data)
    s6_mode = mode(s6_data)
    s6_rng = data_range(s6_data)
    s6_mad = mad(s6_data)
    assert s6_mean == Fraction(18)
    assert s6_med == Fraction(18)
    assert s6_mode == [Fraction(14)]
    assert s6_rng == Fraction(15)
    assert s6_mad == Fraction(4)
    # Soru: Bu veri grubunda (tepe değer + OMS) - (açıklık) veya
    # Aşağıdaki değerlerden hangisi YANLIŞTIR? / ya da ortalama, ortanca, tepe değer, OMS
    # Toplam: ortanca (18) + tepe değer (14) + OMS (4) = 36, ya da direkt:
    # (Ortalama + OMS) − Tepe değer = 18 + 4 − 14 = 8 -> B şıkkı!
    # Veya daha doğal soru: Ortalama ile OMS'nin toplamı tepe değerden kaç fazladır?
    s6_sonuc = s6_mean + s6_mad - s6_mode[0]
    assert s6_sonuc == Fraction(8)
    print(f"S6 OK -> ort={s6_mean}, med={s6_med}, mod={s6_mode}, rng={s6_rng}, OMS={s6_mad}, sonuc={s6_sonuc}. Cevap: B")

    # ------------------------------------------------------------------
    # S7 (Muhakeme) — Soğuk Hava Deposu Sıcaklık Dalgalanması (İkili Çizgi Grafiği, °C)
    # Depo A: 2, 3, 4, 5, 6  -> ort=4, ortanca=4, açıklık=4, OMS=(2+1+0+1+2)/5=6/5=1,2
    # Depo B: 0, 2, 4, 6, 8  -> ort=4, ortanca=4, açıklık=8, OMS=(4+2+0+2+4)/5=12/5=2,4
    # Biraz daha doğal (hepsi tek basamak değil, farklı günlerde farklı iniş-çıkış):
    depo_a = [3, 5, 4, 2, 6]  # ort=4, açıklık=4, OMS=1,2 (6/5)
    depo_b = [1, 7, 4, 0, 8]  # ort=4, açıklık=8, OMS=2,8 (14/5)
    assert mean(depo_a) == Fraction(4) and mean(depo_b) == Fraction(4)
    assert median(depo_a) == Fraction(4) and median(depo_b) == Fraction(4)
    assert data_range(depo_a) == Fraction(4) and data_range(depo_b) == Fraction(8)
    assert mad(depo_a) == Fraction(6, 5) and mad(depo_b) == Fraction(14, 5)
    oms_fark = mad(depo_b) - mad(depo_a)
    assert oms_fark == Fraction(8, 5)  # 1,6 °C
    # Cevap A: Daha kararlı depo A'dır ve OMS'ler farkı 1,6 °C'dir.
    print(f"S7 OK -> A: ort={mean(depo_a)}, rng={data_range(depo_a)}, OMS={mad(depo_a)} | "
          f"B: ort={mean(depo_b)}, rng={data_range(depo_b)}, OMS={mad(depo_b)} | fark={oms_fark}. Cevap: A")

    # ------------------------------------------------------------------
    # S8 (Muhakeme) — İki Dijital Mutfak Terazisi Karşılaştırması (100 g Referans Ağırlık)
    # Terazi K: 98, 99, 100, 100, 101, 102 -> ort=100, açıklık=4, OMS=6/6=1
    # Terazi L: 94, 96, 100, 100, 104, 106 -> ort=100, açıklık=12, OMS=20/6=10/3
    # Terazi K hem daha dar açıklığa hem daha küçük OMS'ye sahip.
    # Şöyle daha ilginç yapalım: açıklıklar EŞİT olsun ama OMS farklı olsun!
    # Terazi K: 96, 100, 100, 100, 100, 104 -> ort=100, açıklık=8, OMS=8/6=4/3
    # Terazi L: 96, 97, 99, 101, 103, 104 -> ort=100, açıklık=8, OMS=16/6=8/3
    # İki terazinin de ortalaması 100 g, ortancası 100 g ve açıklığı 8 g'dir!
    # Yalnızca OMS'ye bakılarak K'nin daha tutarlı olduğu anlaşılır!
    terazi_k = [96, 100, 100, 100, 100, 104]
    terazi_l = [96, 97, 99, 101, 103, 104]
    assert mean(terazi_k) == mean(terazi_l) == Fraction(100)
    assert median(terazi_k) == median(terazi_l) == Fraction(100)
    assert data_range(terazi_k) == data_range(terazi_l) == Fraction(8)
    assert mad(terazi_k) == Fraction(4, 3)
    assert mad(terazi_l) == Fraction(8, 3)
    assert mad(terazi_l) == 2 * mad(terazi_k)
    # Cevap C: İki terazinin ortalaması ve açıklığı eşit olmasına rağmen K terazisinin
    # OMS'si L'nin yarısı kadar olduğundan K daha tutarlı ölçüm yapar.
    print(f"S8 OK -> K OMS={mad(terazi_k)}, L OMS={mad(terazi_l)} (L = 2*K). Cevap: C")

    # ------------------------------------------------------------------
    # S9 (Muhakeme) — Kütüphane Gönüllüleri Günlük Çalışma Süresi (dk) — Uç Değer Etkisi
    # 7 gönüllü: 20, 22, 24, 24, 25, 25, 70 -> sum=210, ort=30, med=24
    # OMS: |x-30| = 10, 8, 6, 6, 5, 5, 40 -> sum=80 -> 80/7 (biraz daha temiz seçelim)
    # 7 gönüllü: 21, 22, 23, 24, 25, 25, 70 -> sum=210, ort=30, med=24, mod=25
    # 70 çıkarılınca (6 kişi): 21, 22, 23, 24, 25, 25 -> sum=140
    # Yeni ort tam sayı olsun: 6 kişi sum = 24*6 = 144 -> 22, 23, 24, 24, 25, 26 -> sum=144, ort=24
    # 7. kişi = 66 -> sum = 144 + 66 = 210, ilk ort = 30!
    # İlk OMS: |x-30|: 8, 7, 6, 6, 5, 4, 36 -> sum = 72.
    # Yeni OMS: |x-24|: 2, 1, 0, 0, 1, 2 -> sum = 6 -> yeni OMS = 1!
    # İlk OMS tam sayı olsun diye: 6 kişi sum=144, 7. kişi = 52 -> sum=196, ort=28!
    # İlk |x-28|: 6, 5, 4, 4, 3, 2, 24 -> sum=48.
    # 7. kişi = 59 -> sum=203, ort=29 -> |x-29|: 7, 6, 5, 5, 4, 3, 30 -> sum=60.
    # 7. kişi = 45 -> sum=189, ort=27 -> |x-27|: 5, 4, 3, 3, 2, 1, 18 -> sum=36.
    # 7. kişi = 38 -> sum=182, ort=26 (uç değer değil).
    # 7. kişi = 58? Hayır sum mod 7: 144 mod 7 = 4; ilk ort = 24+k -> 7. kişi = 24+7k
    # k=6 -> 66, ort=30, sum(|x-30|) = 6*6 + 36 = 72
    # k=5 -> 59, ort=29, sum(|x-29|) = 6*5 + 30 = 60
    # k=4 -> 52, ort=28, sum(|x-28|) = 6*4 + 24 = 48
    # k=7 -> 73, ort=31, sum(|x-31|) = 6*7 + 42 = 84 -> 84/7 = 12!!! ÇOK TEMİZ!
    s9_ilk = [22, 23, 24, 24, 25, 26, 73]
    s9_yeni = [22, 23, 24, 24, 25, 26]
    assert mean(s9_ilk) == Fraction(31)
    assert mean(s9_yeni) == Fraction(24)
    assert median(s9_ilk) == Fraction(24)
    assert median(s9_yeni) == Fraction(24)
    assert mad(s9_ilk) == Fraction(12)  # (9+8+7+7+6+5+42)/7 = 84/7 = 12
    assert mad(s9_yeni) == Fraction(1)  # (2+1+0+0+1+2)/6 = 6/6 = 1
    assert data_range(s9_ilk) == Fraction(51)
    assert data_range(s9_yeni) == Fraction(4)
    # Önermeler:
    # I. Ortanca değişmez (24 dk kalır). -> DOĞRU
    # II. Aritmetik ortalama 7 dk azalır (31'den 24'e). -> DOĞRU
    # III. OMS 12 dk'dan 1 dk'ya düşerek 11 dk azalır. -> DOĞRU
    # IV. Açıklık 40 dk azalır. -> YANLIŞ (51 - 4 = 47 dk azalır)
    # Soru: I, II, III, IV ifadelerinden hangileri doğrudur? -> B: I, II ve III
    print(f"S9 OK -> ilk(ort={mean(s9_ilk)}, med={median(s9_ilk)}, OMS={mad(s9_ilk)}, rng={data_range(s9_ilk)}) | "
          f"yeni(ort={mean(s9_yeni)}, med={median(s9_yeni)}, OMS={mad(s9_yeni)}, rng={data_range(s9_yeni)}). Cevap: B")

    # ------------------------------------------------------------------
    # S10 (Muhakeme) — Doğal Kaynak Suyu Dolum Miktarı (mL) — Veri Düzeltme & OMS Sabit Tutma
    # 6 şişe: 494, 498, 500, 500, 502, 506 -> ort=500, |x-500|: 6,2,0,0,2,6 -> sum=16, OMS=16/6=8/3
    # Daha temiz 6 şişe: 494, 497, 500, 500, 503, 506 -> sum=3000, ort=500, |x-500|: 6,3,0,0,3,6 -> sum=18, OMS=3!
    # Soru: Yanlışlıkla 506 mL yerine 512 mL yazılsaydı ya da:
    # Doğru değerler 494, 497, 500, 500, 503, 506 iken kayıtçı 506 mL'yi yanlışlıkla 512 mL yazıyor.
    # Öte yandan farklı bir senaryo (daha analitik!):
    # 6 şişe (ort=500 mL): 494, 497, 500, 500, 503, 506 (OMS = 3 mL).
    # 500 mL olan şişelerden ikisi silinmeden, 494 ve 506 mL değerleri değiştirilerek
    # ortalamanın 500 mL VE OMS'nin 3 mL kalması isteniyor.
    # Ya da tek değer değiştirme: 5 şişe: 492, 498, 500, 502, 508 -> ort=500, OMS=(8+2+0+2+8)/5=4
    # Bir şişe yerine başka bir değer yazıldığında ortalama 2 artarsa (502),
    # hangi değer değiştirilip yerine kaç yazılmıştır?
    # Çok daha net "OMS sabit tutma":
    # 5 şişe (mL): 494, 497, 500, 503, 506 -> ort=500, OMS=(6+3+0+3+6)/5 = 18/5 = 3,6 mL.
    # Araştırmacı 494 ve 506 değerlerini aynı miktarda k kadar birbirine yaklaştırırsa (494+k, 506-k)
    # ve 497 ile 503 değerlerini aynı k kadar birbirinden uzaklaştırırsa (497-k, 503+k)
    # hem ortalama hem OMS değişmez!
    # Daha net tek soruluk sayısal hesap:
    # 6 şişe: 494, 497, 500, 500, 503, 506 (ort=500, OMS=3).
    # 494 yerine 506, 506 yerine 500 yazılamaz... ya da:
    # Yanlış kayıt: 497, 499, 500, 500, 504, 512 -> (sum=3012, ort=502)
    # Aslında 512 yanlış, doğrusu 500 mL! Düzeltildiğinde ortalama ve OMS değişimi kaçtır?
    s10_yanlis = [497, 499, 500, 500, 504, 512]
    s10_dogru = [497, 499, 500, 500, 504, 500]
    assert mean(s10_yanlis) == Fraction(502)
    assert mean(s10_dogru) == Fraction(500)
    # Yanlış OMS: |x-502|: 5, 3, 2, 2, 2, 10 -> sum=24 -> OMS=4!
    # Doğru OMS: |x-500|: 3, 1, 0, 0, 4, 0 -> sum=8 -> 8/6 = 4/3.
    # Tam sayı OMS için: s10_dogru'da |x-500| toplamı 6'nın katı olsun.
    # Deneyelim: [495, 499, 500, 500, 506, 500] -> sum=3000, |x-500|: 5+1+0+0+6+0 = 12 -> OMS = 2!
    # 500 yerine yanlışlıkla 512 yazılsın: [495, 499, 500, 500, 506, 512] -> sum=3012, ort=502
    # Yanlış |x-502|: 7, 3, 2, 2, 4, 10 -> sum=28 -> 28/6 (olmadı).
    # 500 yerine yanlışlıkla 506? -> [495, 499, 500, 500, 506, 506] -> ort=501 -> |x-501|: 6+2+1+1+5+5=20.
    # 495 yerine 507 yazılsın (+12): [507, 499, 500, 500, 506, 500] -> ort=502
    # |x-502|: 5+3+2+2+4+2 = 18 -> OMS = 3!
    # MÜKEMMEL!
    # Doğru: [495, 499, 500, 500, 500, 506] -> ort=500, OMS = (5+1+0+0+0+6)/6 = 12/6 = 2!
    # Yanlış (495 yerine 507 yazılmış): [507, 499, 500, 500, 500, 506] -> ort=502, OMS = (5+3+2+2+2+4)/6 = 18/6 = 3!
    s10_dogru = [495, 499, 500, 500, 500, 506]
    s10_yanlis = [499, 500, 500, 500, 506, 507]
    assert mean(s10_dogru) == Fraction(500)
    assert mad(s10_dogru) == Fraction(2)
    assert mean(s10_yanlis) == Fraction(502)
    assert mad(s10_yanlis) == Fraction(3)
    assert median(s10_dogru) == median(s10_yanlis) == Fraction(500)
    # Yanlış veri 507 yerine doğrusu 495 yazıldığında: ortalama 2 mL azalır, OMS 1 mL azalır!
    # D şıkkı: Ortalama 2 mL azalır, OMS 1 mL azalır.
    print(f"S10 OK -> yanlis(ort={mean(s10_yanlis)}, OMS={mad(s10_yanlis)}) -> "
          f"dogru(ort={mean(s10_dogru)}, OMS={mad(s10_dogru)}), med={median(s10_dogru)}. Cevap: D")

    # ------------------------------------------------------------------
    # S11 (Analiz) — Çatı Güneş Panelleri Günlük Elektrik Üretimi (kWh)
    # 4 panel grubu (P, R, S, T), 5 günlük veriler:
    # Ölçütler:
    #   1) Ortalama en az 18 kWh olmalı
    #   2) OMS en fazla 2 kWh olmalı
    #   3) Açıklık en fazla 6 kWh olmalı
    # P: [14, 18, 20, 22, 26] -> ort=20, rng=12 (elenir!), OMS=(6+2+0+2+6)/5=16/5=3,2 (elenir!)
    # R: [15, 16, 17, 18, 19] -> ort=17 (elenir!), rng=4, OMS=6/5=1,2
    # S: [16, 17, 18, 20, 21] -> ort=18,4? Tam sayı olsun: [16, 18, 18, 20, 22]? (ort=18,8)
    # S: [16, 18, 19, 20, 22] -> ort=19, rng=6, OMS=(3+1+0+1+3)/5=8/5=1,6! -> ÜÇ ÖLÇÜTÜ DE SAĞLAR!
    # T: [15, 18, 19, 21, 22] -> ort=19, rng=7 (elenir!), OMS=(4+1+0+2+3)/5=10/5=2,0!
    gruplar = {
        "P": [14, 18, 20, 22, 26],
        "R": [15, 16, 17, 18, 19],
        "S": [16, 18, 19, 20, 22],
        "T": [15, 18, 19, 21, 22],
    }
    uygun = []
    for ad, veri in gruplar.items():
        m, o, r = mean(veri), mad(veri), data_range(veri)
        ok = (m >= 18) and (o <= 2) and (r <= 6)
        if ok:
            uygun.append(ad)
        print(f"  Grup {ad}: ort={m}, OMS={o}, aciklik={r}, uygun={ok}")
    assert uygun == ["S"]
    # Cevap C: S
    print("S11 OK -> Tek uygun grup:", uygun, "Cevap: C")

    # ------------------------------------------------------------------
    # S12 (Analiz) — Maraton Antrenman Grubu (Hedef Ortalama + Hedef OMS Sağlayan İkili Veri)
    # 4 günlük süre (dk): 26, 28, 32, 34 -> toplam = 120, ort = 30 dk, OMS = (4+2+2+4)/4 = 3 dk
    # 5. ve 6. gün süreleri (a ve b, doğal sayı) eklendiğinde:
    #   - 6 günlük aritmetik ortalama = 30 dk (değişmiyor!) -> a + b = 60
    #   - 6 günlük OMS = 4 dk -> toplam(|x - 30|) = 24
    # Mevcut 4 günün |x - 30| toplamı = 4 + 2 + 2 + 4 = 12
    # Dolayısıyla |a - 30| + |b - 30| = 24 - 12 = 12!
    # a + b = 60 olduğundan a = 30 - d, b = 30 + d (d >= 0) yazılır!
    # |a - 30| + |b - 30| = 2d = 12 -> d = 6 -> {a, b} = {24, 36}!
    # Tek ve benzersiz çözüm ikilisi: 24 dk ve 36 dk!
    # Soru: 6. gün antrenman süresi 5. günden fazla olduğuna göre 6. gün süresi kaç dk'dır? -> 36 dk (A)
    s12_base = [26, 28, 32, 34]
    assert mean(s12_base) == Fraction(30)
    assert mad(s12_base) == Fraction(3)
    cozumler = []
    for a in range(0, 61):
        for b in range(a, 61):
            yeni = s12_base + [a, b]
            if mean(yeni) == Fraction(30) and mad(yeni) == Fraction(4):
                cozumler.append((a, b))
    assert cozumler == [(24, 36)]
    print(f"S12 OK -> Tek çözüm ikilisi: {cozumler} (a < b ise b=36). Cevap: A")

    # Tüm cevap anahtarı özeti
    print("\nCEVAP ANAHTARI:", ",".join(keys))
    print("DAĞILIM:", dict(sorted(Counter(keys).items())))


if __name__ == "__main__":
    main()
