"use client";

import { useEffect, useRef } from "react";
import { Lottie, type LottieHandle } from "lottie-react";

interface LottieThumbnailProps {
  src: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Decorative thumbnail animation. It does not autoplay (WCAG 2.2.2):
 * it plays only while hovered/focused, and never for reduced-motion users.
 */
export function LottieThumbnail({ src, className = "", style = {} }: LottieThumbnailProps) {
  const lottieRef = useRef<LottieHandle>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) lottieRef.current?.pause();
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const play = () => {
    if (!reducedMotionRef.current) lottieRef.current?.play();
  };
  const pause = () => lottieRef.current?.pause();

  return (
    <div
      className={`relative aspect-video overflow-hidden ${className}`}
      style={style}
      aria-hidden="true"
      onMouseEnter={play}
      onMouseLeave={pause}
      onFocus={play}
      onBlur={pause}
    >
      <Lottie
        src={src}
        lottieRef={lottieRef}
        loop
        autoplay={false}
        style={{ width: "100%", height: "100%" }}
        renderer="svg"
        rendererSettings={{
          preserveAspectRatio: "xMidYMid slice",
        }}
      />
    </div>
  );
}
