import { useEffect, useState } from "react";
import { Check, Copy, Fingerprint, Printer, Scales, ShieldCheck } from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  listEvidence,
  saveSettings,
  getSettings,
  type ConsentDraft,
  type EvidenceItem,
} from "../lib/db";
import { shortHash } from "../lib/crypto";
import { useI18n } from "../lib/i18n";
import { SpeakButton } from "../components/Shell";
import BackupTools from "../components/BackupTools";
import { createCase, generateCaseCode } from "../lib/cases";

const ORGS = [
  {
    id: "ewla",
    label: "Ethiopian Women Lawyers Association (EWLA)",
    noteAm: "የሴቶች ጠበቆች ማህበር",
    noteEn: "Free legal counselling and representation",
  },
  {
    id: "awsad",
    label: "Association for Women's Sanctuary and Development (AWSAD)",
    noteAm: "የሴቶች መጠለያ እና ልማት ማህበር",
    noteEn: "Safe shelter and psychosocial support",
  },
];

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });

const emptyDraft: ConsentDraft = {
  alias: "",
  contact: "",
  region: "",
  incident: "",
  urgency: "medium",
  organizations: [],
  savedAt: "",
};

export default function Advocate() {
  const { t, lang } = useI18n();
  const [draft, setDraft] = useState<ConsentDraft>(emptyDraft);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [ready, setReady] = useState(false);
  const [caseCode, setCaseCode] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getSettings(), listEvidence()])
      .then(([settings, items]) => {
        if (!active) return;
        if (settings?.consentDraft) setDraft({ ...emptyDraft, ...settings.consentDraft });
        setEvidence(items);
        setReady(true);
      })
      .catch(() => setReady(true));
    return () => {
      active = false;
    };
  }, []);

  const update = (patch: Partial<ConsentDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const toggleOrg = (id: string) => {
    setDraft((current) => {
      const has = current.organizations.includes(id);
      return {
        ...current,
        organizations: has
          ? current.organizations.filter((entry) => entry !== id)
          : [...current.organizations, id],
      };
    });
  };

  const saveDraft = async () => {
    try {
      await saveSettings({
        consentDraft: { ...draft, savedAt: new Date().toISOString() },
      });
      toast.success(t("advocate_saved"));
    } catch {
      toast.error(t("vault_file_error"));
    }
  };

  const createCaseCode = async () => {
    setCreating(true);
    try {
      const record = await createCase({
        code: generateCaseCode(),
        alias: draft.alias,
        region: draft.region,
        incident: draft.incident,
        urgency: draft.urgency,
        organizations: draft.organizations,
      });
      setCaseCode(record.code);
      toast.success(t("cases_created"));
    } catch {
      toast.error(t("vault_file_error"));
    } finally {
      setCreating(false);
    }
  };

  const copyCode = async () => {
    if (!caseCode) return;
    try {
      await navigator.clipboard.writeText(caseCode);
      toast.success(t("cases_copied"));
    } catch {
      toast.error(t("vault_file_error"));
    }
  };

  const printReport = async () => {
    const rows =
      evidence.length === 0
        ? `<tr><td colspan="4" style="padding:10px;border:1px solid #ccc;">${
            lang === "am" ? "ምንም ማስረጃ አልተመዘገበም" : "No evidence recorded"
          }</td></tr>`
        : evidence
            .map(
              (item, index) => `<tr>
        <td style="padding:8px;border:1px solid #ccc;">${index + 1}</td>
        <td style="padding:8px;border:1px solid #ccc;">${escapeHtml(item.name)}</td>
        <td style="padding:8px;border:1px solid #ccc;font-family:monospace;">${escapeHtml(
          item.hash,
        )}</td>
        <td style="padding:8px;border:1px solid #ccc;">${escapeHtml(
          new Date(item.createdAt).toLocaleString(),
        )}<br/>${escapeHtml(item.gps || "—")}</td>
      </tr>`,
            )
            .join("");

    const orgLabels = draft.organizations
      .map((id) => ORGS.find((org) => org.id === id)?.label ?? id)
      .join(", ");

    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8" />
    <title>${escapeHtml(t("advocate_form_title"))}</title>
    <style>
      body{font-family:Georgia,'Times New Roman',serif;margin:36px;color:#26221C;}
      h1{font-size:22px;margin:0 0 4px;} h2{font-size:15px;margin:24px 0 6px;text-transform:uppercase;letter-spacing:.08em;color:#9B1C1C;}
      p,td,th{font-size:13px;line-height:1.55;}
      table{width:100%;border-collapse:collapse;margin-top:6px;}
      th{background:#F2EDE2;text-align:left;padding:8px;border:1px solid #ccc;font-size:12px;text-transform:uppercase;letter-spacing:.06em;}
      .meta{color:#6B6357;font-size:12px;}
    </style></head><body>
    <h1>${escapeHtml(t("advocate_form_title"))}</h1>
    <p class="meta">${escapeHtml(new Date().toLocaleString())} · Yesua</p>
    <h2>${escapeHtml(t("advocate_rights"))}</h2>
    <p>${escapeHtml(draft.alias || "—")} · ${escapeHtml(draft.contact || "—")} · ${escapeHtml(
      draft.region || "—",
    )}</p>
    <p>${escapeHtml(draft.incident || "—").replace(/\n/g, "<br/>")}</p>
    <p><strong>${escapeHtml(t("field_urgency"))}:</strong> ${escapeHtml(draft.urgency)}</p>
    <p><strong>${escapeHtml(t("advocate_orgs"))}:</strong> ${escapeHtml(orgLabels || "—")}</p>
    <h2>Chain of custody</h2>
    <table><thead><tr>
      <th>#</th><th>${escapeHtml(lang === "am" ? "ፋይል" : "File")}</th>
      <th>SHA-256</th><th>${escapeHtml(lang === "am" ? "ቀን / ቦታ" : "Time / place")}</th>
    </tr></thead><tbody>${rows}</tbody></table>
    <p class="meta">${escapeHtml(
      lang === "am"
        ? "ይህ ሪፖርት በመሳሪያው ላይ ብቻ ከተቀመጠ መረጃ የተዘጋጀ ነው። አልተላከም።"
        : "This report was assembled on-device from locally stored data. Nothing was transmitted.",
    )}</p>
    </body></html>`;

    const win = window.open("", "_blank", "width=840,height=900");
    if (!win) {
      toast.error(t("advocate_print_hint"));
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  const fieldClass =
    "mt-1 block w-full min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white px-3 py-2 text-[16px] text-[#26221C] outline-none focus:border-[#9B1C1C]";

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("step_label")} 04
        </p>
        <h2 className="mt-1 text-[26px] font-bold leading-tight text-[#26221C] text-balance">
          {t("advocate_title")}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("advocate_intro")}
        </p>
      </header>

      <section className="rounded-2xl border border-[#1B4332]/25 bg-[#1B4332]/8 p-4">
        <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1B4332]">
          <Scales size={20} weight="bold" />
          {t("advocate_rights")}
        </h3>
        <ul className="mt-2 space-y-2">
          {(["right1", "right2", "right3", "right4"] as const).map((key) => (
            <li key={key} className="flex items-start gap-2 text-[15px] leading-relaxed text-[#24402F]">
              <Check size={17} weight="bold" className="mt-0.5 shrink-0" />
              {t(key)}
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <SpeakButton
            text={`${t("advocate_rights")}. ${t("right1")} ${t("right2")} ${t("right3")} ${t("right4")}`}
          />
        </div>
      </section>

      <form
        className="space-y-3 rounded-2xl border border-[#E7DFD2] bg-white p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void saveDraft();
        }}
      >
        <div className="flex items-baseline justify-between">
          <h3 className="text-[16px] font-bold text-[#26221C]">
            {t("advocate_form_title")}
          </h3>
          <span className="text-[13px] font-semibold text-[#1B4332]">
            {t("advocate_optional")}
          </span>
        </div>

        <div>
          <label htmlFor="alias" className="text-[14px] font-semibold text-[#3C3830]">
            {t("field_alias")}
          </label>
          <input
            id="alias"
            className={fieldClass}
            value={draft.alias}
            onChange={(event) => update({ alias: event.target.value })}
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="contact" className="text-[14px] font-semibold text-[#3C3830]">
            {t("field_contact")}
          </label>
          <input
            id="contact"
            className={fieldClass}
            value={draft.contact}
            onChange={(event) => update({ contact: event.target.value })}
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="region" className="text-[14px] font-semibold text-[#3C3830]">
            {t("field_region")}
          </label>
          <input
            id="region"
            className={fieldClass}
            value={draft.region}
            onChange={(event) => update({ region: event.target.value })}
            autoComplete="address-level2"
          />
        </div>

        <div>
          <label htmlFor="incident" className="text-[14px] font-semibold text-[#3C3830]">
            {t("field_incident")}
          </label>
          <textarea
            id="incident"
            rows={4}
            className={`${fieldClass} py-3 leading-relaxed`}
            value={draft.incident}
            onChange={(event) => update({ incident: event.target.value })}
          />
        </div>

        <fieldset>
          <legend className="text-[14px] font-semibold text-[#3C3830]">
            {t("field_urgency")}
          </legend>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {(["low", "medium", "high"] as const).map((level) => (
              <label
                key={level}
                className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold transition ${
                  draft.urgency === level
                    ? "border-[#9B1C1C] bg-[#9B1C1C]/8 text-[#9B1C1C]"
                    : "border-[#E7DFD2] bg-white text-[#5C5548]"
                }`}
              >
                <input
                  type="radio"
                  name="urgency"
                  value={level}
                  checked={draft.urgency === level}
                  onChange={() => update({ urgency: level })}
                  className="sr-only"
                />
                {t(`urgency_${level}` as "urgency_low")}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-[14px] font-semibold text-[#3C3830]">
            {t("advocate_orgs")}
          </legend>
          <ul className="mt-1 space-y-1">
            {ORGS.map((org) => {
              const checked = draft.organizations.includes(org.id);
              return (
                <li key={org.id}>
                  <label className="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-lg px-1 py-2 transition hover:bg-[#F7F2E9]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOrg(org.id)}
                      className="sr-only"
                    />
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? "border-[#1B4332] bg-[#1B4332] text-white"
                          : "border-[#C9C0AF] bg-white text-transparent"
                      }`}
                    >
                      <Check size={15} weight="bold" />
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold leading-snug text-[#26221C]">
                        {org.label}
                      </span>
                      <span className="text-[13px] text-[#7C7365]">
                        {lang === "am" ? org.noteAm : org.noteEn}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          <button
            type="submit"
            className="min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#26221C] transition hover:border-[#9B1C1C]/40"
          >
            {t("advocate_save")}
          </button>
          <button
            type="button"
            onClick={() => void printReport()}
            disabled={!ready}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#9B1C1C] text-[15px] font-bold text-white transition active:scale-[0.99] disabled:opacity-70"
          >
            <Printer size={18} weight="bold" />
            {t("advocate_download")}
          </button>
        </div>
        <p className="flex items-start gap-2 text-[13px] leading-relaxed text-[#7C7365]">
          <ShieldCheck size={16} weight="bold" className="mt-0.5 shrink-0 text-[#1B4332]" />
          {t("advocate_print_hint")}
          {draft.savedAt ? ` · ${shortHash(draft.savedAt, 10)}` : ""}
        </p>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => void createCaseCode()}
            disabled={creating || !ready}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-[#1B4332]/40 bg-[#1B4332]/8 text-[15px] font-bold text-[#1B4332] transition active:scale-[0.99] disabled:opacity-70"
          >
            <Fingerprint size={18} weight="bold" />
            {creating ? t("loading") : t("cases_new_case")}
          </button>
        </div>

        {caseCode ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#9B1C1C]/30 bg-[#9B1C1C]/5 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold uppercase tracking-wide text-[#9B1C1C]">
                {t("cases_code_label")}
              </p>
              <p className="font-mono text-[26px] font-bold tracking-[0.2em] text-[#26221C]">
                {caseCode}
              </p>
              <p className="text-[13px] leading-relaxed text-[#7C7365]">
                {t("cases_created_hint")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyCode()}
              className="flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#9B1C1C] px-4 text-[14px] font-bold text-white transition active:scale-[0.98]"
            >
              <Copy size={18} weight="bold" />
              {t("cases_copy")}
            </button>
          </div>
        ) : null}
      </form>

      <BackupTools />

      <SpeakButton text={`${t("advocate_title")}. ${t("advocate_intro")}`} />
    </div>
  );
}