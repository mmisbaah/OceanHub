# Atollingo procedural studio

All artwork is generated with `bpy`, not an image-generation service. `studio.py`
defines the shared palette, rounded geometry, locked orthographic camera and
upper-left key / soft fill / rim lights. The seed is fixed. Geometry and output
dimensions are deterministic; render bytes can vary across Blender/driver versions.

## Reproduce

Use Python 3.13 on Windows with an isolated environment:

```powershell
python -m venv ../.blender-runtime
../.blender-runtime/Scripts/python.exe -m pip install -r tools/blender/requirements.txt
../.blender-runtime/Scripts/python.exe tools/blender/render_all.py --ffmpeg "C:/path/to/ffmpeg.exe"
../.blender-runtime/Scripts/python.exe tools/blender/verify-assets.py
```

`render_icons.py` outputs ten app icons in 128 and 256 pixel PNG/WebP pairs.
`render_islands.py` outputs four subject badges at the same sizes.
`render_avatars.py` preserves the eighteen avatar IDs and broad appearance choices,
with default, thinking, celebrating and encouraging 128 pixel portraits.
`render_models.py` exports nineteen self-contained GLBs plus static PNG/WebP posters.
`render_rewards.py` creates shells, three badge tiers and an opt-in Blender-rendered
celebration in WebM/MP4 with a static fallback. FFmpeg is required for video encoding.

Outputs: `public/assets/studio/{icons,islands,avatars,rewards}` and
`public/assets/models/{math,science,space,habitat,water,robot}`.
The model manifest records byte sizes, Blender-space bounds and glTF-space hotspots.
Model sizes are checked against 300,000 bytes. Robot clips are Idle/Move/Success/Retry;
the solar model exports Orbit. Solar sizes, gaps and speeds are deliberately simplified.

## Web integration

The hub imports only picture components. It does not import a 3D engine.
`public/learning3d/index.html?activity=...` contains independent learning activities
with text, questions and scores. The locally vendored model-viewer 4.1.0 module and
GLB are requested only after an explicit Explore in 3D action. The vendor license
is included in `public/learning3d/vendor/LICENSE`.

Native buttons provide rotation, zoom and part selection. WebGL/load failure keeps
picture mode and all learning content usable. Reduced-motion preference disables
animation and celebration playback. Fractions use independently named materials.
Habitat states advance after correct restoration decisions. The robot helper in
the original puzzle receives actual reset/command/failure/success events.

Cross-app identity is explicit: Connect opens the hub, and Reconnect reads the active
learner. The `/studio-connect` bridge checks exact origins, opener, request IDs,
allowed activities, active learner, score and total. One activity earns one reward;
improved attempts upgrade it without duplicate stars. Guests remain local. This is
browser-local family progress, not a server account or cross-device synchronization.

## Separate repositories

All paths below are relative to `C:/web apps/OceanLearn/connected-apps`.

| Repository | Served files | Integration |
|---|---|---|
| math-lagoon-maldives | public | app/layout.tsx + StudioCompanion.tsx; solids/fractions |
| math-explorer-maldives | public | app/layout.tsx + StudioCompanion.tsx; solids/fractions |
| math-lagoon-game-zone | root | index.html; solids/fractions |
| science-lagoon-maldives | dist | dist/index.html; plant/reef |
| solar-system-scavenger-hunt | root | index.html; solar system |
| Island-Habitat-Rescue | root | index.html; restoration |
| raindrop-adventure | dist | canonical src/shell.html, rebuilt dist HTML; water cycle |
| robot-rescue | root | index.html + game.js; command-driven robot |
| OceanLearn | public | app/layout.tsx + StudioCompanion.tsx; shared avatar |
| OceanArabic | public | app/layout.tsx + StudioCompanion.tsx; shared avatar |

`distribute.py` copies the common runtime, avatars/rewards and relevant subject
models. `integrate_apps.py` installs source entry points idempotently; it does not
push or publish. Rebuild Raindrop using its `build.sh` after changing its source.
Do not edit distributed copies: edit the hub master, redistribute, then rebuild apps.

## Verification

`verify-assets.py`: dimensions, all portraits/posters, GLB headers/sizes and clips.
`verify-browser.mjs`: desktop/375px lessons, lazy load, keyboard controls, reduced
motion, fractions, part selection and WebGL fallback. Set `PLAYWRIGHT_MODULE` to
the installed Playwright module and optionally `CHROMIUM_EXECUTABLE`.
`verify-hub.mjs`: default Learning apps, no engine requests, image decoding and
no horizontal overflow. `tests/studio-progress.test.mjs` checks reward upgrades,
duplicate prevention, score validation and learner isolation.

`verify-apps.mjs` checks the ten app entry points at desktop and 375px, retained
identity in lesson dialogs, and command-driven/reduced-motion robot behavior.
For the two maths apps, its local server uses their compiled Worker and serves
build assets first, matching Cloudflare: their pinned vinext 0.0.50 preview has a
Windows backslash-path cache bug. No dependency upgrade is needed for production.

Publication status must be checked separately from these local verification results.
