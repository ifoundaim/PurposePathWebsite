"use client";

import { useState } from "react";
import Image from "next/image";
import artwork from "@/public/brand/routeforge-pilot-artwork.webp";
import styles from "./routeforge.module.css";

export default function RouteForgeDemo() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={styles.player}>
      <button
        type="button"
        className={styles.poster}
        hidden={playing}
        onClick={() => setPlaying(true)}
      >
        <Image src={artwork} alt="" sizes="(max-width: 760px) 100vw, 540px" />
        <span><span aria-hidden="true">▶</span> Play the RouteForge demo</span>
      </button>
      {playing && (
        <iframe
          ref={(frame) => frame?.focus()}
          src="https://www.youtube.com/embed/csNdmEslXU0?autoplay=1"
          title="RouteForge intro video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      )}
    </div>
  );
}
