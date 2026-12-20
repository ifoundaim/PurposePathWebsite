import type { Metadata } from "next";
import Philanthropy from "@/components/Philanthropy";

export const metadata: Metadata = {
  title: "Philanthropy | PurposePath",
  description:
    "Meet Yasser, Musa and Chance. Find the fundraisers and updates PurposePath shares on their behalf.",
  alternates: { canonical: "https://purposepath.media/philanthropy/" },
};

export default function PhilanthropyPage() {
  return <Philanthropy standalone />;
}
