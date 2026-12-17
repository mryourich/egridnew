"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const TABS = [
  { key: "baustellen", label: "Baustellen", img: "/landing/app-baustellen.jpg", url: "vysner.com/baustellen", text: "Alle Baustellen auf einen Blick – mit Fortschritt, offenen Mängeln und wer heute wo ist." },
  { key: "aufgaben", label: "Aufgaben", img: "/landing/app-aufgaben.jpg", url: "vysner.com/aufgaben", text: "Nach Bereichen gegliedert, abhaken mit einem Klick, Fotos direkt dazu." },
  { key: "kalender", label: "Kalender", img: "/landing/app-kalender.jpg", url: "vysner.com/kalender", text: "Leute auf die Baustelle ziehen. Urlaub und Krankenstand gleich daneben." },
  { key: "bericht", label: "Berichte", img: "/landing/app-bericht.jpg", url: "vysner.com/berichte", text: "Regieschein und Bautagesbericht ausfüllen, unterschreiben, fertig als PDF." },
  { key: "material", label: "Material", img: "/landing/app-material.jpg", url: "vysner.com/material", text: "Was fehlt, steht oben. Bestellt, geliefert – mit einem Tipp erledigt." }
] as const;

/** The app in a browser frame – switch between the main areas. Rotates by itself until touched. */
export function Showcase() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % TABS.length), 5200);
    return () => clearInterval(t);
  }, [auto]);
  const tab = TABS[i];
  return (
    <div className="sc">
      <div className="sc-tabs" role="tablist" aria-label="Bereiche der App">
        {TABS.map((t, k) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={k === i ? "on" : ""}
            onClick={() => {
              setI(k);
              setAuto(false);
            }}
          >
            {t.label}
            {k === i && auto && <i className="sc-progress" key={`p${i}`} />}
          </button>
        ))}
      </div>
      <p className="sc-text" aria-live="polite">
        {tab.text}
      </p>
      <div className="frame sc-frame">
        <div className="frame-bar">
          <span />
          <span />
          <span />
          <em>{tab.url}</em>
        </div>
        <div className="sc-stage">
          {TABS.map((t, k) => (
            <Image key={t.key} src={t.img} alt={`VYSNER – ${t.label}`} width={2880} height={1800} sizes="(max-width: 1100px) 100vw, 1100px" className={k === i ? "on" : ""} />
          ))}
        </div>
      </div>
    </div>
  );
}
