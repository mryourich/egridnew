"use client";

import { Plus, Search, Trash2, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, BlurInput, BlurTextarea, Empty, Field, Modal, PageHead, Seg, SidePanel, StatusBadge, useConfirm } from "@/components/app/kit";
import { Button, Input, Switch } from "@/components/ui";
import { PositionSelect } from "@/components/app/position-select";
import { fmt, inRange, today } from "@/lib/date";
import { LEAD_POSITIONS } from "@/lib/labels";
import { siteName, uid, useStore } from "@/lib/store/store";
import type { Person } from "@/lib/store/types";
import { useQuery } from "@/lib/use-query";
import { cn } from "@/lib/utils";

type Show = "aktiv" | "inaktiv";

const nameParts = (p: Person) => {
  const [first = "", ...rest] = p.name.split(" ");
  return { first: p.firstName ?? first, last: p.lastName ?? rest.join(" ") };
};

/** Next free personnel number of the own staff (numeric) – kept in the background for exports. */
function nextNo(people: Person[]) {
  const n = Math.max(1000, ...people.map((p) => Number(p.personnelNo) || 0));
  return String(n + 1);
}

/** Team: who works here, how to reach them, where they are today. */
export function People() {
  const { data } = useStore();
  const q = useQuery();
  const [show, setShow] = useState<Show>("aktiv");
  const [term, setTerm] = useState("");
  const [creating, setCreating] = useState(false);
  const openId = q.get("person");
  const t = term.trim().toLowerCase();
  const t0 = today();

  const rows = useMemo(
    () =>
      data.people
        .filter((p) => (show === "aktiv") === p.active && (!t || [p.name, p.role, p.phone, p.company].join(" ").toLowerCase().includes(t)))
        .sort((a, b) => `${nameParts(a).last} ${nameParts(a).first}`.localeCompare(`${nameParts(b).last} ${nameParts(b).first}`, "de")),
    [data.people, show, t]
  );
  const whereToday = (id: string) => data.entries.find((e) => e.rowId === id && !e.symbol && inRange(t0, e.start, e.end));
  const awayToday = (id: string) => data.absences.find((a) => a.personId === id && inRange(t0, a.start, a.end));
  const inactive = data.people.filter((p) => !p.active).length;

  return (
    <div className="page">
      <PageHead
        title="Team"
        sub={`${data.people.filter((p) => p.active).length} Mitarbeiter`}
        actions={
          <Button leftIcon={<Plus size={15} />} onClick={() => setCreating(true)}>
            Mitarbeiter anlegen
          </Button>
        }
      />
      <div className="toolbar">
        <label className="search">
          <Search size={14} />
          <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Suchen" aria-label="Team durchsuchen" />
        </label>
        {inactive > 0 && (
          <Seg<Show>
            label="Anzeigen"
            value={show}
            onChange={setShow}
            options={[
              { value: "aktiv", label: "Aktiv" },
              { value: "inaktiv", label: `Ausgeschieden (${inactive})` }
            ]}
          />
        )}
      </div>
      <section className="panel">
        {rows.length ? (
          <div className="table-scroll">
            <table className="ui-table">
              <thead>
                <tr>
                  <th className="ui-table-head">Name</th>
                  <th className="ui-table-head">Telefon</th>
                  <th className="ui-table-head">Heute</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const job = whereToday(p.id);
                  const away = awayToday(p.id);
                  return (
                    <tr key={p.id} className={cn("ui-table-row clickable", !p.active && "done", openId === p.id && "selected")} onClick={() => q.set({ person: p.id })}>
                      <td className="ui-table-cell">
                        <span className="who">
                          <Avatar id={p.id} size={28} />
                          <span className="point-cell">
                            <strong>{p.name}</strong>
                            <small>{[p.role, p.company].filter(Boolean).join(" · ")}</small>
                          </span>
                        </span>
                      </td>
                      <td className="ui-table-cell nowrap">
                        {p.phone ? (
                          <a href={`tel:${p.phone.replace(/\s/g, "")}`} onClick={(e) => e.stopPropagation()}>
                            {p.phone}
                          </a>
                        ) : (
                          <span className="muted">–</span>
                        )}
                      </td>
                      <td className="ui-table-cell">{!p.active ? <span className="muted">–</span> : away ? <StatusBadge tone="neutral">Abwesend</StatusBadge> : job ? <span className="nowrap">{siteName(data, job.siteId)}</span> : <span className="muted">frei</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="panel-body">
            <Empty inline icon={<UserRound size={26} />} title={data.people.length ? "Niemand gefunden" : "Noch kein Mitarbeiter"} text={data.people.length ? "Suche anpassen." : "Lege dein Team an, damit du Aufgaben und Einsätze vergeben kannst."} />
          </div>
        )}
      </section>
      {creating && <NewPerson onClose={() => setCreating(false)} onCreated={(id) => (setCreating(false), q.set({ person: id }))} />}
      {openId && <PersonPanel id={openId} onClose={() => q.set({ person: null })} />}
    </div>
  );
}

function NewPerson({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { data, save, notify } = useStore();
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [role, setRole] = useState("Monteur");
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false);
  const err = !first.trim() || !last.trim() ? "Vor- und Nachname eingeben" : "";
  const submit = () => {
    setTried(true);
    if (err) return;
    const id = uid();
    const name = `${first.trim()} ${last.trim()}`;
    save("people", { id, name, firstName: first.trim(), lastName: last.trim(), personnelNo: nextNo(data.people), role, lead: LEAD_POSITIONS.includes(role), phone: phone.trim(), active: true, employment: "vollzeit", company: "", entryDate: today(), qualifications: [] });
    notify(`${name} angelegt`);
    onCreated(id);
  };
  return (
    <Modal
      title="Mitarbeiter anlegen"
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
        <Field label="Vorname" error={tried ? err : ""}>
          <Input value={first} onChange={(ev) => setFirst(ev.target.value)} autoFocus />
        </Field>
        <Field label="Nachname">
          <Input value={last} onChange={(ev) => setLast(ev.target.value)} />
        </Field>
        <Field label="Funktion">
          <PositionSelect value={role} onChange={setRole} />
        </Field>
        <Field label="Telefon">
          <Input type="tel" value={phone} onChange={(ev) => setPhone(ev.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

function PersonPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, save, remove, notify, restore } = useStore();
  const ask = useConfirm();
  const p = data.people.find((x) => x.id === id);
  if (!p) return null;
  const set = (patch: Partial<Person>) => save("people", { ...p, ...patch });
  const { first, last } = nameParts(p);
  const setName = (f: string, l: string) => {
    if (!f || !l) return notify("Vor- und Nachname dürfen nicht leer sein", { tone: "error" });
    set({ firstName: f, lastName: l, name: `${f} ${l}` });
  };
  const drop = async () => {
    if (p.id === data.meId) return notify("Der angemeldete Benutzer kann nicht gelöscht werden.", { tone: "error" });
    if (!(await ask({ title: `${p.name} löschen?`, text: "Zuweisungen werden entfernt, Einsätze im Kalender gelöscht. Wer ausgeschieden ist, besser auf „nicht aktiv“ stellen." }))) return;
    const before = data;
    remove("people", p.id);
    onClose();
    notify(`${p.name} gelöscht`, { undo: () => restore(before) });
  };
  const t0 = today();
  const next = data.entries
    .filter((e) => e.rowId === p.id && !e.symbol && e.end >= t0)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 4);
  return (
    <SidePanel
      title={p.name}
      sub={p.role}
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
        <Field label="Vorname">
          <BlurInput value={first} onSave={(v) => setName(v, last)} />
        </Field>
        <Field label="Nachname">
          <BlurInput value={last} onSave={(v) => setName(first, v)} />
        </Field>
        <Field label="Funktion">
          <PositionSelect value={p.role} onChange={(v) => set({ role: v, ...(LEAD_POSITIONS.includes(v) ? { lead: true } : {}) })} />
        </Field>
        <Field label="Telefon">
          <BlurInput value={p.phone} type="tel" onSave={(v) => set({ phone: v })} />
        </Field>
        <Field label="E-Mail" className="span-2" hint="Für die Anmeldung in VYSNER">
          <BlurInput value={p.email ?? ""} type="email" onSave={(v) => set({ email: v })} />
        </Field>
        <Field label="Fremdfirma" className="span-2" hint="Nur bei Leiharbeitern oder Subunternehmern">
          <BlurInput value={p.company ?? ""} onSave={(v) => set({ company: v })} />
        </Field>
        <label className="check-row span-2">
          <Switch checked={!!p.lead} onChange={(e) => set({ lead: e.target.checked })} /> Chef / Bauleitung – sieht alles, darf Berichte freigeben
        </label>
        <label className="check-row span-2">
          <Switch checked={p.active} disabled={p.id === data.meId} onChange={(e) => set({ active: e.target.checked })} /> Aktiv
        </label>
        <div className="field span-2">
          <span>Nächste Einsätze</span>
          {next.length ? (
            <ul className="plain-list">
              {next.map((e) => (
                <li key={e.id}>
                  {siteName(data, e.siteId)} · {fmt(e.start)}
                  {e.end !== e.start && ` – ${fmt(e.end)}`}
                </li>
              ))}
            </ul>
          ) : (
            <small className="muted">Nicht eingeplant</small>
          )}
        </div>
        <Field label="Notiz" className="span-2">
          <BlurTextarea value={p.note ?? ""} rows={3} onSave={(v) => set({ note: v })} />
        </Field>
      </div>
    </SidePanel>
  );
}
