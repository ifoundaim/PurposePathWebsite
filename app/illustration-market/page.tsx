import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import creationOfAdam from "@/public/brand/routeforge-creation-of-adam.webp";
import RouteForgeDemo from "./RouteForgeDemo";
import styles from "./routeforge.module.css";

export const metadata: Metadata = {
  title: "RouteForge | Artwork licensing for AI-assisted production",
  description:
    "RouteForge is building tools for illustrators and studios to define artwork permissions, document provenance, and track creator compensation.",
};

const reproductionSource =
  "https://commons.wikimedia.org/wiki/File:Creation_of_Adam,_Michelangelo_(1475%E2%80%931564),_circa_1511.jpg";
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
              src={creationOfAdam}
              alt="The Creation of Adam by Michelangelo, showing Adam and God reaching toward each other"
              sizes={artworkSizes}
              preload
            />
            <figcaption className={styles.artworkCaption}>
              <div>
                <span className={styles.captionLabel}>Public-domain artwork</span>
                <strong>The Creation of Adam</strong>
                <span>Michelangelo, c. 1511 · Sistine Chapel</span>
                <a href={reproductionSource}>Wikimedia Commons</a>
              </div>
              <div>
                <span className={styles.captionLabel}>Hypothetical offer</span>
                <q>Use my fresco as an AI reference for one short film teaser.</q>
              </div>
            </figcaption>
          </figure>
        </header>

        <section className={styles.section} aria-labelledby="routeforge-workflow">
          <div className={styles.sectionIntro}>
            <h2 id="routeforge-workflow">From source artwork to screen</h2>
            <p>
              Imagine Michelangelo listing <em>The Creation of Adam</em> on
              RouteForge and setting the terms for how a studio can use it.
            </p>
          </div>
          <ol className={styles.workflow} role="list">
            <li>
              <div className={`${styles.workflowVisual} ${styles.sourceVisual}`}>
                <Image src={creationOfAdam} alt="" sizes={artworkSizes} />
              </div>
              <h3>Source artwork</h3>
              <p>Michelangelo offers his original fresco for licensing.</p>
            </li>
            <li>
              <div className={`${styles.workflowVisual} ${styles.permissionVisual}`} aria-hidden="true">
                <div className={styles.permissionRecord}>
                  <span>Licensor</span><strong>Michelangelo</strong>
                  <span>Permitted use</span><strong>Teaser reference</strong>
                  <span>Training</span><strong>Excluded</strong>
                </div>
              </div>
              <h3>Approved use</h3>
              <p>
                Michelangelo grants the studio a license to use his fresco as an
                AI image reference for one teaser. Model training is excluded.
              </p>
            </li>
            <li>
              <video
                className={`${styles.workflowVisual} ${styles.outputVisual}`}
                aria-label="The Creation of Adam example production teaser"
                controls
                playsInline
                preload="none"
                poster="/media/routeforge/creation-of-adam-teaser-poster.webp"
              >
                <source src="/media/routeforge/creation-of-adam-teaser.mp4" type="video/mp4" />
              </video>
              <h3>Production output</h3>
              <p>
                The studio links the finished teaser to the fresco and its license,
                credits Michelangelo, and records his payment.
              </p>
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
