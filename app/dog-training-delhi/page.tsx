import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle,
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Dog,
  Brain,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { breadcrumbJsonLd, jsonLdScriptProps, SITE_URL } from "@/lib/seo";

const PATH = "/dog-training-delhi";
const TITLE = "Dog Training in Delhi | Obedience & Behaviour Training";
const DESCRIPTION =
  "Police-standard dog training in Delhi for pet parents. Obedience training and behaviour modification for aggression, anxiety, reactivity and leash problems at our Sainik Farms facility, serving Dwarka, West Delhi and Gurugram.";

const WHATSAPP_HREF = `https://wa.me/918287793696?text=${encodeURIComponent(
  "Hi, I saw your dog training page. I'd like to enquire about training for my dog. Breed and age: "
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
  { name: "Dog Training in Delhi", path: PATH },
]);

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Dog training",
  name: "Dog Training in Delhi",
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

const programmes = [
  {
    icon: Dog,
    title: "Puppy Foundation Training",
    audience: "Puppies 3–6 months",
    duration: `${PLACEHOLDER} weeks`,
    price: `₹${PLACEHOLDER}`,
    points: [
      "House manners and toilet routine",
      "Name recall, sit, down and stay",
      "Socialisation with people, sounds and other dogs",
      "Bite inhibition and calm handling",
    ],
  },
  {
    icon: GraduationCap,
    title: "Obedience Training",
    audience: "Dogs 6 months and older",
    duration: `${PLACEHOLDER} weeks`,
    price: `₹${PLACEHOLDER}`,
    points: [
      "Reliable recall, sit, down, stay and heel",
      "Loose-leash walking",
      "Calm behaviour around guests and traffic",
      "Owner handover sessions so results last at home",
    ],
  },
  {
    icon: Brain,
    title: "Behaviour Modification",
    audience: "Dogs with problem behaviours",
    duration: "Based on assessment",
    price: `₹${PLACEHOLDER}`,
    points: [
      "Aggression towards people or other dogs",
      "Anxiety, fearfulness and reactivity",
      "Excessive barking",
      "Leash pulling and lunging",
    ],
  },
];

const steps = [
  {
    step: "01",
    title: "Assessment",
    description:
      "A trainer meets you and your dog to understand temperament, history and what you want to change.",
  },
  {
    step: "02",
    title: "Training Plan",
    description:
      "We recommend a programme and timeline that fits your dog, using the same operant conditioning methods applied to police K9s.",
  },
  {
    step: "03",
    title: "Structured Training",
    description:
      "Your dog trains with professional handlers at our Sainik Farms facility on a fixed daily routine.",
  },
  {
    step: "04",
    title: "Owner Handover",
    description:
      "We train you too, so the commands and habits carry over to your home and family.",
  },
];

const reasons = [
  "Methods drawn from police and security K9 training",
  "Founded by Army veteran Col. PK Chug",
  "Rated 5.0 on Google by our customers",
  "Science-based, reward-led conditioning",
  "All breeds welcome",
  "Open every day, 7 AM to 9 PM",
];

const faqs = [
  {
    q: "Where does the training take place?",
    a: "Training takes place at our facility at Sainik Farms, Badusarai, New Delhi 110071. We serve pet parents from Dwarka, Najafgarh, Uttam Nagar, Janakpuri, Palam, Vasant Kunj, Gurugram and Bahadurgarh.",
  },
  {
    q: "Does my dog stay at the centre during training?",
    a: `${PLACEHOLDER} Explain whether training is residential, day sessions, or both.`,
  },
  {
    q: "What age can my dog start training?",
    a: `${PLACEHOLDER} Minimum age and vaccination requirements.`,
  },
  {
    q: "Can you help an aggressive dog?",
    a: "Yes. Our behaviour modification programme starts with an assessment to find the cause of the aggression, then follows a structured plan to reduce it. Results depend on the dog and on owners continuing the routine at home.",
  },
  {
    q: "How much does dog training cost?",
    a: `${PLACEHOLDER} Starting price or price range.`,
  },
];

export default function DogTrainingDelhiPage() {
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
            <span style={{ color: "#c9a45a" }}>Dog Training in Delhi</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold mb-4" style={{ fontFamily: "Georgia, serif", color: "#0a1628" }}>
            Dog Training in Delhi
          </h1>
          <p className="text-lg max-w-3xl mb-6" style={{ color: "#64748b" }}>
            Police-standard training for your family dog. Obedience, puppy training and behaviour modification for
            aggression, anxiety and reactivity, delivered by professional K9 handlers at our Sainik Farms facility.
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
              WhatsApp Us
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
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">Programmes</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2">Training Programmes for Pet Dogs</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {programmes.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-navy-900 rounded-lg p-2 shrink-0">
                      <Icon className="w-5 h-5 text-gold-400" />
                    </div>
                    <div>
                      <h3 className="text-navy-900 font-bold text-base">{p.title}</h3>
                      <p className="text-gray-400 text-xs">{p.audience}</p>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-6 flex-1">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-gold-500 mt-0.5 shrink-0" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-gray-100 pt-4 text-sm text-gray-600 space-y-1">
                    <p>
                      <span className="font-semibold text-navy-900">Duration:</span> {p.duration}
                    </p>
                    <p>
                      <span className="font-semibold text-navy-900">Fee:</span> {p.price}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-navy-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-gold-400 font-semibold text-sm tracking-widest uppercase">How It Works</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-2">From First Call to a Well-Trained Dog</h2>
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
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2 mb-6">Trained the Way Police Dogs Are Trained</h2>
            <ul className="space-y-3">
              {reasons.map((r) => (
                <li key={r} className="flex items-start gap-3 text-gray-700">
                  <ShieldCheck className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-gray-50 rounded-2xl border border-gray-100 p-8">
            <h2 className="text-xl font-semibold text-navy-900 mb-5">Visit the Training Facility</h2>
            <div className="space-y-4 text-gray-700">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                Sainik Farms, GXMH+3FQ, Badusarai, New Delhi, Delhi 110071
              </p>
              <p className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                Open every day, 7:00 AM – 9:00 PM
              </p>
              <p className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                +91 8287793696
              </p>
            </div>
            <p className="text-sm text-gray-500 mt-6">
              Serving Dwarka, Najafgarh, Uttam Nagar, Janakpuri, Palam, Vasant Kunj, Gurugram and Bahadurgarh.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-gold-500 font-semibold text-sm tracking-widest uppercase">FAQ</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-navy-900 mt-2">Dog Training Questions</h2>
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
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-4">Book a Training Assessment</h2>
          <p className="text-navy-800/80 text-lg mb-8">
            Tell us your dog&apos;s breed, age and what you want to work on. We&apos;ll recommend the right programme.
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
