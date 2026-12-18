import type { ModelMotif } from "@/lib/types";

interface ModelArtworkProps {
  motif?: ModelMotif;
  accentColor?: string;
  thumbnailUrl?: string | null;
  alt: string;
  className?: string;
}

export function ModelArtwork({
  motif = "figurine",
  accentColor = "#C2593A",
  thumbnailUrl,
  alt,
  className = "",
}: ModelArtworkProps) {
  if (thumbnailUrl) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-sand ${className}`}
      >
        <img
          src={thumbnailUrl}
          alt={alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 20%, #fffdf9 0%, #f1ebe0 55%, ${accentColor}22 100%)`,
      }}
      aria-label={alt}
      role="img"
    >
      {/* Subtle blueprint ring */}
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full max-w-[320px] max-h-[320px]"
        fill="none"
      >
        <ellipse cx="120" cy="196" rx="68" ry="16" fill="#1C1917" fillOpacity="0.08" />
        <ellipse cx="120" cy="190" rx="60" ry="14" fill="#EFEAE0" stroke="#1C1917" strokeOpacity="0.14" strokeWidth="1.5" />
        <ellipse cx="120" cy="186" rx="48" ry="10" fill={accentColor} fillOpacity="0.18" />

        {motif === "chibi" && (
          <g>
            {/* Body */}
            <rect x="92" y="130" width="56" height="48" rx="22" fill="#FFFDF9" stroke="#1C1917" strokeOpacity="0.18" strokeWidth="2" />
            <rect x="104" y="144" width="32" height="18" rx="6" fill={accentColor} fillOpacity="0.88" />
            {/* Helmet */}
            <circle cx="120" cy="92" r="46" fill="#FFFDF9" stroke="#1C1917" strokeOpacity="0.18" strokeWidth="2" />
            {/* Cat ears */}
            <path d="M84 62L92 34L108 52Z" fill={accentColor} />
            <path d="M156 62L148 34L132 52Z" fill={accentColor} />
            {/* Visor */}
            <rect x="88" y="72" width="64" height="40" rx="20" fill="#1C1917" />
            <path d="M98 84C104 78 118 78 124 82" stroke="#FFFDF9" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />
            <circle cx="106" cy="94" r="4" fill="#F4C095" />
            <circle cx="134" cy="94" r="4" fill="#F4C095" />
            {/* Boots */}
            <ellipse cx="104" cy="180" rx="14" ry="8" fill={accentColor} />
            <ellipse cx="136" cy="180" rx="14" ry="8" fill={accentColor} />
          </g>
        )}

        {motif === "dragon" && (
          <g>
            {/* Wings */}
            <path d="M120 112L58 64L74 114L102 128Z" fill={accentColor} fillOpacity="0.72" />
            <path d="M120 112L182 64L166 114L138 128Z" fill={accentColor} fillOpacity="0.9" />
            {/* Coiled body */}
            <path d="M84 176C80 144 108 134 126 122C144 110 154 96 142 80C132 68 108 72 104 88C100 104 120 108 128 118" stroke={accentColor} strokeWidth="20" strokeLinecap="round" />
            <path d="M92 178C118 186 154 180 158 162" stroke="#1C1917" strokeOpacity="0.22" strokeWidth="10" strokeLinecap="round" />
            {/* Head */}
            <circle cx="122" cy="76" r="18" fill={accentColor} />
            <path d="M110 62L102 44L118 58Z" fill="#1C1917" fillOpacity="0.7" />
            <path d="M134 62L142 44L126 58Z" fill="#1C1917" fillOpacity="0.7" />
            <circle cx="128" cy="74" r="3" fill="#FFFDF9" />
            {/* Highlight spine */}
            <circle cx="102" cy="148" r="4" fill="#FFFDF9" fillOpacity="0.5" />
            <circle cx="116" cy="136" r="4" fill="#FFFDF9" fillOpacity="0.5" />
          </g>
        )}

        {motif === "vase" && (
          <g>
            <path
              d="M92 64H148L142 88C164 104 166 150 146 178H94C74 150 76 104 98 88L92 64Z"
              fill={accentColor}
            />
            {[94, 110, 126, 142, 158, 172].map((y, idx) => (
              <path
                key={y}
                d={`M${idx % 2 === 0 ? 84 : 80} ${y}Q120 ${y + 9} ${idx % 2 === 0 ? 156 : 160} ${y}`}
                stroke="#FFFDF9"
                strokeOpacity="0.38"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ))}
            <ellipse cx="120" cy="64" rx="28" ry="6" fill="#1C1917" fillOpacity="0.22" />
            <ellipse cx="120" cy="64" rx="20" ry="3.5" fill="#1C1917" fillOpacity="0.5" />
          </g>
        )}

        {motif === "mecha" && (
          <g>
            {/* Torso */}
            <path d="M84 94L120 76L156 94L146 138H94L84 94Z" fill={accentColor} />
            <rect x="104" y="96" width="32" height="18" rx="3" fill="#FFFDF9" fillOpacity="0.86" />
            {/* Shoulders */}
            <rect x="64" y="88" width="22" height="40" rx="6" fill="#1C1917" fillOpacity="0.78" />
            <rect x="154" y="88" width="22" height="40" rx="6" fill="#1C1917" fillOpacity="0.78" />
            {/* Head */}
            <rect x="102" y="50" width="36" height="28" rx="6" fill="#FFFDF9" stroke="#1C1917" strokeOpacity="0.25" strokeWidth="2" />
            <path d="M120 50L100 32" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
            <path d="M120 50L140 32" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
            <rect x="109" y="61" width="22" height="6" rx="3" fill="#F59E0B" />
            {/* Legs */}
            <rect x="92" y="140" width="22" height="44" rx="4" fill="#1C1917" fillOpacity="0.82" />
            <rect x="126" y="140" width="22" height="44" rx="4" fill="#1C1917" fillOpacity="0.82" />
            <rect x="88" y="176" width="28" height="10" rx="3" fill={accentColor} />
            <rect x="124" y="176" width="28" height="10" rx="3" fill={accentColor} />
          </g>
        )}

        {motif === "bust" && (
          <g>
            {/* Pedestal column */}
            <rect x="92" y="152" width="56" height="32" rx="4" fill="#1C1917" fillOpacity="0.14" />
            <rect x="84" y="176" width="72" height="10" rx="3" fill="#1C1917" fillOpacity="0.24" />
            {/* Shoulders & drape */}
            <path d="M78 148C82 122 98 112 120 112C142 112 158 122 162 148V154H78V148Z" fill={accentColor} />
            <path d="M90 152C104 134 136 130 154 152" stroke="#FFFDF9" strokeOpacity="0.35" strokeWidth="4" />
            {/* Neck & Head */}
            <rect x="109" y="96" width="22" height="22" rx="6" fill="#E6DEC8" />
            <ellipse cx="120" cy="76" rx="26" ry="32" fill="#F2ECE0" stroke="#1C1917" strokeOpacity="0.16" strokeWidth="2" />
            {/* Sculpted hair waves */}
            <path d="M94 70C94 46 146 42 146 70C138 56 108 54 94 70Z" fill={accentColor} fillOpacity="0.9" />
            <circle cx="110" cy="78" r="2.5" fill="#1C1917" fillOpacity="0.55" />
            <circle cx="130" cy="78" r="2.5" fill="#1C1917" fillOpacity="0.55" />
          </g>
        )}

        {motif === "lamp" && (
          <g>
            {/* Base */}
            <rect x="96" y="168" width="48" height="18" rx="6" fill="#1C1917" fillOpacity="0.82" />
            <rect x="115" y="142" width="10" height="28" fill="#1C1917" fillOpacity="0.6" />
            {/* Warm glow */}
            <circle cx="120" cy="96" r="56" fill={accentColor} fillOpacity="0.18" />
            {/* Origami shade */}
            <path d="M120 40L72 136L120 148L168 136L120 40Z" fill="#FFFDF9" stroke={accentColor} strokeWidth="2.5" />
            <path d="M120 40L96 142L120 148Z" fill={accentColor} fillOpacity="0.28" />
            <path d="M120 40L144 142L120 148Z" fill={accentColor} fillOpacity="0.5" />
            <path d="M96 88L144 88M84 114L156 114" stroke={accentColor} strokeOpacity="0.4" strokeWidth="1.5" />
          </g>
        )}

        {motif === "figurine" && (
          <g>
            {/* Graduation gown / figurine silhouette */}
            <path d="M96 122L120 110L144 122L152 180H88L96 122Z" fill="#1C1917" fillOpacity="0.86" />
            {/* Sash */}
            <path d="M108 118L134 176" stroke={accentColor} strokeWidth="10" strokeLinecap="round" />
            {/* Scroll */}
            <rect x="134" y="136" width="22" height="8" rx="4" transform="rotate(-18 134 136)" fill="#FFFDF9" />
            {/* Head */}
            <circle cx="120" cy="86" r="26" fill="#F2D7C2" />
            <path d="M96 80C102 64 138 64 144 80" stroke="#1C1917" strokeWidth="10" strokeLinecap="round" />
            {/* Graduation cap */}
            <path d="M84 62L120 46L156 62L120 76L84 62Z" fill="#1C1917" />
            <path d="M150 64V88" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
            <circle cx="150" cy="90" r="4" fill={accentColor} />
          </g>
        )}

        {motif === "keychain" && (
          <g>
            {/* Ring */}
            <circle cx="120" cy="52" r="18" stroke="#1C1917" strokeOpacity="0.45" strokeWidth="5" />
            <rect x="116" y="68" width="8" height="22" rx="4" fill="#1C1917" fillOpacity="0.45" />
            {/* Mini retro helmet */}
            <path
              d="M72 134C72 98 94 82 120 82C146 82 168 98 168 134C168 160 150 176 120 176C90 176 72 160 72 134Z"
              fill={accentColor}
            />
            {/* Racing stripe */}
            <rect x="112" y="82" width="16" height="92" rx="4" fill="#FFFDF9" fillOpacity="0.35" />
            {/* Visor */}
            <rect x="84" y="114" width="72" height="32" rx="14" fill="#1C1917" />
            <path d="M96 124H126" stroke="#FFFDF9" strokeOpacity="0.4" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </svg>

      {/* Subtle studio tag corner */}
      <span className="sr-only">{alt}</span>
    </div>
  );
}
