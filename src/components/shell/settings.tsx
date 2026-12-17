"use client";

import { Download, RotateCcw, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { BlurInput, Field, Modal, useConfirm } from "@/components/app/kit";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import { DATA_VERSION } from "@/lib/store/seed";
import { useStore } from "@/lib/store/store";
import type { Data } from "@/lib/store/types";

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState("firma");
  return (
    <Modal size="wide" title="Einstellungen" description="Firmendaten und Sicherung" onClose={onClose}>
      <Tabs defaultValue="firma" value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="firma">Firma</TabsTrigger>
          <TabsTrigger value="daten">Sicherung</TabsTrigger>
        </TabsList>
        <div style={{ marginTop: 16 }}>
          <TabsContent value="firma">
            <Company />
          </TabsContent>
          <TabsContent value="daten">
            <DataTab onDone={onClose} />
          </TabsContent>
        </div>
      </Tabs>
    </Modal>
  );
}

function Company() {
  const { data, restore } = useStore();
  const w = data.workspace;
  const set = (patch: Partial<Data["workspace"]>) => restore({ ...data, workspace: { ...data.workspace, ...patch } });
  return (
    <div className="form-grid">
      <p className="span-2 muted">Diese Angaben stehen auf den Berichten.</p>
      <Field label="Firmenwortlaut" className="span-2">
        <BlurInput value={w.name} onSave={(v) => v && set({ name: v })} />
      </Field>
      <Field label="Rechtsform" hint="z. B. GmbH, OG, KG, e.U.">
        <BlurInput value={w.legalForm ?? ""} onSave={(v) => set({ legalForm: v })} />
      </Field>
      <Field label="Sitz">
        <BlurInput value={w.seat ?? ""} onSave={(v) => set({ seat: v })} placeholder="z. B. Linz" />
      </Field>
      <Field label="Firmenbuchnummer">
        <BlurInput value={w.fbNo ?? ""} onSave={(v) => set({ fbNo: v })} placeholder="FN 123456 a" />
      </Field>
      <Field label="Firmenbuchgericht">
        <BlurInput value={w.fbCourt ?? ""} onSave={(v) => set({ fbCourt: v })} placeholder="Landesgericht Linz" />
      </Field>
      <Field label="UID-Nummer">
        <BlurInput value={w.uid ?? ""} className="mono" onSave={(v) => set({ uid: v.replace(/\s/g, "").toUpperCase() })} placeholder="ATU12345678" />
      </Field>
      <Field label="Adresse">
        <BlurInput value={w.address} onSave={(v) => set({ address: v })} placeholder="Straße, PLZ Ort" />
      </Field>
      <Field label="Telefon">
        <BlurInput value={w.phone ?? ""} type="tel" onSave={(v) => set({ phone: v })} />
      </Field>
      <Field label="E-Mail">
        <BlurInput value={w.email ?? ""} type="email" onSave={(v) => set({ email: v })} />
      </Field>
      <Field label="Website" className="span-2">
        <BlurInput value={w.web ?? ""} onSave={(v) => set({ web: v })} />
      </Field>
    </div>
  );
}

function DataTab({ onDone }: { onDone: () => void }) {
  const { data, reset, restore, notify } = useStore();
  const ask = useConfirm();
  const file = useRef<HTMLInputElement>(null);
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `vysner-baustelle-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };
  const importJson = async (f: File | undefined) => {
    if (!f) return;
    try {
      const d = JSON.parse(await f.text()) as Data;
      if (d.version !== DATA_VERSION || !Array.isArray(d.sites) || !Array.isArray(d.people)) throw new Error();
      if (!(await ask({ title: "Sicherung einspielen?", text: "Die aktuellen Daten auf diesem Gerät werden ersetzt.", confirm: "Einspielen" }))) return;
      restore({ ...d, demo: undefined });
      notify("Sicherung eingespielt");
      onDone();
    } catch {
      notify("Die Datei ist keine gültige VYSNER-Sicherung.", { tone: "error" });
    }
  };
  return (
    <div className="settings-data">
      <p className="muted" style={{ marginBottom: 16 }}>
        Alle Daten werden in diesem Browser gespeichert (Fotos und Dateien in IndexedDB). Eine Sicherung als Datei schützt vor Verlust beim Löschen der Browserdaten.
      </p>
      <div className="list-rows panel">
        <div>
          <span className="title">
            <strong>Sicherung herunterladen</strong>
            <br />
            <small className="muted">Alle Baustellen, Aufgaben, Termine, Berichte und Material als Datei</small>
          </span>
          <Button variant="secondary" size="sm" leftIcon={<Download size={14} />} onClick={exportJson}>
            Herunterladen
          </Button>
        </div>
        <div>
          <span className="title">
            <strong>Sicherung einspielen</strong>
            <br />
            <small className="muted">Ersetzt die Daten auf diesem Gerät</small>
          </span>
          <Button variant="secondary" size="sm" leftIcon={<Upload size={14} />} onClick={() => file.current?.click()}>
            Datei wählen
          </Button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => (void importJson(e.target.files?.[0]), (e.target.value = ""))} />
        </div>
        <div>
          <span className="title">
            <strong>Beispielbetrieb laden</strong>
            <br />
            <small className="muted">Vier Baustellen zum Ausprobieren</small>
          </span>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw size={14} />}
            onClick={async () => {
              if (await ask({ title: "Beispielbetrieb laden?", text: "Die aktuellen Daten werden ersetzt.", confirm: "Laden" })) (reset("demo"), notify("Beispielbetrieb geladen"), onDone());
            }}
          >
            Laden
          </Button>
        </div>
        <div>
          <span className="title">
            <strong>Leer starten</strong>
            <br />
            <small className="muted">Löscht alle Daten auf diesem Gerät</small>
          </span>
          <Button
            variant="destructive"
            size="sm"
            leftIcon={<Trash2 size={14} />}
            onClick={async () => {
              if (await ask({ title: "Alle Daten löschen?", confirm: "Alles löschen" })) (reset("empty"), notify("Alle Daten gelöscht"), onDone());
            }}
          >
            Alles löschen
          </Button>
        </div>
      </div>
    </div>
  );
}
