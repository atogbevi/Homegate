export type KoraMood = "idle" | "busy" | "speaking" | "listening";

// Galet doux, très légèrement différent d'un état à l'autre pour une "respiration" lente.
const bodyA = "M100,16 C148,14 186,50 186,100 C186,142 152,166 100,166 C48,166 14,142 14,100 C14,50 52,18 100,16 Z";
const bodyB = "M100,19 C144,17 184,55 184,99 C184,140 150,163 100,163 C50,163 16,141 16,103 C16,55 56,21 100,19 Z";

const INK = "#3B1C12";

// --- Forme organique : un contour défini par des points, lissé en courbes (Catmull-Rom → Bézier).
type Pt = [number, number];
const smooth = (p: Pt[]) => {
  const n = p.length, f = (v: number) => v.toFixed(1);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + " Z";
};
// Trois "poses" du contour : le corps passe doucement de l'une à l'autre (même nombre de points).
const ORG: Pt[][] = [
  [[100,14],[150,22],[184,62],[190,108],[166,150],[122,166],[84,160],[40,150],[14,110],[22,58],[58,24]],
  [[104,18],[146,16],[180,56],[186,100],[172,144],[130,164],[90,168],[46,156],[16,118],[16,64],[56,22]],
  [[98,16],[152,26],[188,70],[184,116],[160,152],[116,160],[78,168],[36,146],[12,100],[26,50],[62,18]],
];
const orgA = smooth(ORG[0]);
const orgValues = [ORG[0], ORG[1], ORG[2], ORG[0]].map(smooth).join(";");
const waveA = "M0,126 C40,116 70,134 104,126 C140,118 170,112 200,124 L200,200 L0,200 Z";
const waveB = "M0,120 C36,134 74,116 108,128 C144,140 172,120 200,112 L200,200 L0,200 Z";

export function KoraAvatar({ mood, label, variant = "organic" }: { mood: KoraMood; label?: string | null; variant?: "pebble" | "organic" }) {
  const organic = variant === "organic";
  const d0 = organic ? orgA : bodyA;
  const values = organic ? orgValues : `${bodyA};${bodyB};${bodyA}`;
  const dur = organic ? "11s" : "12s";
  const eyeRy = mood === "listening" ? 13.5 : 12;
  return (
    <svg viewBox="0 0 200 190" className="block h-auto w-full overflow-visible" role="img" aria-label="Kora">
      <style>{`
        .ka-float{animation:ka-float 6s ease-in-out infinite}
        .ka-sway{transform-box:view-box;transform-origin:100px 150px;animation:ka-sway 8s ease-in-out infinite}
        .ka-shadow{transform-box:fill-box;transform-origin:center;animation:ka-shadow 6s ease-in-out infinite}
        .ka-eye{transform-box:fill-box;transform-origin:center;animation:ka-blink 5.5s infinite}
        .ka-look{animation:ka-look 2.6s ease-in-out infinite}
        .ka-talk{transform-box:fill-box;transform-origin:center;animation:ka-talk .32s ease-in-out infinite alternate}
        .ka-ring{transform-box:fill-box;transform-origin:center;animation:ka-ring 1.9s ease-out infinite}
        .ka-label{font:700 15px Figtree,sans-serif;letter-spacing:.04em;fill:#fff;pointer-events:none}
        @keyframes ka-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
        @keyframes ka-sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
        @keyframes ka-shadow{0%,100%{transform:scaleX(1);opacity:.9}50%{transform:scaleX(.86);opacity:.6}}
        @keyframes ka-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
        @keyframes ka-look{0%,100%{transform:translate(-3px,-2px)}50%{transform:translate(3px,-2px)}}
        @keyframes ka-talk{from{transform:scale(.95,.4)}to{transform:scale(1.05,1.05)}}
        @keyframes ka-ring{from{transform:scale(.96);opacity:.55}to{transform:scale(1.14);opacity:0}}
        @media (prefers-reduced-motion:reduce){.ka-float,.ka-sway,.ka-shadow,.ka-eye,.ka-look,.ka-talk,.ka-ring{animation:none}}
      `}</style>
      <defs>
        <radialGradient id="ka-body" cx="38%" cy="26%" r="85%">
          <stop offset="0" stopColor="#FFCB8E" />
          <stop offset="0.55" stopColor="#FF9A47" />
          <stop offset="1" stopColor="#F2661F" />
        </radialGradient>
        <linearGradient id="ka-low" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EE6E24" />
          <stop offset="1" stopColor="#D9501A" />
        </linearGradient>
        <radialGradient id="ka-hi" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ka-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FF8A3D" stopOpacity=".38" />
          <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ka-clip">
          <path d={d0}>
            <animate attributeName="d" dur={dur} repeatCount="indefinite" calcMode="spline" keyTimes={organic ? "0;0.33;0.66;1" : "0;0.5;1"}
              keySplines={organic ? "0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" : "0.45 0 0.55 1;0.45 0 0.55 1"} values={values} />
          </path>
        </clipPath>
      </defs>

      <ellipse className="ka-shadow" cx="100" cy="180" rx="66" ry="9" fill="url(#ka-glow)" />

      <g className="ka-float">
        <g className={organic ? "ka-sway" : undefined}>
        {mood === "listening" && (
          <path className="ka-ring" d={d0} fill="none" stroke="#FF9442" strokeWidth="2.5" />
        )}

        <path d={d0} fill="url(#ka-body)">
          <animate attributeName="d" dur={dur} repeatCount="indefinite" calcMode="spline" keyTimes={organic ? "0;0.33;0.66;1" : "0;0.5;1"}
            keySplines={organic ? "0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" : "0.45 0 0.55 1;0.45 0 0.55 1"} values={values} />
        </path>

        <g clipPath="url(#ka-clip)">
          {/* bas plus soutenu : rappelle le "corps" de la mascotte */}
          <path d={organic ? waveA : "M0,128 C40,118 70,134 104,128 C140,122 170,112 200,122 L200,200 L0,200 Z"} fill="url(#ka-low)">
            {organic && <animate attributeName="d" dur="7s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1"
              keySplines="0.45 0 0.55 1;0.45 0 0.55 1" values={`${waveA};${waveB};${waveA}`} />}
          </path>
          <ellipse cx="66" cy="44" rx="44" ry="22" transform="rotate(-22 66 44)" fill="url(#ka-hi)" />
        </g>

        <g pointerEvents="none">
          <ellipse cx="58" cy="102" rx="10" ry="5.5" fill="#FF5A3C" opacity=".26" />
          <ellipse cx="142" cy="102" rx="10" ry="5.5" fill="#FF5A3C" opacity=".26" />

          <g className={mood === "busy" ? "ka-look" : undefined}>
            {[78, 122].map((x) => (
              <g key={x} className="ka-eye">
                <ellipse cx={x} cy="82" rx="8.5" ry={eyeRy} fill={INK} />
                <circle cx={x + 3} cy="76" r="2.8" fill="#FFF3E0" />
              </g>
            ))}
          </g>

          {mood === "speaking" ? (
            <g className="ka-talk">
              <ellipse cx="100" cy="106" rx="8.5" ry="7" fill={INK} />
              <ellipse cx="100" cy="109.5" rx="5" ry="3" fill="#E8574A" />
            </g>
          ) : (
            <path d={mood === "idle" ? "M90 102 Q100 111 110 102" : "M93 104 Q100 108 107 104"}
              fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          )}

          {label && <text x="100" y="150" textAnchor="middle" dominantBaseline="middle" className="ka-label">{label}</text>}
        </g>
        </g>
      </g>
    </svg>
  );
}
export default KoraAvatar;