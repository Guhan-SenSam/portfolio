import Sheet from "../components/Sheet";
import SheetHead from "../components/SheetHead";
import ContactLinks from "../components/ContactLinks";

export default function ContactSheet({ email, links }: { email: string; links: { label: string; text: string; href: string }[] }) {
  return (
    <Sheet id="contact" headingId="h-c" bar={{ label: "Order form", title: "Correspondence", code: "C-1" }}>
      <SheetHead id="h-c" title="Write in." />
      <ContactLinks email={email} links={links} />
    </Sheet>
  );
}
