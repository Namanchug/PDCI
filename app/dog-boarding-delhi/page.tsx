import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle,
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Home,
  Utensils,
  Activity,
  ShieldCheck,
  Syringe,
} from "lucide-react";
import { breadcrumbJsonLd, jsonLdScriptProps, SITE_URL } from "@/lib/seo";

const PATH = "/dog-boarding-delhi";
const TITLE = "Dog Boarding in Delhi | Safe Stays with K9 Handlers";
const DESCRIPTION =
  "Dog boarding in Delhi at our Sainik Farms K9 facility. Your dog stays in the care of professional handlers with daily exercise, routine and supervision. Serving Dwarka, West Delhi and Gurugram.";

const WHATSAPP_HREF = `https://wa.me/918287793696?text=${encodeURIComponent(
  "Hi, I saw your dog boarding page. I'd like to enquire about boarding. Dates, breed and age: "
)}`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: false, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const breadcrumbs = breadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Dog Boarding in Delhi", path: PATH },
]);

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Dog boarding",
  name: "Dog Boarding in Delhi",
  description: DESCRIPTION,
  url: `${SITE_URL}${PATH}`,
  provider: { "@id": `${SITE_URL}/#organization` },
  areaServed: [
    { "@type": "City", name: "New Delhi" },
    { "@type": "City", name: "Gurugram" },
    { "@type": "Place", name: "Dwarka" },
  ],
};

const PLACEHOLDER = "[CEO TO CONFIRM]";

const included = [
  {
    icon: Home,
    title: "Accommodation",
    text: `${PLACEHOLDER} Kennel or room type, size, indoor or outdoor, cooling and heating.`,
  },
  {
    icon: Utensils,
    title: "Meals",
    text: `${PLACEHOLDER} Whether food is provided or owners send their dog's own food, and how many meals a day.`,
  },
  {
    icon: Activity,
    title: "Daily Exercise",
    text: "Supervised walks and play on our open training grounds, on a fixed daily routine.",
  },
  {
    icon: ShieldCheck,
    title: "Handler Supervision",
    text: "Dogs are looked after by the same professional handlers who care for our working K9s.",
  },
];

const plans = [
  { name: "Per night", price: `₹${PLACEHOLDER}` },
  { name: "Weekly stay", price: `₹${PLACEHOLDER}` },
  { name: "Boarding + training", price: `₹${PLACEHOLDER}` },
];

const requirements = [
  `${PLACEHOLDER} Required vaccinations (e.g. rabies, DHPPi) and proof needed`,
  `${PLACEHOLDER} Tick and flea treatment rules`,
  `${PLACEHOLDER} Minimum age`,
  "Owner contact details and an emergency contact",
  "Details of diet, medication and any behaviour concerns",
];

const steps = [
  {
    step: "01",
    title: "Check Availability",
    description: "Send your dates, breed and age on WhatsApp or call us.",
  },
  {
    step: "02",
    title: "Share Records",
    description: "Send vaccination records and tell us about diet, medication and temperament.",
  },
  {
    step: "03",
    title: "Drop Off",
    description: "Bring your dog to our Sainik Farms facility, any day between 7 AM and 9 PM.",
  },
  {
    step: "04",
    title: "Pick Up",
    description: `${PLACEHOLDER} Whether owners receive updates or photos during the stay.`,
  },
];

const faqs = [
  {
    q: "Where is your dog boarding facility?",
    a: "Our facility is at Sainik Farms, Badusarai, New Delhi 110071. Pet parents board with us from Dwarka, Najafgarh, Uttam Nagar, Janakpuri, Palam, Vasant Kunj, Gurugram and Bahadurgarh.",
  },
  {
    q: "What are the drop-off and pick-up timings?",
    a: "You can drop off and pick up any day between 7:00 AM and 9:00 PM.",
  },
  {
    q: "Can my dog continue training while boarding?",
    a: `${PLACEHOLDER} Confirm whether boarding can be combined with obedience or behaviour training.`,
  },
  {
    q: "Do you board aggressive or anxious dogs?",
    a: `${PLACEHOLDER} Policy on reactive, aggressive or anxious dogs.`,
  },
  {
    q: "How much does dog boarding cost?",
    a: `${PLACEHOLDER} Per-night price or price range.`,
  },
];

export default function DogBoardingDelhiPage() {
  return (
    <>
      <script {...jsonLdScriptProps(breadcrumbs)} />
      <script {...jsonLdScriptProps(serviceJsonLd)} />

      <section className="py-8" style={{ background: "#f9f6f1", borderBottom: "2px solid #c9a45a" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm mb-4">
            <Link href="/" className="transition-colors hover:text-[#c9a45a]" style={{ color: "#64748b" }}>
              Home
            </Link>
            <span style={{ color: "#c9a45a" }}>/</span>
            <span style={{ color: "#c9a45a" }}>Dog Boarding in Delhi</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold mb-4" style={{ fontFamily: "Georgia, serif", color: "#0a1628" }}>
            Dog Boarding in Delhi
          </h1>
          <p className="text-lg max-w-3xl mb-6" style={{ color: "#64748b" }}>
            Travelling? Leave your dog with professional K9 handlers. Daily exercise, a fixed routine and
            supervised care at our Sainik Farms facility.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 text-white font-bold px-6 py-3 rounded transition-colors"
              style={{ background: "#25D366" }}
            >
              <MessageCircle className="w-5 h-5" />
              Check Availability on WhatsApp
            </a>
            <a
              href="tel:+918287793696"
              className="inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-bold px-6 py-3 rounded transition-colors"
            >
              <Phone className="w-5 h-5" />
              Call +91 8287793696
            </a>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 pt-14 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">What&apos;s Included</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2">Your Dog&apos;s Stay With Us</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {included.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="bg-navy-900 rounded-lg p-2 w-fit mb-4">
                    <Icon className="w-5 h-5 text-gold-400" />
                  </div>
                  <h3 className="text-navy-900 font-bold text-base mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">Pricing</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2 mb-6">Boarding Rates</h2>
            <div className="space-y-3">
              {plans.map((p) => (
                <div key={p.name} className="flex justify-between items-center bg-gray-50 border border-gray-100 rounded-xl px-5 py-4">
                  <span className="font-semibold text-navy-900">{p.name}</span>
                  <span className="text-gray-600">{p.price}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">Before You Book</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2 mb-6">Boarding Requirements</h2>
            <ul className="space-y-3">
              {requirements.map((r) => (
                <li key={r} className="flex items-start gap-3 text-gray-700">
                  <Syringe className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-navy-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-gold-400 font-semibold text-sm tracking-widest uppercase">How It Works</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-2">Booking a Stay</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-16 h-16 rounded-full bg-gold-500 flex items-center justify-center mx-auto mb-5">
                  <span className="text-navy-900 font-extrabold text-lg">{s.step}</span>
                </div>
                <h3 className="text-white font-bold text-base mb-3">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">Why PDCI</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2 mb-6">Care From K9 Professionals</h2>
            <ul className="space-y-3">
              {[
                "Handlers experienced with police and security dogs",
                "Founded by Army veteran Col. PK Chug",
                "Rated 5.0 on Google by our customers",
                "Open grounds for daily exercise",
                "Drop-off and pick-up every day, 7 AM to 9 PM",
              ].map((r) => (
                <li key={r} className="flex items-start gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-gray-50 rounded-2xl border border-gray-100 p-8">
            <h2 className="text-xl font-semibold text-navy-900 mb-5">Boarding Facility</h2>
            <div className="space-y-4 text-gray-700">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                Sainik Farms, GXMH+3FQ, Badusarai, New Delhi, Delhi 110071
              </p>
              <p className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                Drop-off and pick-up every day, 7:00 AM – 9:00 PM
              </p>
              <p className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                +91 8287793696
              </p>
            </div>
            <p className="text-sm text-gray-500 mt-6">
              Serving Dwarka, Najafgarh, Uttam Nagar, Janakpuri, Palam, Vasant Kunj, Gurugram and Bahadurgarh.
            </p>
            <Link
              href="/dog-training-delhi"
              className="inline-flex items-center gap-2 text-navy-900 font-semibold text-sm mt-6 hover:text-gold-600"
            >
              Looking for training instead? See our dog training programmes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">FAQ</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2">Dog Boarding Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f) => (
              <details key={f.q} className="bg-white rounded-xl border border-gray-100 p-5 group">
                <summary className="cursor-pointer font-semibold text-navy-900 list-none flex justify-between items-center">
                  {f.q}
                  <ArrowRight className="w-4 h-4 text-gold-500 transition-transform group-open:rotate-90" />
                </summary>
                <p className="text-gray-600 text-sm leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gold-500 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-4">Planning a Trip?</h2>
          <p className="text-navy-800/80 text-lg mb-8">
            Send us your dates, your dog&apos;s breed and age, and we&apos;ll confirm availability.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-bold px-8 py-4 rounded transition-colors shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              WhatsApp Us
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 text-navy-900 font-bold px-8 py-4 rounded transition-colors border-2 border-navy-900/20"
            >
              Send an Enquiry
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
