export const HORROR_ASSET_ROOT = "/assets/horror";
export const GHOST_ASSETS = {
  "ghost-woman": `${HORROR_ASSET_ROOT}/ghosts/ghost-woman.webp`,
  "ghost-another-woman": `${HORROR_ASSET_ROOT}/ghosts/ghost-another-woman.webp`,
  "victorian-elder": `${HORROR_ASSET_ROOT}/ghosts/victorian-elder.webp`,
  "horror-doll": `${HORROR_ASSET_ROOT}/ghosts/horror-doll.webp`,
} as const;

export type GhostAssetId = keyof typeof GHOST_ASSETS;

export type HorrorEnvironmentId =
  | "mansion-exterior"
  | "entrance-hall"
  | "blood-corridor"
  | "portrait-gallery"
  | "whispering-library"
  | "meeting-chamber"
  | "final-ai-chamber";

export type HorrorCharacterId =
  | "pale-woman"
  | "victorian-elder"
  | "possessed-clown"
  | "bloodied-man"
  | "faceless-woman"
  | "frankenstein-monster"
  | "cursed-bride"
  | "skull-entity"
  | "shadow-entity";

export type HorrorPrankAssetId =
  | "sudden-face"
  | "haunted-portrait"
  | "shadow-behind"
  | "flickering-entity"
  | "unexpected-door"
  | "final-monster";

export type HorrorPropId =
  | "antique-blood-stained-book"
  | "old-candle-holder"
  | "human-skull"
  | "broken-clock"
  | "haunted-mirror"
  | "rusty-keys"
  | "blood-handprints"
  | "broken-portrait-frame"
  | "old-wooden-door"
  | "mysterious-laboratory-equipment"
  | "red-warning-light"
  | "floating-dust-fog-particles";

export type HorrorUiAssetId =
  | "mansion-entrance-title"
  | "enter-the-mansion-button"
  | "skip-exploration-button"
  | "start-meeting-button"
  | "recording-indicator"
  | "ai-transcription-book"
  | "ai-summary-book"
  | "action-items-board"
  | "archive-interface"
  | "settings-interface"
  | "horror-warning-screen"
  | "final-chamber-transition";

export interface SceneDefinition {
  id: HorrorEnvironmentId;
  label: string;
  eyebrow: string;
  title: string;
  copy: string;
  asset: string;
  chapterId: "entrance" | "corridor" | "gallery" | "library" | "chamber" | "ai";
}

export interface CharacterDefinition {
  id: HorrorCharacterId;
  name: string;
  description: string;
  asset: string;
}

export interface PrankDefinition {
  id: HorrorPrankAssetId;
  label: string;
  location: string;
  asset: string;
  /** Primary character to feature for this prank when an image asset is present. */
  characterId?: HorrorCharacterId;
  /** Optional secondary character/asset variant. */
  altCharacterId?: HorrorCharacterId;
}

export const ENVIRONMENTS: Record<HorrorEnvironmentId, string> = {
  "mansion-exterior": `${HORROR_ASSET_ROOT}/environments/mansion-exterior.webp`,
  "entrance-hall": `${HORROR_ASSET_ROOT}/environments/entrance-hall.webp`,
  "blood-corridor": `${HORROR_ASSET_ROOT}/environments/blood-corridor.webp`,
  "portrait-gallery": `${HORROR_ASSET_ROOT}/environments/portrait-gallery.webp`,
  "whispering-library": `${HORROR_ASSET_ROOT}/environments/whispering-library.webp`,
  "meeting-chamber": `${HORROR_ASSET_ROOT}/environments/meeting-chamber.webp`,
  "final-ai-chamber": `${HORROR_ASSET_ROOT}/environments/final-ai-chamber.webp`,
};

export const CHARACTERS: Record<HorrorCharacterId, CharacterDefinition> = {
  "pale-woman": {
    id: "pale-woman",
    name: "The Pale Woman",
    description: "Long black hair, pale skin, unsettling eyes.",
    asset: `${HORROR_ASSET_ROOT}/characters/pale-woman.webp`,
  },
  "victorian-elder": {
    id: "victorian-elder",
    name: "The Victorian Elder",
    description: "Old wrinkled face, disturbing smile.",
    asset: `${HORROR_ASSET_ROOT}/characters/victorian-elder.webp`,
  },
  "possessed-clown": {
    id: "possessed-clown",
    name: "The Possessed Clown",
    description: "Cracked makeup and terrifying expression.",
    asset: `${HORROR_ASSET_ROOT}/characters/possessed-clown.webp`,
  },
  "bloodied-man": {
    id: "bloodied-man",
    name: "The Bloodied Man",
    description: "Damaged appearance, aggressive expression.",
    asset: `${HORROR_ASSET_ROOT}/characters/bloodied-man.webp`,
  },
  "faceless-woman": {
    id: "faceless-woman",
    name: "The Faceless Woman",
    description: "Long hair covering most of her face.",
    asset: `${HORROR_ASSET_ROOT}/characters/faceless-woman.webp`,
  },
  "frankenstein-monster": {
    id: "frankenstein-monster",
    name: "The Frankenstein Monster",
    description: "Stitched skin, heavy facial features.",
    asset: `${HORROR_ASSET_ROOT}/characters/frankenstein-monster.webp`,
  },
  "cursed-bride": {
    id: "cursed-bride",
    name: "The Cursed Bride",
    description: "Antique Victorian dress, disturbing eyes.",
    asset: `${HORROR_ASSET_ROOT}/characters/cursed-bride.webp`,
  },
  "skull-entity": {
    id: "skull-entity",
    name: "The Skull Entity",
    description: "Skeletal face, dark hood.",
    asset: `${HORROR_ASSET_ROOT}/characters/skull-entity.webp`,
  },
  "shadow-entity": {
    id: "shadow-entity",
    name: "The Shadow Entity",
    description: "Black humanoid silhouette with glowing eyes.",
    asset: `${HORROR_ASSET_ROOT}/characters/shadow-entity.webp`,
  },
};

export const PRANK_ASSETS: Record<HorrorPrankAssetId, PrankDefinition> = {
  "sudden-face": {
    id: "sudden-face",
    label: "The Sudden Face",
    location: "Blood-Stained Corridor",
    asset: `${HORROR_ASSET_ROOT}/pranks/sudden-face.webp`,
    characterId: "pale-woman",
  },
  "haunted-portrait": {
    id: "haunted-portrait",
    label: "The Haunted Portrait",
    location: "Gallery of Forgotten Faces",
    asset: `${HORROR_ASSET_ROOT}/pranks/haunted-portrait.webp`,
    characterId: "victorian-elder",
  },
  "shadow-behind": {
    id: "shadow-behind",
    label: "The Shadow Behind You",
    location: "Dark Corridor",
    asset: `${HORROR_ASSET_ROOT}/pranks/shadow-behind.webp`,
    characterId: "shadow-entity",
  },
  "flickering-entity": {
    id: "flickering-entity",
    label: "The Flickering Entity",
    location: "Entrance Hall",
    asset: `${HORROR_ASSET_ROOT}/pranks/flickering-entity.webp`,
    characterId: "possessed-clown",
  },
  "unexpected-door": {
    id: "unexpected-door",
    label: "The Unexpected Door",
    location: "Whispering Library",
    asset: `${HORROR_ASSET_ROOT}/pranks/unexpected-door.webp`,
    characterId: "faceless-woman",
  },
  "final-monster": {
    id: "final-monster",
    label: "The Final Monster",
    location: "Final AI Chamber Entrance",
    asset: `${HORROR_ASSET_ROOT}/pranks/final-monster.webp`,
    characterId: "frankenstein-monster",
    altCharacterId: "skull-entity",
  },
};

export const PROPS: Record<HorrorPropId, string> = {
  "antique-blood-stained-book": `${HORROR_ASSET_ROOT}/props/antique-blood-stained-book.webp`,
  "old-candle-holder": `${HORROR_ASSET_ROOT}/props/old-candle-holder.webp`,
  "human-skull": `${HORROR_ASSET_ROOT}/props/human-skull.webp`,
  "broken-clock": `${HORROR_ASSET_ROOT}/props/broken-clock.webp`,
  "haunted-mirror": `${HORROR_ASSET_ROOT}/props/haunted-mirror.webp`,
  "rusty-keys": `${HORROR_ASSET_ROOT}/props/rusty-keys.webp`,
  "blood-handprints": `${HORROR_ASSET_ROOT}/props/blood-handprints.webp`,
  "broken-portrait-frame": `${HORROR_ASSET_ROOT}/props/broken-portrait-frame.webp`,
  "old-wooden-door": `${HORROR_ASSET_ROOT}/props/old-wooden-door.webp`,
  "mysterious-laboratory-equipment": `${HORROR_ASSET_ROOT}/props/mysterious-laboratory-equipment.webp`,
  "red-warning-light": `${HORROR_ASSET_ROOT}/props/red-warning-light.webp`,
  "floating-dust-fog-particles": `${HORROR_ASSET_ROOT}/props/floating-dust-fog-particles.webp`,
};

export const UI_ASSETS: Record<HorrorUiAssetId, string> = {
  "mansion-entrance-title": `${HORROR_ASSET_ROOT}/ui/mansion-entrance-title.webp`,
  "enter-the-mansion-button": `${HORROR_ASSET_ROOT}/ui/enter-the-mansion-button.webp`,
  "skip-exploration-button": `${HORROR_ASSET_ROOT}/ui/skip-exploration-button.webp`,
  "start-meeting-button": `${HORROR_ASSET_ROOT}/ui/start-meeting-button.webp`,
  "recording-indicator": `${HORROR_ASSET_ROOT}/ui/recording-indicator.webp`,
  "ai-transcription-book": `${HORROR_ASSET_ROOT}/ui/ai-transcription-book.webp`,
  "ai-summary-book": `${HORROR_ASSET_ROOT}/ui/ai-summary-book.webp`,
  "action-items-board": `${HORROR_ASSET_ROOT}/ui/action-items-board.webp`,
  "archive-interface": `${HORROR_ASSET_ROOT}/ui/archive-interface.webp`,
  "settings-interface": `${HORROR_ASSET_ROOT}/ui/settings-interface.webp`,
  "horror-warning-screen": `${HORROR_ASSET_ROOT}/ui/horror-warning-screen.webp`,
  "final-chamber-transition": `${HORROR_ASSET_ROOT}/ui/final-chamber-transition.webp`,
};

/** Scene definitions align with the Scene Reference Guide and the existing journey chapters. */
export const SCENES: SceneDefinition[] = [
  {
    id: "mansion-exterior",
    chapterId: "entrance",
    eyebrow: "Chapter I",
    label: "The Abandoned Entrance",
    title: "The house has been waiting.",
    copy: "A gate left open. A path swallowed by fog. Somebody built this place to keep a conversation alive long after the speakers were gone.",
    asset: ENVIRONMENTS["mansion-exterior"],
  },
  {
    id: "entrance-hall",
    chapterId: "entrance",
    eyebrow: "Chapter I",
    label: "Entrance Hall",
    title: "The house has been waiting.",
    copy: "A grand gothic entrance with an old staircase, chandelier dust, candlelight, and long dark shadows.",
    asset: ENVIRONMENTS["entrance-hall"],
  },
  {
    id: "blood-corridor",
    chapterId: "corridor",
    eyebrow: "Chapter II",
    label: "The Blood-Stained Corridor",
    title: "Something walked here before you.",
    copy: "The walls remember raised voices. The floor remembers the rest. Keep moving. The corridor is longer than it looks.",
    asset: ENVIRONMENTS["blood-corridor"],
  },
  {
    id: "portrait-gallery",
    chapterId: "gallery",
    eyebrow: "Chapter III",
    label: "The Gallery of Forgotten Faces",
    title: "They remember every meeting.",
    copy: "Founders, witnesses, the ones who signed and the ones who did not. Every portrait has a minute attached to its name.",
    asset: ENVIRONMENTS["portrait-gallery"],
  },
  {
    id: "whispering-library",
    chapterId: "library",
    eyebrow: "Chapter IV",
    label: "The Whispering Library",
    title: "Every word leaves a trace.",
    copy: "Transcripts stacked like old ledgers. Decisions shelved in the dark. Ask the house a question and it answers with what was actually said.",
    asset: ENVIRONMENTS["whispering-library"],
  },
  {
    id: "meeting-chamber",
    chapterId: "chamber",
    eyebrow: "Chapter V",
    label: "The Haunted Meeting Chamber",
    title: "Where the dead make decisions.",
    copy: "The table is set. The candles are lit. Frankenstein still runs the meeting, still recovers the action items, still reads the summary back in a voice that is almost human.",
    asset: ENVIRONMENTS["meeting-chamber"],
  },
  {
    id: "final-ai-chamber",
    chapterId: "ai",
    eyebrow: "Chapter VI",
    label: "The Final AI Chamber",
    title: "Frankenstein is awake.",
    copy: "No model leaves this room. The transcript is processed locally, the decisions are pulled from the words, and the house keeps a copy of everything.",
    asset: ENVIRONMENTS["final-ai-chamber"],
  },
];

export const SCENE_BY_CHAPTER = SCENES.reduce<Record<string, SceneDefinition>>((acc, scene) => {
  // Prefer the primary environment for a chapter; entrance-hall supplements mansion-exterior.
  if (!acc[scene.chapterId] || scene.id !== "entrance-hall") acc[scene.chapterId] = scene;
  return acc;
}, {});

export function characterAsset(id: HorrorCharacterId): string {
  return CHARACTERS[id].asset;
}

export function prankAsset(id: HorrorPrankAssetId): string {
  return PRANK_ASSETS[id].asset;
}
