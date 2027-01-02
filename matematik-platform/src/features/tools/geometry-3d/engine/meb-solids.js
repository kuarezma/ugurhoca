// Faz 2 MEB 5–8. Sınıf Geometri Modülleri:
// 1) prism: Dikdörtgenler prizması, kare prizma, üçgen prizma, kare piramit açınımları
// 2) round: Dik dairesel silindir & dik dairesel koni açınım ve ölçü soruları (LGS, π = 3)
// 3) paint: Dışı boyalı birim küp bloğu (3/2/1/0 yüzü boyalı küp sayısı ve hacim tamamlama)

const AL = 'ABCD';

function placeOpts(r, good, bad) {
  const ans = r.i(4);
  const opts = r.shuf(bad).slice(0, 3);
  opts.splice(ans, 0, good);
  return { opts, ans };
}

// ── 1) PRİZMA & PİRAMİT AÇINIMLARI (5. & 8. Sınıf)
export const PRISM_KINDS = [
  {
    id: 'rect',
    name: 'Dikdörtgenler Prizması',
    grade: '5. Sınıf',
    dims: [
      [4, 3, 2],
      [5, 3, 2],
      [6, 4, 2],
      [5, 4, 3],
    ],
  },
  {
    id: 'sqprism',
    name: 'Kare Prizma',
    grade: '5–8. Sınıf',
    dims: [
      [3, 3, 5],
      [4, 4, 6],
      [2, 2, 5],
      [3, 3, 6],
    ],
  },
  {
    id: 'triprism',
    name: 'Eşkenar Üçgen Prizma',
    grade: '8. Sınıf',
    dims: [
      [3, 3, 5],
      [4, 4, 6],
      [3, 3, 6],
      [4, 4, 7],
    ],
  },
  {
    id: 'sqpyr',
    name: 'Düzgün Kare Piramit',
    grade: '8. Sınıf',
    dims: [
      [4, 4, 5],
      [6, 6, 5],
      [4, 4, 6],
      [6, 6, 7],
    ],
  },
];

// 2B açınım tanımları (her şık: { shape, variant, label, ok, why })
// variant: 'good' | 'sameSide' | 'missing' | 'wrongBase' | 'overlap'
export function prismQuestion(r) {
  const kind = r.pick(PRISM_KINDS);
  const [a, b, h] = r.pick(kind.dims);
  const surface =
    kind.id === 'rect' || kind.id === 'sqprism'
      ? 2 * (a * b + a * h + b * h)
      : kind.id === 'triprism'
        ? 3 * a * h
        : a * a + 2 * a * h;

  const good = {
    shape: kind.id,
    variant: 'good',
    a,
    b,
    h,
    ok: true,
    why:
      kind.id === 'sqpyr'
        ? '1 kare taban ve 4 ayrı kenara bağlı 4 eş üçgen yan yüz katlanınca eksiksiz kare piramit oluşturur.'
        : kind.id === 'triprism'
          ? '3 eş dikdörtgen yanal yüzün karşılıklı iki kenarına bağlı 2 eşkenar üçgen taban katlanınca üçgen prizma oluşturur.'
          : '4 yanal yüz art arda dizilmiş, alt ve üst tabanlar ise yanal şeridin iki farklı tarafında yer almıştır.',
  };

  const badsByKind = {
    rect: [
      {
        shape: 'rect',
        variant: 'sameSide',
        a,
        b,
        h,
        why: 'İki taban da yanal yüzlerin aynı tarafında kalmış; katlandığında üst üste biner, diğer taraf açık kalır.',
      },
      {
        shape: 'rect',
        variant: 'missing',
        a,
        b,
        h,
        why: 'Toplam 5 yüz var; bir dikdörtgenler prizmasının 6 yüzü olmalıdır.',
      },
      {
        shape: 'rect',
        variant: 'wrongBase',
        a,
        b,
        h,
        why: 'Karşılıklı taban yüzlerinin kenar ölçüleri uyuşmuyor; katlandığında ayrıtlar kapanmaz.',
      },
    ],
    sqprism: [
      {
        shape: 'sqprism',
        variant: 'sameSide',
        a,
        b,
        h,
        why: 'İki kare taban da şeridin aynı tarafına konmuş; katlandığında bir uç açık kalır.',
      },
      {
        shape: 'sqprism',
        variant: 'missing',
        a,
        b,
        h,
        why: 'Yanal yüzeyde yalnız 3 dikdörtgen var; kare prizmanın 4 yanal yüzü olmalıdır.',
      },
      {
        shape: 'sqprism',
        variant: 'wrongBase',
        a,
        b,
        h,
        why: 'Taban yüzlerinden biri kare değil, yanal yüzlerle aynı boyda uzun dikdörtgen çizilmiş.',
      },
    ],
    triprism: [
      {
        shape: 'triprism',
        variant: 'sameSide',
        a,
        b,
        h,
        why: 'İki üçgen taban da aynı tarafta; katlanınca bir uç kapanır diğeri açık kalır.',
      },
      {
        shape: 'triprism',
        variant: 'extraSide',
        a,
        b,
        h,
        why: '4 dikdörtgen yanal yüz var; üçgen prizmanın tabanı 3 kenarlı olduğundan yalnız 3 yanal yüzü olur.',
      },
      {
        shape: 'triprism',
        variant: 'missing',
        a,
        b,
        h,
        why: 'Yalnız 1 üçgen taban çizilmiş; prizmanın alt ve üst olmak üzere 2 eş tabanı olmalıdır.',
      },
    ],
    sqpyr: [
      {
        shape: 'sqpyr',
        variant: 'missing',
        a,
        b,
        h,
        why: 'Yalnız 3 üçgen yan yüz var; kare tabanın 4 kenarı olduğu için 4 yan yüz gerekir.',
      },
      {
        shape: 'sqpyr',
        variant: 'extraSide',
        a,
        b,
        h,
        why: '5 üçgen yan yüz çizilmiş; kare piramidin toplam 5 yüzü (1 kare + 4 üçgen) vardır.',
      },
      {
        shape: 'sqpyr',
        variant: 'wrongBase',
        a,
        b,
        h,
        why: 'Taban üçgen çizilmiş; kare piramidin tabanı 4 kenarlı kare olmalıdır.',
      },
    ],
  };

  const { opts, ans } = placeOpts(r, good, badsByKind[kind.id]);
  const dimTextGen =
    kind.id === 'rect'
      ? `ayrıtları ${a} cm, ${b} cm ve ${h} cm olan dikdörtgenler prizmasının`
      : kind.id === 'sqprism'
        ? `taban ayrıtı ${a} cm, yüksekliği ${h} cm olan kare prizmanın`
        : kind.id === 'triprism'
          ? `taban kenarı ${a} cm, yüksekliği ${h} cm olan üçgen prizmanın`
          : `taban kenarı ${a} cm, yan yüz yüksekliği ${h} cm olan kare piramidin`;

  const faceRule =
    kind.id === 'sqpyr'
      ? 'Kare piramidin 1 kare tabanı ve tabanın her kenarına bağlı 4 eş üçgen yan yüzü (toplam 5 yüz) vardır.'
      : kind.id === 'triprism'
        ? 'Üçgen prizmanın 3 dikdörtgen yanal yüzü ve şeridin iki farklı tarafında 2 eş üçgen tabanı (toplam 5 yüz) vardır.'
        : `${kind.name} 4 yanal dikdörtgen ve şeridin iki farklı tarafında 2 eş tabandan (toplam 6 yüz) oluşur.`;

  return {
    kind: kind.id,
    name: kind.name,
    a,
    b,
    h,
    surface,
    opts,
    ans,
    why: opts.map((o) => o.why),
    steps: [
      { id: 'faces', t: 'Yüz sayısını ve biçimini kontrol et', s: faceRule },
      {
        id: 'elim',
        t: 'Hatalı açınımları ele',
        s: opts
          .map((o, k) => (k === ans ? null : `${AL[k]}: ${o.why}`))
          .filter(Boolean)
          .join(' '),
      },
      {
        id: 'fold',
        t: `${AL[ans]} şıkkını 3B katla`,
        s: `${AL[ans]} açınımı katlandığında tüm ayrıtlar boşluk kalmadan birleşir ve ${kind.name.toLowerCase()} oluşur.`,
      },
      {
        id: 'fit',
        k: ans,
        t: `Doğru cevap ${AL[ans]}`,
        s: `${AL[ans]} şıkkı geçerli açınımdır.${kind.id !== 'triprism' ? ` (Yüzey alanı: ${surface} cm²)` : ` (Yanal alan: ${surface} cm²)`}`,
      },
    ],
    stem: `Solda verilen ${dimTextGen} geçerli açınımı aşağıdakilerden hangisidir?`,
  };
}

// ── 2) SİLİNDİR & KONİ AÇINIMLARI (8. Sınıf LGS, π = 3)
export function roundQuestion(r) {
  const isCyl = r() < 0.6;
  if (isCyl) {
    const [rad, h] = r.pick([
      [2, 5],
      [3, 7],
      [4, 9],
      [3, 8],
      [5, 6],
      [2, 7],
    ]);
    const circ = 6 * rad; // 2 * π * r (π = 3)
    const good = {
      shape: 'cyl',
      r: rad,
      h,
      w: circ,
      pos: 'opp',
      ok: true,
      why: `Taban çevresi 2·π·r = 2·3·${rad} = ${circ} cm olduğundan yanal dikdörtgenin uzun kenarı ${circ} cm, yüksekliği ${h} cm ve iki daire karşı kenarlarda olmalıdır.`,
    };
    const bads = [
      {
        shape: 'cyl',
        r: rad,
        h,
        w: 3 * rad,
        pos: 'opp',
        why: `Yanal kenar ${3 * rad} cm (π·r) verilmiş; oysa taban çevresi 2·π·r = ${circ} cm olmalıdır.`,
      },
      {
        shape: 'cyl',
        r: rad,
        h,
        w: 2 * rad,
        pos: 'opp',
        why: `Yanal kenar çap kadar (${2 * rad} cm) verilmiş; daireyi sarması için çevre uzunluğu 2·π·r = ${circ} cm gerekir.`,
      },
      {
        shape: 'cyl',
        r: rad,
        h,
        w: circ,
        pos: 'same',
        why: 'Yanal kenar uzunluğu doğru olsa da iki daire tabanı dikdörtgenin aynı kenarına yapıştırılmış; katlanınca bir uç açık kalır.',
      },
    ];
    const { opts, ans } = placeOpts(r, good, bads);
    return {
      shape: 'cyl',
      r: rad,
      h,
      circ,
      opts,
      ans,
      why: opts.map((o) => o.why),
      steps: [
        {
          id: 'circ',
          t: 'Taban çevresini hesapla (2πr)',
          s: `Silindirin yanal yüzeyi açıldığında dikdörtgen olur. Uzun kenarı taban dairesinin çevresine eşittir: 2 · 3 · ${rad} = ${circ} cm.`,
        },
        {
          id: 'check',
          t: 'Tabanların konumunu ve ölçüleri ele',
          s: `Alt ve üst daireler dikdörtgenin karşılıklı iki kenarında olmalı ve yanal kenar ${circ} cm gelmelidir.`,
        },
        {
          id: 'wrap',
          t: 'Yanal yüzeyi 3B sar',
          s: `${circ} cm uzunluğundaki dikdörtgen taban dairesinin etrafına tam 1 tur sarılır.`,
        },
        {
          id: 'fit',
          k: ans,
          t: `Doğru cevap ${AL[ans]}`,
          s: `${AL[ans]} şıkkında yanal kenar ${circ} cm, yükseklik ${h} cm ve tabanlar karşılıklıdır.`,
        },
      ],
      stem: `Taban yarıçapı r = ${rad} cm ve yüksekliği h = ${h} cm olan dik dairesel silindirin açınımı hangisidir? (π = 3 alınız.)`,
    };
  }

  // Koni: r / a = α / 360 → tam sayı merkez açısı veren LGS çiftleri
  const [rad, slant, deg] = r.pick([
    [3, 9, 120],
    [2, 8, 90],
    [4, 8, 180],
    [3, 6, 180],
    [2, 6, 120],
    [4, 12, 120],
    [5, 10, 180],
  ]);
  const arcLen = 6 * rad; // 2πr (π=3)
  const good = {
    shape: 'cone',
    r: rad,
    a: slant,
    deg,
    ok: true,
    why: `Konide r / a = α / 360 bağıntısından ${rad} / ${slant} = α / 360 → α = ${deg}° bulunur.`,
  };
  const wrongDegs = [60, 90, 120, 150, 180, 240].filter((d) => d !== deg);
  const pickedWrong = r.shuf(wrongDegs).slice(0, 3);
  const bads = pickedWrong.map((d) => ({
    shape: 'cone',
    r: rad,
    a: slant,
    deg: d,
    why: `Merkez açı ${d}° olursa yay uzunluğu taban çevresi (${arcLen} cm) ile eşleşmez; doğrusu ${deg}° olmalıdır.`,
  }));
  const { opts, ans } = placeOpts(r, good, bads);
  return {
    shape: 'cone',
    r: rad,
    a: slant,
    deg,
    arcLen,
    opts,
    ans,
    why: opts.map((o) => o.why),
    steps: [
      {
        id: 'circ',
        t: 'Taban çevresi ile yanal yayı eşitle',
        s: `Koninin açınımındaki daire diliminin yay uzunluğu, taban dairesinin çevresine eşittir (r / a = α / 360).`,
      },
      {
        id: 'check',
        t: 'Merkez açıyı hesapla',
        s: `r = ${rad} cm, ana doğru a = ${slant} cm → α = 360° · (${rad} / ${slant}) = ${deg}°.`,
      },
      {
        id: 'wrap',
        t: 'Daire dilimini 3B sar',
        s: `${deg}° merkez açılı daire dilimi kıvrıldığında yarıçapı ${rad} cm olan tabanı tam sarar.`,
      },
      {
        id: 'fit',
        k: ans,
        t: `Doğru cevap ${AL[ans]}`,
        s: `Yalnız ${AL[ans]} şıkkında merkez açı ${deg}° ve ana doğru ${slant} cm olarak verilmiştir.`,
      },
    ],
    stem: `Taban yarıçapı r = ${rad} cm ve ana doğrusu a = ${slant} cm olan dik dairesel koninin açınımı hangisidir?`,
  };
}

// ── 3) BİRİM KÜP BOYALI YÜZ & HACİM ANALİZİ (6–8. Sınıf LGS)
export function paintQuestion(r) {
  const [nx, ny, nz] = r.pick([
    [3, 3, 3],
    [4, 3, 3],
    [4, 3, 2],
    [4, 4, 3],
    [3, 3, 2],
    [5, 3, 3],
  ]);

  const total = nx * ny * nz;
  const cells = [];
  const counts = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (let x = 0; x < nx; x++) {
    for (let y = 0; y < ny; y++) {
      for (let z = 0; z < nz; z++) {
        let faces = 0;
        if (x === 0 || x === nx - 1) faces++;
        if (y === 0 || y === ny - 1) faces++;
        if (z === 0 || z === nz - 1) faces++;
        cells.push({ p: [x, y, z], f: faces });
        counts[faces] = (counts[faces] || 0) + 1;
      }
    }
  }

  // En anlamlı soru hedefini seç (2 yüz, 1 yüz, 0 yüz veya 3 yüz)
  const validTargets = [2, 1, 0, 3].filter((t) => t === 2 || t === 1 || (t === 0 && counts[0] > 0) || t === 3);
  const target = r.pick(validTargets);
  const correct = counts[target];

  const candidateWrongs = new Set([
    counts[target === 2 ? 1 : 2],
    counts[target === 3 ? 2 : 3],
    correct + 4,
    Math.max(1, correct - 4),
    correct + 2,
    Math.max(1, correct - 2),
    total - correct,
    nx * ny,
  ]);
  candidateWrongs.delete(correct);
  const badNums = r.shuf([...candidateWrongs].filter((v) => v >= 0 && v !== correct)).slice(0, 3);

  const labelOf = {
    3: 'tam 3 yüzü boyalı',
    2: 'yalnız 2 yüzü boyalı',
    1: 'yalnız 1 yüzü boyalı',
    0: 'hiç boyanmamış (0 yüzü boyalı)',
  }[target];

  const formulaOf = {
    3: `3 yüzü boyalı küpler yalnızca prizmanın köşelerindedir. Her dikdörtgenler prizmasının 8 köşesi vardır → ${correct} küp.`,
    2: `2 yüzü boyalı küpler köşeler hariç ayrıtlar üzerindedir: 4·(${nx - 2} + ${ny - 2} + ${nz - 2}) = ${correct} küp.`,
    1: `1 yüzü boyalı küpler 6 yüzün tam ortasındadır: 2·[(${nx - 2}·${ny - 2}) + (${nx - 2}·${nz - 2}) + (${ny - 2}·${nz - 2})] = ${correct} küp.`,
    0: `Hiç boyanmayan küpler en içteki çekirdek bloktur: (${nx - 2})·(${ny - 2})·(${nz - 2}) = ${correct} küp.`,
  }[target];

  const { opts, ans } = placeOpts(
    r,
    { val: correct, ok: true },
    badNums.map((val) => ({ val, ok: false })),
  );

  return {
    dims: [nx, ny, nz],
    total,
    target,
    counts,
    cells,
    opts,
    ans,
    why: opts.map((o) =>
      o.ok
        ? `${correct} birim küp: ${formulaOf}`
        : `${o.val} yanlış; ${labelOf} birim küp sayısı ${correct} olmalıdır.`,
    ),
    steps: [
      {
        id: 'total',
        t: 'Toplam birim küp sayısını gör',
        s: `Yapı ${nx} × ${ny} × ${nz} = ${total} birim küpten oluşur. Tüm dış yüzey boyandığında her küp bulunduğu konuma göre 0, 1, 2 veya 3 boyalı yüze sahip olur.`,
      },
      {
        id: 'split',
        t: 'Yapıyı katmanlara ayır',
        s: 'Köşelerde 3 yüz, ayrıt ortalarında 2 yüz, yüz ortalarında 1 yüz, iç çekirdekte ise 0 yüz boyanır.',
      },
      {
        id: 'focus',
        t: `${labelOf} küpleri vurgula`,
        s: formulaOf,
      },
      {
        id: 'fit',
        k: ans,
        t: `Doğru cevap ${AL[ans]} (${correct})`,
        s: `${nx}×${ny}×${nz} blokta ${labelOf} toplam ${correct} birim küp bulunur. Doğru cevap ${AL[ans]}.`,
      },
    ],
    stem: `Eş birim küplerle oluşturulan ${nx}×${ny}×${nz}’lik prizmanın tüm dış yüzeyi boyanıp birim küplere ayrılıyor. ${labelOf[0].toUpperCase()}${labelOf.slice(1)} kaç birim küp vardır?`,
  };
}
