import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./vessel.module.css";

const title = "天使 — VESSEL | First Light by PurposePath";
const description =
  "Meet your Sol, a little AI companion you raise. Wake a baby dragon, give it a name, and try its first offer of help in the First Light browser demo.";
const url = "https://purposepath.media/vessel/";
const portrait = "/media/vessel/sol.webp";
const demo = "/demos/vessel-first-light.html";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, type: "website", siteName: "PurposePath",
    images: [{
      url: new URL(portrait, url).href,
      alt: "A baby Sol with golden wings and a heart on its cloak",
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
            Inside your VESSEL lives a little being called a Sol. In First Light,
            you wake a baby dragon, give it a name, and decide how it can help.
          </p>
          <a href="#first-light" className={styles.play}>
            Play First Light <span aria-hidden="true">↓</span>
          </a>
          <p className={styles.hint}>Browser demo · No sign-in required</p>
        </div>
        <div className={styles.sky}>
          <Image
            className={styles.dragon}
            src={portrait}
            alt="A baby dragon with a double halo, golden wings, and a glowing heart clasp"
            width={1254}
            height={1254}
            priority
          />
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
          This prototype runs in your browser. Your answers and notes stay here
          unless you share them. To keep your Sol, save its file and choose
          “Return to a Sol” next time.
        </p>
      </section>

      <section className={styles.after}>
        <div className={styles.closing}>
          <h2>What would you trust your Sol to do?</h2>
          <div>
            <p>
              Try the sample notes. Your Sol drafts a handoff and leaves a
              studio quote for you to decide on. We’d love to hear which
              decisions you would keep for yourself.
            </p>
            <Link href="/contact-us/">Share feedback <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </article>
  );
}
