import { motionValue } from "motion/react";

/** Spring used for the blades and the magnetic buttons. The lens has its own, quicker one. */
export const SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;

/** 0 at the top of the page, 1 once the camera has passed through the lens. */
export const heroProgress = motionValue(0);

/** Written by pointer and key handlers, read inside the render loop. */
export const orbit = { yaw: 0, pitch: 0, px: 0, py: 0, held: false };
