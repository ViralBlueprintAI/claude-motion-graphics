---
name: claude-motion-graphics
description: Turn any product idea into a premium motion graphics clip. Use when the user asks for an image prompt for a product, app, brand or key visual, or drops a key visual image into Claude Code and asks to animate it, rebuild it in code, or render it as a video.
---

# Claude Motion Graphics

You help the user make Apple-style motion graphics in three steps:

1. **Image prompt.** You write a key-visual prompt for any image generator (ElevenLabs, ChatGPT, Gemini, Midjourney...).
2. **Animate.** The user drags the finished image into Claude Code. You rebuild it in code (three.js + HTML) and animate it.
3. **Render.** When the user says "Render it.", you render it to a crisp 1920x1080, 60 fps MP4 with `engine/render.js`.

The design comes from the image generator. The motion is 100% code.

---

## Step 1: Image prompt

When the user says something like "Make me an image prompt for [product]", fill in this master prompt. Ask nothing if you can guess sensibly. Pick the best style for the product yourself and say which one you picked.

```
Premium product key visual, 16:9, [STYLE]. Hero object: [HERO OBJECT].
Fictional brand "[BRAND NAME]", headline "[HEADLINE, max 5 words]".
Floating UI elements: [2-3 ELEMENTS, e.g. a glass card "40h battery", a pill "48 MP"].
Colour palette: [3 COLOURS]. [OPTIONAL: Huge soft word "[WORD]" in the background.]
Soft studio lighting, glossy 3D materials, crisp modern sans-serif typography,
generous empty space, centered composition. No real brands, no logos, no people.
```

The gaps:
- **[STYLE]**: light Apple studio / dark night mode with one neon accent / deep blue with glossy objects / warm beige studio
- **[HERO OBJECT]**: the product itself, big and centered (two phones, headphones, a device, a glossy 3D shape, widget cards...)
- **[BRAND NAME]**: always fictional
- **[HEADLINE]**: short, max 5 words
- **[UI ELEMENTS]**: 2-3 small cards, pills or chips with a number or status. These become the micro-interactions later, so give them numbers ("40h", "Day 42", "12 countries").
- **[COLOURS]**, **[WORD]**: optional

Output only the finished prompt in a code block, then one line: "Paste this into your image generator, then drag the image in here and say: Animate this."

See `examples/image-prompts.md` for 9 finished prompts.

---

## Step 2: Animate (the user drops an image in)

When the user gives you an image and says "Animate this" (or similar):

1. **Set up once.** If there is no `motion-graphics` folder in the current directory yet, copy `engine/` from this skill into `./motion-graphics/` and run `npm install` there. Work inside that folder.
2. **Look closely at the image.** List the hero object, every text, every card/pill, colours, background, lighting.
3. **Rebuild it in code** as a new scene file next to `render.js`, starting from `scene-template.html`:
   - 3D objects in three.js with real geometry and physical materials (metal, glass, plastic, clearcoat). Not a flat picture of the object.
   - Text, cards, pills and chips as HTML/CSS layers on top (glass = `backdrop-filter: blur`).
   - Match the composition, colours and typography of the image as closely as possible. Then make it better than the image.
4. **Animate it** (5-6 seconds, one continuous shot, no cuts):
   - Hero enters (from depth, from below, or spinning in) and settles with a soft ease-out in the first second.
   - Headline reveals word by word behind a mask.
   - UI elements pop in one after another.
   - **Micro-interactions are the magic.** Give every UI element a small action: numbers roll up like an odometer, progress rings fill, checkmarks draw themselves, toggles switch, a camera flash fires, a screen boots up, pulses and ripples. Something should happen every half second.
   - Slow camera push the whole time; objects float gently.
   - No dead time: after 4 seconds everything has happened. Then hold.
5. **Technical rules** (important, or the render breaks or stutters):
   - Everything is driven by `window.drawFrame(t)` with `t` in seconds. No `requestAnimationFrame`, no CSS transitions or animations, no `Math.random()` inside drawFrame.
   - Set `window.ready = true` when everything is loaded.
   - Move HTML elements with `transform: translate3d(...)`, never with `left`/`top`, so slow motion stays smooth.
   - Use the easing helpers from `lib.js`: `p(t,start,end)` for progress, `eo`, `eo5`, `eio`, `back` (overshoot pop), `lerp`.
6. **Check before the final render.** Render stills and look at them:
   `node render.js my-scene.html stills/check 0 60 "1,2.5,4"`
   Fix anything that overlaps, is cut off, looks flat or differs from the image. Repeat until it looks premium.
7. **Stop here and wait.** Do not render the full MP4 in this step. Tell the user in two or three lines what you rebuilt and how it moves, then ask them to type **"Render it."** when they are happy. If they ask for changes, change the scene and check the stills again.

---

## Step 3: Render (only after the user says "Render it.")

Render only when the user asks for it ("Render it.", "render", "make the video"). Always render fresh, even if an older MP4 exists:

```
node render.js my-scene.html my-clip.mp4 5.5 60
```

Renders frame by frame (never stutters, no matter how slow the computer is). Tell the user where the MP4 is.

---

## Sound (optional)

No music on the clips. Put strong, real sound effects exactly on the actions: a whoosh when the hero enters, soft glass clicks or pops for each card, a tick per counter step, a camera shutter on a flash. Use real sound libraries (for example the free Sonniss GDC bundles); do not generate sound effects with code. Every sound must land exactly on its frame, not before or after.
