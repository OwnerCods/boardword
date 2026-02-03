"use client";

import React, { useRef, useEffect } from "react";
import jazzicon from "@metamask/jazzicon";

interface JazziconProps {
  diameter: number;
  address: string;
}

const JazzIconWrapper: React.FC<JazziconProps> = ({ diameter, address }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const seed = parseInt(address.slice(2, 10), 16);
    ref.current.appendChild(jazzicon(diameter, seed));
  }, [address, diameter]);

  return <div ref={ref} style={{ width: diameter, height: diameter, borderRadius: "9999px", overflow: "hidden" }} />;
};

export default JazzIconWrapper;
