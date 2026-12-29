"use client";

import { useEffect } from "react";
import { CardStackMarkup } from "./CardStackMarkup";
import { startCardStack } from "./card-stack-engine";

export function CardStack() {
  useEffect(() => {
    startCardStack();
  }, []);

  return (
    <div className="stack-root">
      <CardStackMarkup />
    </div>
  );
}
