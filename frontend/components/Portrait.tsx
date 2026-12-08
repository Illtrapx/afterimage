"use client";
import { motion, useReducedMotion } from "framer-motion";
export default function Portrait({ opponent = false }: { opponent?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={"portrait " + (opponent ? "opponent" : "")}
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <img alt="" width="930" height="828" src="/ghost.png" />
    </motion.div>
  );
}
