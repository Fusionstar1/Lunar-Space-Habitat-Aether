"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { SPRING } from "@/components/motion";

/** Re-mounts on every navigation, so each page settles in with the same spring. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={SPRING}>
      {children}
    </motion.div>
  );
}
