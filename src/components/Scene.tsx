import { useEffect } from "react";
import { skyColorsFor, type World } from "@/data/worlds";
import {
  At, Balloon, Barn, Bridge, Bush, Butterfly, Clothesline, Cloud, Crate, Fence, Flower, Hay, House, Mushroom, Picnic, Pond, Rainbow, RAINBOW,
  RoundTree, Sunflower, Swing, Tulip,
} from "./SceneryParts";

/** Paints the page itself (behind the phone's clock and home bar) to match the screen's sky and ground. */
export function usePageColors(top: string, bottom: string) {
  useEffect(() => {
    const css = document.documentElement.style;
    const meta = document.querySelector('meta[name="theme-color"]');
    const paint = (above: string, below: string, theme: string) => {
      css.setProperty("--page-top", above);
      css.setProperty("--page-bottom", below);
      meta?.setAttribute("content", theme);
    };
    const before = [css.getPropertyValue("--page-top"), css.getPropertyValue("--page-bottom"), meta?.getAttribute("content") ?? top] as const;
    paint(top, bottom, top);
    return () => paint(...before); // e.g. closing the parents' area gives the garden its sky back
  }, [top, bottom]);
}

/** Sun with slowly turning rays. */
export function Sun({ size = 90, className, style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="-60 -60 120 120" width={size} height={size} className={className} style={style} aria-hidden="true">
      <circle r="56" fill="#fff6c2" opacity="0.45" />
      <g className="spin-slow">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M-5 -36 L0 -53 L5 -36Z" fill="#ffd23c" stroke="#ffd23c" strokeWidth="3" strokeLinejoin="round" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle r="33" fill="#ffd940" stroke="#ffc21f" strokeWidth="3" />
      <path d="M-20 -14 Q-12 -25 2 -26" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

function BackDecor({ world }: { world: World }) {
  switch (world.decor) {
    case "farm":
      return (
        <>
          <At x={86} y={176} s={0.82}><Barn /></At>
          <At x={318} y={166} s={0.7}><RoundTree fill="#6fca49" edge="#4aa335" light="#b9ea84" dots="#ff5a5f" /></At>
          <At x={356} y={176} s={0.85}><RoundTree fill="#5dbb3f" edge="#43992b" light="#a4ec7c" /></At>
          <At x={236} y={186} s={0.8}><Fence n={7} /></At>
        </>
      );
    case "blossom":
      return (
        <>
          <At x={48} y={174} s={0.95}><RoundTree fill="#ffa6ca" edge="#e07aa8" light="#ffdcea" dots="#fff" /></At>
          <At x={98} y={180} s={0.7}><RoundTree fill="#ffbdd7" edge="#e88fb7" light="#fff0f6" /></At>
          <At x={352} y={174} s={0.9}><RoundTree fill="#ffa6ca" edge="#e07aa8" light="#ffdcea" dots="#fff" /></At>
          <At x={282} y={200} s={0.8}><Pond /></At>
          <At x={268} y={196} s={0.6}><Bridge /></At>
          <g className="bob"><At x={196} y={96} s={0.62}><Balloon /></At></g>
        </>
      );
    case "rainbow":
      return (
        <>
          <At x={58} y={176} s={0.9}><RoundTree fill="#46bd6b" edge="#1f7d4e" light="#9be88a" dots="#ff9326" /></At>
          <At x={350} y={172} s={0.8}><RoundTree fill="#46bd6b" edge="#1f7d4e" light="#9be88a" dots="#ff9326" /></At>
          {Array.from({ length: 9 }, (_, i) => (
            <At key={i} x={196 + i * 14} y={190 - i * 1.2} s={0.72}><Tulip fill={RAINBOW[i % RAINBOW.length]} /></At>
          ))}
        </>
      );
    case "village":
      return (
        <>
          <At x={52} y={178} s={0.95}><House roof="#ff8a65" door="#4fb3ff" /></At>
          <At x={112} y={182} s={0.75}><House wall="#ffe9f1" roof="#7c9bff" door="#ffb020" /></At>
          <At x={352} y={174} s={0.85}><House wall="#eefbe6" roof="#ff7aa8" door="#58b947" /></At>
          <At x={256} y={196} s={0.82}><Clothesline /></At>
        </>
      );
    case "backyard":
      return (
        <>
          <At x={58} y={178} s={1.1}><House wall="#fff6e6" roof="#9b7bea" door="#ff8a65" /></At>
          <At x={122} y={186} s={0.8}><Fence n={5} /></At>
          <At x={354} y={174} s={0.95}><RoundTree fill="#b08df5" edge="#7547c4" light="#e2d2ff" dots="#f6efff" /></At>
          <At x={296} y={190} s={0.78}><Swing /></At>
          <At x={214} y={192} s={0.62}><Picnic /></At>
        </>
      );
  }
}

function FrontDecor({ world }: { world: World }) {
  const petals = {
    farm: ["#ff7aa8", "#fff", "#ffd23c"],
    blossom: ["#fff", "#ff9ec4", "#c3a6ff"],
    rainbow: ["#ff6b6b", "#4dabf7", "#b197fc"],
    village: ["#ff7aa8", "#ffd23c", "#fff"],
    backyard: ["#b18cf9", "#fff", "#ff9ec4"],
  }[world.decor];
  return (
    <>
      <At x={24} y={252} s={0.95}><Flower petal={petals[0]} centre={petals[0] === "#fff" ? "#ffd23c" : "#fff3b0"} /></At>
      <At x={48} y={268} s={0.8}><Flower petal={petals[1]} centre="#ffd23c" /></At>
      <At x={372} y={250} s={0.95}><Flower petal={petals[2]} centre="#fff3b0" /></At>
      <At x={350} y={272} s={0.8}><Flower petal={petals[0]} centre="#fff3b0" /></At>
      <At x={6} y={286} s={0.9}><Bush fill={world.hills[2]} edge="#00000022" /></At>
      <At x={398} y={290} s={1}><Bush fill={world.hills[2]} edge="#00000022" /></At>
    </>
  );
}

/** The hills of a world (400 × 300, anchored to the bottom of wherever it is placed). */
export function Landscape({ world, decor = true, className, style }: { world: World; decor?: boolean; className?: string; style?: React.CSSProperties }) {
  const [back, mid, front] = world.hills;
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden="true">
      {world.decor === "rainbow" && <At x={204} y={170}><Rainbow r={132} band={10} /></At>}
      <path d="M-10 170 Q40 96 92 142 Q136 74 196 134 Q250 88 296 138 Q346 92 410 158 V300 H-10Z" fill={world.far} opacity="0.75" />
      <path d="M-10 172 Q90 128 208 166 T410 156 V300 H-10Z" fill={back} />
      {decor && <BackDecor world={world} />}
      <path d="M-10 214 Q110 170 236 206 T410 194 V300 H-10Z" fill={mid} />
      <path d="M-10 214 Q110 170 236 206 T410 194" stroke="#fff" strokeWidth="3" fill="none" opacity="0.35" />
      <path d="M-10 240 Q120 214 250 238 T410 228 V300 H-10Z" fill={front} />
      <path d="M-10 240 Q120 214 250 238 T410 228" stroke="#fff" strokeWidth="3" fill="none" opacity="0.35" />
      {[[70, 262], [150, 250], [228, 266], [300, 254], [120, 282], [264, 286]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y} q2 -7 0 -10 M${x + 5} ${y} q0 -7 4 -10`} stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.35" />
      ))}
      {decor && <FrontDecor world={world} />}
    </svg>
  );
}

/** A whole-screen illustrated background: sky, sun, drifting clouds and the world's hills at the bottom. */
export function Scene({ world, height = "46%", hills = true }: { world: World; height?: string; /** False when the screen puts its own <Ground> under its characters. */ hills?: boolean }) {
  usePageColors(world.sky[0], world.hills[2]);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ background: skyColorsFor(world) }} aria-hidden="true">
      <Sun size={104} className="absolute" style={{ right: -18, top: 54 }} />
      <Cloud className="absolute drift" style={{ width: 128, left: "4%", top: 84 }} />
      <Cloud className="absolute drift" style={{ width: 92, left: "58%", top: 176, animationDelay: "-9s", opacity: 0.9 }} />
      <Cloud className="absolute drift" style={{ width: 74, left: "18%", top: 240, animationDelay: "-16s", opacity: 0.75 }} />
      {hills && <Landscape world={world} className="absolute inset-x-0 bottom-0 w-full" style={{ height }} />}
    </div>
  );
}

/**
 * The hills placed right under a screen's characters: put it first inside their box and whatever stands
 * at the box's bottom has its feet on the grass, on any phone height. The screen must clip (overflow-hidden).
 */
export function Ground({ world }: { world: World }) {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 w-screen pointer-events-none" style={{ bottom: -34 }} aria-hidden="true">
      <Landscape world={world} className="block w-full" style={{ height: HILLS_HEIGHT }} />
      <div className="absolute inset-x-0 top-full -mt-px h-[1200px]" style={{ background: world.hills[2] }} />
    </div>
  );
}

/** On tablets the hills are drawn bigger, so the map screens start lower and leave them room. */
export const WIDE_DROP = "clamp(0px, (100vw - 480px) * 0.45, 260px)";
const HILLS_HEIGHT = "max(300px, 75vw)";

/** Scenery of a level's map: open sky on top, then meadow after meadow all the way down to phase 1. */
export function MapScenery({ world, skyHeight, height = 2600, decor = true }: { world: World; skyHeight: number; /** Tallest page it has to cover. */ height?: number; decor?: boolean }) {
  usePageColors(world.sky[0], world.hills[2]);
  const bands: number[] = [];
  for (let y = skyHeight + 150; y < height; y += 250) bands.push(y);
  const tones = [world.hills[1], world.hills[2], world.hills[0]];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ background: world.hills[2] }} aria-hidden="true">
      <div className="absolute inset-x-0 top-0" style={{ height: `calc(${skyHeight}px + ${WIDE_DROP})`, background: skyColorsFor(world) }} />
      <Sun size={104} className="absolute" style={{ right: -14, top: 78 }} />
      <Cloud className="absolute drift" style={{ width: 118, left: "2%", top: 92 }} />
      <Cloud className="absolute drift" style={{ width: 84, left: "66%", top: 190, animationDelay: "-10s" }} />
      <Landscape world={world} decor={decor} className="absolute inset-x-0 w-full" style={{ top: `calc(${skyHeight + 130}px + ${WIDE_DROP} - ${HILLS_HEIGHT})`, height: HILLS_HEIGHT }} />
      {bands.map((y, i) => (
        <svg key={y} viewBox="0 0 400 290" preserveAspectRatio="none" className="absolute inset-x-0 w-full" style={{ top: `calc(${y}px + ${WIDE_DROP})`, height: 290 }}>
          <path d={i % 2 ? "M0 34 Q110 -8 220 26 T400 14 V290 H0Z" : "M0 14 Q90 46 200 18 T400 32 V290 H0Z"} fill={tones[i % 3]} />
          <path d={i % 2 ? "M0 34 Q110 -8 220 26 T400 14" : "M0 14 Q90 46 200 18 T400 32"} stroke="#fff" strokeWidth="3" fill="none" opacity="0.4" />
        </svg>
      ))}
    </div>
  );
}

/** What stands beside the trail, in turn, going up the map. `w` is the drawing's width in the 120-wide box. */
export function MapDecor({ world, index }: { world: World; index: number }) {
  const sets: Record<World["decor"], React.ReactNode[]> = {
    farm: [
      <At x={60} y={100} s={1}><Fence n={5} /></At>,
      <><At x={34} y={104}><Sunflower /></At><At x={62} y={108} s={0.85}><Sunflower /></At><At x={90} y={104} s={0.95}><Sunflower /></At></>,
      <At x={60} y={92}><Pond /></At>,
      <><At x={60} y={102} s={1.05}><Hay /></At><At x={102} y={106} s={0.9}><Flower petal="#fff" /></At></>,
      <><At x={44} y={102}><Mushroom /></At><At x={78} y={108} s={0.75}><Mushroom /></At></>,
      <At x={60} y={104}><Bush berries="#ff5a5f" /></At>,
    ],
    blossom: [
      <><At x={60} y={96}><Pond /></At><At x={54} y={90} s={0.72}><Bridge /></At></>,
      <At x={60} y={108} s={1.1}><RoundTree fill="#ffa6ca" edge="#e07aa8" light="#ffdcea" dots="#fff" /></At>,
      <><At x={36} y={104} s={1.1}><Flower petal="#fff" /></At><At x={62} y={108} s={1.2}><Flower petal="#ff9ec4" /></At><At x={88} y={103} s={1}><Flower petal="#c3a6ff" /></At></>,
      <><At x={52} y={102}><Bush fill="#ffbdd7" edge="#e88fb7" /></At><At x={94} y={60} s={0.9}><Butterfly fill="#8f9bff" /></At></>,
      <At x={60} y={108} s={0.95}><RoundTree fill="#ffc9de" edge="#e88fb7" light="#fff" /></At>,
    ],
    rainbow: [
      <>{RAINBOW.map((c, i) => <At key={c} x={20 + i * 16} y={104 + (i % 2) * 4}><Tulip fill={c} /></At>)}</>,
      <At x={60} y={104} s={1.1}><Crate /></At>,
      <><At x={60} y={104}><Bush berries="#ff9326" /></At><At x={90} y={48}><Butterfly fill="#ff6b9d" /></At></>,
      <At x={60} y={108} s={1.05}><RoundTree fill="#46bd6b" edge="#1f7d4e" light="#9be88a" dots="#ff9326" /></At>,
      <><At x={40} y={104} s={1.2}><Flower petal="#4dabf7" /></At><At x={66} y={108} s={1.3}><Flower petal="#b197fc" /></At><At x={90} y={102} s={1.1}><Flower petal="#ff6b6b" /></At></>,
    ],
    village: [
      <At x={60} y={104}><House roof="#ff8a65" door="#4fb3ff" /></At>,
      <At x={60} y={102} s={0.92}><Clothesline /></At>,
      <><At x={42} y={104} s={1.2}><Flower petal="#ff7aa8" /></At><At x={68} y={108} s={1.1}><Flower petal="#fff" /></At><At x={90} y={102}><Flower petal="#ffd23c" centre="#ff9326" /></At></>,
      <At x={60} y={104}><House wall="#ffe9f1" roof="#7c9bff" door="#ffb020" /></At>,
      <At x={60} y={104}><Bush berries="#ffd23c" /></At>,
    ],
    backyard: [
      <At x={60} y={104}><House wall="#fff6e6" roof="#9b7bea" door="#ff8a65" /></At>,
      <At x={60} y={102} s={0.95}><Picnic /></At>,
      <At x={60} y={104} s={1.15}><Swing /></At>,
      <><At x={36} y={104} s={1.15}><Flower petal="#b18cf9" /></At><At x={62} y={108} s={1.2}><Flower petal="#fff" /></At><At x={88} y={103}><Flower petal="#ff9ec4" /></At></>,
      <At x={60} y={108} s={1.05}><RoundTree fill="#b08df5" edge="#7547c4" light="#e2d2ff" dots="#f6efff" /></At>,
    ],
  };
  const set = sets[world.decor];
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ overflow: "visible" }} aria-hidden="true">
      <ellipse cx="60" cy="107" rx="46" ry="7" fill="#1f4a14" opacity="0.13" />
      {set[index % set.length]}
    </svg>
  );
}
