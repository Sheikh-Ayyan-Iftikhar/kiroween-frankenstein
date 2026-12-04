Theme: Cinematic 3D Horror / Haunted Victorian Mansion

Visual Style:
- Realistic, dark, cinematic horror.
- Abandoned Victorian architecture.
- Deep shadows, atmospheric fog and moonlight.
- Blood crimson accents.
- High-quality realistic human faces.
- Detailed 3D environments.
- No cartoon-style graphics.
- No generic stock-looking assets.
Color Palette:
- Obsidian: #080808
- Charcoal: #151515
- Blood Red: #8B0000
- Deep Crimson: #4A0000
- Bone White: #E8E0D0
- Fog Gray: #777777
Visual: A massive abandoned Victorian mansion at midnight.

Include:
- Full moon.
- Thick ground fog.
- Dead trees.
- Broken iron gate.
- Flickering windows.
- Lightning in the distance.
- Dark entrance pathway.
Visual: Grand gothic entrance with an old staircase.

Include:
- Giant chandelier.
- Dust particles.
- Old furniture.
- Antique clock.
- Candlelight.
- Long dark shadows.
Visual: Narrow, disturbing mansion corridor.

Include:
- Blood-stained walls.
- Flickering lamps.
- Old wooden doors.
- Disturbing handprints.
- Dark corners.
Visual: Long gallery containing antique portraits.

Include:
- Different Victorian portraits.
- Cracked wooden frames.
- Faces with disturbing expressions.
- Subtle eye-tracking animations.
- One special haunted portrait.
Visual: Abandoned Victorian library.

Include:
- Massive bookshelves.
- Old wooden desk.
- Open mysterious book.
- Floating dust.
- Candlelight.
- Dark corners.
Visual: A realistic gothic conference room.

Include:
- Large wooden conference table.
- Antique chairs.
- Candles.
- Gothic windows.
- Dark walls.
- Meeting controls integrated into the environment.
Visual: Futuristic horror laboratory hidden beneath the mansion.

Include:
- Glass containment chamber.
- Glowing blue light.
- Mysterious human silhouette.
- Industrial equipment.
- Dark metallic walls.
- Red warning lights.
Location: Blood-Stained Corridor.

Situation:
The player walks through an apparently empty corridor.

Sequence:
1. Normal corridor environment.
2. A disturbing face suddenly appears close to the camera.
3. Short cinematic sound effect.
4. Quick visual transition.
5. Face disappears.
6. Corridor returns to normal.
Required Assets:
- Terrifying female face.
- Dark corridor.
- Face close-up.
- Horror impact sound.
- Brief screen distortion overlay.
Location: Gallery of Forgotten Faces.

Situation:
The player walks past an old portrait.

Sequence:
1. Portrait initially looks normal.
2. Its eyes slowly follow the player.
3. The face starts smiling.
4. Expression suddenly becomes terrifying.
5. Portrait returns to its original appearance.
Required Assets:
- Normal Victorian portrait.
- Terrifying portrait variation.
- Eye movement animation.
- Cracked frame texture.
Location: Dark Corridor.

Situation:
A mysterious entity appears behind the player.

Sequence:
1. Player walks forward.
2. A dark human silhouette appears in the background.
3. Silhouette remains briefly.
4. Camera turns.
5. Entity disappears.
6. A short silence follows.
Required Assets:
- Tall shadow figure.
- Dark corridor environment.
- Silhouette animation.
- Atmospheric sound.
Location: Entrance Hall.

Situation:
The lights begin flickering unexpectedly.

Sequence:
1. Lights start flickering.
2. A frightening entity appears for a split second.
3. Lights turn off.
4. Lights turn on again.
5. Entity is gone.
Required Assets:
- Creepy humanoid entity.
- Flickering light effect.
- Dark environment.
- Short horror sound.
Location: Whispering Library.

Situation:
A locked door suddenly opens.

Sequence:
1. Door begins shaking.
2. Door slowly opens.
3. A disturbing silhouette appears inside.
4. Entity suddenly moves toward the doorway.
5. Door closes.
Required Assets:
- Old wooden door.
- Dark room.
- Entity silhouette.
- Door animation.
- Impact sound.
Location: Final AI Chamber Entrance.

Situation:
The player approaches a mysterious doorway.

Sequence:
1. Background music fades.
2. Environment becomes almost silent.
3. Camera slowly moves toward the doorway.
4. A terrifying monster suddenly appears.
5. Short cinematic jumpscare.
6. Transition into the Final AI Chamber.
Required Assets:
- Main monster face.
- Full monster character.
- Dark doorway.
- Red lighting.
- Horror impact sound.
Create separate realistic character assets:
1. The Pale Woman — long black hair, pale skin, unsettling eyes.
2. The Victorian Elder — old wrinkled face, disturbing smile.
3. The Possessed Clown — cracked makeup and terrifying expression.
4. The Bloodied Man — damaged appearance, aggressive expression.
5. The Faceless Woman — long hair covering most of her face.
6. The Frankenstein Monster — stitched skin, heavy facial features.
7. The Cursed Bride — antique Victorian dress, disturbing eyes.
8. The Skull Entity — skeletal face, dark hood.
9. The Shadow Entity — black humanoid silhouette with glowing eyes.
Character Asset Requirements:
- Realistic facial details.
- High-resolution textures.
- Front-facing portrait.
- Consistent character identity across variations.
- Transparent background where possible.
- No text or watermarks.
- Separate files for each character.
Create separate assets for:
- Antique blood-stained book.
- Old candle holder.
- Human skull.
- Broken clock.
- Haunted mirror.
- Rusty keys.
- Blood handprints.
- Broken portrait frame.
- Old wooden door.
- Mysterious laboratory equipment.
- Red warning light.
- Floating dust and fog particles.
Create visual assets for:
- Mansion entrance title.
- Enter the Mansion button.
- Skip Exploration button.
- Start Meeting button.
- Recording indicator.
- AI transcription book.
- AI summary book.
- Action items board.
- Archive interface.
- Settings interface.
- Horror warning screen.
- Final chamber transition.
Keep all important application controls readable and functional.
```
public/
└── assets/
    └── horror/
        ├── environments/
        │   ├── mansion-exterior.webp
        │   ├── entrance-hall.webp
        │   ├── blood-corridor.webp
        │   ├── portrait-gallery.webp
        │   ├── whispering-library.webp
        │   ├── meeting-chamber.webp
        │   └── final-ai-chamber.webp
        │
        ├── characters/
        │   ├── pale-woman.webp
        │   ├── victorian-elder.webp
        │   ├── possessed-clown.webp
        │   ├── bloodied-man.webp
        │   ├── faceless-woman.webp
        │   ├── frankenstein-monster.webp
        │   ├── cursed-bride.webp
        │   ├── skull-entity.webp
        │   └── shadow-entity.webp
        │
        ├── pranks/
        │   ├── sudden-face.webp
        │   ├── haunted-portrait.webp
        │   ├── shadow-behind.webp
        │   ├── flickering-entity.webp
        │   ├── unexpected-door.webp
        │   └── final-monster.webp
        │
        ├── props/
        ├── effects/
        ├── audio/
        └── ui/
```
- Use the reference images as visual direction, not as a single flattened background.
- Every environment should be implemented as its own scene.
- Use separate character images or 3D models.
- Do not stretch images to fit different aspect ratios.
- Use optimized WebP textures for web performance.
- Use transparent PNG/WebP for isolated character cutouts.
- Use GLB/GLTF for actual 3D characters and objects.
- Do not replace existing working application functionality.
- Preserve meeting, recording, transcription, summary and action-item features.
- Keep all jumpscares configurable and provide sound/reduced-motion controls.
- Never use the same face repeatedly for every scare.
Final Goal: Frankenstein should feel like a cinematic horror game, not a normal dashboard with horror images.