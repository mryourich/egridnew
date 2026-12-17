"use client";

import { Plus, StickyNote, X } from "lucide-react";
import { useState } from "react";
import { IconButton, Input } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { now, personName, uid, useStore } from "@/lib/store/store";

/** Short notes – for a site (everyone on it sees them) or, without site, just for me. */
export function NotesBlock({ siteId, title = "Notizen" }: { siteId: string; title?: string }) {
  const { data, save, remove, notify, restore } = useStore();
  const [text, setText] = useState("");
  const me = data.meId;
  const notes = data.notes.filter((n) => n.siteId === siteId && (siteId || n.createdBy === me)).sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt));
  const add = () => {
    const v = text.trim();
    if (!v) return;
    save("notes", { id: uid(), siteId, text: v, color: siteId ? "yellow" : "grey", order: Math.min(0, ...data.notes.map((n) => n.order)) - 1, createdBy: me, createdAt: now() });
    setText("");
  };
  const drop = (id: string) => {
    const before = data;
    remove("notes", id);
    notify("Notiz gelöscht", { undo: () => restore(before) });
  };
  return (
    <section className="panel">
      <div className="panel-head">
        <StickyNote size={15} className="muted" />
        <h3>{title}</h3>
      </div>
      {notes.length > 0 && (
        <div className="list-rows note-rows">
          {notes.map((n) => (
            <div key={n.id}>
              <span className="title">
                {n.text}
                <small className="muted">
                  {personName(data, n.createdBy).split(" ")[0] || "–"} · {fmtDateTime(n.updatedAt ?? n.createdAt)}
                </small>
              </span>
              <IconButton label="Notiz löschen" size="sm" variant="ghost" onClick={() => drop(n.id)}>
                <X size={13} />
              </IconButton>
            </div>
          ))}
        </div>
      )}
      <form
        className="quick-add"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <Plus size={15} className="muted" />
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={siteId ? "Notiz für alle auf der Baustelle – Enter speichert" : "Notiz für mich – Enter speichert"} aria-label="Neue Notiz" />
      </form>
    </section>
  );
}
