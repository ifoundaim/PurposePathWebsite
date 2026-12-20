import Image from "next/image";
import Link from "next/link";
import styles from "./Philanthropy.module.css";

const campaigns = [
  {
    id: "yasser",
    name: "Yasser",
    focus: "Family support in Gaza",
    alt: "Yasser smiling at the camera",
    story:
      "When we asked Yasser what his family needed most, he put rent first. After shelling damaged their building, they’re trying to cover 12 weeks of rent, groceries and medicine.",
    href: "https://www.gofundme.com/f/help-yassers-family-in-gaza-pay-for-rent-food-and-medicine",
    action: "Support Yasser on GoFundMe",
  },
  {
    id: "musa",
    name: "Musa",
    focus: "Groceries in The Gambia",
    alt: "Illustration of rice, onions, sugar and cooking oil on a table",
    story:
      "Musa hopes to go back to school. For now, he wants to make sure he and his siblings have enough to eat. We’re planning a grocery fund and aren’t accepting donations yet.",
    href: "/philanthropy/musa/",
    action: "Musa’s campaign update",
  },
  {
    id: "chance",
    name: "Chance",
    focus: "My Speckled Calf Rescue",
    alt: "Campaign illustration of a brown calf wearing a straw hat",
    story:
      "Elizabeth Dinkel started an emergency vet fund for Chance, a young calf. The fund covers urgent treatment first. Any money left over goes toward his food and daily care.",
    href: "https://www.spotfund.com/story/a98afece-4c54-40e1-9b14-924d238d5d3a",
    action: "Support Chance on Spotfund",
  },
];

export default function Philanthropy({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  const StoryHeading = standalone ? "h2" : "h3";

  return (
    <section id="philanthropy" className="section" aria-labelledby="philanthropy-title">
      <div className={standalone ? `container ${styles.page}` : "container"}>
        <div className={styles.intro}>
          <div>
            <p className="eyebrow">Philanthropy</p>
            <Heading id="philanthropy-title" className="display-title">Who we support</Heading>
          </div>
          <p>Give through a fundraiser below, or share a story with someone who can help.</p>
        </div>
        <div className={styles.campaigns}>
          {campaigns.map(({ id, name, focus, alt, story, href, action }) => {
            const external = href.startsWith("https://");
            return (
              <article key={id} id={id} className={styles.campaign} aria-labelledby={id + "-title"}>
                <Image
                  className={styles.art}
                  src={`/media/philanthropy/${id}.webp`}
                  alt={alt}
                  width={840}
                  height={560}
                />
                <p className={styles.focus}>{focus}</p>
                <StoryHeading id={id + "-title"}>{name}</StoryHeading>
                <p className={styles.story}>{story}</p>
                <Link
                  className={styles.link}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                >
                  {action} <span aria-hidden="true">{external ? "↗" : "→"}</span>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
