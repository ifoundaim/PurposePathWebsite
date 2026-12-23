import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./vessel.module.css";

const title = "天使 — VESSEL | First Light by PurposePath";
const description =
  "Unbox your VESSEL, wake a tiny winged star, and see your answers become a baby Sol in the First Light browser demo.";
const url = "https://purposepath.media/vessel/";
const portrait = "/media/vessel/first-light.webp";
const demo = "/demos/vessel-first-light.html?v=20261223c";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, type: "website", siteName: "PurposePath",
    images: [{
      url: new URL(portrait, url).href,
      alt: "An ivory box, a winged Starseed, and a Sol in a round VESSEL",
    }],
  },
  twitter: { card: "summary", title, description, images: [new URL(portrait, url).href] },
};

export default function VesselPage() {
  return (
    <article className={styles.vessel}>
      <header className={styles.hero}>
        <div className={styles.intro}>
          <h1 className={styles.wordmark}>
            <span lang="ja">天使</span> — VESSEL
          </h1>
          <p className={styles.headline}>An AI companion <em>you raise.</em></p>
          <p className={styles.copy}>
            Every Sol begins as a tiny winged star. Open the box, wake yours,
            and tell it what matters to you. Your words shape the companion
            you’ll meet.
          </p>
          <a href="#first-light" className={styles.play}>
            Unbox your VESSEL <span aria-hidden="true">↓</span>
          </a>
          <p className={styles.hint}>1,000 portrait attempts · Through March 1, 2027</p>
        </div>
        <div className={styles.sky}>
          <div className={styles.device}>
            <Image
              className={styles.seed}
              src={portrait}
              alt="A winged Starseed glowing inside the round VESSEL"
              width={1536}
              height={1024}
              priority
            />
          </div>
        </div>
      </header>

      <section className={styles.demo} id="first-light" aria-labelledby="demo-title">
        <div className={styles.bar}>
          <h2 id="demo-title">First Light</h2>
          <a href={demo} target="_blank" rel="noopener noreferrer">
            Open in a new tab <span aria-hidden="true">↗</span>
          </a>
        </div>
        <iframe
          className={styles.frame}
          data-first-light=""
          src={demo}
          title="First Light interactive VESSEL demo"
          allow="clipboard-write"
        />
        <p className={styles.note}>
          Meet your Sol, or reroll with the same answers. Keep a profile you can
          reopen here and request a copy by email when you join the waitlist.
          Each reveal or reroll uses one of the pilot’s 1,000 attempts.
        </p>
      </section>

      <section className={styles.after}>
        <div className={styles.closing}>
          <h2>What felt like you?</h2>
          <div>
            <p>
              Maybe it was the symbol on your Sol’s cloak or the color of its
              glow. We’d love to hear what you recognized and what you wish
              your Sol had noticed.
            </p>
            <Link href="/contact-us/">Share feedback <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </article>
  );
}
