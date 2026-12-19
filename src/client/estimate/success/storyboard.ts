/**
 * When each part of the "request sent" cartoon starts and how long it lasts, in milliseconds from
 * the moment the success screen appears. SuccessScene.tsx builds its anime.js timeline from these
 * numbers, and tests/unit/storyboard.test.ts checks them, so timing changes happen here only.
 *
 * The whole scene must finish in under 5 seconds: moving content that starts on its own and runs
 * longer than that needs a pause button (WCAG 2.2.2). Nothing loops.
 */
export type Beat = { readonly start: number; readonly duration: number };

export const STORYBOARD = {
  /** The truck drives in from the left, wheels turning, and stops in front of the house. */
  driveIn: { start: 0, duration: 1200 },
  /** Dust puffs at the back wheel as it brakes. */
  dust: { start: 850, duration: 500 },
  /** The truck body dips forward and settles. */
  rock: { start: 1050, duration: 450 },
  /** The cab door swings open. */
  doorOpen: { start: 1100, duration: 200 },
  /** The worker hops out and lands with a small squash. */
  hopOut: { start: 1300, duration: 400 },
  /** The worker walks to the house. */
  walk: { start: 1700, duration: 400 },
  /** The cab door closes behind them. */
  doorClose: { start: 1800, duration: 250 },
  /** Fresh paint sweeps across the wall, following the roller. */
  paint: { start: 2100, duration: 1400 },
  /** Gold sparkles pop on the fresh paint, one after another. */
  sparkles: { start: 3500, duration: 500 },
  /** The worker raises a thumbs up. */
  thumbsUp: { start: 3500, duration: 400 },
  /** A green badge pops up in the sky... */
  badge: { start: 3900, duration: 450 },
  /** ...and a check mark draws itself inside it. */
  check: { start: 4150, duration: 450 },
} as const satisfies Record<string, Beat>;

export type BeatName = keyof typeof STORYBOARD;

/** Time between one sparkle and the next. */
export const SPARKLE_STAGGER = 80;

/** When the last beat ends: the length of the whole scene. */
export const sceneLength = (board: Record<string, Beat> = STORYBOARD): number =>
  Math.max(...Object.values(board).map((beat) => beat.start + beat.duration));

/** WCAG 2.2.2: anything longer needs a pause control. */
export const MAX_SCENE_LENGTH = 5000;
