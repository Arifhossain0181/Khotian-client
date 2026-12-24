"use client";

import { useMemo, useState } from "react";

type ReportStatus = "ready" | "processing" | "failed";
type ReportKind = "khotian" | "comparison" | "ownership" | "summary";

type Report = {
  id: string;
  title: string;
  kind: ReportKind;
  status: ReportStatus;
  date: string;
  period: string;
  pages: number;
  ref: string;
};

const REPORTS: Report[] = [
  {
    id: "RPT-2026-041",
    title: "খতিয়ান সারসংক্ষেপ রিপোর্ট",
    kind: "khotian",
    status: "ready",
    date: "২৩ ডিসেম্বর ২০২৬",
    period: "ডিসেম্বর ২০২৬",
    pages: 12,
    ref: "খতিয়ান নং ৪৮২",
  },
  {
    id: "RPT-2026-040",
    title: "দলিল তুলনা রিপোর্ট",
    kind: "comparison",
    status: "ready",
    date: "২১ ডিসেম্বর ২০২৬",
    period: "ডিসেম্বর ২০২৬",
    pages: 8,
    ref: "দলিল #D-1024 বনাম #D-1027",
  },
  {
    id: "RPT-2026-039",
    title: "মালিকানা ইতিহাস রিপোর্ট",
    kind: "ownership",
    status: "processing",
    date: "২০ ডিসেম্বর ২০২৬",
    period: "ডিসেম্বর ২০২৬",
    pages: 0,
    ref: "মৌজা: রামপুর, দাগ ২১৫",
  },
  {
    id: "RPT-2026-038",
    title: "মাসিক কার্যক্রম সারাংশ",
    kind: "summary",
    status: "ready",
    date: "৩০ নভেম্বর ২০২৬",
    period: "নভেম্বর ২০২৬",
    pages: 5,
    ref: "সম্পূর্ণ অ্যাকাউন্ট",
  },
  {
    id: "RPT-2026-037",
    title: "খতিয়ান সারসংক্ষেপ রিপোর্ট",
    kind: "khotian",
    status: "failed",
    date: "২৮ নভেম্বর ২০২৬",
    period: "নভেম্বর ২০২৬",
    pages: 0,
    ref: "খতিয়ান নং ৩১৯",
  },
  {
    id: "RPT-2026-036",
    title: "দলিল তুলনা রিপোর্ট",
    kind: "comparison",
    status: "ready",
    date: "১৫ নভেম্বর ২০২৬",
    period: "নভেম্বর ২০২৬",
    pages: 6,
    ref: "দলিল #D-0981 বনাম #D-0988",
  },
];

const FILTERS: { key: "all" | ReportKind; label: string }[] = [
  { key: "all", label: "সব রিপোর্ট" },
  { key: "khotian", label: "খতিয়ান" },
  { key: "comparison", label: "তুলনা" },
  { key: "ownership", label: "মালিকানা" },
  { key: "summary", label: "সারাংশ" },
];

const KIND_LABEL: Record<ReportKind, string> = {
  khotian: "খতিয়ান",
  comparison: "তুলনা",
  ownership: "মালিকানা",
  summary: "সারাংশ",
};

const KIND_TONE: Record<ReportKind, string> = {
  khotian: "bg-[#eef5f1] text-[var(--forest)] border-[#d5e5dc]",
  comparison: "bg-[#f6f2e8] text-[#7a5b1a] border-[#eadfbe]",
  ownership: "bg-[#f3f1ee] text-[#5a5448] border-[#e3ddd2]",
  summary: "bg-[#eef3f7] text-[#3f5f78] border-[#d7e3ec]",
};

function StatusPill({ status }: { status: ReportStatus }) {
  const map: Record<ReportStatus, { label: string; dot: string; cls: string }> = {
    ready: {
      label: "প্রস্তুত",
      dot: "bg-[var(--moss)]",
      cls: "bg-[#edf6f1] text-[var(--forest)] border-[#cfe3d8]",
    },
    processing: {
      label: "প্রক্রিয়াধীন",
      dot: "bg-[var(--gold)]",
      cls: "bg-[#fbf6ea] text-[#7a5b1a] border-[#efe1b8]",
    },
    failed: {
      label: "ব্যর্থ",
      dot: "bg-[var(--danger)]",
      cls: "bg-[var(--danger-bg)] text-[var(--danger)] border-[#f0d4d0]",
    },
  };
  const s = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${s.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

function KindIcon({ kind }: { kind: ReportKind }) {
  const common = "h-5 w-5";
  if (kind === "khotian")
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5M9 13h6M9 17h4" />
      </svg>
    );
  if (kind === "comparison")
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M7 7h11l-3-3m3 3-3 3M17 17H6l3-3m-3 3 3 3" />
      </svg>
    );
  if (kind === "ownership")
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" />
        <path d="m7 9.5 5 2.8 5-2.8V15c0 1.7-2.2 3-5 3s-5-1.3-5-3V9.5Z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 19h16M7 16V9m5 7V5m5 11v-7" />
    </svg>
  );
}

function StatCard({
  label,
  value,
  note,
  icon,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_6px_20px_rgba(24,38,29,0.04)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--ink-muted)]">{label}</p>
          <p className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
            {value}
          </p>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">{note}</p>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>{icon}</span>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [filter, setFilter] = useState<"all" | ReportKind>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REPORTS.filter((r) => {
      if (filter !== "all" && r.kind !== filter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.ref.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const stats = useMemo(() => {
    const ready = REPORTS.filter((r) => r.status === "ready").length;
    const processing = REPORTS.filter((r) => r.status === "processing").length;
    const pages = REPORTS.reduce((a, r) => a + r.pages, 0);
    return { total: REPORTS.length, ready, processing, pages };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[var(--moss)]">
            <span className="h-px w-5 bg-[var(--moss)]/50" />
            রিপোর্ট কেন্দ্র
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
            রিপোর্ট
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            আপনার খতিয়ান, দলিল তুলনা ও মালিকানা সংক্রান্ত রিপোর্ট দেখুন এবং ডাউনলোড করুন।
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[var(--forest)] px-5 py-2.5 text-sm font-semibold text-[#f7f4ee] shadow-[0_8px_20px_rgba(31,77,58,0.18)] transition hover:bg-[var(--forest-dark)]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 5v14m-7-7h14" />
          </svg>
          নতুন রিপোর্ট তৈরি
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="মোট রিপোর্ট"
          value={String(stats.total)}
          note="সব সময়ের তৈরি করা রিপোর্ট"
          tone="bg-[#eef5f1] text-[var(--forest)]"
          icon={
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
              <path d="M14 3v5h5" />
            </svg>
          }
        />
        <StatCard
          label="প্রস্তুত"
          value={String(stats.ready)}
          note="ডাউনলোডের জন্য প্রস্তুত"
          tone="bg-[#edf6f1] text-[var(--moss)]"
          icon={
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="m5 12 4 4 10-9" />
            </svg>
          }
        />
        <StatCard
          label="প্রক্রিয়াধীন"
          value={String(stats.processing)}
          note="তৈরি হওয়ার অপেক্ষায়"
          tone="bg-[#fbf6ea] text-[#8a6620]"
          icon={
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 7v5l3 2" />
              <circle cx="12" cy="12" r="8" />
            </svg>
          }
        />
        <StatCard
          label="মোট পৃষ্ঠা"
          value={String(stats.pages)}
          note="প্রস্তুত রিপোর্টের পৃষ্ঠা"
          tone="bg-[#f3f1ee] text-[#6a6254]"
          icon={
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M8 3h6l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
              <path d="M14 3v4h4M9 12h6M9 16h6" />
            </svg>
          }
        />
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-white shadow-[0_8px_24px_rgba(24,38,29,0.04)]">
        <div className="border-b border-[var(--line-light)] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => {
                const active = filter === f.key;
                const count =
                  f.key === "all"
                    ? REPORTS.length
                    : REPORTS.filter((r) => r.kind === f.key).length;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFilter(f.key)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--forest)] text-[#f7f4ee] shadow-sm"
                        : "bg-[var(--paper-warm)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span>{f.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                        active ? "bg-white/15 text-[#f3eee4]" : "bg-white text-[#7a857d]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="relative block w-full lg:w-80">
              <span className="sr-only">রিপোর্ট খুঁজুন</span>
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#8a948c]">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="নাম, আইডি বা সূত্র দিয়ে খুঁজুন..."
                className="w-full rounded-xl border border-[var(--line)] bg-[#fffdfa] py-2.5 pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-[#a39a8b] focus:border-[var(--moss)] focus:ring-4 focus:ring-[rgba(46,107,82,0.08)]"
              />
            </label>
          </div>
        </div>

        <div className="hidden grid-cols-[minmax(0,1.6fr)_140px_150px_120px_120px] gap-4 border-b border-[var(--line-light)] px-6 py-3 text-xs font-medium tracking-wide text-[var(--ink-muted)] md:grid">
          <span>রিপোর্ট</span>
          <span>ধরন</span>
          <span>তারিখ</span>
          <span>অবস্থা</span>
          <span className="text-right">অ্যাকশন</span>
        </div>

        <ul className="divide-y divide-[var(--line-light)]">
          {filtered.map((report) => (
            <li
              key={report.id}
              className="grid gap-4 px-5 py-4 transition hover:bg-[#fcfaf6] sm:px-6 md:grid-cols-[minmax(0,1.6fr)_140px_150px_120px_120px] md:items-center"
            >
              <div className="flex min-w-0 items-start gap-4">
                <span className="mt-0.5 grid h-10 w-10 flex-none place-items-center rounded-xl bg-[var(--paper-warm)] text-[var(--forest)] ring-1 ring-[var(--line-light)]">
                  <KindIcon kind={report.kind} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="truncate font-medium text-[var(--ink)]">{report.title}</p>
                    <span className="text-xs text-[#8a948c]">{report.id}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-[var(--ink-muted)]">{report.ref}</p>
                  <p className="mt-1 text-xs text-[#8a948c] md:hidden">
                    {report.date} · {report.pages > 0 ? `${report.pages} পৃষ্ঠা` : "—"}
                  </p>
                </div>
              </div>

              <div className="md:block">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${KIND_TONE[report.kind]}`}
                >
                  {KIND_LABEL[report.kind]}
                </span>
              </div>

              <div className="hidden md:block">
                <p className="text-sm text-[var(--ink)]">{report.date}</p>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  {report.pages > 0 ? `${report.pages} পৃষ্ঠা` : "পৃষ্ঠা নেই"}
                </p>
              </div>

              <div>
                <StatusPill status={report.status} />
              </div>

              <div className="flex items-center gap-2 md:justify-end">
                <button
                  type="button"
                  disabled={report.status !== "ready"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-xs font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" />
                  </svg>
                  ডাউনলোড
                </button>
                <button
                  type="button"
                  aria-label={`${report.title} বিস্তারিত`}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-transparent text-[var(--ink-muted)] transition hover:border-[var(--line)] hover:bg-[var(--paper-warm)] hover:text-[var(--ink)]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--paper-warm)] text-[var(--ink-muted)] ring-1 ring-[var(--line-light)]">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                <path d="M14 3v5h5M9.5 14.5h5" />
              </svg>
            </div>
            <p className="font-display mt-4 text-lg font-semibold text-[var(--ink)]">কোনো রিপোর্ট পাওয়া যায়নি</p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              আপনার ফিল্টার বা অনুসন্ধান পরিবর্তন করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="mt-5 rounded-lg border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--paper-warm)]"
            >
              ফিল্টার রিসেট করুন
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--line-light)] px-5 py-4 text-sm text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            দেখানো হচ্ছে <span className="font-medium text-[var(--ink)]">{filtered.length}</span>টি, মোট{" "}
            <span className="font-medium text-[var(--ink)]">{REPORTS.length}</span>টি রিপোর্ট
          </p>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--paper-warm)] px-3 py-1 text-xs text-[var(--ink-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--moss)]" />
              ডেটা নমুনা হিসেবে দেখানো হয়েছে
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
