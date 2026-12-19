# Plan: an animated "request sent" scene

Status: **version 1 built** (2D, painting job, drawn in code). Code in
`src/client/estimate/success/`. Still open: final artwork from a designer (optional), checking it
by eye on a real low-end phone, and version 2 (a job per service).

What changed from the plan while building it:

- No error boundary: this project's lint rules forbid classes, and React error boundaries must be
  classes. Instead the chunk loader catches a failed download and shows the check icon
  (`loadScene.ts`), and the scene catches any anime.js error and keeps its final picture.
- `useLayoutEffect` instead of `useEffect`, so the first frame painted is the start of the
  animation, not a flash of the final picture.
- Parts turn around their own pivot points with nested `translate` groups (the `Pivot`
  component) instead of CSS `transform-box`.
- The logo sits on the side of a box truck, larger than a door would allow.
- The door opens 1.1 – 1.3 s, so the worker never hops out through a half-open door (the
  storyboard test caught that).

When a customer sends the estimate form, the success screen today shows a green check icon, a
heading and two buttons (`src/client/estimate/SuccessView.tsx`). This plan replaces the icon with a
short cartoon: the company truck, with the logo on the door, drives up, a worker hops out, finishes
a job on a house, gives a thumbs up, and a big check mark draws itself. Then everything stops.

The heading ("Thank you! We got your request.") still appears **at once**, before the animation,
so nobody waits for a cartoon to learn their request went through.

## Recommendation in one paragraph

Draw the scene as **SVG** (a vector drawing made of HTML-like tags) and animate it with
**anime.js**. Do not use three.js for this. A flat cartoon looks crisper as a 2D vector drawing than
as a 3D render, the logo is a flat image anyway, and anime.js is much smaller and easier to learn.
three.js would roughly double the JavaScript a customer downloads, for a 5-second animation, on the
cheap phones many customers use. Measured sizes (bundled and minified the way this site's build
does, then gzipped), next to this site's own code:

| What | Minified | Gzipped (what travels over the network) |
| --- | --- | --- |
| This site's main script today | 560 KB | 176 KB |
| The estimate form's own chunk today | 20 KB | 7 KB |
| anime.js 5.1.0 (timeline, scope, stagger, svg) | 56 KB | **22 KB** |
| three.js 0.187.0 (the parts a simple cartoon scene needs) | 543 KB | **135 KB** |
| Both, with anime.js's three.js adapter | 605 KB | 158 KB |

Either way the animation code loads only on the estimate page, after the visitor reaches the
review step, so it never slows the home page. The section "If you want 3D later" explains how the
three.js version would work, so the choice can be revisited with the facts.

---

## Primer: how React, SVG, anime.js and three.js fit together

This section is for someone new to React. Skip it if you know these pieces.

### What React does

React builds the page from **components**: functions that return a description of what should be
on screen (that JSX that looks like HTML). React then creates the real page elements (the DOM) and
keeps them in step with that description. You never say "move this element 10 pixels"; you change
data, and React works out what to change on screen.

That works well for forms and text. It does not work for animation: re-describing the whole screen
60 times a second through React would be slow and awkward. Animation libraries work the other way:
you hand them a real element and tell them, step by step, what to do with it ("move the truck from
here to there over 1.2 seconds"). Programmers call that **imperative** code, and React's style
**declarative**.

### The bridge: `useRef` and `useEffect`

React gives you two tools to let an imperative library work on elements React created:

- **`useRef`**: a box that holds a reference to a real element after React has put it on the page.
  You attach it with `ref={myRef}` in the JSX, then read `myRef.current`.
- **`useEffect`**: a function React runs **after** the element is on screen. That is where you
  start the animation. If the function returns another function, React runs that one when the
  component leaves the screen: that is where you stop and clean up the animation.

Two things that surprise newcomers, both true in this project:

- **React may run your effect twice in development.** This app uses `<StrictMode>`
  (`src/client/Root.tsx`), which mounts every component, removes it, and mounts it again, to catch
  missing clean-up. If clean-up is wrong, you see two trucks or a jumpy animation in development.
  If it is right, you see one. (Production runs it once.)
- **Never touch `window` or the page while rendering**, only inside `useEffect`. This site
  prerenders pages to HTML at build time, where there is no browser (see the README). The success
  screen only ever appears in the browser, but the rule keeps it safe.

### SVG: a drawing you can program

SVG is a picture written as tags: `<rect>`, `<circle>`, `<path>`, grouped with `<g>`. It can sit
right inside a React component. Because every part is an element, you can give parts names
(`id="truck"`, `class="wheel"`) and animate them. It stays sharp at any size, and you can inspect
it in the browser's developer tools like any other HTML. Designers can draw it in Figma or
Illustrator and export it, as long as they keep the group names.

One SVG trap: by default, a part rotates around the corner of the whole drawing, not its own
centre. Wheels need this CSS so they spin in place:

```css
.wheel { transform-box: fill-box; transform-origin: center; }
```

### anime.js in five minutes

anime.js changes numbers smoothly over time: positions, sizes, colours, rotation, or any number on
a JavaScript object. The main pieces (anime.js 5):

- **`animate(target, { ...what to change, duration, ease })`**: one movement.
  `animate('#truck', { x: { from: -400 }, duration: 1200, ease: 'outBack' })` slides the truck in
  from 400 pixels to the left over 1.2 seconds, overshooting a little at the end (`outBack`), which
  gives the cartoon "bounce".
- **`createTimeline()`**: a sequence of movements, like a film's edit. `.add(target, params,
  position)` puts each movement on the timeline. `position` says when it starts: a number of
  milliseconds (`1200`), `'<'` (when the previous one ends) or `'<<'` (when the previous one
  starts, so they run together).
- **Easing** (`ease`): how a movement speeds up and slows down. `'outQuad'` slows gently to a stop,
  `'outBack'` overshoots and settles, `'outBounce'` bounces, `'outElastic'` wobbles. Easing is most
  of what makes motion feel cartoonish instead of robotic.
- **`stagger(100)`**: start a group of things one after another, 100 ms apart (sparkles popping,
  tiles appearing).
- **`svg.createDrawable(path)`**: makes a line look like it is being drawn, by animating its
  `draw` value from `'0 0'` (nothing) to `'0 1'` (the whole line). Perfect for the check mark.
- **`createScope({ root })`**: the React helper. Everything created inside a scope only looks for
  elements inside `root` (your component), and `scope.revert()` stops it all and puts the elements
  back as they were. That one call is the clean-up for `useEffect`.

### three.js in five minutes

three.js draws 3D pictures into a `<canvas>` element using the phone's graphics chip (WebGL). Its
pieces:

- A **scene**: the world that holds everything.
- A **camera**: where the viewer stands and what they see.
- **Meshes**: objects, each a **geometry** (the shape: a box, a cylinder, a sphere) plus a
  **material** (how it looks; `MeshToonMaterial` gives a flat, cartoon shading).
- **Lights**: so the materials have something to reflect.
- A **renderer**, which turns scene and camera into a picture on the canvas. Nothing moves on its
  own: you change positions, then call `renderer.render(scene, camera)` again, once per frame.

React only renders the empty `<canvas>`; three.js draws inside it from a `useEffect`.

### How anime.js and three.js work together

anime.js is the **choreographer** (who moves where, when, how) and three.js is the **stage and
painter** (drawing the result). anime.js changes the numbers on three.js objects, such as
`truck.position.x`, and after each change you ask three.js to draw a new frame. anime.js 5 ships an
adapter for exactly this (`import 'animejs/adapters/three'`), so you can write
`animate(truck, { x: 0, rotateY: 30 })` on a three.js object the same way you would on an SVG
element. React is the **building** that holds the stage and cleans up when the show is over.

### Sketch: the recommended version (React + SVG + anime.js)

Illustrative only: checked against anime.js 5.1.0's type definitions, not yet run. Real code
would use the storyboard timings below.

```tsx
import { createScope, createTimeline, svg } from 'animejs';
import { useEffect, useRef } from 'react';

export const SuccessScene = () => {
  const root = useRef<SVGSVGElement>(null);

  useEffect(() => {
    // Everything inside the scope only finds elements inside this <svg>, and revert() undoes it all.
    const scope = createScope({ root, mediaQueries: { reduceMotion: '(prefers-reduced-motion: reduce)' } }).add((self) => {
      const timeline = createTimeline({ defaults: { ease: 'outQuad' } })
        .add('#truck', { x: { from: -420 }, duration: 1200, ease: 'outBack' })   // drive in, settle
        .add('.wheel', { rotate: { from: -720 }, duration: 1200 }, 0)            // wheels spin meanwhile
        .add('#worker', { y: { from: 40 }, opacity: { from: 0 }, duration: 350 }) // hop out
        .add('#fresh-paint', { scaleX: { from: 0 }, duration: 1300, ease: 'inOutSine' })
        .add(svg.createDrawable('#check'), { draw: ['0 0', '0 1'], duration: 500 });
      // People who turn motion off see the last frame, with no movement.
      if (self?.matches['reduceMotion']) timeline.seek(timeline.duration);
    });
    return () => scope.revert(); // React's clean-up: stop everything, restore the drawing.
  }, []);

  return (
    <svg ref={root} viewBox="0 0 800 450" aria-hidden="true">
      <g id="truck">
        {/* body, windows, … */}
        <image href="/images/logo-160.png" x="120" y="140" width="70" height="70" />
        <g className="wheel">{/* … */}</g>
        <g className="wheel">{/* … */}</g>
      </g>
      {/* house, #fresh-paint, #worker, #check … */}
    </svg>
  );
};
```

### Sketch: the 3D alternative (React + three.js + anime.js)

Also illustrative, not run. It shows why the 3D version is more work: every shape is built in
code (or modelled in a 3D tool), and you manage the drawing loop and memory yourself.

```tsx
import { createTimeline } from 'animejs';
import 'animejs/adapters/three'; // lets anime.js animate three.js objects
import { BoxGeometry, Mesh, MeshToonMaterial, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { useEffect, useRef } from 'react';

export const SuccessScene3D = () => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const renderer = new WebGLRenderer({ canvas: el, antialias: true, alpha: true });
    const scene = new Scene();
    const camera = new PerspectiveCamera(35, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 3, 12);
    const truck = new Mesh(new BoxGeometry(3, 1.5, 1.5), new MeshToonMaterial({ color: '#12202D' }));
    scene.add(truck); // … plus lights, wheels, the worker, the house, the logo as a texture …

    const draw = () => renderer.render(scene, camera);
    const timeline = createTimeline({ onUpdate: draw }) // redraw on every animation step only
      .add(truck, { x: { from: -10 }, duration: 1200, ease: 'outBack' });

    return () => {
      timeline.revert();
      renderer.dispose(); // free the graphics memory
    };
  }, []);

  return <canvas ref={canvas} style={{ width: '100%', aspectRatio: '16 / 9' }} aria-hidden="true" />;
};
```

There is also **React Three Fiber**, a library that lets you write three.js scenes as JSX. It is
popular, but it adds another set of concepts and more code to download; for one short scene, plain
three.js in a `useEffect` is easier to follow.

---

## Storyboard (about 4.6 seconds, then still)

| Time | What happens | anime.js |
| --- | --- | --- |
| 0.0 – 1.2 s | The navy truck, logo on the door, drives in from the left, wheels spinning, and stops in front of the house with a small rock back and forth. Two dust puffs pop at the back wheel. | `x` with `outBack`; wheels `rotate`; body `rotate` a few degrees and back; dust `scale` + `opacity` with `stagger` |
| 1.2 – 1.6 s | The door swings open; the worker (red hard hat, navy overalls) hops out and lands with a little squash. | door `scaleX`; worker `y` with `outBounce`, then `scaleY` 0.9 → 1 |
| 1.6 – 3.4 s | The worker rolls fresh paint across the dull wall: the new colour sweeps from left to right, following the roller. | roller `x`; `#fresh-paint` `scaleX` from 0 (or a clip-path) with `inOutSine` |
| 3.4 – 3.8 s | Three gold sparkles pop on the wall; the worker turns and gives a thumbs up. | sparkles `scale` + `rotate` with `stagger(80)`; arm `rotate` |
| 3.8 – 4.6 s | A big green check mark draws itself in a circle above the house, with a soft bounce. | `svg.createDrawable` `draw` `'0 0'` → `'0 1'`; circle `scale` with `outBack` |
| 4.6 s on | Everything stops on this final frame. | timeline ends; nothing loops |

The job in version 1 is painting, the most visual of the seven trades. Version 2 can match the
customer's first chosen service (they are still in the wizard's memory when the success screen
shows): tiles appearing one by one with `stagger` for tile, a trowel smoothing a slab for concrete,
debris flying into the trailer for hauls, and so on. Each variant swaps only the 1.6 – 3.4 s part.

## The drawing

- **Style**: flat cartoon, thick rounded outlines, no gradients or shadows beyond one flat shade per
  shape. That reads well at small sizes and keeps the file small.
- **Colours**: the brand palette in `src/client/theme/tokens.ts`: navy truck (`brand.navy`),
  crimson hard hat and trim (`brand.crimson`), gold sparkles (`brand.gold`), steel details
  (`brand.steel`). The truck can follow the midnight-navy truck and trailer in the site's
  service-area image, or the business's real truck if the owner prefers (see open questions).
- **Logo**: `public/images/logo-160.png` (160 × 160, transparent) on the truck door, shown at about
  70 × 70 so it stays sharp on high-resolution phones. Loaded from the site, so the security policy
  needs no change.
- **Its own sky**: the scene has its own background, so it looks the same in dark and light mode.
- **No words inside the drawing**: it works in English and Spanish without two versions.
- **Named parts**: `#truck`, `.wheel`, `#door`, `#worker`, `#arm`, `#roller`, `#fresh-paint`,
  `.sparkle`, `#check`, `.dust`. Version 1 is drawn in code from simple shapes; a designer can
  later replace the artwork in Figma or Illustrator, keeping these names, without touching the
  animation code.

## Decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Library | anime.js 5 + SVG. No three.js. | 22 KB vs 135 KB+ gzipped, sharper flat cartoon, easier to learn and change. See the table at the top. |
| Text first | The heading, body text and buttons render immediately, exactly as today. The scene sits above them in a box of fixed shape (`aspect-ratio: 16 / 9`, max about 560 px wide), so nothing jumps when it loads. | The customer's real question ("did it go through?") is answered at once, and layout shift (CLS) stays 0. |
| Loading | The scene and anime.js are their own lazy chunk (`React.lazy`), like the estimate form and the legal pages. The chunk starts downloading when the customer reaches the review step, so it is ready by the time they tap Send. | No cost on any other page, and no wait on the success screen. |
| If it fails to load | The current green check icon shows instead (the `Suspense` fallback, plus a small error boundary in case the chunk cannot be fetched, for example if the connection drops right after sending). | The success screen must never break. |
| Screen readers | The drawing is decorative: `aria-hidden="true"`. Focus still moves to the heading, as today, and the `role="status"` box still announces the text. | The text already says everything; reading out "truck, wheel, worker" would be noise. |
| Reduced motion | When the phone is set to reduce motion, the scene shows its final frame with no movement (`timeline.seek(timeline.duration)`). | Respects the setting, as the rest of the site does (`Reveal.tsx`). |
| Length and looping | About 4.6 seconds, then still. No loop, no idle movement afterwards. | WCAG 2.2.2: moving content that starts on its own and lasts more than 5 seconds needs a pause button. Staying under 5 seconds avoids that, and saves battery. |
| Flashing | Sparkles pop once; nothing flashes more than 3 times a second. | WCAG 2.3.1 (seizures). |
| Smoothness | Animate only position, scale, rotation and opacity. No blur or shadow animation. | Those run smoothly on cheap phones. |
| Sound | None. | Unexpected sound is unwelcome, and it would need its own controls. |
| Clean-up | One `createScope`, reverted in the `useEffect` clean-up. | Works with React's StrictMode double run, and stops everything if the customer leaves the page mid-animation. |

## Code changes

1. `npm install animejs` (MIT licence). Pin the version in `package.json` like the others.
2. `src/client/estimate/success/SuccessScene.tsx`: the SVG drawing and the timeline (the
   recommended sketch above, filled in). Lazy-loaded.
3. `src/client/estimate/success/storyboard.ts`: the timings as plain data (start, duration per
   step), so they can be tested and tweaked in one place.
4. `src/client/estimate/SuccessView.tsx`: replace the `CheckCircle` icon with
   `<Suspense fallback={<CheckCircle …/>}><SuccessScene /></Suspense>`, inside a small error
   boundary with the same fallback.
5. `src/client/estimate/EstimateWizard.tsx`: on reaching the review step, start loading the scene's
   chunk (`import('./success/SuccessScene')`), so it is cached before Send.
6. CSS for `.wheel` and other spinning parts: `transform-box: fill-box; transform-origin: center`.
7. README ("How the code is organized") and CHANGES.

No change to the security headers: anime.js and the logo load from the site itself. The CSP test in
`tests/unit/legal.test.ts` would catch it if a new outside host were ever added.

## Tests

- **Unit (Vitest)**
  - The storyboard's total is under 5 000 ms (the WCAG 2.2.2 limit), and no step starts before the
    previous one needs it.
- **E2E (Playwright)**, extending the Spanish booking test in `tests/e2e/estimate.spec.ts`:
  - Right after Send, the heading is visible and focused, before the animation finishes.
  - The scene is present and `aria-hidden`; axe finds no serious problems on the success screen.
  - When the timeline finishes (the scene sets `data-state="done"`), take the screenshot, so the
    picture is always the final frame and comparable between runs.
  - With `page.emulateMedia({ reducedMotion: 'reduce' })`, the final frame shows at once.
  - No console errors.
  - The home page never downloads the scene's chunk (watch network requests).
- **By eye**: watch it on a real low-end Android phone, in both themes, both languages.

## Order of work

1. Decide the open questions below (mainly 2D vs 3D).
2. Rough version with plain shapes and the full timeline, behind the existing fallback icon: check
   timing and feel on a phone before polishing any artwork.
3. Final artwork (in code, or from a designer, keeping the part names).
4. Reduced motion, loading, error fallback, tests.
5. Optional version 2: a job per service.

## Open questions

- **2D (recommended) or 3D?** 3D is possible with the same storyboard (see the second sketch), at
  about 6 times the download size and noticeably more work.
- **Who draws it?** Simple shapes in code are fine for a cartoon. A designer would give it more
  character, and could work from the part names above.
- **Which truck?** The navy truck and trailer from the service-area image, or a cartoon of the
  business's real truck (a photo of it would help).
- **What should the worker look like?** Hard hat colour, uniform, and whether the cartoon should
  resemble the real crew or stay generic. The site's photos were recently changed to show no
  people, so a clearly cartoon, generic worker seems the safer choice.
- **A "watch again" button?** Nice for customers who missed it; it is optional because the
  animation is short and stops on its own.
- **One job for everyone, or a job per service** (version 2)?
