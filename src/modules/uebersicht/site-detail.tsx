"use client";

import { Archive, ArchiveRestore, ArrowRight, CalendarRange, ClipboardList, ClipboardPen, FileText, FolderOpen, HardHat, Package, Pencil, Trash2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Due, Empty, PageHead, Prio, StatusBadge, useConfirm, Who } from "@/components/app/kit";
import { Button, IconButton } from "@/components/ui";
import { fmt, today } from "@/lib/date";
import { fmtNum } from "@/lib/format";
import { defectOpen, SITE_STATUS } from "@/lib/labels";
import { siteStats } from "@/lib/stats";
import { personName, useStore } from "@/lib/store/store";
import { NotesBlock } from "@/modules/notizen/notes-block";
import { useCreateSiteReport } from "@/modules/berichte/reports";
import { SiteDialog } from "./site-dialog";

export function SiteDetail({ id }: { id: string }) {
  const { data, save, remove, setSiteId, notify, restore } = useStore();
  const router = useRouter();
  const ask = useConfirm();
  const [editing, setEditing] = useState(false);
  const report = useCreateSiteReport();
  const s = data.sites.find((x) => x.id === id);

  if (!s)
    return (
      <div className="page">
        <Empty
          icon={<HardHat size={28} />}
          title="Baustelle nicht gefunden"
          text="Sie wurde gelöscht oder der Link ist nicht mehr gültig."
          action={
            <Link href="/uebersicht" className="ui-button ui-button-secondary ui-button-size-default">
              Zur Übersicht
            </Link>
          }
        />
      </div>
    );

  const st = siteStats(data, s.id);
  const t = today();
  const on = <T extends { siteId: string }>(l: T[]) => l.filter((x) => x.siteId === s.id);
  /** jumps into a module with this site chosen in the top bar */
  const open = (href: string) => {
    setSiteId(s.id);
    router.push(href);
  };
  const defects = on(data.defects)
    .filter((d) => defectOpen(d.status))
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .slice(0, 6);
  const points = on(data.points)
    .filter((p) => p.type === "punkt" && p.status !== "erledigt")
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .slice(0, 6);
  const upcoming = on(data.entries)
    .filter((e) => e.end >= t)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 6);
  const low = on(data.materials).filter((m) => m.qty < m.minQty);
  const team = [s.managerId, ...s.memberIds.filter((m) => m !== s.managerId)].filter((x) => data.people.some((p) => p.id === x));

  const archive = () => {
    const was = s.status;
    save("sites", { ...s, status: s.status === "archiviert" ? "aktiv" : "archiviert" });
    notify(was === "archiviert" ? "Baustelle wieder aktiv" : "Baustelle archiviert", { undo: () => save("sites", { ...s, status: was }) });
  };
  const drop = async () => {
    const count = on(data.points).length + on(data.defects).length + on(data.tasks).length + on(data.entries).length + on(data.materials).length + on(data.notes).length;
    if (!(await ask({ title: `„${s.name}“ löschen?`, text: `Alle ${count} Einträge dieser Baustelle (Checkliste, Mängel, Aufgaben, Termine, Material, Notizen) werden mitgelöscht. Archivieren behält sie.` }))) return;
    const before = data;
    remove("sites", s.id);
    setSiteId("");
    router.push("/uebersicht");
    notify("Baustelle gelöscht", { undo: () => restore(before) });
  };

  return (
    <div className="page">
      <PageHead
        crumbs={
          <>
            <button type="button" className="link" onClick={() => setSiteId("")}>
              Alle Baustellen
            </button>{" "}
            / <span>{s.number}</span>
          </>
        }
        title={
          <span className="title-with-swatch">
            <span className="swatch" style={{ background: s.color, width: 14, height: 14 }} />
            {s.name}
            <StatusBadge tone={SITE_STATUS[s.status].tone}>{SITE_STATUS[s.status].label}</StatusBadge>
          </span>
        }
        sub={[s.client, s.address].filter(Boolean).join(" · ") || "Kein Auftraggeber eingetragen"}
        actions={
          <>
            <Button variant="secondary" leftIcon={<FileText size={14} />} onClick={() => report.start("bautagesbericht", s.id)}>
              Bautagesbericht
            </Button>
            <Button variant="secondary" leftIcon={<ClipboardPen size={14} />} onClick={() => report.start("regie", s.id)}>
              Regieschein
            </Button>
            <Button variant="secondary" leftIcon={<FolderOpen size={14} />} onClick={() => router.push(`/dokumente?ort=baustelle:${s.id}`)}>
              Dokumente
            </Button>
            <Button variant="secondary" leftIcon={<Pencil size={14} />} onClick={() => setEditing(true)}>
              Bearbeiten
            </Button>
            <IconButton label={s.status === "archiviert" ? "Wieder aktiv setzen" : "Archivieren"} variant="default" onClick={archive}>
              {s.status === "archiviert" ? <ArchiveRestore size={15} /> : <Archive size={15} />}
            </IconButton>
            <IconButton label="Baustelle löschen" variant="danger" onClick={() => void drop()}>
              <Trash2 size={15} />
            </IconButton>
          </>
        }
      />

      <div className="detail-grid">
        <section className="panel">
          <div className="panel-head">
            <h3>Details</h3>
          </div>
          <dl className="facts">
            {s.number && (
              <>
                <dt>Nummer</dt>
                <dd>{s.number}</dd>
              </>
            )}
            <dt>Auftraggeber</dt>
            <dd>{s.client || "–"}</dd>
            <dt>Adresse</dt>
            <dd>{s.address || "–"}</dd>
            <dt>Zeitraum</dt>
            <dd>
              {fmt(s.start || undefined)} – {fmt(s.end || undefined)}
            </dd>
            <dt>Bauleitung</dt>
            <dd>
              <Who id={s.managerId} />
            </dd>
            <dt>Team</dt>
            <dd className="team-list">{team.length ? team.map((p) => <Who key={p} id={p} />) : "–"}</dd>
            {s.note && (
              <>
                <dt>Notiz</dt>
                <dd style={{ whiteSpace: "pre-wrap" }}>{s.note}</dd>
              </>
            )}
          </dl>
        </section>

        <Block title="Offene Mängel" icon={<TriangleAlert size={14} />} more="Mängelliste" onMore={() => open("/openpoints?ansicht=maengel")} empty="Keine offenen Mängel.">
          {defects.map((d) => (
            <button type="button" key={d.id} onClick={() => open(`/openpoints?ansicht=maengel&mangel=${d.id}`)}>
              <span className="title">{d.title}</span>
              <Prio p={d.priority} />
              <Due due={d.due} />
            </button>
          ))}
        </Block>

        <Block
          title="Aufgaben"
          icon={<ClipboardList size={14} />}
          more={st.points ? `${st.pointsDone} von ${st.points} erledigt` : "Anlegen"}
          onMore={() => open("/openpoints")}
          empty="Keine offenen Aufgaben."
          top={
            st.points > 0 && (
              <div className="progress block-progress">
                <i style={{ width: `${st.progress}%` }} />
              </div>
            )
          }
        >
          {points.map((p) => (
            <button type="button" key={p.id} onClick={() => open(`/openpoints?punkt=${p.id}`)}>
              <span className="title">{p.title}</span>
              {p.assigneeIds[0] && <Who id={p.assigneeIds[0]} />}
              <Due due={p.due} />
            </button>
          ))}
        </Block>

        <Block title="Nächste Termine" icon={<CalendarRange size={14} />} more="Kalender" onMore={() => open("/kalender")} empty="Keine Termine geplant.">
          {upcoming.map((e) => (
            <button type="button" key={e.id} onClick={() => open("/kalender")}>
              <span className="swatch" style={{ background: e.color }} />
              <span className="title">{e.title || "Einsatz"}</span>
              <span className="muted nowrap">{personName(data, e.rowId) || data.calendar.rows?.find((r) => r.id === e.rowId)?.name}</span>
              <span className="nowrap">
                {fmt(e.start)}
                {e.end !== e.start && ` – ${fmt(e.end)}`}
              </span>
            </button>
          ))}
        </Block>

        {low.length > 0 && (
        <Block title="Material nachbestellen" icon={<Package size={14} />} more="Material" onMore={() => open("/material")} empty="">
          {low.map((m) => (
            <button type="button" key={m.id} onClick={() => open(`/material?artikel=${m.id}`)}>
              <span className="title">{m.name}</span>
              <span className="signal-text nowrap">
                {fmtNum(m.qty)} / {fmtNum(m.minQty)} {m.unit}
              </span>
              <StatusBadge tone={m.ordered ? "blue" : "amber"}>{m.ordered ? "Bestellt" : "Nicht bestellt"}</StatusBadge>
            </button>
          ))}
        </Block>
        )}

        <Block title="Berichte" icon={<FileText size={14} />} more="Alle Berichte" onMore={() => open("/berichte")} empty="Noch kein Bautagesbericht oder Regieschein.">
          {data.reports
            .filter((r) => r.siteId === s.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 5)
            .map((r) => (
              <button type="button" key={r.id} onClick={() => router.push(`/berichte/${r.id}`)}>
                <span className="mono muted nowrap">{r.no}</span>
                <span className="title">{r.kind === "regie" ? "Regieschein" : "Bautagesbericht"} · {fmt(r.date)}</span>
                <StatusBadge tone={r.status === "freigegeben" ? "green" : r.status === "unterschrieben" ? "amber" : r.status === "zurueck" ? "red" : "neutral"}>{r.status === "unterschrieben" ? "Zur Freigabe" : r.status === "freigegeben" ? "Freigegeben" : r.status === "zurueck" ? "Zurückgegeben" : "Entwurf"}</StatusBadge>
              </button>
            ))}
        </Block>

        <NotesBlock siteId={s.id} />

      </div>
      {editing && <SiteDialog site={s} onClose={() => setEditing(false)} />}
      {report.dialog}
    </div>
  );
}

function Block({ title, icon, more, onMore, empty, top, children }: { title: string; icon: ReactNode; more: string; onMore: () => void; empty: string; top?: ReactNode; children: ReactNode[] }) {
  return (
    <section className="panel">
      <div className="panel-head">
        {icon}
        <h3>{title}</h3>
        <span className="grow" />
        <button type="button" className="more" onClick={onMore}>
          {more} <ArrowRight size={13} />
        </button>
      </div>
      {top}
      {children.length ? <div className="list-rows">{children}</div> : <p className="panel-body muted">{empty}</p>}
    </section>
  );
}
