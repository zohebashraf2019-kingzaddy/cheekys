"use client";

import { useId } from "react";

const EXT: Record<string, number> = { Natural: 0.08, Short: 0.3, Medium: 0.62, Long: 0.98, "Extra Long": 1.4 };

/** Nail outline in local coords: x 0..w, tip at y=0, cuticle at the bottom. */
export function nailPath(shape: string, w: number, H: number) {
  const hb = H - w * 0.18; // where the sides meet the cuticle curve
  const bottom = `L${w},${hb} Q${w / 2},${H + w * 0.12} 0,${hb} Z`;
  const t = Math.min(hb - 2, Math.max(w * 0.55, H * 0.5)); // taper start for pointed shapes
  switch (shape) {
    case "Square": {
      const r = w * 0.07;
      return `M0,${hb} L0,${r} Q0,0 ${r},0 L${w - r},0 Q${w},0 ${w},${r} ${bottom}`;
    }
    case "Squoval": {
      const r = w * 0.26;
      return `M0,${hb} L0,${r} Q0,0 ${r},0 L${w - r},0 Q${w},0 ${w},${r} ${bottom}`;
    }
    case "Round":
      return `M0,${hb} L0,${w / 2} A${w / 2},${w / 2} 0 0 1 ${w},${w / 2} ${bottom}`;
    case "Oval": {
      const s = Math.min(hb - 2, w * 0.9);
      return `M0,${hb} L0,${s} C0,${s * 0.2} ${w * 0.22},0 ${w / 2},0 C${w * 0.78},0 ${w},${s * 0.2} ${w},${s} ${bottom}`;
    }
    case "Almond":
      return `M0,${hb} L0,${t} C0,${t * 0.45} ${w * 0.32},0 ${w / 2},0 C${w * 0.68},0 ${w},${t * 0.45} ${w},${t} ${bottom}`;
    case "Stiletto":
      return `M0,${hb} L0,${t} C0,${t * 0.5} ${w * 0.44},${t * 0.12} ${w / 2},0 C${w * 0.56},${t * 0.12} ${w},${t * 0.5} ${w},${t} ${bottom}`;
    case "Coffin":
    default: {
      const tt = Math.min(hb - 2, t * 0.95);
      return `M0,${hb} L0,${tt} L${w * 0.2},${w * 0.03} Q${w * 0.22},0 ${w * 0.26},0 L${w * 0.74},0 Q${w * 0.78},0 ${w * 0.8},${w * 0.03} L${w},${tt} ${bottom}`;
    }
  }
}

type Props = { shape: string; length: string; color: string; color2?: string; finish: string; extras: string[]; sparkle?: boolean; className?: string };

const FINGERS = [
  // cx, width, top (finger tip y), rotate
  { cx: 92, fw: 46, top: 140, rot: -9 },
  { cx: 152, fw: 50, top: 92, rot: -3 },
  { cx: 214, fw: 51, top: 78, rot: 1 },
  { cx: 274, fw: 48, top: 102, rot: 5 },
  { cx: 328, fw: 40, top: 160, rot: 11 },
];

function Accent({ kind, w, y }: { kind: string; w: number; y: number }) {
  const cx = w / 2;
  switch (kind) {
    case "Bows":
      return (
        <g transform={`translate(${cx},${y})`} fill="#fff" stroke="#E6C29A" strokeWidth=".8">
          <path d="M0,0 C-9,-8 -13,-1 -11,4 C-9,8 -4,4 0,0 Z" />
          <path d="M0,0 C9,-8 13,-1 11,4 C9,8 4,4 0,0 Z" />
          <path d="M-1,1 L-5,10 M1,1 L5,10" strokeWidth="2" stroke="#fff" />
          <circle r="2.4" fill="#FF4FA3" stroke="none" />
        </g>
      );
    case "Flowers":
      return (
        <g transform={`translate(${cx},${y})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx="3.6" ry="6.5" cy="-5.5" fill="#fff" opacity=".95" transform={`rotate(${a})`} />)}
          <circle r="3" fill="#E6C29A" />
        </g>
      );
    case "Hearts":
      return <path transform={`translate(${cx - 8},${y - 7}) scale(.8)`} d="M10 18 1.5 9.7A5.3 5.3 0 0 1 10 3.4a5.3 5.3 0 0 1 8.5 6.3Z" fill="#fff" stroke="#FF2585" strokeWidth="1.2" />;
    case "Crystals":
      return (
        <g fill="url(#crys)" stroke="#fff" strokeWidth=".6">
          {[[0, 0, 4.5], [-7, 6, 3.2], [7, 6, 3.2], [0, 11, 3], [-4, -8, 2.4], [5, -7, 2.2]].map(([dx, dy, r], i) => <circle key={i} cx={cx + dx} cy={y + dy} r={r} />)}
        </g>
      );
    case "Rhinestones":
      return <g fill="#fff" stroke="#E6C29A" strokeWidth=".5">{[-12, -4, 4, 12].map((dx) => <circle key={dx} cx={cx + dx} cy={y + 18} r="2.6" />)}</g>;
    case "Minimalist Design":
      return <path d={`M${w * 0.25},${y + 14} Q${cx},${y - 8} ${w * 0.75},${y + 14}`} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />;
    case "Custom Artwork":
      return <path transform={`translate(${cx - 8},${y - 8})`} d="M8 0c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8Z" fill="#fff" />;
    default:
      return null;
  }
}

export function NailPreview({ shape, length, color, color2, finish, extras, sparkle, className }: Props) {
  const id = useId().replace(/:/g, "");
  const ext = EXT[length] ?? 0.3;
  const french = finish === "French Tips" || !!color2;
  const base = french ? (color2 ? color : "#F6D9DF") : color;
  const tip = color2 ?? "#FFFFFF";
  const accentKinds = extras.filter((e) => e !== "Rhinestones");

  return (
    <svg viewBox="0 0 420 400" className={className} role="img" aria-label={`Preview: ${length} ${shape} nails in ${finish.toLowerCase()} finish`}>
      <defs>
        <linearGradient id={`skin${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B9876A" /><stop offset=".5" stopColor="#D2A385" /><stop offset="1" stopColor="#B9876A" />
        </linearGradient>
        <linearGradient id={`gloss${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".22" stopColor="#fff" stopOpacity=".55" /><stop offset=".34" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`chrome${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={base} /><stop offset=".35" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".55" stopColor={base} /><stop offset=".8" stopColor="#ffffff" stopOpacity=".7" /><stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={`cat${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={base} /><stop offset=".45" stopColor={base} /><stop offset=".52" stopColor="#ffffff" stopOpacity=".85" /><stop offset=".6" stopColor={base} /><stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={`ombre${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#F3D3C6" /><stop offset=".35" stopColor="#F3D3C6" /><stop offset="1" stopColor={base} />
        </linearGradient>
        <pattern id={`glit${id}`} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#fff" opacity=".9" /><circle cx="6.5" cy="5" r=".8" fill="#E6C29A" /><circle cx="3.5" cy="7.5" r=".6" fill="#fff" opacity=".7" />
        </pattern>
        <radialGradient id="crys"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#FFB5D8" /></radialGradient>
      </defs>

      <path d="M40 330 C60 300 360 300 384 336 L400 420 L20 420 Z" fill={`url(#skin${id})`} />
      {FINGERS.map((f, i) => {
        const w = f.fw * 0.8;
        const bed = w * 1.18;
        const e = w * ext * 1.25;
        const H = bed + e;
        const nailTop = f.top - e + w * 0.06;
        const fill = finish === "Chrome" ? `url(#chrome${id})` : finish === "Cat Eye" ? `url(#cat${id})` : finish === "Ombre" ? `url(#ombre${id})` : base;
        const d = nailPath(shape, w, H);
        const isAccent = i === 1 || i === 3;
        return (
          <g key={i} transform={`rotate(${f.rot} ${f.cx} 400)`}>
            <rect x={f.cx - f.fw / 2} y={f.top} width={f.fw} height={420 - f.top} rx={f.fw / 2} fill={`url(#skin${id})`} />
            <g transform={`translate(${f.cx - w / 2},${nailTop})`}>
              <clipPath id={`clip${id}${i}`}><path d={d} /></clipPath>
              <path d={d} fill={fill} stroke="rgba(0,0,0,.12)" strokeWidth="1" />
              <g clipPath={`url(#clip${id}${i})`}>
                {french && <rect x="-2" y="-2" width={w + 4} height={Math.max(w * 0.32, e + w * 0.16)} fill={tip} />}
                {(finish === "Glitter" || sparkle) && <rect width={w} height={H} fill={`url(#glit${id})`} opacity={finish === "Glitter" ? 1 : 0.7} />}
                {finish === "Matte" ? <rect width={w} height={H} fill="#fff" opacity=".08" /> : <rect width={w} height={H} fill={`url(#gloss${id})`} />}
                {extras.includes("Rhinestones") && <Accent kind="Rhinestones" w={w} y={H - w * 0.62} />}
                {isAccent && accentKinds.length > 0 && <Accent kind={accentKinds[i === 1 ? 0 : accentKinds.length - 1]} w={w} y={H * 0.5} />}
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
