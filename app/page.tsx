import type { Metadata } from "next";
import HomeClient from "./HomeClient";

const TITLE = "Police Dog Centre India | K9 Security Services";
const DESCRIPTION =
  "India's premier K9 security provider — trained dogs for narcotics & explosive detection, patrol, tracking, and event security. 25+ years of police expertise.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function Page() {
  return <HomeClient />;
}
