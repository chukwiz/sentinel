"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";

export function useAnimatedNumber(target: number, duration = 0.6): number {
  const [value, setValue] = useState(target);
  const previous = useRef(target);

  useEffect(() => {
    const controls = animate(previous.current, target, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setValue(latest),
    });
    previous.current = target;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}
