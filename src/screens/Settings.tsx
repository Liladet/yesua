import { useState } from "react";
import {
  EyeSlash,
  Gear,
  Translate,
  Warning,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { saveSettings, type DisguiseMode, type Settings } from "../lib/db";
import { hashPin, randomSalt, verifyPin } from "../lib/crypto";
import { useI18n } from "../lib/i18n";
import { SpeakButton } from "../components/Shell";

const inputClass =
  "mt-1 block w-full min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white px-3 text-[16px] text-[#26221C] outline-none focus:border-[#9B1C1C]";

export default function SettingsScreen({
  settings,
  onRefresh,
  onWipe,
}: {
  settings: Settings | null;
  onRefresh: () => Promise<void>;
  onWipe: () => Promise<void>;
}) {
  const { t, lang, setLang } = useI18n();
  const [target, setTarget] = useState<"main" | "duress">("main");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [token, setToken] = useState(settings?.telegramToken ?? "");
  const [chatId, setChatId] = useState(settings?.telegramChatId ?? "");
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [busy, setBusy] = useState(false);

  const changePasscode = async () => {
    if (!settings) return;
    if (newPin.length < 4) {
      toast.error(t("settings_pin_short"));
      return;
    }
    setBusy(true);
    try {
      const valid = await verifyPin(
        currentPin,
        settings.passcodeSalt,
        settings.passcodeHash,
      );
      if (!valid) {
        toast.error(t("settings_pin_wrong"));
        return;
      }
      const salt = randomSalt();
      const hash = await hashPin(newPin, salt);
      if (target === "main") {
        await saveSettings({ passcodeSalt: salt, passcodeHash: hash });
      } else {
        await saveSettings({ duressSalt: salt, duressHash: hash });
      }
      setCurrentPin("");
      setNewPin("");
      await onRefresh();
      toast.success(t("settings_pin_saved"));
    } catch {
      toast.error(t("vault_file_error"));
    } finally {
      setBusy(false);
    }
  };

  const setDisguise = async (mode: DisguiseMode) => {
    try {
      await saveSettings({ disguise: mode });
      await onRefresh();
      toast.success(t("settings_saved"));
    } catch {
      toast.error(t("vault_file_error"));
    }
  };

  const saveTelegram = async () => {
    try {
      await saveSettings({
        telegramToken: token.trim(),
        telegramChatId: chatId.trim(),
      });
      await onRefresh();
      toast.success(t("settings_saved"));
    } catch {
      toast.error(t("vault_file_error"));
    }
  };

  const card =
    "rounded-2xl border border-[#E7DFD2] bg-white p-4 shadow-[0_1px_2px_rgba(38,34,28,0.05)]";
  const heading = "text-[16px] font-bold text-[#26221C]";

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          <Gear size={14} weight="bold" className="mr-1 inline" />
          {t("settings_title")}
        </p>
        <h2 className="mt-1 text-[26px] font-bold leading-tight text-[#26221C]">
          {t("settings_title")}
        </h2>
      </header>

      <section className={card}>
        <h3 className={`${heading} flex items-center gap-2`}>
          <Translate size={18} weight="bold" className="text-[#9B1C1C]" />
          {t("settings_language")}
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["am", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              className={`min-h-[48px] rounded-xl border text-[15px] font-bold transition ${
                lang === code
                  ? "border-[#9B1C1C] bg-[#9B1C1C]/8 text-[#9B1C1C]"
                  : "border-[#E7DFD2] bg-white text-[#5C5548]"
              }`}
            >
              {code === "am" ? "አማርኛ" : "English"}
            </button>
          ))}
        </div>
      </section>

      <section className={card}>
        <h3 className={heading}>{t("settings_security")}</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["main", "duress"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setTarget(option)}
              aria-pressed={target === option}
              className={`min-h-[48px] rounded-xl border px-2 text-[14px] font-bold transition ${
                target === option
                  ? "border-[#9B1C1C] bg-[#9B1C1C]/8 text-[#9B1C1C]"
                  : "border-[#E7DFD2] bg-white text-[#5C5548]"
              }`}
            >
              {option === "main" ? t("settings_change_pin") : t("settings_duress")}
            </button>
          ))}
        </div>
        <label htmlFor="current-pin" className="mt-3 block text-[14px] font-semibold text-[#3C3830]">
          {t("settings_current_pin")}
        </label>
        <input
          id="current-pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={currentPin}
          onChange={(event) => setCurrentPin(event.target.value.replace(/\D/g, ""))}
          className={inputClass}
        />
        <label htmlFor="new-pin" className="mt-3 block text-[14px] font-semibold text-[#3C3830]">
          {t("settings_new_pin")}
        </label>
        <input
          id="new-pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={newPin}
          onChange={(event) => setNewPin(event.target.value.replace(/\D/g, ""))}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => void changePasscode()}
          disabled={busy}
          className="mt-3 min-h-[52px] w-full rounded-xl bg-[#26221C] text-[15px] font-bold text-[#FAF6EF] transition active:scale-[0.99] disabled:opacity-70"
        >
          {t("settings_change_pin")}
        </button>
        <p className="mt-2 text-[13px] leading-relaxed text-[#7C7365]">
          {t("settings_duress_note")}
        </p>
      </section>

      <section className={card}>
        <h3 className={heading}>{t("settings_disguise")}</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["calculator", "weather"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => void setDisguise(mode)}
              aria-pressed={(settings?.disguise ?? "calculator") === mode}
              className={`min-h-[52px] rounded-xl border text-[15px] font-bold transition ${
                (settings?.disguise ?? "calculator") === mode
                  ? "border-[#9B1C1C] bg-[#9B1C1C]/8 text-[#9B1C1C]"
                  : "border-[#E7DFD2] bg-white text-[#5C5548]"
              }`}
            >
              {mode === "calculator" ? t("disguise_calculator") : t("disguise_weather")}
            </button>
          ))}
        </div>
      </section>

      <section className={card}>
        <h3 className={heading}>{t("settings_telegram")}</h3>
        <label htmlFor="tg-token" className="mt-2 block text-[14px] font-semibold text-[#3C3830]">
          {t("settings_token")}
        </label>
        <input
          id="tg-token"
          autoComplete="off"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          className={inputClass}
        />
        <label htmlFor="tg-chat" className="mt-3 block text-[14px] font-semibold text-[#3C3830]">
          {t("settings_chat")}
        </label>
        <input
          id="tg-chat"
          autoComplete="off"
          value={chatId}
          onChange={(event) => setChatId(event.target.value)}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => void saveTelegram()}
          className="mt-3 min-h-[52px] w-full rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#26221C] transition hover:border-[#9B1C1C]/40"
        >
          {t("settings_save")}
        </button>
        <p className="mt-2 text-[13px] leading-relaxed text-[#7C7365]">
          {t("settings_telegram_note")}
        </p>
      </section>

      <section className={card}>
        <h3 className={`${heading} flex items-center gap-2`}>
          <EyeSlash size={18} weight="bold" className="text-[#1B4332]" />
          {t("settings_privacy_title")}
        </h3>
        <ul className="mt-2 space-y-2">
          {(["privacy1", "privacy2", "privacy3"] as const).map((key) => (
            <li key={key} className="text-[15px] leading-relaxed text-[#5C5548]">
              {t(key)}
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <SpeakButton text={`${t("privacy1")} ${t("privacy2")} ${t("privacy3")}`} />
        </div>
      </section>

      <section className={card}>
        <h3 className={heading}>{t("settings_tips_title")}</h3>
        <ol className="mt-2 space-y-2">
          {(["tip1", "tip2", "tip3", "tip4", "tip5"] as const).map((key, index) => (
            <li key={key} className="flex gap-3 text-[15px] leading-relaxed text-[#5C5548]">
              <span className="font-mono text-[13px] font-bold text-[#9B1C1C]">
                {String(index + 1).padStart(2, "0")}
              </span>
              {t(key)}
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-2xl border border-[#9B1C1C]/30 bg-[#9B1C1C]/6 p-4">
        <h3 className={`${heading} flex items-center gap-2`}>
          <Warning size={18} weight="bold" className="text-[#9B1C1C]" />
          {t("settings_wipe")}
        </h3>
        <p className="mt-1 text-[14px] leading-relaxed text-[#7A2E2E]">
          {t("settings_wipe_note")}
        </p>
        {confirmWipe ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmWipe(false)}
              className="min-h-[52px] rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#26221C]"
            >
              {t("settings_cancel")}
            </button>
            <button
              type="button"
              onClick={() => void onWipe()}
              className="min-h-[52px] rounded-xl bg-[#9B1C1C] text-[15px] font-bold text-white"
            >
              {t("settings_wipe_do")}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmWipe(true)}
            className="mt-3 min-h-[52px] w-full rounded-xl bg-[#9B1C1C] text-[15px] font-bold text-white transition active:scale-[0.99]"
          >
            {t("settings_wipe")}
          </button>
        )}
      </section>
    </div>
  );
}