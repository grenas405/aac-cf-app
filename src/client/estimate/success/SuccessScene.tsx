import { createScope, createTimeline, stagger, svg, type Timeline } from 'animejs';
import { useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { brand } from '../../theme/tokens';
import { SPARKLE_STAGGER, STORYBOARD as S } from './storyboard';

/*
 * The "request sent" cartoon: the company truck drives up, a worker hops out, paints the wall of a
 * house, gives a thumbs up, and a check mark draws itself. About 4.6 seconds, then it stays still.
 *
 * How it works, in short:
 * - React draws the picture below as SVG, in its FINAL state (everything where it ends up).
 * - After React puts it on the page, the effect hands the picture to anime.js, which builds a
 *   timeline from the numbers in storyboard.ts and plays it from the start.
 * - When the scene leaves the page, `scope.revert()` stops everything and undoes anime.js's changes.
 * - If the visitor asked for less motion, or anime.js fails, the final picture simply stays.
 *
 * Parts that move have a class name (`truck`, `wheel`, `worker`, …): the timeline finds them by it.
 * Designers can redraw any part, as long as the class names and pivot points stay.
 */

const colors = {
  sky: '#CFE6F7',
  cloud: '#FFFFFF',
  hills: '#B5D99C',
  grass: '#8CC46B',
  bush: '#5E9E4A',
  street: '#7D8995',
  streetLine: '#E9EDF2',
  roof: '#3D4F61',
  brick: '#9A5B43',
  oldWall: '#B5AB98',
  grime: '#9C927F',
  freshPaint: '#FFF1CF',
  glass: '#9DD0F2',
  frame: '#FFFFFF',
  tire: '#1B1F24',
  dust: '#E7E1D6',
  skin: '#E8B48A',
  boots: '#4A3426',
  pole: '#8A5A44',
  badge: '#1E7B34',
  shadow: 'rgba(12, 27, 40, 0.18)',
} as const;

/** Distance the truck drives in, and how far its wheels turn over it (radius 22: 2π·22 ≈ 138 per turn). */
const DRIVE_DISTANCE = 440;
const WHEEL_TURN = -(DRIVE_DISTANCE / (2 * Math.PI * 22)) * 360;

/** Where the worker stands, as an offset from where they land by the cab door (x = 226). */
const PAINT_START_X = 125; // the roller is at the wall's left edge (x = 380)
const PAINT_END_X = 349; // the roller is at the wall's right edge (x = 604)

/**
 * Places a part so that anime.js turns and scales it around the point (x, y), while the part is
 * drawn in the scene's own coordinates. (In SVG, a part turns around the scene's top-left corner
 * unless told otherwise; moving the origin to (x, y) and back is the simplest reliable fix.)
 */
const Pivot = ({ x, y, className, style, children }: { readonly x: number; readonly y: number; readonly className: string; readonly style?: CSSProperties; readonly children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className} style={style}>
      <g transform={`translate(${-x} ${-y})`}>{children}</g>
    </g>
  </g>
);

const Wheel = ({ x }: { readonly x: number }) => (
  <Pivot x={x} y={286} className="wheel">
    <circle cx={x} cy={286} r={22} fill={colors.tire} />
    <circle cx={x} cy={286} r={11} fill={brand.steelLight} />
    {/* Spokes, so you can see the wheel turn. */}
    <rect x={x - 2} y={276} width={4} height={20} rx={2} fill={brand.steel} />
    <rect x={x - 10} y={284} width={20} height={4} rx={2} fill={brand.steel} />
    <circle cx={x} cy={286} r={3} fill={colors.tire} />
  </Pivot>
);

const Truck = () => (
  <g className="truck">
    <Pivot x={70} y={308} className="truck-body">
      {/* Wheel wells */}
      <circle cx={70} cy={286} r={26} fill={brand.navyDeep} />
      <circle cx={256} cy={286} r={26} fill={brand.navyDeep} />
      {/* Ladder on the roof */}
      <rect x={30} y={157} width={150} height={10} rx={3} fill="none" stroke={brand.steelLight} strokeWidth={3} />
      {[46, 66, 86, 106, 126, 146, 166].map((x) => (
        <line key={x} x1={x} y1={158} x2={x} y2={166} stroke={brand.steelLight} strokeWidth={3} />
      ))}
      {/* Cargo box with the company logo */}
      <rect x={20} y={170} width={170} height={114} rx={10} fill={brand.navy} />
      <rect x={20} y={264} width={170} height={9} fill={brand.crimson} />
      <circle cx={104} cy={216} r={43} fill={brand.white} stroke={brand.steelLight} strokeWidth={3} />
      <image href="/images/logo-160.png" x={64} y={176} width={80} height={80} />
      <rect x={13} y={262} width={9} height={16} rx={2} fill={brand.crimson} />
      {/* Cab */}
      <path d="M186 284 V214 Q186 200 200 200 H246 Q256 200 262 210 L282 240 H296 Q306 240 306 250 V276 Q306 284 298 284 Z" fill={brand.navy} />
      <rect x={196} y={206} width={68} height={74} fill={brand.navyDeep} />
      <circle cx={300} cy={254} r={5} fill={brand.gold} />
      <rect x={290} y={276} width={20} height={8} rx={3} fill={brand.steelLight} />
      {/* The door turns around its front edge (the hinge) */}
      <Pivot x={264} y={240} className="cab-door">
        <path d="M196 210 Q196 206 200 206 H244 L264 240 V280 H196 Z" fill={brand.navyRaised} stroke={brand.navyDeep} strokeWidth={2} />
        <path d="M202 212 H242 L258 238 H202 Z" fill={colors.glass} />
        <rect x={204} y={250} width={14} height={4} rx={2} fill={brand.steelLight} />
      </Pivot>
    </Pivot>
    <Wheel x={70} />
    <Wheel x={256} />
  </g>
);

const House = () => (
  <g>
    <rect x={548} y={100} width={22} height={50} fill={colors.brick} />
    <path d="M364 174 L492 94 L620 174 Z" fill={colors.roof} strokeLinejoin="round" stroke={colors.roof} strokeWidth={6} />
    <rect x={380} y={170} width={224} height={130} fill={colors.oldWall} />
    {/* Grime on the old paint */}
    <ellipse cx={420} cy={262} rx={22} ry={12} fill={colors.grime} />
    <ellipse cx={500} cy={200} rx={18} ry={9} fill={colors.grime} />
    <ellipse cx={586} cy={250} rx={12} ry={18} fill={colors.grime} />
    <path d="M478 286 l8 -14 l-6 -8 l10 -16" fill="none" stroke={colors.grime} strokeWidth={3} strokeLinecap="round" />
    {/* Fresh paint grows from the wall's left edge */}
    <Pivot x={380} y={170} className="fresh-paint">
      <rect x={380} y={170} width={224} height={130} fill={colors.freshPaint} />
    </Pivot>
    <rect x={380} y={170} width={224} height={8} fill={colors.shadow} />
    {/* Window and door */}
    <rect x={404} y={196} width={56} height={48} rx={4} fill={colors.frame} />
    <rect x={409} y={201} width={46} height={38} rx={2} fill={colors.glass} />
    <rect x={430} y={201} width={4} height={38} fill={colors.frame} />
    <rect x={409} y={218} width={46} height={4} fill={colors.frame} />
    <rect x={520} y={222} width={46} height={78} rx={4} fill={brand.navyRaised} />
    <circle cx={556} cy={264} r={4} fill={brand.gold} />
    {/* A bush by the corner */}
    <circle cx={372} cy={290} r={14} fill={colors.bush} />
    <circle cx={388} cy={294} r={11} fill={colors.bush} />
  </g>
);

const Worker = () => (
  // Drawn around their feet at (0, 0), then placed where they land by the cab door.
  <g transform="translate(226 318)">
    <g className="worker">
      <ellipse cx={0} cy={0} rx={17} ry={3.5} fill={colors.shadow} />
      {/* Legs and boots */}
      <rect x={-11} y={-28} width={9} height={26} fill={brand.navy} />
      <rect x={2} y={-28} width={9} height={26} fill={brand.navy} />
      <rect x={-14} y={-6} width={13} height={6} rx={2} fill={colors.boots} />
      <rect x={1} y={-6} width={13} height={6} rx={2} fill={colors.boots} />
      {/* Body: navy shirt, gold safety vest */}
      <rect x={-14} y={-60} width={28} height={36} rx={8} fill={brand.navyRaised} />
      <rect x={-13} y={-58} width={26} height={28} rx={6} fill={brand.gold} />
      <rect x={-13} y={-44} width={26} height={4} fill={brand.white} />
      {/* The free arm, which ends in a thumbs up; it turns at the shoulder */}
      <Pivot x={-12} y={-54} className="free-arm">
        <rect x={-17} y={-56} width={9} height={24} rx={4.5} fill={brand.navyRaised} />
        <circle cx={-12.5} cy={-30} r={5} fill={colors.skin} />
        <rect x={-9.5} y={-36} width={3.5} height={7} rx={1.75} fill={colors.skin} />
      </Pivot>
      {/* The other arm holds the paint roller */}
      <rect x={9} y={-56} width={9} height={22} rx={4.5} fill={brand.navyRaised} />
      <g className="roller">
        <line x1={16} y1={-34} x2={29} y2={-112} stroke={colors.pole} strokeWidth={3.5} strokeLinecap="round" />
        <rect x={24} y={-130} width={11} height={32} rx={5} fill={colors.freshPaint} stroke={brand.steel} strokeWidth={2.5} />
      </g>
      <circle cx={15} cy={-34} r={5} fill={colors.skin} />
      {/* Head, face and red hard hat */}
      <circle cx={0} cy={-72} r={12} fill={colors.skin} />
      <circle cx={-4} cy={-72} r={1.7} fill={brand.navy} />
      <circle cx={4} cy={-72} r={1.7} fill={brand.navy} />
      <path d="M-4 -66 Q0 -62.5 4 -66" fill="none" stroke={brand.navy} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M-13 -76 Q-13 -92 0 -92 Q13 -92 13 -76 Z" fill={brand.crimson} />
      <rect x={-17} y={-78} width={34} height={5} rx={2.5} fill={brand.crimsonHover} />
    </g>
  </g>
);

const SPARKLE_PATH = 'M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z';
const SPARKLES = [
  { x: 414, y: 184 },
  { x: 488, y: 214 },
  { x: 542, y: 194 },
] as const;

const Sparkles = () => (
  <g>
    {SPARKLES.map(({ x, y }) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path className="sparkle" d={SPARKLE_PATH} fill={brand.gold} stroke={brand.white} strokeWidth={2} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);

const Badge = () => (
  <g transform="translate(320 74)">
    <g className="badge">
      <circle r={34} fill={colors.badge} stroke={brand.white} strokeWidth={4} />
      <path className="check" d="M-15 1 L-5 11 L15 -10" fill="none" stroke={brand.white} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);

const DUST = [
  { x: 18, y: 298, r: 11 },
  { x: 34, y: 304, r: 8 },
  { x: 4, y: 290, r: 7 },
] as const;

/** Dust stays where the truck brakes, so it is not part of the truck. Hidden except while it puffs. */
const Dust = () => (
  <g>
    {DUST.map(({ x, y, r }) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle className="dust" r={r} fill={colors.dust} opacity={0} />
      </g>
    ))}
  </g>
);

/** Spread a beat's time over several parts that start one after another. */
const each = (beatDuration: number, count: number, gap: number) => beatDuration - gap * (count - 1);

const buildTimeline = (autoplay: boolean, onComplete: () => void): Timeline => {
  const drive = { duration: S.driveIn.duration, ease: 'outBack(1.1)' };
  return (
    createTimeline({ autoplay, onComplete })
      // The truck drives in; the wheels turn exactly as far as it travels.
      .add('.truck', { x: { from: -DRIVE_DISTANCE }, ...drive }, S.driveIn.start)
      .add('.wheel', { rotate: { from: WHEEL_TURN }, ...drive }, S.driveIn.start)
      .add(
        '.dust',
        { scale: [0.3, 1.4], opacity: [0, 0.9, 0], duration: each(S.dust.duration, DUST.length, 60), delay: stagger(60), ease: 'outQuad' },
        S.dust.start,
      )
      .add('.truck-body', { rotate: [0, 2.5, -1, 0], duration: S.rock.duration, ease: 'inOutSine' }, S.rock.start)
      // The door opens, the worker hops out, lands with a squash and walks to the house.
      .add('.cab-door', { scaleX: 0.12, duration: S.doorOpen.duration, ease: 'outQuad' }, S.doorOpen.start)
      .add('.worker', { opacity: { from: 0 }, duration: 100, ease: 'linear' }, S.hopOut.start)
      .add(
        '.worker',
        {
          x: { from: -16, to: 0, duration: 260, ease: 'outQuad' },
          y: [
            { from: -22, to: -40, duration: 110, ease: 'outQuad' },
            { to: 0, duration: 150, ease: 'inQuad' },
          ],
        },
        S.hopOut.start,
      )
      .add('.worker', { scaleY: [1, 0.84, 1], scaleX: [1, 1.08, 1], duration: S.hopOut.duration - 260, ease: 'outQuad' }, S.hopOut.start + 260)
      .add('.worker', { x: PAINT_START_X, duration: S.walk.duration, ease: 'inOutQuad' }, S.walk.start)
      .add('.worker', { y: [0, -5, 0, -5, 0], duration: S.walk.duration, ease: 'linear' }, S.walk.start)
      .add('.cab-door', { scaleX: 1, duration: S.doorClose.duration, ease: 'inQuad' }, S.doorClose.start)
      // Paint follows the roller across the wall; the roller goes up and down as it moves.
      .add('.fresh-paint', { scaleX: { from: 0 }, duration: S.paint.duration, ease: 'inOutSine' }, S.paint.start)
      .add('.worker', { x: PAINT_END_X, duration: S.paint.duration, ease: 'inOutSine' }, S.paint.start)
      .add('.roller', { y: [0, 26, 0, 26, 0, 26, 0], duration: S.paint.duration, ease: 'inOutSine' }, S.paint.start)
      // Job done: sparkles, thumbs up, then the check mark.
      .add(
        '.sparkle',
        {
          scale: { from: 0 },
          rotate: { from: -120 },
          duration: each(S.sparkles.duration, SPARKLES.length, SPARKLE_STAGGER),
          delay: stagger(SPARKLE_STAGGER),
          ease: 'outBack(2)',
        },
        S.sparkles.start,
      )
      .add('.free-arm', { rotate: { from: 0, to: 150 }, duration: S.thumbsUp.duration, ease: 'outBack(1.8)' }, S.thumbsUp.start)
      .add('.badge', { scale: { from: 0 }, duration: S.badge.duration, ease: 'outBack(1.6)' }, S.badge.start)
      .add(svg.createDrawable('.check'), { draw: ['0 0', '0 1'], duration: S.check.duration, ease: 'outQuad' }, S.check.start)
  );
};

/**
 * Decorative: screen readers skip it (`aria-hidden`) because the heading and text next to it say
 * everything. `data-state` is `playing` and then `done`; the end-to-end tests wait for `done`.
 */
export const SuccessScene = () => {
  const root = useRef<SVGSVGElement>(null);
  const clipId = useId();

  // A layout effect runs before the browser paints, so the first frame shown is the start of the
  // animation, not a flash of the final picture.
  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return undefined;
    const done = () => {
      node.dataset['state'] = 'done';
    };
    try {
      const scope = createScope({ root, mediaQueries: { reduceMotion: '(prefers-reduced-motion: reduce)' } }).add((self) => {
        const still = self?.matches['reduceMotion'] === true;
        node.dataset['state'] = still ? 'done' : 'playing';
        const timeline = buildTimeline(!still, done);
        // Less motion: jump straight to the last frame.
        if (still) timeline.seek(timeline.duration);
      });
      return () => scope.revert();
    } catch {
      // The drawing is already in its final state; a broken animation must not break the page.
      done();
      return undefined;
    }
  }, []);

  return (
    <svg ref={root} className="success-scene" viewBox="0 0 640 360" width="100%" height="100%" aria-hidden="true" focusable="false" style={{ display: 'block' }}>
      <defs>
        <clipPath id={clipId}>
          <rect width={640} height={360} rx={28} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width={640} height={360} fill={colors.sky} />
        <circle cx={70} cy={62} r={30} fill={brand.gold} />
        <path d="M150 64 a16 16 0 0 1 28 -10 a20 20 0 0 1 36 6 a12 12 0 0 1 4 24 h-62 a11 11 0 0 1 -6 -20 Z" fill={colors.cloud} />
        <path d="M520 40 a14 14 0 0 1 24 -8 a17 17 0 0 1 31 5 a10 10 0 0 1 3 20 h-53 a9 9 0 0 1 -5 -17 Z" fill={colors.cloud} />
        <ellipse cx={160} cy={300} rx={240} ry={60} fill={colors.hills} />
        <ellipse cx={560} cy={306} rx={200} ry={50} fill={colors.hills} />
        <rect y={294} width={640} height={66} fill={colors.grass} />
        <rect y={302} width={640} height={36} fill={colors.street} />
        {[0, 80, 160, 240, 320, 400, 480, 560].map((x) => (
          <rect key={x} x={x + 20} y={318} width={40} height={4} rx={2} fill={colors.streetLine} />
        ))}
        <House />
        <Sparkles />
        <Dust />
        <Truck />
        <Worker />
        <Badge />
      </g>
    </svg>
  );
};
