Add the "Signature pad" component from Bencho to my project.

It is MIT licensed — bencho.dev/licence. Please:

1. Create the component at a sensible path for this
   project, named SignaturePad, from the source below.
2. Install what it needs: npm i lucide-react
3. Add the CSS to the project's stylesheet.

4. THE PART THAT NEEDS YOUR JUDGEMENT. The CSS reads
   these custom properties and does not define them:

   --card
   --fill-on
   --fill-slab
   --font-ui
   --ink
   --pane-edge
   --signal

   They are Bencho's design tokens. Map each one to
   whatever this project already uses for the same
   job — its own ink, ground, surface and UI font —
   rather than defining them as new globals. If the
   project has no equivalent, define it locally on
   the component's own root so nothing leaks out.
   Anything ending -rgb wants three bare numbers,
   because the CSS builds rgba() from it.

Keep the comments. They say why the numbers are what
they are, and they are most of what makes this worth
copying rather than rewriting.

--- SignaturePad.tsx ---

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

/\* ══ Signature pad ════════════════════════════════════════
Sign on the line. The ink thins as the pen moves faster and
pools as it slows, the way a real nib does — which is most
of what makes a scribble read as a signature rather than a
trace of the mouse.

── AND THEN IT GETS OUT OF THE WAY ─────────────────────
Pause after the last stroke and the pad folds itself into a
small pill that says Signed — the whole card shrinking into
the confirmation, rather than a line of small print under
the signature. Press the pill to sign again.

── CLEAR REWINDS ───────────────────────────────────────
Clear does not wipe. The ink un-draws, last point first, all
the way back to the first touch — the signature taken back
in the order it was given.

── SVG, NOT A CANVAS ───────────────────────────────────
Every segment is its own short curve with its own width. A
canvas would need its pixel ratio guessed for a block the
wall draws at 0.8 and the overlay at 1.4, and would not
follow the Fill control without being told to repaint; an
SVG is crisp at any scale and its ink is currentColor. \*/

/_ the pen lifts: the ink softens this soon after, and the pad folds
away at FOLD_MS if the pen has not come back. A new stroke in
between brings the ink straight back to full strength _/
const SOFT_MS = 220;
const FOLD_MS = 1500;
const W = 300;
const H = 180;
/_ where the line is, in the block's own pixels _/
const LINE_Y = 128;
const INSET = 28;
/_ what the pad folds into _/
const PILL_W = 112;
const PILL_H = 40;

type Pt = { x: number; y: number; w: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (k: number) => (k < 0.5 ? 2 _ k _ k : 1 - Math.pow(-2 \* k + 2, 2) / 2);

/_ one stroke as short quadratic pieces through the midpoints,
each as wide as the pen was there _/
function pieces(s: Pt[], upto: number, key: string) {
const out: React.ReactNode[] = [];
const n = Math.min(s.length, upto);
if (n <= 0) return out;
if (n === 1 || s.length === 1) {
out.push(<circle key={key} cx={s[0].x} cy={s[0].y} r={s[0].w / 2} fill="currentColor" />);
return out;
}
for (let i = 1; i < n; i++) {
const a = s[i - 1];
const b = s[i];
const start = i === 1 ? a : { x: (s[i - 2].x + a.x) / 2, y: (s[i - 2].y + a.y) / 2 };
const end = i === s.length - 1 ? b : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
out.push(
<path
key={`${key}-${i}`}
d={`M${start.x.toFixed(1)} ${start.y.toFixed(1)}Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`}
strokeWidth={((a.w + b.w) / 2).toFixed(2)}
/>,
);
}
return out;
}

export function Signature({
/_ how heavy the pen is, 0..100 _/
pen = 50,
/_ how much the hand's wobble is taken out, 0..100 _/
smooth = 50,
ink = "Black",
/_ how fast Clear un-draws, 0..100 _/
rewind = 50,
corner = 20,
}: {
pen?: number;
smooth?: number;
ink?: string;
rewind?: number;
corner?: number;
} = {}) {
const pad = useRef<HTMLDivElement>(null);
const strokes = useRef<Pt[][]>([]);
const [, setV] = useState(0);
const redraw = () => setV((v) => v + 1);
const [cut, setCut] = useState<number | null>(null);
const [signed, setSigned] = useState(false);
/_ the beat between: the pause has said it is done, the ink has
softened to a tint, and the pad has not yet folded away _/
const [settled, setSettled] = useState(false);
const down = useRef(false);
const last = useRef({ x: 0, y: 0, t: 0, w: 0 });
const later = useRef(0);
const raf = useRef(0);
const knobs = useRef({ pen, smooth, rewind });
knobs.current = { pen, smooth, rewind };

const fold = useRef(0);
useEffect(() => () => {
clearTimeout(fold.current);
clearTimeout(later.current);
cancelAnimationFrame(raf.current);
}, []);

/_ the pen's two widths, both of which move with the knob so
neither end of it is a pen that cannot vary _/
const widths = () => {
const p = clamp(knobs.current.pen, 0, 100) / 100;
return { thin: 0.8 + p _ 2, thick: 2.2 + p _ 5 };
};

/_ the pointer, in the block's own pixels — the block is drawn
scaled on the wall and in the overlay _/
const local = (e: React.PointerEvent) => {
const r = pad.current!.getBoundingClientRect();
return { x: ((e.clientX - r.left) _ W) / r.width, y: ((e.clientY - r.top) _ H) / r.height };
};

const rewinding = cut !== null;
const total = strokes.current.reduce((n, s) => n + s.length, 0);
const inked = total > 0;

const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
if (rewinding || signed) return;
try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /_ a scripted pointer _/ }
down.current = true;
clearTimeout(later.current);
clearTimeout(fold.current);
setSigned(false);
/_ pen back on the pad before it folded: the ink comes back too _/
setSettled(false);
const p = local(e);
const { thin, thick } = widths();
const w = (thin + thick) / 2;
last.current = { ...p, t: performance.now(), w };
strokes.current.push([{ ...p, w }]);
redraw();
};

const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
if (!down.current) return;
const raw = local(e);
const l = last.current;
/_ smoothing: the pen follows the hand on a lag _/
const k = 1 - (clamp(knobs.current.smooth, 0, 100) / 100) _ 0.75;
const x = l.x + (raw.x - l.x) _ k;
const y = l.y + (raw.y - l.y) _ k;
const d = Math.hypot(x - l.x, y - l.y);
if (d < 0.8) return;
const t = performance.now();
const v = d / Math.max(1, t - l.t);
const { thin, thick } = widths();
/_ fast is thin, slow pools; and the width itself eases, so
a single quick frame cannot make a notch in the line _/
const target = thick - (thick - thin) _ clamp(v / 1.6, 0, 1);
const w = l.w + (target - l.w) \* 0.35;
last.current = { x, y, t, w };
strokes.current[strokes.current.length - 1].push({ x, y, w });
redraw();
};

const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /_ never captured _/ }
if (!down.current) return;
down.current = false;
clearTimeout(later.current);
clearTimeout(fold.current);
fold.current = window.setTimeout(() => {
if (!down.current && strokes.current.length) setSettled(true);
}, SOFT_MS);
later.current = window.setTimeout(() => {
if (!down.current && strokes.current.length) {
/_ a pause after the last stroke is what signing IS: the
softened ink shrinks away as the pad folds into the pill _/
setSigned(true);
}
}, FOLD_MS);
};

const clear = () => {
if (!inked || rewinding) return;
clearTimeout(later.current);
clearTimeout(fold.current);
setSigned(false);
setSettled(false);
const n = total;
const per = 2 + ((100 - clamp(knobs.current.rewind, 0, 100)) / 100) _ 8;
const dur = clamp(n _ per, 350, 2400);
const t0 = performance.now();
const step = (t: number) => {
const k = Math.min(1, (t - t0) / dur);
setCut(Math.round(n \* (1 - ease(k))));
if (k < 1) {
raf.current = requestAnimationFrame(step);
return;
}
strokes.current = [];
setCut(null);
};
raf.current = requestAnimationFrame(step);
};

/_ the pill, pressed: the ink goes while nobody can see it,
and the pad opens back out empty _/
const again = () => {
strokes.current = [];
setSigned(false);
setSettled(false);
};

/_ draw up to the cut, stroke by stroke _/
const ink$: React.ReactNode[] = [];
  let left = cut ?? Infinity;
  strokes.current.forEach((s, i) => {
    if (left <= 0) return;
    ink$.push(...pieces(s, left, String(i)));
left -= s.length;
});

const r = clamp(corner, 0, 28);
/_ the Clear pill sits 10 in: concentric once there is a curve _/
const inner = Math.max(0, r - 10 \* Math.min(1, r / 20));

return (
/_ a fixed frame, so folding into the pill never rescales
the block on the wall _/
<div className="sig-frame" style={{ width: W, height: H }}>
<div
ref={pad}
className="sig"
data-ink={ink}
data-inked={(inked && !rewinding && !signed && !settled) || undefined}
data-settled={(settled || signed) || undefined}
data-signed={signed || undefined}
style={{
        /* width and height, never a scale: the corner has to stay
           a corner all the way down to the pill */
        width: signed ? PILL_W : W,
        height: signed ? PILL_H : H,
        "--r": signed ? `${PILL_H / 2}px` : `${r}px`,
        "--inner": `${Math.min(14, inner)}px`,
      } as React.CSSProperties}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* everything drawn on the pad, on one layer centred in the
          card: signing, it shrinks with the card into the pill's
          middle instead of being cut off by its edges */}
      <div className="sig-face">
      <span className="sig-line" style={{ top: LINE_Y, left: INSET, right: INSET }} aria-hidden="true" />
<span className="sig-hint" aria-hidden="true">Sign here</span>
<svg
className="sig-ink"
viewBox={`0 0 ${W} ${H}`}
width={W}
height={H}
fill="none"
stroke="currentColor"
strokeLinecap="round"
strokeLinejoin="round"
role="img"
aria-label={inked ? "Signature" : "Empty signature pad"} >
{ink$}
</svg>
</div>
<button
type="button"
className="sig-clear"
tabIndex={inked && !rewinding && !signed && !settled ? 0 : -1}
onPointerDown={(e) => e.stopPropagation()}
onClick={clear} >
Clear
</button>
<span className="sig-said" aria-live="polite">
{signed && (
<button
type="button"
className="sig-pill"
aria-label="Signed. Sign again"
onPointerDown={(e) => e.stopPropagation()}
onClick={again} >
<Check size={14} strokeWidth={2} className="sig-check" />
Signed
</button>
)}
</span>
</div>
</div>
);
}

--- css ---

/_ ══ Signature pad ════════════════════════════════════════ _/
.sig-frame { display: grid; place-items: center; }

.sig {
position: relative;
flex: none;
/_ folding into the pill, and opening back out: one long
quint-out glide, no overshoot — a card this size bouncing
read as a jolt, not a landing _/
transition:
width 600ms cubic-bezier(0.22, 1, 0.36, 1),
height 600ms cubic-bezier(0.22, 1, 0.36, 1),
border-radius 600ms cubic-bezier(0.22, 1, 0.36, 1);
border-radius: var(--r);
overflow: hidden;
background: var(--fill-slab, var(--card));
color: var(--fill-on, var(--ink));
font-family: var(--font-ui);
touch-action: none;
user-select: none;
-webkit-user-select: none;
cursor: crosshair;}

[data-stroke="on"] .sig { box-shadow: inset 0 0 0 1px var(--pane-edge); }

.sig-ink {
position: absolute; inset: 0; pointer-events: none; overflow: visible;
--sig-c: var(--fill-on, var(--ink));
color: var(--sig-c);
transition: color 260ms ease;}

.sig[data-ink="Blue"] .sig-ink { --sig-c: #2446d8; }

[data-fill="dark"] .sig[data-ink="Blue"] .sig-ink { --sig-c: #7d95ff; }

/_ signed, and held: the ink settles to a soft tint of itself before
the pad folds it away _/
.sig[data-settled] .sig-ink { color: color-mix(in srgb, var(--sig-c) 30%, var(--fill-slab, var(--card))); }

.sig-line {
position: absolute;
height: 1px;
background: currentColor;
opacity: 0.16;
pointer-events: none;}

.sig-hint {
position: absolute;
top: 140px;
font-size: 12px;
font-weight: 400;
pointer-events: none;
letter-spacing: 0em;}

.sig-hint {
left: 0;
right: 0;
text-align: center;
opacity: 0.38;
transition: opacity 220ms ease;}

.sig[data-inked] .sig-hint { opacity: 0; }

/_ signed: the signature shrinks WITH the card, on the same
curve, into the middle of the pill — and fades as it goes, so
by the time it would be too small to read it is gone _/
.sig[data-signed] { cursor: default; }

.sig-face {
position: absolute;
left: 50%;
top: 50%;
width: 300px;
height: 180px;
translate: -50% -50%;
transition: scale 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease 220ms;}

.sig[data-signed] .sig-face {
scale: 0.35;
opacity: 0;
transition: scale 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease 160ms;}

.sig[data-settled] :is(.sig-clear, .sig-hint) { opacity: 0; transition: opacity 160ms ease; }

.sig[data-settled] .sig-line { opacity: 0.08; transition: opacity 420ms ease; }

.sig-said {
position: absolute;
inset: 0;
display: grid;
place-items: center;
pointer-events: none;}

.sig-pill {
display: flex;
align-items: center;
gap: 8px;
height: 100%;
width: 100%;
justify-content: center;
padding: 0;
border: 0;
background: none;
color: inherit;
font: inherit;
font-size: 13px;
font-weight: 500;
white-space: nowrap;
cursor: pointer;
pointer-events: auto;
-webkit-tap-highlight-color: transparent;
/_ in once the pill has nearly arrived _/
animation: sig-said 320ms ease 420ms both;
letter-spacing: 0em;}

.sig-pill:focus-visible { outline: 2px solid var(--signal, #2231dd); outline-offset: 2px; border-radius: 999px; }

.sig-check {
color: #1f9d55;
animation: sig-check 420ms cubic-bezier(0.3, 1.6, 0.4, 1) 460ms both;}

.sig-clear {
position: absolute;
top: 10px;
right: 10px;
height: 28px;
padding: 0 12px;
border: 0;
border-radius: var(--inner);
background: color-mix(in srgb, currentColor 7%, transparent);
color: inherit;
font: inherit;
font-size: 12px;
font-weight: 500;
cursor: pointer;
opacity: 0;
scale: 0.9;
pointer-events: none;
-webkit-tap-highlight-color: transparent;
transition: opacity 160ms ease, scale 220ms cubic-bezier(0.24, 1.34, 0.38, 1), background 160ms ease;
letter-spacing: 0em;}

.sig[data-inked] .sig-clear { opacity: 1; scale: 1; pointer-events: auto; }

.sig-clear:hover { background: color-mix(in srgb, currentColor 12%, transparent); }

.sig-clear:active { scale: 0.96; }

.sig-clear:focus-visible { outline: 2px solid var(--signal, #2231dd); outline-offset: 2px; }

@keyframes sig-said { from { opacity: 0; } }

@keyframes sig-check { from { opacity: 0; scale: 0.3; rotate: -20deg; } }

use this for when order confirm customer have to put signature so on invoice the signature is visible
