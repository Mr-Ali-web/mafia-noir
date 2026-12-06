"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const MAX_TILT = 8;

export function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.style.setProperty("--tilt-y", `${(px - 0.5) * MAX_TILT * 2}deg`);
      node.style.setProperty("--tilt-x", `${(0.5 - py) * MAX_TILT * 2}deg`);
      node.style.setProperty("--shine-x", `${px * 100}%`);
      node.style.setProperty("--shine-y", `${py * 100}%`);
      node.dataset.active = "true";
    });
  }

  function reset() {
    const node = ref.current;
    if (!node) return;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    node.style.setProperty("--tilt-y", "0deg");
    node.style.setProperty("--tilt-x", "0deg");
    delete node.dataset.active;
  }

  return (
    <div
      ref={ref}
      className={`tilt-card ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
    </div>
  );
}
