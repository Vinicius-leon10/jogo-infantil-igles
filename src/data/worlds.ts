import { getWord, phases, type Level, type Word } from "@/data/content";

/** The look of each level: its own place in the garden, around the tree that grows there. */
export type World = {
  id: number;
  /** One-word subject, for tight places. */
  topic: string;
  /** Sky, from the very top (also painted behind the phone's clock) to the horizon. */
  sky: [string, string];
  /** Mountains far away, then the hills from back to front. The last one is the ground. */
  far: string;
  hills: [string, string, string];
  /** Buttons and progress of this level: fill, lighter fill, the 3D edge and text on white. */
  accent: string;
  accentLight: string;
  accentEdge: string;
  accentInk: string;
  decor: "farm" | "blossom" | "rainbow" | "village" | "backyard";
  /** Words that stand on the level's card. */
  friends: string[];
};

export const worlds: World[] = [
  {
    id: 1,
    topic: "Animais",
    sky: ["#6fcbff", "#d3f3ff"],
    far: "#a5dcc4",
    hills: ["#b9ea84", "#93db62", "#6fca49"],
    accent: "#58cc02",
    accentLight: "#8ee02a",
    accentEdge: "#3f9b00",
    accentInk: "#2e7d00",
    decor: "farm",
    friends: ["dog", "cow", "rabbit"],
  },
  {
    id: 2,
    topic: "Números",
    sky: ["#a9b8ff", "#ffe0ef"],
    far: "#c9b8ee",
    hills: ["#cdeba0", "#a9de83", "#83cd6a"],
    accent: "#ff86b6",
    accentLight: "#ffa9cb",
    accentEdge: "#d9528a",
    accentInk: "#b92f6b",
    decor: "blossom",
    friends: ["one", "two", "three"],
  },
  {
    id: 3,
    topic: "Cores",
    sky: ["#ffbe86", "#fff1cf"],
    far: "#f3c39a",
    hills: ["#d3e884", "#abd964", "#80c850"],
    accent: "#ff9a2e",
    accentLight: "#ffb85c",
    accentEdge: "#d97100",
    accentInk: "#a65200",
    decor: "rainbow",
    friends: ["red", "blue", "purple"],
  },
  {
    id: 4,
    topic: "Roupas",
    sky: ["#58cbd8", "#d9faf1"],
    far: "#9fd9cf",
    hills: ["#bfe88c", "#98d96a", "#74c752"],
    accent: "#ffc928",
    accentLight: "#ffdc68",
    accentEdge: "#d99a00",
    accentInk: "#8a5f00",
    decor: "village",
    friends: ["hat", "shirt", "socks"],
  },
  {
    id: 5,
    topic: "Família",
    sky: ["#b69cff", "#ffeeda"],
    far: "#cdb6ea",
    hills: ["#c9ea94", "#a3dc72", "#7bca57"],
    accent: "#b18cf9",
    accentLight: "#cdb3ff",
    accentEdge: "#7f56d0",
    accentInk: "#6335b3",
    decor: "backyard",
    friends: ["grandma", "dad", "sister"],
  },
];

export function worldOf(level: Level | number): World {
  const id = typeof level === "number" ? level : level.id;
  return worlds.find((w) => w.id === id) ?? worlds[0];
}

export function skyColorsFor(world: World): string {
  return `linear-gradient(180deg, ${world.sky[0]} 0%, ${world.sky[1]} 100%)`;
}

export function worldFriends(world: World): Word[] {
  return world.friends.map((id) => getWord(id)).filter((w): w is Word => !!w);
}

/** Words the child has already met: every phase passed teaches some. */
export function learnedWords(completed: (phaseId: number) => boolean): Word[] {
  const ids = new Set(phases.filter((p) => completed(p.id)).flatMap((p) => p.learnWordIds));
  return [...ids].map((id) => getWord(id)).filter((w): w is Word => !!w);
}
