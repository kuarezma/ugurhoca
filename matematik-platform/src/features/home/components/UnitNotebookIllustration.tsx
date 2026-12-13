export type MathIllustrationKind =
  'fractions' | 'measurement' | 'geometry' | 'algebra' | 'data' | 'general';

export type UnitNotebookIllustrationProps = {
  unitOrTopic?: string | null;
  kind?: MathIllustrationKind;
  className?: string;
  decorative?: boolean;
};

const KIND_KEYWORDS: ReadonlyArray<{
  kind: Exclude<MathIllustrationKind, 'general'>;
  keywords: readonly string[];
}> = [
  {
    kind: 'measurement',
    keywords: [
      'ölç',
      'uzunluk',
      'alan',
      'hacim',
      'sıvı',
      'zaman',
      'çevre',
      'kütle',
    ],
  },
  {
    kind: 'geometry',
    keywords: [
      'geometri',
      'üçgen',
      'dörtgen',
      'çokgen',
      'açı',
      'çember',
      'daire',
      'cisim',
      'dönüşüm',
      'eşlik',
      'benzerlik',
      'pisagor',
    ],
  },
  {
    kind: 'algebra',
    keywords: [
      'cebir',
      'denklem',
      'eşitsizlik',
      'örüntü',
      'oran',
      'orantı',
      'doğrusal',
      'eğim',
      'çarpanlara',
    ],
  },
  {
    kind: 'data',
    keywords: ['veri', 'olasılık', 'grafik', 'tablo', 'istatistik', 'dağılım'],
  },
  {
    kind: 'fractions',
    keywords: [
      'kesir',
      'rasyonel',
      'ondalık',
      'yüzde',
      'sayı',
      'çarpan',
      'kat',
      'üslü',
      'köklü',
      'bölünebilme',
    ],
  },
];

const KIND_ARIA_LABELS: Record<MathIllustrationKind, string> = {
  fractions: 'Kesirler ve sayılar temalı matematik defteri çizimi',
  measurement: 'Ölçme ve cetvel temalı matematik defteri çizimi',
  geometry: 'Geometri ve dik üçgen temalı matematik defteri çizimi',
  algebra: 'Cebir ve denklem temalı matematik defteri çizimi',
  data: 'Veri analizi ve sütun grafiği temalı matematik defteri çizimi',
  general: 'Matematik defteri ve semboller çizimi',
};

export function resolveIllustrationKind(
  unitOrTopic?: string | null,
): MathIllustrationKind {
  if (!unitOrTopic) return 'general';
  const normalized = unitOrTopic.trim().toLocaleLowerCase('tr-TR');
  if (!normalized) return 'general';

  for (const group of KIND_KEYWORDS) {
    if (group.keywords.some((keyword) => normalized.includes(keyword))) {
      return group.kind;
    }
  }
  return 'general';
}

function FractionsScene() {
  return (
    <g>
      {/* Daire Kesir Modeli: 1/2 mavi + 1/4 kehribar */}
      <circle
        cx="62"
        cy="66"
        r="24"
        fill="var(--surface-2, #f1f5f9)"
        stroke="var(--border-strong, #94a3b8)"
        strokeWidth="1.5"
      />
      {/* 1/2 sol yarım dilim */}
      <path
        d="M 62 42 A 24 24 0 0 0 62 90 Z"
        fill="var(--action-primary-bg, #1C54D6)"
        fillOpacity="0.9"
      />
      {/* 1/4 sağ üst çeyrek dilim */}
      <path d="M 62 66 L 62 42 A 24 24 0 0 1 86 66 Z" fill="#F59E0B" />
      {/* Bölme çizgileri */}
      <line
        x1="62"
        y1="42"
        x2="62"
        y2="90"
        stroke="var(--surface-1, #ffffff)"
        strokeWidth="1.6"
      />
      <line
        x1="38"
        y1="66"
        x2="86"
        y2="66"
        stroke="var(--surface-1, #ffffff)"
        strokeWidth="1.6"
      />
      <circle
        cx="62"
        cy="66"
        r="24"
        fill="none"
        stroke="var(--text-primary, #0f172a)"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />

      {/* Sağda yatay kesir çizgili eşitlik: 1/2 + 1/4 = 3/4 */}
      <g
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontWeight="700"
        fontSize="12"
        textAnchor="middle"
      >
        {/* 1 / 2 */}
        <text x="108" y="59">
          1
        </text>
        <line
          x1="100"
          y1="65"
          x2="116"
          y2="65"
          stroke="var(--action-primary-bg, #1C54D6)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x="108" y="79">
          2
        </text>

        {/* + */}
        <text x="124" y="69" fontSize="13">
          +
        </text>

        {/* 1 / 4 */}
        <text x="139" y="59">
          1
        </text>
        <line
          x1="131"
          y1="65"
          x2="147"
          y2="65"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x="139" y="79">
          4
        </text>

        {/* = */}
        <text x="155" y="69" fontSize="13">
          =
        </text>

        {/* 3 / 4 */}
        <text x="171" y="59" fill="#10B981">
          3
        </text>
        <line
          x1="163"
          y1="65"
          x2="179"
          y2="65"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x="171" y="79" fill="#10B981">
          4
        </text>
      </g>

      {/* Alt kısımda yatay kesir çizgili özet vurgu */}
      <rect
        x="40"
        y="104"
        width="104"
        height="34"
        rx="8"
        fill="var(--surface-2, #f8fafc)"
        stroke="var(--border-subtle, #e2e8f0)"
        strokeWidth="1.2"
      />
      <text
        x="92"
        y="125"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fill="var(--text-secondary, #475569)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        Birim Kesir Modeli
      </text>
    </g>
  );
}

function MeasurementScene() {
  return (
    <g>
      {/* Çift yönlü ölçü oku */}
      <line
        x1="44"
        y1="48"
        x2="162"
        y2="48"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="1.8"
      />
      <polyline
        points="50,44 43,48 50,52"
        fill="none"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="156,44 163,48 156,52"
        fill="none"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="76"
        y="38"
        width="54"
        height="18"
        rx="6"
        fill="var(--surface-1, #ffffff)"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="1.2"
      />
      <text
        x="103"
        y="50"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="var(--action-primary-bg, #1C54D6)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        4 cm
      </text>

      {/* Cetvel gövdesi */}
      <rect
        x="38"
        y="66"
        width="132"
        height="34"
        rx="6"
        fill="#FEF3C7"
        stroke="#F59E0B"
        strokeWidth="1.6"
      />
      {[0, 1, 2, 3, 4].map((tick) => {
        const x = 48 + tick * 28;
        return (
          <g key={tick}>
            <line
              x1={x}
              y1="66"
              x2={x}
              y2="78"
              stroke="#92400E"
              strokeWidth="1.6"
            />
            {tick < 4 && (
              <line
                x1={x + 14}
                y1="66"
                x2={x + 14}
                y2="73"
                stroke="#B45309"
                strokeWidth="1.1"
              />
            )}
            <text
              x={x}
              y="91"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#78350F"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {tick}
            </text>
          </g>
        );
      })}

      {/* Dönüşüm etiketi */}
      <rect
        x="42"
        y="112"
        width="106"
        height="24"
        rx="7"
        fill="var(--surface-2, #f1f5f9)"
        stroke="var(--border-subtle, #cbd5e1)"
        strokeWidth="1.2"
      />
      <text
        x="95"
        y="128"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        1 m = 100 cm
      </text>
    </g>
  );
}

function GeometryScene() {
  return (
    <g>
      {/* Dik üçgen: (56, 48) - (56, 122) - (152, 122) */}
      <polygon
        points="56,48 56,122 152,122"
        fill="var(--action-primary-bg, #1C54D6)"
        fillOpacity="0.12"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* 90 derece diklik sembolü */}
      <polyline
        points="56,108 70,108 70,122"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="1.8"
      />
      <circle cx="63" cy="115" r="1.6" fill="#F59E0B" />
      {/* Sağ alt köşe açı yayı */}
      <path
        d="M 132 122 A 20 20 0 0 1 136 110"
        fill="none"
        stroke="#10B981"
        strokeWidth="1.8"
      />
      {/* Kenar etiketleri (çizgilerden ayrı) */}
      <text
        x="44"
        y="88"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        a
      </text>
      <text
        x="104"
        y="137"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        b
      </text>
      <text
        x="112"
        y="78"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill="var(--action-primary-bg, #1C54D6)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        c
      </text>
      <text
        x="82"
        y="114"
        fontSize="9.5"
        fontWeight="700"
        fill="#D97706"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        90°
      </text>
    </g>
  );
}

function AlgebraScene() {
  return (
    <g>
      {/* Denklem Kutusu */}
      <rect
        x="40"
        y="44"
        width="128"
        height="34"
        rx="10"
        fill="var(--surface-2, #f1f5f9)"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="1.6"
      />
      <text
        x="104"
        y="66"
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        2x + 3 = 11
      </text>

      {/* Adım oku */}
      <line
        x1="104"
        y1="82"
        x2="104"
        y2="98"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <polyline
        points="99,93 104,99 109,93"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Çözüm Kutusu */}
      <rect
        x="62"
        y="104"
        width="84"
        height="30"
        rx="10"
        fill="#10B981"
        fillOpacity="0.16"
        stroke="#10B981"
        strokeWidth="1.6"
      />
      <text
        x="104"
        y="124"
        textAnchor="middle"
        fontSize="13.5"
        fontWeight="800"
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        x = 4
      </text>
    </g>
  );
}

function DataScene() {
  return (
    <g>
      {/* Eksenler */}
      <line
        x1="46"
        y1="44"
        x2="46"
        y2="128"
        stroke="var(--text-secondary, #64748b)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="46"
        y1="128"
        x2="162"
        y2="128"
        stroke="var(--text-secondary, #64748b)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* 3 Sütun */}
      <rect
        x="60"
        y="94"
        width="22"
        height="34"
        rx="4"
        fill="var(--action-primary-bg, #1C54D6)"
      />
      <rect x="94" y="76" width="22" height="52" rx="4" fill="#F59E0B" />
      <rect x="128" y="54" width="22" height="74" rx="4" fill="#10B981" />

      {/* Yükselen trend çizgisi ve noktaları */}
      <polyline
        points="71,86 105,68 139,46"
        fill="none"
        stroke="var(--text-primary, #0f172a)"
        strokeWidth="1.8"
        strokeDasharray="3 2"
      />
      <circle
        cx="71"
        cy="86"
        r="3.5"
        fill="var(--surface-1, #ffffff)"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="2"
      />
      <circle
        cx="105"
        cy="68"
        r="3.5"
        fill="var(--surface-1, #ffffff)"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      <circle
        cx="139"
        cy="46"
        r="3.5"
        fill="var(--surface-1, #ffffff)"
        stroke="#10B981"
        strokeWidth="2"
      />
    </g>
  );
}

function GeneralScene() {
  return (
    <g>
      <rect
        x="46"
        y="46"
        width="38"
        height="34"
        rx="8"
        fill="var(--action-primary-bg, #1C54D6)"
        fillOpacity="0.14"
        stroke="var(--action-primary-bg, #1C54D6)"
        strokeWidth="1.5"
      />
      <text
        x="65"
        y="69"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="var(--action-primary-bg, #1C54D6)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        +
      </text>

      <rect
        x="94"
        y="46"
        width="38"
        height="34"
        rx="8"
        fill="#F59E0B"
        fillOpacity="0.18"
        stroke="#F59E0B"
        strokeWidth="1.5"
      />
      <text
        x="113"
        y="69"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="#D97706"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        ×
      </text>

      <rect
        x="46"
        y="92"
        width="86"
        height="34"
        rx="8"
        fill="#10B981"
        fillOpacity="0.14"
        stroke="#10B981"
        strokeWidth="1.5"
      />
      <text
        x="89"
        y="114"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill="var(--text-primary, #0f172a)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        π · = · ∞
      </text>
    </g>
  );
}

export function UnitNotebookIllustration({
  unitOrTopic,
  kind,
  className,
  decorative = true,
}: UnitNotebookIllustrationProps) {
  const resolvedKind = kind ?? resolveIllustrationKind(unitOrTopic);
  const a11yProps = decorative
    ? ({ 'aria-hidden': true } as const)
    : ({
        role: 'img',
        'aria-label': KIND_ARIA_LABELS[resolvedKind],
      } as const);

  return (
    <svg
      viewBox="0 0 220 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...a11yProps}
    >
      {/* Yumuşak alt gölge */}
      <rect
        x="22"
        y="18"
        width="174"
        height="144"
        rx="14"
        fill="rgba(15, 23, 42, 0.08)"
      />
      {/* Defter yaprağı */}
      <rect
        x="18"
        y="14"
        width="174"
        height="144"
        rx="14"
        fill="var(--surface-1, #ffffff)"
        stroke="var(--border-default, #cbd5e1)"
        strokeWidth="1.5"
      />
      {/* Yatay defter çizgileri */}
      {[42, 62, 82, 102, 122, 142].map((y) => (
        <line
          key={y}
          x1="28"
          y1={y}
          x2="182"
          y2={y}
          stroke="var(--border-subtle, #e2e8f0)"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
      ))}
      {/* Sol kenar çizgisi */}
      <line
        x1="34"
        y1="24"
        x2="34"
        y2="150"
        stroke="#F43F5E"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />

      {/* Üst spiral delikler ve halkalar */}
      {[40, 66, 92, 118, 144, 170].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="22" r="3.2" fill="var(--surface-3, #cbd5e1)" />
          <path
            d={`M ${cx - 2} 10 C ${cx - 2} 6, ${cx + 2} 6, ${cx + 2} 10 L ${cx + 2} 21`}
            stroke="var(--text-secondary, #64748b)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Konuya özel vektörel çizim */}
      {resolvedKind === 'fractions' && <FractionsScene />}
      {resolvedKind === 'measurement' && <MeasurementScene />}
      {resolvedKind === 'geometry' && <GeometryScene />}
      {resolvedKind === 'algebra' && <AlgebraScene />}
      {resolvedKind === 'data' && <DataScene />}
      {resolvedKind === 'general' && <GeneralScene />}

      {/* Sağ altta sarı kurşun kalem */}
      <g transform="translate(174 116) rotate(32)">
        <rect
          x="0"
          y="0"
          width="9"
          height="36"
          rx="2"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="1"
        />
        <rect x="0" y="0" width="9" height="6" rx="1.5" fill="#FB7185" />
        <polygon points="0,36 9,36 4.5,45" fill="#FDE68A" />
        <polygon points="3,41.5 6,41.5 4.5,45" fill="#1E293B" />
      </g>

      {/* Sağ üst köşede yeşil onay rozeti */}
      <circle cx="176" cy="40" r="10" fill="#10B981" />
      <polyline
        points="171.5,40 174.8,43.5 180.8,36.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
