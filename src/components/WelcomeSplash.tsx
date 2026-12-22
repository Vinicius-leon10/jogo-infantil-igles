import { motion } from "framer-motion";
import { worlds } from "@/data/worlds";
import { WordFigure } from "./Emoji";
import { Scene } from "./Scene";
import { Sprout } from "./Sprout";
import { GroundShadow, Logo, MainButton } from "./ui";

type Props = { onDone: () => void };

// The friends who come to say hello: word id, size, horizontal place (%) and height above the ground (px).
const FRIENDS: [string, number, number, number][] = [
  ["lion", 104, 13, 128],
  ["elephant", 108, 87, 124],
  ["dog", 118, 17, 16],
  ["three", 118, 84, 10],
];

/**
 * Opening screen. It waits for a tap because browsers only allow sound after one:
 * that tap unlocks audio, so the music starts as soon as the app opens.
 */
export function WelcomeSplash({ onDone }: Props) {
  return (
    <motion.div
      onClick={onDone}
      className="fixed inset-0 z-[70] flex flex-col items-center cursor-pointer overflow-hidden"
      style={{ paddingTop: "calc(var(--safe-top) + 8vh)", paddingBottom: "calc(var(--safe-bottom) + 34px)" }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.45 }}
    >
      <Scene world={worlds[0]} height="62%" />

      <div className="relative text-center px-6">
        <Logo size={96} />
        <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.75, duration: 0.4 }}>
          <p className="mt-4 inline-block rounded-full bg-card px-5 py-2 text-lg font-extrabold" style={{ boxShadow: "0 5px 0 #1f2a441f" }}>
            Aprenda inglês, broto a broto
          </p>
        </motion.div>
      </div>

      <div className="relative flex-1 w-full max-w-md">
        {FRIENDS.map(([id, size, x, y], i) => (
          <motion.div
            key={id}
            className="absolute"
            style={{ left: `${x}%`, bottom: y, width: size, marginLeft: -size / 2 }}
            initial={{ y: 60, scale: 0, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ delay: 0.55 + i * 0.12, type: "spring", stiffness: 220, damping: 13 }}
          >
            <GroundShadow width={size * 0.7} />
            <WordFigure id={id} size={size} className="relative bob" style={{ animationDelay: `${-i * 1.1}s` }} />
          </motion.div>
        ))}
        {/* a bird flying by, up in the sky */}
        <motion.div
          className="absolute"
          style={{ left: "62%", top: "6%" }}
          initial={{ x: 220, y: -30, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ delay: 1, duration: 1.3, ease: "easeOut" }}
        >
          <WordFigure id="bird" size={70} className="bob" />
        </motion.div>
        <motion.div
          className="absolute left-1/2"
          style={{ bottom: 22, marginLeft: -118 }}
          initial={{ scale: 0.3, opacity: 0, y: 60 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 180, damping: 12 }}
        >
          <GroundShadow width={130} />
          <Sprout size={236} mood="excited" wave className="relative" />
        </motion.div>
      </div>

      <motion.div
        className="relative w-full px-7 mt-6"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: [1, 1.04, 1] }}
        transition={{ opacity: { delay: 0.7 }, scale: { delay: 0.7, duration: 1.4, repeat: Infinity } }}
      >
        <MainButton
          type="button"
          className="py-5 text-2xl"
          onClick={(e) => {
            e.stopPropagation();
            onDone();
          }}
        >
          Toque para começar 🎵
        </MainButton>
      </motion.div>
    </motion.div>
  );
}
