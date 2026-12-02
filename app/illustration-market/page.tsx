import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import observatory from "@/public/brand/routeforge-observatory.webp";
import RouteForgeDemo from "./RouteForgeDemo";
import styles from "./routeforge.module.css";

export const metadata: Metadata = {
  title: "RouteForge | Artwork licensing for AI-assisted production",
  description:
    "RouteForge is building tools for illustrators and studios to define artwork permissions, document provenance, and track creator compensation.",
};

const artworkSizes = "(max-width: 760px) calc(100vw - 40px), 480px";

export default function IllustrationMarketPage() {
  return (
    <article className="pilot-page">
      <div className="pilot-shell">
        <header className={`pilot-hero ${styles.hero}`}>
          <div className="pilot-hero-copy">
            <p className="pilot-kicker">RouteForge</p>
            <h1>License art.<br />Bring worlds to life.</h1>
            <p>
              RouteForge helps illustrators set the terms for their work and gives
              studios a record of what they can use in AI-assisted productions.
            </p>
            <div className={styles.actions}>
              <Link className="pilot-primary-link" href="/studio-pilot">
                Explore the studio pilot
              </Link>
              <a className={styles.secondaryLink} href="#waitlist-subscribe">
                Join the waitlist
              </a>
            </div>
          </div>
          <figure className={styles.artwork}>
            <Image
              src={observatory}
              alt="Illustrated observatory on a rocky headland overlooking a dark teal sea"
              sizes={artworkSizes}
              preload
            />
            <figcaption className={styles.artworkCaption}>
              <div>
                <span className={styles.captionLabel}>Sample artwork</span>
                <strong>Coastal Observatory</strong>
                <span>AI-generated for RouteForge</span>
              </div>
              <div>
                <span className={styles.captionLabel}>Example permission</span>
                <strong>One short film teaser</strong>
                <span>Image reference only</span>
              </div>
            </figcaption>
          </figure>
        </header>

        <section className={styles.section} aria-labelledby="routeforge-workflow">
          <div className={styles.sectionIntro}>
            <h2 id="routeforge-workflow">From source artwork to screen</h2>
            <p>
              This example follows one illustration from the permission a creator
              grants to the output a studio ships.
            </p>
          </div>
          <ol className={styles.workflow} role="list">
            <li>
              <div className={styles.workflowVisual}>
                <Image src={observatory} alt="" sizes={artworkSizes} />
              </div>
              <h3>Source artwork</h3>
              <p>The creator identifies the illustration a studio can request to use.</p>
            </li>
            <li>
              <div className={`${styles.workflowVisual} ${styles.permissionVisual}`} aria-hidden="true">
                <div className={styles.permissionRecord}>
                  <span>Permitted use</span><strong>Teaser reference</strong>
                  <span>Training</span><strong>Excluded</strong>
                </div>
              </div>
              <h3>Approved use</h3>
              <p>The creator approves its use as a visual reference for one teaser.</p>
            </li>
            <li>
              <div className={`${styles.workflowVisual} ${styles.outputVisual}`}>
                <Image src={observatory} alt="" sizes={artworkSizes} />
                <span aria-hidden="true">Teaser preview</span>
              </div>
              <h3>Production output</h3>
              <p>The studio links the teaser back to the artwork, approval, and creator payment.</p>
            </li>
          </ol>
        </section>

        <section className={styles.audiences} aria-label="Who RouteForge is for">
          <div>
            <h2>For illustrators</h2>
            <ul>
              <li>Choose which pieces or collections to license.</li>
              <li>Set the terms for reference use, derivatives, and AI training.</li>
              <li>Keep a record of credit, fees, and any agreed royalties.</li>
            </ul>
          </div>
          <div>
            <h2>For studios</h2>
            <ul>
              <li>Agree on which artwork, tools, and outputs a production can use.</li>
              <li>Keep the approved terms with the source artwork.</li>
              <li>Link approved outputs to creator credit and payment records.</li>
            </ul>
          </div>
        </section>

        <section className={`${styles.section} ${styles.demo}`} aria-labelledby="routeforge-demo">
          <div className={styles.sectionIntro}>
            <h2 id="routeforge-demo">See the prototype</h2>
            <p>Watch the original RouteForge walkthrough.</p>
          </div>
          <RouteForgeDemo />
        </section>

        <section className="pilot-close" aria-labelledby="routeforge-next">
          <h2 id="routeforge-next">Bring one production to the pilot.</h2>
          <p>
            The marketplace is in development. Studios can test the licensing
            workflow today with a scoped project and one paid license.
          </p>
          <Link className="pilot-primary-link" href="/studio-pilot">
            Explore the studio pilot
          </Link>
        </section>
      </div>
    </article>
  );
}
