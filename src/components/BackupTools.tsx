/**
 * Encrypted backup panel. Exports every local store to a password-protected
 * `.yesua` file (AES-GCM via Web Crypto) and restores from one. Fully offline:
 * nothing is sent anywhere — the survivor carries the file by hand.
 */
import { useRef, useState } from "react";
import { DownloadSimple, FileLock, UploadSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useI18n } from "../lib/i18n";
import { exportBackup, importBackup } from "../lib/backup";

type Mode = "export" | "import";

const fieldClass =
  "mt-1 block w-full min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white px-3 py-2 text-[16px] text-[#26221C] outline-none focus:border-[#9B1C1C]";

export default function BackupTools() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode | null>(null);
  const [password, setPassword] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const close = () => {
    setMode(null);
    setPassword("");
    setFile(null);
    setError("");
    setBusy(false);
  };

  const run = async () => {
    if (!mode) return;
    setError("");
    if (mode === "import" && !file) {
      setError(t("backup_error_file"));
      return;
    }
    setBusy(true);
    try {
      if (mode === "export") {
        await exportBackup(password);
        toast.success(t("backup_exported"));
      } else if (file) {
        await importBackup(file, password);
        toast.success(t("backup_imported"));
        window.setTimeout(() => window.location.reload(), 600);
      }
      close();
    } catch (err) {
      const key =
        err instanceof Error && err.message === "bad_password"
          ? "backup_error_password"
          : err instanceof Error && err.message === "bad_file"
            ? "backup_error_file"
            : err instanceof Error && err.message === "password_short"
              ? "backup_error_short"
              : "vault_file_error";
      setError(t(key));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-[#E7DFD2] bg-white p-4">
      <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#26221C]">
        <FileLock size={20} weight="bold" className="text-[#1B4332]" />
        {t("backup_title")}
      </h3>
      <p className="text-[13px] leading-relaxed text-[#7C7365]">{t("backup_note")}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("export")}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#26221C] transition hover:border-[#1B4332]/40"
        >
          <DownloadSimple size={18} weight="bold" />
          {t("backup_export")}
        </button>
        <button
          type="button"
          onClick={() => setMode("import")}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#26221C] transition hover:border-[#1B4332]/40"
        >
          <UploadSimple size={18} weight="bold" />
          {t("backup_import")}
        </button>
      </div>

      {mode ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("backup_title")}
          className="fixed inset-0 z-40 flex items-end justify-center bg-[#26221C]/50 p-4 sm:items-center"
          onClick={close}
        >
          <div
            className="w-full max-w-[400px] space-y-3 rounded-2xl border border-[#E7DFD2] bg-[#FAF6EF] p-4 shadow-[0_20px_50px_-20px_rgba(38,34,28,0.6)]"
            onClick={(event) => event.stopPropagation()}
          >
            <h4 className="text-[17px] font-bold text-[#26221C]">
              {mode === "export" ? t("backup_export") : t("backup_import")}
            </h4>

            {mode === "import" ? (
              <div>
                <label className="text-[14px] font-semibold text-[#3C3830]">
                  {t("backup_pick_file")}
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".yesua,application/octet-stream"
                  className="mt-1 block w-full text-[15px] text-[#3C3830] file:mr-3 file:min-h-[44px] file:rounded-lg file:border-0 file:bg-[#1B4332] file:px-4 file:text-[14px] file:font-bold file:text-white"
                  onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null);
                    setError("");
                  }}
                />
                {file ? (
                  <p className="mt-1 text-[13px] text-[#6B6357]">
                    {t("backup_file_label")}: {file.name}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div>
              <label htmlFor="backup-pw" className="text-[14px] font-semibold text-[#3C3830]">
                {t("backup_password_label")}
              </label>
              <input
                id="backup-pw"
                type="password"
                autoComplete="new-password"
                className={fieldClass}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
              />
            </div>

            {error ? (
              <p aria-live="polite" className="text-[14px] font-semibold text-[#9B1C1C]">
                {error}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={close}
                className="min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#3C3830] transition active:scale-[0.99]"
              >
                {t("backup_cancel")}
              </button>
              <button
                type="button"
                onClick={() => void run()}
                disabled={busy}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#9B1C1C] text-[15px] font-bold text-white transition active:scale-[0.99] disabled:opacity-70"
              >
                {mode === "export" ? (
                  <DownloadSimple size={18} weight="bold" />
                ) : (
                  <UploadSimple size={18} weight="bold" />
                )}
                {busy ? t("loading") : mode === "export" ? t("backup_run_export") : t("backup_run_import")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
