# Horror Asset Pack

This folder follows the Scene Reference Guide (`Assets/Scene Reference Guide.md`).

## Structure

- `ghosts/` - User-added ghost face images used by atmospheric scares (WebP preferred). Current files: `ghost-woman.webp`, `ghost-another-woman.webp`, `victorian-elder.webp`, `horror-doll.webp`.
- `environments/` - Scene backgrounds/environments (WebP preferred)
  - `mansion-exterior.webp`
  - `entrance-hall.webp`
  - `blood-corridor.webp`
  - `portrait-gallery.webp`
  - `whispering-library.webp`
  - `meeting-chamber.webp`
  - `final-ai-chamber.webp`
- `characters/` - Individual character cutouts/portraits (transparent WebP/PNG preferred)
  - `pale-woman.webp`
  - `victorian-elder.webp`
  - `possessed-clown.webp`
  - `bloodied-man.webp`
  - `faceless-woman.webp`
  - `frankenstein-monster.webp`
  - `cursed-bride.webp`
  - `skull-entity.webp`
  - `shadow-entity.webp`
- `pranks/` - Scare/jumpscare overlays
  - `sudden-face.webp`
  - `haunted-portrait.webp`
  - `shadow-behind.webp`
  - `flickering-entity.webp`
  - `unexpected-door.webp`
  - `final-monster.webp`
- `props/` - Isolated prop assets
  - `antique-blood-stained-book.webp`
  - `old-candle-holder.webp`
  - `human-skull.webp`
  - `broken-clock.webp`
  - `haunted-mirror.webp`
  - `rusty-keys.webp`
  - `blood-handprints.webp`
  - `broken-portrait-frame.webp`
  - `old-wooden-door.webp`
  - `mysterious-laboratory-equipment.webp`
  - `red-warning-light.webp`
  - `floating-dust-fog-particles.webp`
- `effects/` - Visual overlays, particles, distortion textures
- `audio/` - Optional audio assets (stings, ambience). The app has synthesized audio fallback.
- `ui/` - UI art assets (titles, buttons, indicators, transitions)

## Notes

- Use optimized WebP textures for web performance.
- Use transparent PNG/WebP for isolated character cutouts.
- Use GLB/GLTF for actual 3D characters and objects where needed.
- Do not stretch images to fit different aspect ratios.
- Keep all jumpscares configurable and provide sound/reduced-motion controls.
- Never use the same face repeatedly for every scare.
- Preserve meeting, recording, transcription, summary and action-item features.
