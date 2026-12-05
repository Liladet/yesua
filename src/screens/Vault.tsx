import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle,
  Clock,
  Crosshair,
  FileImage,
  FilePdf,
  FileText,
  FolderLock,
  Microphone,
  Plus,
  ShieldCheck,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  addEvidence,
  deleteEvidence,
  listEvidence,
  saveSettings,
  type EvidenceItem,
} from "../lib/db";
import { hashBlob, shortHash } from "../lib/crypto";
import { useI18n } from "../lib/i18n";
import { PinPad, SpeakButton } from "../components/Shell";

const CHECKLIST = [
  "chk1",
  "chk2",
  "chk3",
  "chk4",
  "chk5",
  "chk6",
] as const;

function iconFor(type: string) {
  if (type.startsWith("image/")) return FileImage;
  if (type.startsWith("audio/")) return Microphone;
  if (type.includes("pdf")) return FilePdf;
  return FileText;
}

function readPosition(): Promise<string> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve("");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve(
          `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`,
        ),
      () => resolve(""),
      { timeout: 6000, maximumAge: 60000 },
    );
  });
}

export default function Vault({
  duressSession,
  onDuress,
  submitPin,
  checklistSeed,
}: {
  duressSession: boolean;
  onDuress: () => void;
  submitPin: (pin: string) => Promise<"ok" | "duress" | "bad">;
  checklistSeed: Record<string, boolean>;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(duressSession);
  const [decoy, setDecoy] = useState(duressSession);
  const [items, setItems] = useState<EvidenceItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [checklist, setChecklist] = useState<Record<string, boolean>>(
    duressSession ? {} : checklistSeed,
  );
  const fileInput = useRef<HTMLInputElement | null>(null);

  const refresh = useCallback(async () => {
    try {
      setItems(await listEvidence());
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    if (open && !decoy) void refresh();
  }, [open, decoy, refresh]);

  useEffect(() => {
    if (duressSession) {
      setOpen(true);
      setDecoy(true);
      setItems([]);
    }
  }, [duressSession]);

  const handlePin = async (pin: string) => {
    const result = await submitPin(pin);
    if (result === "bad") return false;
    setOpen(true);
    if (result === "duress") {
      setDecoy(true);
      setItems([]);
      onDuress();
    }
    return true;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    const gps = await readPosition();
    let saved = 0;
    try {
      for (const file of Array.from(files)) {
        const buffer = await file.arrayBuffer();
        const hash = await hashBlob(buffer);
        await addEvidence({
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          hash,
          createdAt: new Date().toISOString(),
          gps,
          label: file.type || t("vault_add"),
          blob: new Blob([buffer], { type: file.type || "application/octet-stream" }),
        });
        saved += 1;
      }
      await refresh();
      toast.success(`${saved} × ${t("vault_verified")}`);
    } catch {
      toast.error(t("vault_file_error"));
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const remove = async (id?: number) => {
    if (id === undefined) return;
    try {
      await deleteEvidence(id);
      await refresh();
    } catch {
      toast.error(t("vault_delete_error"));
    }
  };

  const toggleCheck = async (key: string) => {
    if (decoy) return;
    const next = { ...checklist, [key]: !checklist[key] };
    setChecklist(next);
    try {
      await saveSettings({ checklist: next });
    } catch {
      toast.error(t("vault_file_error"));
    }
  };

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("step_label")} 02
        </p>
        <h2 className="mt-1 text-[26px] font-bold leading-tight text-[#26221C] text-balance">
          {t("vault_title")}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("vault_intro")}
        </p>
      </header>

      {!open ? (
        <div className="rounded-2xl border border-[#E7DFD2] bg-white p-5 shadow-[0_1px_2px_rgba(38,34,28,0.05)]">
          <div className="mb-3 flex items-center justify-center gap-2 text-[#9B1C1C]">
            <FolderLock size={26} weight="bold" />
          </div>
          <p className="mb-4 text-center text-[15px] leading-relaxed text-[#5C5548]">
            {t("vault_locked")}
          </p>
          <PinPad
            title={t("vault_pin_hint")}
            errorText={t("vault_pin_wrong")}
            onSubmit={handlePin}
          />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/8 px-4 py-3">
            <span className="flex items-center gap-2 text-[14px] font-bold text-[#1B4332]">
              <ShieldCheck size={20} weight="fill" />
              {decoy ? t("vault_empty") : t("vault_verified")}
            </span>
            <span className="text-[13px] font-semibold text-[#1B4332]/80">
              {decoy ? "0" : items.length} {t("vault_title")}
            </span>
          </div>

          <div className="rounded-2xl border border-[#E7DFD2] bg-white p-4">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-[#7C7365]">
              {t("vault_checklist_title")}
            </p>
            <ul className="mt-2 space-y-1">
              {CHECKLIST.map((key) => {
                const checked = Boolean(checklist[key]);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => void toggleCheck(key)}
                      aria-pressed={checked}
                      className="flex min-h-[48px] w-full items-center gap-3 rounded-lg px-1 text-left transition hover:bg-[#F7F2E9]"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                          checked
                            ? "border-[#1B4332] bg-[#1B4332] text-white"
                            : "border-[#C9C0AF] bg-white text-transparent"
                        }`}
                      >
                        <Check size={15} weight="bold" />
                      </span>
                      <span className="text-[15px] font-medium text-[#3C3830]">
                        {t(key)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[13px] text-[#7C7365]">
              {t("vault_checklist_note")}
            </p>
          </div>

          <input
            ref={fileInput}
            type="file"
            multiple
            accept="image/*,audio/*,application/pdf"
            className="sr-only"
            id="evidence-input"
            onChange={(event) => void handleFiles(event.target.files)}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileInput.current?.click()}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-[#26221C] text-[16px] font-bold text-[#FAF6EF] transition active:scale-[0.99] disabled:opacity-70"
          >
            <Plus size={20} weight="bold" />
            {busy ? t("vault_adding") : t("vault_add")}
          </button>

          {!decoy && items.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#D8CFBE] bg-[#FAF6EF] px-4 py-6 text-center text-[15px] text-[#7C7365]">
              {t("vault_empty")}
            </p>
          )}

          <ul className="space-y-3">
            {(decoy ? [] : items).map((item) => {
              const Icon = iconFor(item.type);
              return (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#E7DFD2] bg-white p-4 shadow-[0_1px_2px_rgba(38,34,28,0.05)]"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F2E9] text-[#9B1C1C]">
                      <Icon size={20} weight="bold" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-[#26221C]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#7C7365]">
                        <Clock size={14} weight="bold" />
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 break-all text-[13px] text-[#7C7365]">
                        <Crosshair size={14} weight="bold" />
                        {item.gps || t("vault_no_gps")}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#1B4332]/10 px-2.5 py-1 font-mono text-[13px] font-semibold text-[#1B4332]">
                        <CheckCircle size={14} weight="fill" />
                        {shortHash(item.hash)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void remove(item.id)}
                      aria-label={t("vault_delete")}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E7DFD2] text-[#9B1C1C] transition hover:bg-[#9B1C1C]/8"
                    >
                      <Trash size={18} weight="bold" />
                    </button>
                  </div>
                  <div className="mt-3">
                    <SpeakButton
                      text={`${item.name}. ${t("vault_hash")} ${shortHash(item.hash)}. ${
                        item.gps || t("vault_no_gps")
                      }`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {!decoy && <SpeakButton text={`${t("vault_title")}. ${t("vault_intro")}`} />}
    </div>
  );
}