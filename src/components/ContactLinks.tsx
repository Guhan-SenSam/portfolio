export interface ContactLinksProps { email: string; links: { label: string; text: string; href: string }[]; }

export default function ContactLinks({ email, links }: ContactLinksProps) {
  const at = email.lastIndexOf("@");
  return (
    <>
      <a className="mail" href={`mailto:${email}`}>{at < 0 ? email : <>{email.slice(0, at)}@<wbr />{email.slice(at + 1)}</>}</a>
      <ul className="links">{links.map((l) => <li key={l.href}><span>{l.label}</span><a href={l.href}>{l.text}</a></li>)}</ul>
    </>
  );
}
