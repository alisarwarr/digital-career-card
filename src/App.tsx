import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpRight, CodeXml, Download, FileText, Globe, Mail, MapPin,
  Phone, QrCode, Share2, UserPlus, X,
} from "lucide-react";
import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { QRCodeCanvas } from "qrcode.react";
import { profile } from "./profile";
import "./App.css";

type TileProps = {
  title: string;
  description: string;
  icon: ReactNode;
  variant: string;
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

function LinkTile(props: TileProps) {
  const content = (
    <>
      <span className="tile-header">
        <span className="tile-icon">{props.icon}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </span>
      <span className="tile-content">
        <span className="tile-title">{props.title}</span>
      </span>
    </>
  );
  const className = `link-tile ${props.variant}`;
  // Check onClick FIRST: project tiles are buttons, not URLs.
  if (props.onClick) {
    return <button type="button" className={className} onClick={props.onClick} aria-haspopup="dialog">{content}</button>;
  }
  const external = /^https?:\/\//i.test(props.href ?? "");
  return (
    <a className={className} href={props.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}>
      {content}
    </a>
  );
}

function downloadFile(url: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export default function App() {
  const [imageError, setImageError] = useState(false);
  const [feedback, setFeedback] = useState("");
  const projectsDialogRef = useRef<HTMLDialogElement>(null);
  const qrDialogRef = useRef<HTMLDialogElement>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const cardUrl = profile.website || `${window.location.origin}${window.location.pathname}`;
  const whatsappUrl = `https://wa.me/${profile.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hi Ali, I would like to connect regarding a job opportunity.")}`;
  const emailUrl = `mailto:${profile.contact.email}?subject=${encodeURIComponent("Job Opportunity")}`;

  const links: TileProps[] = [
    { title: "LinkedIn", description: "Professional profile", icon: <FaLinkedin size={26} />, variant: "linkedin", href: profile.links.linkedin },
    { title: "GitHub", description: "Source code", icon: <FaGithub size={26} />, variant: "github", href: profile.links.github },
    { title: "Portfolio", description: "Experience & work", icon: <Globe size={26} />, variant: "portfolio", href: profile.links.portfolio },
    {
      title: "Featured Projects",
      description: `Explore ${profile.projects.length} live websites`,
      icon: <CodeXml size={26} />,
      variant: "projects",
      onClick: () => projectsDialogRef.current?.showModal(),
    },
    { title: "WhatsApp", description: "Start a conversation", icon: <FaWhatsapp size={26} />, variant: "whatsapp", href: whatsappUrl },
    { title: "Email", description: "Get in touch", icon: <Mail size={26} />, variant: "email", href: emailUrl },
  ];

  function saveContact() {
    const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
    const vcard = [
      "BEGIN:VCARD", "VERSION:3.0", "N:Sarwar;Ali;;;",
      `FN:${escape(profile.name)}`, `TITLE:${escape(profile.title)}`,
      `TEL;TYPE=CELL:${escape(profile.contact.phone)}`,
      `EMAIL;TYPE=INTERNET:${escape(profile.contact.email)}`,
      `URL:${escape(cardUrl)}`, `NOTE:${escape(profile.location)}`,
      "END:VCARD", "",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([vcard], { type: "text/vcard;charset=utf-8" }));
    downloadFile(url, "Ali-Sarwar.vcf");
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setFeedback("Contact file downloaded.");
  }

  async function shareCard() {
    try {
      if (navigator.share) {
        await navigator.share({ title: profile.name, text: profile.title, url: cardUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(cardUrl);
        setFeedback("Profile link copied!");
      } else {
        setFeedback(`Copy this link: ${cardUrl}`);
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setFeedback(`Copy this link: ${cardUrl}`);
    }
  }

  function downloadQR() {
    const canvas = qrRef.current?.querySelector("canvas");
    if (canvas) downloadFile(canvas.toDataURL("image/png"), "Ali-Sarwar-QRCode.png");
  }

  return (
    <main className="page">
      <article className="digital-card">
        <header className="cover-banner" aria-hidden="true">
          <div className="cover-decoration circle-one" />
          <div className="cover-decoration circle-two" />
        </header>
        <div className="avatar-wrapper">
          <div className="avatar">
            {profile.photo && !imageError ? (
              <img src={profile.photo} alt={profile.name} onError={() => setImageError(true)} />
            ) : <span>{profile.initials}</span>}
          </div>
        </div>
        <div className="card-body">
          <section className="profile-info">
            <h1>{profile.name}</h1>
            <p className="job-title">{profile.title}</p>
            <p className="location"><MapPin size={15} />{profile.location}</p>
          </section>
          <section className="resume-card">
            <a className="resume-link" href={profile.cv} target="_blank" rel="noopener noreferrer">
              <span className="resume-icon"><FileText size={29} /></span>
              <div className="resume-content"><h2>View My Resume</h2><p>Professional CV · PDF</p></div>
              <ArrowUpRight size={20} />
            </a>
            <a className="resume-download" href={profile.cv} download="Ali-Sarwar-CV.pdf" aria-label="Download CV" title="Download CV"><Download size={21} /></a>
          </section>
          <button type="button" className="save-contact" onClick={saveContact}><UserPlus size={21} />Save Contact</button>
          <section className="bento-grid" aria-label="Professional links">
            {links.map((link) => <LinkTile key={link.title} {...link} />)}
          </section>
          <section className="quick-actions" aria-label="Quick actions">
            <a href={`tel:${profile.contact.phone}`} className="quick-action"><Phone size={23} /><span>Call Me</span></a>
            <button type="button" className="quick-action" onClick={() => qrDialogRef.current?.showModal()} aria-haspopup="dialog"><QrCode size={23} /><span>QR Code</span></button>
            <button type="button" className="quick-action" onClick={shareCard}><Share2 size={23} /><span>Share Card</span></button>
          </section>
          <p className="feedback" role="status">{feedback}</p>
        </div>

        {/* Featured Projects dialog: keep it mounted, outside the grid. */}
        <dialog ref={projectsDialogRef} className="qr-dialog projects-dialog" aria-labelledby="projects-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
          <div className="dialog-header">
            <div className="projects-heading">
              <span className="projects-heading-icon"><CodeXml size={25} /></span>
              <div><h2 id="projects-title">Featured Projects</h2><p>Explore my live work</p></div>
            </div>
            <button type="button" className="close-button" onClick={() => projectsDialogRef.current?.close()} aria-label="Close projects"><X size={22} /></button>
          </div>
          <div className="project-list">
            {profile.projects.map((project) => (
              <a key={project.url} className="project-item" href={project.url} target="_blank" rel="noopener noreferrer">
                <span className="project-avatar" aria-hidden="true">{project.name.charAt(0)}</span>
                <div className="project-info"><h3>{project.name}</h3><p>{new URL(project.url).hostname}</p></div>
                <ArrowUpRight size={19} aria-hidden="true" />
              </a>
            ))}
          </div>
          <p className="projects-footer">Select a project to visit its live website.</p>
        </dialog>

        {/* QR dialog uses its own independent ref. */}
        <dialog ref={qrDialogRef} className="qr-dialog" aria-labelledby="qr-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
          <div className="dialog-header">
            <h2 id="qr-title">Scan to Connect</h2>
            <button type="button" className="close-button" onClick={() => qrDialogRef.current?.close()} aria-label="Close QR code"><X size={22} /></button>
          </div>
          <p>Scan this QR code to access my digital card.</p>
          <div className="qr-container" ref={qrRef}>
            <QRCodeCanvas value={cardUrl} size={1024} level="M" marginSize={4} bgColor="#ffffff" fgColor="#000000" style={{ width: "100%", height: "auto", display: "block" }} />
          </div>
          <p className="qr-name">{profile.name}</p><p className="qr-title">{profile.title}</p><p className="qr-url">{cardUrl}</p>
          <button type="button" className="qr-download" onClick={downloadQR}><Download size={19} />Download QR Code</button>
        </dialog>
      </article>
    </main>
  );
}
