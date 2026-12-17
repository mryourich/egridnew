"use client";

import { CalendarRange, CheckSquare, ClipboardList, HardHat, MapPin, Navigation, Phone, Plus, Send } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Due, PageHead, Who } from "@/components/app/kit";
import { Button, Checkbox, Input } from "@/components/ui";
import { fmt, inRange, today, weekdayLong } from "@/lib/date";
import { defectOpen } from "@/lib/labels";
import { personName, siteName, uid, useStore, now } from "@/lib/store/store";
import type { Task } from "@/lib/store/types";
import { useQuery } from "@/lib/use-query";
import { NewTask, TaskPanel, withStatus } from "@/modules/aufgaben/task-dialogs";
import { ABSENCE } from "@/modules/kalender/plan-kit";
import { NotesBlock } from "@/modules/notizen/notes-block";
import { mapsUrl } from "@/modules/service/model";

const byDue = (a: { due: string }, b: { due: string }) => (a.due || "9999").localeCompare(b.due || "9999");

/** Heute: where I work, what I have to do, what I gave to others – one page for the day. */
export function Today() {
  const { data, save, setSiteId } = useStore();
  const q = useQuery();
  const [creating, setCreating] = useState(false);
  const [quick, setQuick] = useState("");
  const quickRef = useRef<HTMLInputElement>(null);
  const t = today();
  const me = data.meId;
  const first = personName(data, me).split(" ")[0];

  const away = data.absences.find((a) => a.personId === me && inRange(t, a.start, a.end));
  const jobs = data.entries.filter((e) => e.rowId === me && !e.symbol && inRange(t, e.start, e.end));
  const mine = data.tasks.filter((x) => x.ownerId === me && x.status !== "erledigt").sort(byDue);
  const given = data.tasks.filter((x) => x.createdBy === me && x.ownerId !== me && x.status !== "erledigt").sort(byDue);
  const points = data.points.filter((p) => p.type === "punkt" && p.status !== "erledigt" && p.assigneeIds.includes(me)).sort(byDue);
  const defects = data.defects.filter((d) => defectOpen(d.status) && d.ownerId === me).sort(byDue);
  const done = (x: Task, v: boolean) => save("tasks", withStatus(x, v ? "erledigt" : "offen"));
  const addQuick = () => {
    const title = quick.trim();
    if (!title) return;
    save("tasks", { id: uid(), siteId: "", title, note: "", ownerId: me, status: "offen", priority: "mittel", due: "", createdBy: me, createdAt: now() });
    setQuick("");
    quickRef.current?.focus();
  };

  return (
    <div className="page today-page">
      <PageHead
        title={first ? `Hallo ${first}` : "Heute"}
        sub={`${weekdayLong(t)}, ${fmt(t)}`}
        actions={
          <Button leftIcon={<Plus size={15} />} onClick={() => setCreating(true)}>
            Aufgabe
          </Button>
        }
      />

      <section className="panel">
        <div className="panel-head">
          <CalendarRange size={15} className="muted" />
          <h3>Heute im Einsatz</h3>
          <span className="grow" />
          <Link href="/kalender" className="more">
            Kalender
          </Link>
        </div>
        {away ? (
          <p className="panel-body">
            <strong>{ABSENCE[away.type].label}</strong> {away.note && <span className="muted">· {away.note}</span>}
          </p>
        ) : jobs.length ? (
          <div className="list-rows">
            {jobs.map((e) => {
              const s = data.sites.find((x) => x.id === e.siteId);
              const lead = s && data.people.find((p) => p.id === s.managerId && p.id !== me);
              return (
                <div key={e.id} className="job-row">
                  <span className="swatch" style={{ background: e.color }} />
                  <span className="title">
                    <strong>{s?.name ?? siteName(data, e.siteId) ?? "–"}</strong>
                    {e.title && <span className="muted"> · {e.title}</span>}
                    {s?.address && (
                      <small className="muted job-addr">
                        <MapPin size={12} /> {s.address}
                      </small>
                    )}
                  </span>
                  {s?.address && (
                    <a className="ui-button ui-button-secondary ui-button-size-default" href={mapsUrl(s.address)} target="_blank" rel="noreferrer">
                      <Navigation size={15} /> Hinfahren
                    </a>
                  )}
                  {lead?.phone && (
                    <a className="ui-button ui-button-secondary ui-button-size-default" href={`tel:${lead.phone.replace(/\s/g, "")}`} title={`${lead.name} anrufen`} aria-label={`${lead.name} anrufen`}>
                      <Phone size={15} />
                    </a>
                  )}
                  {s && (
                    <Link className="ui-button ui-button-default ui-button-size-default" href="/uebersicht" onClick={() => setSiteId(s.id)}>
                      <HardHat size={15} /> Baustelle
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="panel-body muted">Heute bist du keiner Baustelle zugeteilt.</p>
        )}
      </section>

      <div className="report-grid">
        <section className="panel">
          <div className="panel-head">
            <CheckSquare size={15} className="muted" />
            <h3>Meine Aufgaben</h3>
            <span className="muted">{mine.length || ""}</span>
          </div>
          {mine.length ? (
            <div className="list-rows">
              {mine.map((x) => (
                <div key={x.id}>
                  <Checkbox checked={false} aria-label={`${x.title} erledigt`} onChange={(e) => done(x, e.target.checked)} />
                  <button type="button" className="title link-plain" onClick={() => q.set({ aufgabe: x.id })}>
                    {x.title}
                    {x.siteId && <small className="muted"> · {siteName(data, x.siteId)}</small>}
                  </button>
                  <Due due={x.due} />
                </div>
              ))}
            </div>
          ) : (
            <p className="panel-body muted">Alles erledigt.</p>
          )}
          <form
            className="quick-add"
            onSubmit={(e) => {
              e.preventDefault();
              addQuick();
            }}
          >
            <Plus size={15} className="muted" />
            <Input ref={quickRef} value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Neue Aufgabe für mich – Enter speichert" aria-label="Neue Aufgabe" />
          </form>
        </section>

        <section className="panel">
          <div className="panel-head">
            <ClipboardList size={15} className="muted" />
            <h3>Auf der Baustelle</h3>
            <span className="muted">{points.length + defects.length || ""}</span>
            <span className="grow" />
            <Link href="/openpoints" className="more">
              Alle Aufgaben
            </Link>
          </div>
          {points.length + defects.length ? (
            <div className="list-rows">
              {defects.map((d) => (
                <Link key={d.id} href={`/openpoints?ansicht=maengel&mangel=${d.id}`} onClick={() => setSiteId(d.siteId)}>
                  <span className="tag-mangel">Mangel</span>
                  <span className="title">
                    {d.title}
                    <small className="muted"> · {siteName(data, d.siteId)}</small>
                  </span>
                  <Due due={d.due} />
                </Link>
              ))}
              {points.map((p) => (
                <Link key={p.id} href={`/openpoints?punkt=${p.id}`} onClick={() => setSiteId(p.siteId)}>
                  <span className="title">
                    {p.title}
                    <small className="muted"> · {siteName(data, p.siteId)}</small>
                  </span>
                  <Due due={p.due} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="panel-body muted">Dir ist auf keiner Baustelle etwas zugeteilt.</p>
          )}
        </section>

        {given.length > 0 && (
          <section className="panel">
            <div className="panel-head">
              <Send size={15} className="muted" />
              <h3>An andere vergeben</h3>
              <span className="muted">{given.length}</span>
            </div>
            <div className="list-rows">
              {given.map((x) => (
                <button type="button" key={x.id} onClick={() => q.set({ aufgabe: x.id })}>
                  <span className="title">{x.title}</span>
                  <Who id={x.ownerId} />
                  <Due due={x.due} />
                </button>
              ))}
            </div>
          </section>
        )}

        <NotesBlock siteId="" title="Meine Notizen" />
      </div>

      {creating && <NewTask onClose={() => setCreating(false)} onCreated={() => setCreating(false)} />}
      {q.get("aufgabe") && <TaskPanel id={q.get("aufgabe")!} onClose={() => q.set({ aufgabe: null })} />}
    </div>
  );
}
