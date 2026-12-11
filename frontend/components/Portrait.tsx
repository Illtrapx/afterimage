import { useId } from "react";

const bust =
  "M36 268 L44 196 L78 168 L86 142 L70 108 L78 72 L112 46 L156 44 L182 66 L194 96 L214 112 L192 128 L198 146 L176 168 L148 176 L124 168 L112 188 L118 210 L156 228 L196 246 L188 268 Z";
const hood =
  "M48 268 C52 200 36 150 78 112 C96 70 120 40 156 38 C198 42 214 86 206 132 C220 156 228 190 214 268 Z";

function ChallengerMark() {
  return (
    <svg viewBox="0 0 240 280" aria-hidden="true">
      <path d={bust} fill="#e8e2d6" />
      <path d="M70 108 L78 72 L112 52 L100 96 L86 136 Z" fill="#b7aa98" />
      <path d="M96 100 L190 86 L184 106 L92 118 Z" fill="#e5482d" />
      <path d="M112 196 L150 184 L142 214 L108 210 Z" fill="#2a2724" />
    </svg>
  );
}

function GhostMark({ flip = false }: { flip?: boolean }) {
  const raw = useId().replace(/:/g, "");
  const clip = "hood" + raw;
  const scan = "scan" + raw;
  return (
    <svg viewBox="0 0 240 280" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={hood} />
        </clipPath>
        <pattern id={scan} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="#0e0d0c" />
        </pattern>
      </defs>
      <g transform={flip ? "translate(240 0) scale(-1 1)" : undefined}>
        <g clipPath={"url(#" + clip + ")"}>
          <path d={hood} fill="#9fb4c7" />
          <path
            d="M156 38 C198 42 214 86 206 132 L168 120 C176 86 168 58 140 48 Z"
            fill="#6d8496"
          />
          <rect width="240" height="280" fill={"url(#" + scan + ")"} opacity="0.42" />
          <ellipse cx="118" cy="148" rx="44" ry="50" fill="#14191d" />
          <g fill="#0e0d0c">
            <rect x="80" y="122" width="80" height="12" />
            <rect x="94" y="142" width="58" height="12" />
            <rect x="76" y="162" width="88" height="12" />
            <rect x="98" y="182" width="48" height="10" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export default function Portrait({
  kind = "challenger",
  flip = false,
}: {
  kind?: "challenger" | "ghost";
  flip?: boolean;
}) {
  return (
    <div className={"portrait " + kind} aria-hidden="true">
      {kind === "ghost" ? <GhostMark flip={flip} /> : <ChallengerMark />}
    </div>
  );
}
