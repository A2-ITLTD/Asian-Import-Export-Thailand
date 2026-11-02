import ContactPageContent from "@/PageComponents/ContactPage";

export const metadata = {
  title: "Contact Us - Get in Touch",
  description:
    "Contact Asian Import Export Co LTD for your international trade inquiries. Trusted Alibaba supplier offering quality products and reliable service worldwide.",
  keywords: [
    "contact asian import export",
    "import export inquiry",
    "trade contact",
    "get quote",
    "business inquiry",
  ],
  openGraph: {
    title: "Contact Asian Import Export Co LTD",
    description:
      "Get in touch for your international trade needs. Trusted supplier with worldwide shipping.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return <ContactPageContent />;
}

