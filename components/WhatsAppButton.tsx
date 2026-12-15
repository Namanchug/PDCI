import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "918287793696";
const WHATSAPP_MESSAGE =
    "Hi, I found Police Dog Centre on your website. I'd like to enquire about ";

export default function WhatsAppButton() {
    const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Police Dog Centre India on WhatsApp"
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-105"
            style={{ background: "#25D366" }}
        >
            <MessageCircle size={22} />
            <span className="hidden sm:inline">WhatsApp us</span>
        </a>
    );
}