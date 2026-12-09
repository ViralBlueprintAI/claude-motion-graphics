# Claude Motion Graphics (free skill)

Turn any product idea into a premium, Apple-style motion graphics clip with Claude Code.

1. **Image prompt:** ask Claude Code "Make me an image prompt for [your product]".
2. **Image:** paste the prompt into any image generator (ElevenLabs, ChatGPT, Gemini...), 16:9.
3. **Animate:** drag the image into Claude Code and say "Animate this."
4. **Render:** say "Render it." You get a 1920x1080, 60 fps MP4.

The design comes from the image generator. The animation is 100% code (three.js + HTML), rendered frame by frame.

## Install

Open Claude Code and paste:

```
Install this Claude skill for me: clone https://github.com/ViralBlueprintAI/claude-motion-graphics into ~/.claude/skills/claude-motion-graphics
```

Then restart Claude Code. Needs Node.js (Claude Code already has it).

## What's inside

- `SKILL.md`: the workflow Claude follows (image prompt with gaps, animation rules, render step, sound rules)
- `examples/image-prompts.md`: 9 finished image prompts
- `engine/`: the renderer (`render.js`), easing helpers (`lib.js`) and a scene template

Made by Viral Blueprint AI.
