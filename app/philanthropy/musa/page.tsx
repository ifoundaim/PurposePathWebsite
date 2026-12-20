import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/Philanthropy.module.css";

export const metadata: Metadata = {
  title: "Groceries for Musa’s family | PurposePath",
  description: "An update on Musa’s grocery campaign in The Gambia. Donations are not open yet.",
  openGraph: {
    images: ["https://purposepath.media/media/philanthropy/musa.webp"],
  },
};

export default function MusaCampaignPage() {
  return (
    <section className="section">
      <div className={`container ${styles.update}`}>
        <Image
          className={styles.art}
          src="/media/philanthropy/musa.webp"
          alt="Illustration of rice, onions, sugar and cooking oil on a table"
          width={840}
          height={560}
          priority
        />
        <div>
          <p className="eyebrow">Philanthropy / The Gambia</p>
          <h1 className="display-title">Groceries for Musa’s family</h1>
          <p className={styles.story}>
            When we spoke with Musa, he told us he’d had to leave school because
            he couldn’t afford the fees. He hopes to return one day. His first
            priority is putting food on the table for himself and his siblings.
          </p>
          <p className={styles.status}>
            <strong>Donations aren’t open yet.</strong> We’re working with Musa
            to confirm the grocery budget and how the money would reach his family.
            We’ll add the fundraiser link here when it’s ready.
          </p>
          <Link className={styles.link} href="/#philanthropy">
            <span aria-hidden="true">←</span> All campaigns
          </Link>
        </div>
      </div>
    </section>
  );
}
