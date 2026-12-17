"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { BlurInput, BlurTextarea, Field, Modal, PersonOptions, SidePanel, useConfirm } from "@/components/app/kit";
import { Button, Input, Select, Switch, Textarea } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { activeSites, now, personName, siteName, uid, useStore } from "@/lib/store/store";
import type { Task, WorkStatus } from "@/lib/store/types";

export const withStatus = (t: Task, status: WorkStatus): Task => ({ ...t, status, doneAt: status === "erledigt" ? now() : undefined });

/** New to-do – for me or for someone on the team. */
export function NewTask({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { data, save, siteId, notify } = useStore();
  const [x, setX] = useState<Task>({ id: uid(), siteId, title: "", note: "", ownerId: data.meId, status: "offen", priority: "mittel", due: "", createdBy: data.meId, createdAt: now() });
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Task>) => setX((v) => ({ ...v, ...patch }));
  const err = !x.title.trim() ? "Bitte eintippen, was zu tun ist" : "";
  const submit = () => {
    setTried(true);
    if (err) return;
    save("tasks", { ...x, title: x.title.trim(), note: x.note.trim() });
    notify(x.ownerId === data.meId ? "Aufgabe angelegt" : `Aufgabe an ${personName(data, x.ownerId) || "–"} vergeben`);
    onCreated(x.id);
  };
  return (
    <Modal
      title="Neue Aufgabe"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <span className="grow" />
          <Button type="button" variant="secondary" onClick={onClose}>
            Abbrechen
          </Button>
          <Button type="submit">Anlegen</Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Was ist zu tun?" className="span-2" error={tried ? err : ""}>
          <Input value={x.title} onChange={(e) => set({ title: e.target.value })} autoFocus />
        </Field>
        <Field label="Für wen">
          <Select value={x.ownerId} onChange={(e) => set({ ownerId: e.target.value })}>
            <PersonOptions none={false} siteId={x.siteId} keep={x.ownerId} />
          </Select>
        </Field>
        <Field label="Bis wann">
          <Input type="date" value={x.due} onChange={(e) => set({ due: e.target.value })} />
        </Field>
        <Field label="Baustelle" className="span-2">
          <Select value={x.siteId} onChange={(e) => set({ siteId: e.target.value })}>
            <option value="">Keine</option>
            {activeSites(data).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Notiz" className="span-2">
          <Textarea value={x.note} onChange={(e) => set({ note: e.target.value })} rows={2} />
        </Field>
      </div>
    </Modal>
  );
}

export function TaskPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, save, remove, notify, restore } = useStore();
  const ask = useConfirm();
  const x = data.tasks.find((y) => y.id === id);
  if (!x) return null;
  const set = (patch: Partial<Task>) => save("tasks", { ...x, ...patch });
  const drop = async () => {
    if (!(await ask({ title: "Aufgabe löschen?" }))) return;
    const before = data;
    remove("tasks", x.id);
    onClose();
    notify("Aufgabe gelöscht", { undo: () => restore(before) });
  };
  return (
    <SidePanel
      title="Aufgabe"
      sub={siteName(data, x.siteId) || "Ohne Baustelle"}
      onClose={onClose}
      footer={
        <>
          <Button variant="destructive" size="sm" leftIcon={<Trash2 size={14} />} onClick={() => void drop()}>
            Löschen
          </Button>
          <span className="grow" />
          <Button size="sm" onClick={onClose}>
            Fertig
          </Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Was ist zu tun?" className="span-2">
          <BlurInput value={x.title} onSave={(v) => (v ? set({ title: v }) : notify("Aufgabe darf nicht leer sein", { tone: "error" }))} />
        </Field>
        <label className="check-row span-2">
          <Switch checked={x.status === "erledigt"} onChange={(e) => save("tasks", withStatus(x, e.target.checked ? "erledigt" : "offen"))} /> Erledigt
        </label>
        <Field label="Für wen">
          <Select value={x.ownerId} onChange={(e) => set({ ownerId: e.target.value })}>
            <PersonOptions siteId={x.siteId} keep={x.ownerId} />
          </Select>
        </Field>
        <Field label="Bis wann">
          <Input type="date" value={x.due} onChange={(e) => set({ due: e.target.value })} />
        </Field>
        <Field label="Baustelle" className="span-2">
          <Select value={x.siteId} onChange={(e) => set({ siteId: e.target.value })}>
            <option value="">Keine</option>
            {data.sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Notiz" className="span-2">
          <BlurTextarea value={x.note} rows={4} onSave={(v) => set({ note: v })} />
        </Field>
        <p className="span-2 stamp muted">
          Von {personName(data, x.createdBy) || "–"}, {fmtDateTime(x.createdAt)}
          {x.doneAt && <> · erledigt {fmtDateTime(x.doneAt)}</>}
        </p>
      </div>
    </SidePanel>
  );
}
