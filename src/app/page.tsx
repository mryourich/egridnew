/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarRange, Camera, Check, ClipboardList, FileSignature, FolderOpen, HardHat, Package, ScanLine, ShieldCheck, Smartphone, Sun, Users } from "lucide-react";
import { LogoAnim } from "./_landing/logo-anim";
import { Reveal } from "./_landing/reveal";
import { Showcase } from "./_landing/showcase";
import "./landing.css";

export const metadata: Metadata = {
  title: { absolute: "VYSNER – Die Baustelle im Griff. Einfach für Handwerk und Bau." },
  description: "Die einfache Baustellen-App für kleine und mittlere Betriebe: Aufgaben und Mängel mit Fotos, Einsatzplanung, Berichte mit Unterschrift, Dokumente und Material – am PC und am Handy."
};

const trades = ["Installateure", "Haustechnik", "Elektrotechnik", "Lüftung & Klima", "Baumeister", "Trockenbau", "Fliesenleger", "Maler", "Dachdecker", "Industriemontage"];

const faq = [
  { q: "Muss ich etwas installieren?", a: "Nein. VYSNER läuft im Browser – am PC im Büro, am Tablet und am Handy. Einfach öffnen und loslegen." },
  { q: "Brauchen meine Monteure eine Schulung?", a: "Kaum. Sie sehen nur „Heute“: wo sie arbeiten, was zu tun ist. Abhaken, Foto machen, fertig." },
  { q: "Was kosten die Monteure?", a: "Nichts. Bezahlt werden nur die Zugänge für Chef, Bauleitung und Büro – nie die Leute auf der Baustelle." },
  { q: "Kann ich es vorher ausprobieren?", a: "Ja. Die Demo zeigt einen Beispielbetrieb mit vier Baustellen – ohne Anmeldung. Oder du startest leer mit deinen eigenen Daten." }
];

export default function Landing() {
  return (
    <div className="lp">
      <Reveal />

      <header className="nav">
        <div className="wrap nav-in">
          <Link href="/" className="nav-logo" aria-label="VYSNER – Startseite">
            <img src="/brand/vysner-mark.webp" alt="" width={40} height={23} />
            <img src="/brand/vysner-word-white.webp" alt="VYSNER" width={92} height={10} className="nav-word" />
          </Link>
          <nav className="nav-links" aria-label="Seitenbereiche">
            <a href="#funktionen">Funktionen</a>
            <a href="#app">Die App</a>
            <a href="#ablauf">So geht’s</a>
            <a href="#preis">Preis</a>
          </nav>
          <span className="grow" />
          <Link href="/uebersicht" className="btn btn-ghost">
            Anmelden
          </Link>
          <Link href="/demo" className="btn btn-primary hide-sm">
            Demo starten
          </Link>
        </div>
      </header>

      {/* ------------------------------------------------------------ Hero */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="orb orb-a" />
          <span className="orb orb-b" />
          <span className="grid-lines" />
        </div>
        <div className="wrap hero-in">
          <LogoAnim size={250} className="hero-logo" />
          <p className="pill hero-step s1">
            <span className="pill-dot" /> Für Handwerk & Bau · Österreich und Deutschland
          </p>
          <h1 className="hero-step s2">
            Die Baustelle im Griff.
            <br />
            <span className="grad">Ohne Zettelwirtschaft.</span>
          </h1>
          <p className="hero-sub hero-step s3">Aufgaben, Mängel, Einsätze, Berichte und Material – an einem Ort. So einfach, dass es auch am Handy auf der Baustelle Spaß macht.</p>
          <div className="cta hero-step s4">
            <Link href="/demo" className="btn btn-primary btn-lg">
              Kostenlos ausprobieren <ArrowRight size={18} />
            </Link>
            <Link href="/demo?start=leer" className="btn btn-glass btn-lg">
              Leer starten
            </Link>
          </div>
          <ul className="hero-facts hero-step s4">
            <li>
              <Check size={15} /> Keine Installation
            </li>
            <li>
              <Check size={15} /> PC, Tablet & Handy
            </li>
            <li>
              <Check size={15} /> Monteure gratis
            </li>
          </ul>
        </div>
        <div className="wrap hero-shot-wrap">
          <div className="frame hero-shot">
            <div className="frame-bar">
              <span />
              <span />
              <span />
              <em>vysner.com/baustellen</em>
            </div>
            <Image src="/landing/app-baustellen.jpg" alt="VYSNER – alle Baustellen auf einen Blick" width={2880} height={1800} priority sizes="(max-width: 1200px) 100vw, 1160px" />
          </div>
          <figure className="phone hero-phone" aria-hidden="true">
            <Image src="/landing/phone-heute.jpg" alt="" width={780} height={1688} sizes="220px" priority />
          </figure>
        </div>
      </section>

      {/* ------------------------------------------------------------ Trades marquee */}
      <section className="marquee" aria-label="Gemacht für">
        <div className="marquee-track">
          {[...trades, ...trades].map((t, i) => (
            <span key={i} aria-hidden={i >= trades.length}>
              <HardHat size={16} /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Bento */}
      <section id="funktionen" className="section">
        <div className="wrap">
          <div className="head" data-reveal>
            <span className="kicker">Funktionen</span>
            <h2>Alles, was die Baustelle braucht. Nichts, was nervt.</h2>
            <p>Acht Bereiche statt dreißig Menüs. Jeder sieht genau das, was er braucht.</p>
          </div>

          <div className="bento">
            <article className="tile tile-heute" data-reveal>
              <div className="tile-text">
                <span className="tile-icon">
                  <Sun size={20} />
                </span>
                <h3>Heute</h3>
                <p>Morgens aufs Handy schauen und wissen, wohin. Mit Navigation zur Baustelle, eigenen Aufgaben und einem Anruf beim Bauleiter.</p>
              </div>
              <figure className="phone tile-phone">
                <Image src="/landing/phone-heute.jpg" alt="Heute am Handy" width={780} height={1688} sizes="240px" />
              </figure>
            </article>

            <article className="tile tile-wide" data-reveal>
              <div className="tile-text">
                <span className="tile-icon">
                  <ClipboardList size={20} />
                </span>
                <h3>Aufgaben & Mängel</h3>
                <p>Nach Bereichen gegliedert, abhaken mit einem Klick. Aus jedem Punkt wird bei Bedarf ein Mangel – mit Foto, Frist und Zuständigem.</p>
              </div>
              <div className="tile-shot">
                <Image src="/landing/app-aufgaben.jpg" alt="Aufgaben nach Bereichen" width={2880} height={1800} sizes="(max-width: 900px) 100vw, 640px" />
              </div>
            </article>

            <article className="tile" data-reveal>
              <span className="tile-icon">
                <CalendarRange size={20} />
              </span>
              <h3>Kalender</h3>
              <p>Wer arbeitet wann wo – per Ziehen geplant. Urlaub und Krankenstand gleich sichtbar.</p>
              <div className="tile-crop">
                <Image src="/landing/app-kalender.jpg" alt="Einsatzplanung im Kalender" width={2880} height={1800} sizes="420px" />
              </div>
            </article>

            <article className="tile" data-reveal>
              <span className="tile-icon">
                <FileSignature size={20} />
              </span>
              <h3>Berichte mit Unterschrift</h3>
              <p>Regieschein und Bautagesbericht direkt vor Ort – unterschreiben lassen, Chef gibt frei, PDF ist fertig.</p>
              <div className="tile-crop">
                <Image src="/landing/app-bericht.jpg" alt="Regieschein ausfüllen" width={2880} height={1800} sizes="420px" />
              </div>
            </article>

            <article className="tile" data-reveal>
              <span className="tile-icon">
                <Package size={20} />
              </span>
              <h3>Material</h3>
              <p>Barcode scannen, Menge tippen – Bestand stimmt. Was nachbestellt werden muss, steht ganz oben.</p>
              <div className="tile-crop">
                <Image src="/landing/app-material.jpg" alt="Material mit Nachbestellliste" width={2880} height={1800} sizes="420px" />
              </div>
            </article>

            <article className="tile tile-mini" data-reveal>
              <span className="tile-icon">
                <FolderOpen size={20} />
              </span>
              <h3>Dokumente</h3>
              <p>Pläne, Fotos und Nachweise je Baustelle. Freigegebene Berichte landen automatisch im Ordner.</p>
            </article>
            <article className="tile tile-mini" data-reveal>
              <span className="tile-icon">
                <Users size={20} />
              </span>
              <h3>Team</h3>
              <p>Name, Funktion, Telefon – fertig. Leiharbeiter und Subunternehmer mit ihrer Firma.</p>
            </article>
            <article className="tile tile-banner" data-reveal>
              <span className="tile-icon">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h3>Jeder sieht genau seins.</h3>
                <p>Der Chef sieht alles. Monteure sehen nur ihre Baustellen und ihre Aufgaben – kein Durcheinander, keine falschen Knöpfe.</p>
              </div>
              <Link href="/demo" className="btn btn-white">
                Ausprobieren <ArrowRight size={16} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Showcase */}
      <section id="app" className="section section-dark">
        <div className="hero-bg soft" aria-hidden="true">
          <span className="orb orb-a" />
        </div>
        <div className="wrap">
          <div className="head light" data-reveal>
            <span className="kicker">Die App</span>
            <h2>Aufgeräumt. Wie ein gutes Werkzeug.</h2>
            <p>Klare Seiten, große Knöpfe, keine Spielereien. Klick dich durch:</p>
          </div>
          <div data-reveal>
            <Showcase />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Office & site */}
      <section className="section">
        <div className="wrap split">
          <div className="split-phones" data-reveal>
            <figure className="phone p1">
              <Image src="/landing/phone-aufgaben.jpg" alt="Aufgaben am Handy" width={780} height={1688} sizes="240px" />
            </figure>
            <figure className="phone p2">
              <Image src="/landing/phone-material.jpg" alt="Material am Handy" width={780} height={1688} sizes="240px" />
            </figure>
          </div>
          <div className="split-text" data-reveal>
            <span className="kicker">Büro & Baustelle</span>
            <h2>Im Büro geplant. Auf der Baustelle erledigt.</h2>
            <p>Was der Monteur abhakt, fotografiert oder scannt, sieht das Büro sofort – mit Name und Uhrzeit. Kein Nachtelefonieren, keine Zettel im Auto.</p>
            <ul className="checks">
              <li>
                <Smartphone size={18} /> Gleiche App am PC, Tablet und Handy
              </li>
              <li>
                <Camera size={18} /> Fotos direkt mit der Handykamera
              </li>
              <li>
                <ScanLine size={18} /> Barcodes scannen statt suchen
              </li>
              <li>
                <ShieldCheck size={18} /> Jede Änderung mit Person und Zeit
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Numbers */}
      <section className="stats-band">
        <div className="wrap stats">
          <div data-reveal>
            <strong>8</strong>
            <span>Bereiche – mehr braucht es nicht</span>
          </div>
          <div data-reveal>
            <strong>0 €</strong>
            <span>für Monteure, Lehrlinge und Externe</span>
          </div>
          <div data-reveal>
            <strong>1 h</strong>
            <span>bis der Betrieb startklar ist</span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Steps */}
      <section id="ablauf" className="section">
        <div className="wrap">
          <div className="head" data-reveal>
            <span className="kicker">So geht’s</span>
            <h2>In drei Schritten startklar.</h2>
          </div>
          <ol className="steps">
            <li data-reveal>
              <span className="step-no">1</span>
              <h3>Team anlegen</h3>
              <p>Name, Funktion und Telefon. Wer Chef oder Bauleiter ist, sieht alles.</p>
            </li>
            <li data-reveal>
              <span className="step-no">2</span>
              <h3>Baustellen anlegen</h3>
              <p>Name, Adresse, Bauleitung und Team. Dann die Aufgaben nach Bereichen.</p>
            </li>
            <li data-reveal>
              <span className="step-no">3</span>
              <h3>Einplanen & loslegen</h3>
              <p>Im Kalender die Leute auf die Baustellen ziehen. Ab jetzt wird abgehakt, fotografiert und gescannt.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ Price */}
      <section id="preis" className="section section-tint">
        <div className="wrap price">
          <div className="split-text" data-reveal>
            <span className="kicker">Preis</span>
            <h2>Ein Fixpreis für die Firma. Monteure gratis.</h2>
            <p>Bezahlt werden die Zugänge für Chef, Bauleitung und Büro – nie die Leute auf der Baustelle. Keine Einrichtungsgebühr, keine versteckten Module.</p>
          </div>
          <div className="price-card" data-reveal>
            <span className="price-badge">Alles inklusive</span>
            <h3>Firmenlizenz</h3>
            <p className="price-sub">Fixpreis pro Monat · Preis auf Anfrage</p>
            <ul className="checks">
              <li>
                <Check size={18} /> Alle acht Bereiche
              </li>
              <li>
                <Check size={18} /> Monteure, Lehrlinge und Externe unbegrenzt
              </li>
              <li>
                <Check size={18} /> PC, Tablet und Handy
              </li>
              <li>
                <Check size={18} /> Berichte als PDF mit Unterschrift
              </li>
            </ul>
            <Link href="/demo" className="btn btn-primary btn-lg btn-block">
              Kostenlos ausprobieren <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ FAQ */}
      <section className="section">
        <div className="wrap faq-wrap">
          <div className="head" data-reveal>
            <span className="kicker">Fragen</span>
            <h2>Kurz beantwortet.</h2>
          </div>
          <div className="faq" data-reveal>
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Final */}
      <section className="final">
        <div className="hero-bg" aria-hidden="true">
          <span className="orb orb-a" />
          <span className="orb orb-b" />
        </div>
        <div className="wrap final-in" data-reveal>
          <LogoAnim size={120} word={false} loop className="final-logo" />
          <h2>Probier’s aus. In zwei Minuten weißt du, ob’s passt.</h2>
          <p>Beispielbetrieb mit vier Baustellen. Nichts installieren, nichts anmelden.</p>
          <div className="cta">
            <Link href="/demo" className="btn btn-white btn-lg">
              Demo starten <ArrowRight size={18} />
            </Link>
            <Link href="/demo?start=leer" className="btn btn-glass btn-lg">
              Leer starten
            </Link>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-in">
          <span className="nav-logo">
            <img src="/brand/vysner-mark.webp" alt="" width={32} height={18} />
            <img src="/brand/vysner-word-white.webp" alt="VYSNER" width={80} height={9} className="nav-word" />
          </span>
          <span className="muted">Die einfache Baustellen-App für Handwerk und Bau</span>
          <span className="grow" />
          <Link href="/demo">Demo</Link>
          <Link href="/uebersicht">Anmelden</Link>
          <span className="muted">© {new Date().getFullYear()} VYSNER</span>
        </div>
      </footer>
    </div>
  );
}
