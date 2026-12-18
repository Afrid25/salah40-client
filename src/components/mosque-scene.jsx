import { useId } from "react";
import { cn } from "@/lib/utils";

// `mosque` places a 400x230 drawing in the box; `moon` is its centre and radius.
// The drawing is never cropped: it stands on the bottom edge, and the sky fills what is left.
const VARIANTS = {
  hero: { width: 400, height: 250, mosque: "translate(0 8)", moon: [290, 58, 30], fit: "xMidYMax", size: "h-(--scene-h,16rem) lg:h-(--scene-h,19rem)" },
  card: { width: 400, height: 150, mosque: "translate(212 34) scale(.47)", moon: [222, 34, 17], fit: "xMaxYMax", size: "h-full" },
  compact: { width: 200, height: 130, mosque: "translate(6 12) scale(.47)", moon: [164, 28, 15], fit: "xMidYMax", size: "h-full" },
};
const REACH = 5; // how many widths the ground carries on for, either side
const STARS = [[8, 16, 1.4], [20, 34, 1], [30, 10, 1.7], [45, 24, 1], [56, 8, 1.3], [66, 36, 0.9], [90, 44, 1.2], [94, 12, 1], [12, 50, 0.9]]; // x%, y%, radius

function Minaret({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-1 44h2v14h-2zM-10 84c-3-14 4-20 10-30 6 10 13 16 10 30z" />
      <path d="M-8 84H8v146H-8zM-13 108h26v8h-26z" />
      <path d="M-3 100V92a3 3 0 0 1 6 0v8zM-3 146v-14a3 3 0 0 1 6 0v14z" fill="var(--scene-trim)" />
    </g>
  );
}

function SideDome({ x }) {
  return <path transform={`translate(${x} 0)`} d="M-28 230V170c-5-24 14-30 27-46h2c13 16 32 22 27 46v60z" />;
}

function Mosque() {
  return (
    <g fill="var(--scene-mosque)">
      <SideDome x={94} />
      <SideDome x={306} />
      <path d="M122 160h156v70H122z" />
      <path d="M138 158c-14-46 34-60 60-88h4c26 28 74 42 60 88z" />
      <path d="M199 48h2v24h-2z" />
      <path d="M207 40a9 9 0 1 1-9-13 7 7 0 1 0 9 13z" fill="#ffb547" />
      <path d="M138 158h124v4H138z" fill="var(--scene-trim)" />
      <Minaret x={44} />
      <Minaret x={356} />
      <g fill="var(--scene-window)">
        <path d="M182 230v-36c0-12 10-16 18-24 8 8 18 12 18 24v36z" />
        {[146, 238, 84, 296].map((x) => <path key={x} transform={`translate(${x} 0)`} d="M0 214v-18c0-6 5-8 9-12 4 4 9 6 9 12v18z" />)}
      </g>
    </g>
  );
}

/** A strip of ground from its top edge down, carried on past both sides of the drawing. */
const ground = (w, h, [start, c1, y1, x2, y2, y3, y4]) =>
  `M${-w * REACH} ${h}V${h * start}H${-w}Q${w * c1} ${h * y1} ${w * x2} ${h * y2}T${w} ${h * y3}T${w * 2} ${h * y4}H${w * REACH}V${h}z`;

/** A quiet drawing, pale by day and navy by night. It fills its parent, which must be `relative`. */
export function MosqueScene({ variant = "hero", className }) {
  const id = useId();
  const { width: w, height: h, mosque, moon: [x, y, r], fit, size } = VARIANTS[variant];
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden bg-linear-to-b from-(--sky-top) to-(--sky-bottom)", className)}>
      <svg className="absolute inset-0 size-full" fill="var(--scene-star)">{STARS.map(([sx, sy, sr]) => <circle key={sx} cx={`${sx}%`} cy={`${sy}%`} r={sr} />)}</svg>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={fit} className={cn("absolute inset-x-0 bottom-0 w-full overflow-visible", size)}>
        <defs>
          <linearGradient id={`${id}moon`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffd98a" />
            <stop offset="1" stopColor="#f26b21" />
          </linearGradient>
          <linearGradient id={`${id}wave`} gradientUnits="userSpaceOnUse" x1={-w} x2={w * 2}>
            <stop offset="0" stopColor="#1565c0" />
            <stop offset="1" stopColor="#29b6f6" />
          </linearGradient>
        </defs>
        <path transform={`translate(${x} ${y}) scale(${r / 40})`} d="M14-37a40 40 0 1 0 25 44A33 33 0 1 1 14-37z" fill={`url(#${id}moon)`} />
        <path d={ground(w, h, [0.82, 0.1, 0.7, 0.4, 0.84, 0.76, 0.82])} fill="var(--scene-far)" />
        <g transform={mosque}><Mosque /></g>
        <path d={ground(w, h, [0.93, 0.25, 0.88, 0.5, 0.94, 0.92, 0.95])} fill={`url(#${id}wave)`} />
        <path d={ground(w, h, [0.985, 0.3, 0.99, 0.55, 0.965, 0.975, 0.96])} fill="#f26b21" />
      </svg>
    </div>
  );
}
