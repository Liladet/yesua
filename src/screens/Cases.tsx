/**
 * On-device advocate dashboard. Password-gated (salted hash only), lists local
 * cases, looks one up by code, and lets the advocate update status + notes.
 * Everything is stored in IndexedDB — no server, no network.
 */
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  IdentificationCard,
  Lock,
  MagnifyingGlass,
  NotePencil,
  ShieldCheck,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useI18n } from "../lib/i18n";
import {
  hasAdvocatePassword,
  listCases,
  setAdvocatePassword,
  updateCase,
  verifyAdvocatePassword,
  type CaseRecord,
  type CaseStatus,
} from "../lib/cases";

const STATUS_OPTIONS: { value: CaseStatus; key: "cases_status_new" | "cases_status_in_review" | "cases_status_supported" | "cases_status_closed" }[] = [
  { value: "new", key: "cases_status_new" },
  { value: "in_review", key: "cases_status_in_review" },
  { value: "supported", key: "cases_status_supported" },
  { value: "closed", key: "cases_status_closed" },
];

const STATUS_TONE: Record<CaseStatus, string> = {
  new: "border-[#9B1C1C]/30 bg-[#9B1C1C]/8 text-[#9B1C1C]",
  in_review: "border-[#B07A20]/40 bg-[#B07A20]/10 text-[#8A5E15]",
  supported: "border-[#1B4332]/30 bg-[#1B4332]/8 text-[#1B4332]",
  closed: "border-[#C9C0AF] bg-[#F3EDE2] text-[#6B6357]",
};

const URGENCY_KEY = {
  low: "urgency_low",
  medium: "urgency_medium",
  high: "urgency_high",
} as const;

const fieldClass =
  "mt-1 block w-full min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white px-3 py-2 text-[16px] text-[#26221C] outline-none focus:border-[#9B1C1C]";

type Phase = "loading" | "setup" | "locked" | "open";

export default function Cases() {
  const { t, lang } = useI18n();
  const [phase, setPhase] = useState<Phase>("loading");
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState<CaseStatus>("new");
  const [notes, setNotes] = useState("");

  // gate form state
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [gateError, setGateError] = useState("");

  useEffect(() => {
    let active = true;
    hasAdvocatePassword()
      .then((has) => {
        if (!active) return;
        setPhase(has ? "locked" : "setup");
      })
      .catch(() => {
        if (active) setPhase("setup");
      });
    return () => {
      active = false;
    };
  }, []);

  const reload = async () => {
    const rows = await listCases();
    setCases(rows);
    return rows;
  };

  const openCase = (row: CaseRecord) => {
    setSelectedId(row.id ?? null);
    setStatus(row.status);
    setNotes(row.notes);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toUpperCase();
    if (!needle) return cases;
    return cases.filter((row) => row.code.includes(needle));
  }, [cases, query]);

  const selected = useMemo(
    () => cases.find((row) => row.id === selectedId) ?? null,
    [cases, selectedId],
  );

  const finishSetup = async () => {
    if (pw.length < 4) {
      setGateError(t("cases_password_short"));
      return;
    }
    if (pw !== pw2) {
      setGateError(t("cases_password_mismatch"));
      return;
    }
    try {
      await setAdvocatePassword(pw);
      await reload();
      setPhase("open");
      toast.success(t("cases_password_saved"));
    } catch {
      setGateError(t("vault_file_error"));
    }
  };

  const unlock = async () => {
    try {
      const ok = await verifyAdvocatePassword(pw);
      if (!ok) {
        setGateError(t("cases_password_wrong"));
        return;
      }
      await reload();
      setPhase("open");
    } catch {
      setGateError(t("cases_password_wrong"));
    }
  };

  const saveCase = async () => {
    if (selectedId == null) return;
    try {
      await updateCase(selectedId, { status, notes });
      await reload();
      toast.success(t("cases_saved"));
    } catch {
      toast.error(t("vault_file_error"));
    }
  };

  if (phase === "loading") {
    return (
      <p className="text-[15px] font-medium text-[#8A8171]">{t("loading")}</p>
    );
  }

  if (phase === "setup" || phase === "locked") {
    return (
      <div className="space-y-4">
        <header>
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
            {t("cases_title")}
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-[24px] font-bold leading-tight text-[#26221C] text-balance">
            <Lock size={24} weight="bold" className="text-[#1B4332]" />
            {phase === "setup" ? t("cases_set_password") : t("cases_unlock_title")}
          </h2>
        </header>

        <form
          className="space-y-3 rounded-2xl border border-[#E7DFD2] bg-white p-4"
          onSubmit={(event) => {
            event.preventDefault();
            setGateError("");
            if (phase === "setup") void finishSetup();
            else void unlock();
          }}
        >
          <div>
            <label htmlFor="adv-pw" className="text-[14px] font-semibold text-[#3C3830]">
              {t("backup_password_label")}
            </label>
            <input
              id="adv-pw"
              type="password"
              autoComplete="new-password"
              className={fieldClass}
              value={pw}
              onChange={(event) => {
                setPw(event.target.value);
                setGateError("");
              }}
            />
          </div>
          {phase === "setup" ? (
            <div>
              <label htmlFor="adv-pw2" className="text-[14px] font-semibold text-[#3C3830]">
                {t("cases_password_confirm")}
              </label>
              <input
                id="adv-pw2"
                type="password"
                autoComplete="new-password"
                className={fieldClass}
                value={pw2}
                onChange={(event) => {
                  setPw2(event.target.value);
                  setGateError("");
                }}
              />
            </div>
          ) : null}

          {gateError ? (
            <p aria-live="polite" className="text-[14px] font-semibold text-[#9B1C1C]">
              {gateError}
            </p>
          ) : null}

          <button
            type="submit"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#9B1C1C] text-[15px] font-bold text-white transition active:scale-[0.99]"
          >
            <ShieldCheck size={18} weight="bold" />
            {phase === "setup" ? t("cases_save") : t("cases_unlock")}
          </button>
          <p className="flex items-start gap-2 text-[13px] leading-relaxed text-[#7C7365]">
            <Lock size={15} weight="bold" className="mt-0.5 shrink-0 text-[#1B4332]" />
            {t("backup_note")}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("cases_title")}
        </p>
        <h2 className="mt-1 flex items-center gap-2 text-[24px] font-bold leading-tight text-[#26221C] text-balance">
          <IdentificationCard size={24} weight="bold" className="text-[#1B4332]" />
          {t("cases_title")}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("cases_intro")}
        </p>
      </header>

      <div className="relative">
        <MagnifyingGlass
          size={18}
          weight="bold"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8171]"
        />
        <input
          type="search"
          inputMode="text"
          placeholder={t("cases_search_placeholder")}
          aria-label={t("cases_search_placeholder")}
          className={`${fieldClass} pl-10`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#E7DFD2] bg-white px-4 py-8 text-center">
          <IdentificationCard size={30} weight="bold" className="text-[#B6AD9C]" />
          <p className="text-[15px] leading-relaxed text-[#7C7365]">{t("cases_empty")}</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((row) => {
            const active = row.id === selectedId;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => openCase(row)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-[#9B1C1C] bg-[#9B1C1C]/5"
                      : "border-[#E7DFD2] bg-white hover:border-[#9B1C1C]/40"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="font-mono text-[16px] font-bold tracking-wider text-[#9B1C1C]">
                      {row.code}
                    </span>
                    <span className="mt-0.5 block truncate text-[15px] font-semibold text-[#26221C]">
                      {row.alias || t("cases_new_case")}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-[#7C7365]">
                      {row.region || "—"} · {t(URGENCY_KEY[row.urgency as "low"] ?? "urgency_medium")}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[13px] font-semibold ${STATUS_TONE[row.status]}`}
                  >
                    {t(STATUS_OPTIONS.find((o) => o.value === row.status)!.key)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {selected ? (
        <section className="space-y-3 rounded-2xl border border-[#E7DFD2] bg-white p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-mono text-[18px] font-bold tracking-wider text-[#9B1C1C]">
              {selected.code}
            </h3>
            <span className="text-[13px] text-[#7C7365]">
              {new Date(selected.updatedAt).toLocaleDateString(
                lang === "am" ? "am-ET" : "en-GB",
              )}
            </span>
          </div>

          {selected.incident ? (
            <p className="text-[15px] leading-relaxed text-[#5C5548]">{selected.incident}</p>
          ) : null}
          {selected.organizations.length > 0 ? (
            <p className="text-[13px] text-[#7C7365]">
              <span className="font-semibold">{t("cases_orgs")}: </span>
              {selected.organizations.join(", ")}
            </p>
          ) : null}

          <div>
            <label htmlFor="case-status" className="text-[14px] font-semibold text-[#3C3830]">
              {t("cases_status")}
            </label>
            <select
              id="case-status"
              className={fieldClass}
              value={status}
              onChange={(event) => setStatus(event.target.value as CaseStatus)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(opt.key)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="case-notes" className="text-[14px] font-semibold text-[#3C3830]">
              {t("cases_notes")}
            </label>
            <textarea
              id="case-notes"
              rows={4}
              className={`${fieldClass} py-3 leading-relaxed`}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={() => void saveCase()}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] text-[15px] font-bold text-white transition active:scale-[0.99]"
          >
            <NotePencil size={18} weight="bold" />
            {t("cases_save")}
          </button>
        </section>
      ) : null}

      <p className="flex items-start gap-2 text-[13px] leading-relaxed text-[#7C7365]">
        <Check size={15} weight="bold" className="mt-0.5 shrink-0 text-[#1B4332]" />
        {t("backup_note")}
      </p>
    </div>
  );
}
