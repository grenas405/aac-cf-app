import { describe, expect, it } from 'vitest';
import { MAX_SCENE_LENGTH, sceneLength, STORYBOARD, type Beat } from '../../src/client/estimate/success/storyboard';

const end = (beat: Beat) => beat.start + beat.duration;

describe('success scene storyboard', () => {
  it('finishes in under 5 seconds, so it needs no pause button (WCAG 2.2.2)', () => {
    expect(sceneLength()).toBeLessThan(MAX_SCENE_LENGTH);
  });

  it('has no negative or empty beats', () => {
    for (const [name, beat] of Object.entries(STORYBOARD)) {
      expect(beat.start, name).toBeGreaterThanOrEqual(0);
      expect(beat.duration, name).toBeGreaterThan(0);
    }
  });

  it('tells the story in order', () => {
    const S = STORYBOARD;
    // The worker gets out only once the truck has (nearly) stopped and the door is open.
    expect(S.hopOut.start).toBeGreaterThanOrEqual(end(S.doorOpen));
    expect(S.hopOut.start).toBeGreaterThanOrEqual(end(S.driveIn));
    // They walk after landing, paint after walking, and the door closes once they are clear of it.
    expect(S.walk.start).toBeGreaterThanOrEqual(end(S.hopOut));
    expect(S.paint.start).toBeGreaterThanOrEqual(end(S.walk));
    expect(S.doorClose.start).toBeGreaterThan(S.walk.start);
    // Sparkles and the thumbs up wait for the paint; the check mark comes last, inside its badge.
    expect(S.sparkles.start).toBeGreaterThanOrEqual(end(S.paint));
    expect(S.thumbsUp.start).toBeGreaterThanOrEqual(end(S.paint));
    expect(S.check.start).toBeGreaterThan(S.badge.start);
    expect(end(S.check)).toBe(sceneLength());
  });

  it('measures the length from the last beat to end', () => {
    expect(sceneLength({ a: { start: 0, duration: 100 }, b: { start: 50, duration: 300 } })).toBe(350);
  });
});
