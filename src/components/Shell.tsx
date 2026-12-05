import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowSquareOut,
  Backspace,
  ChatCircleDots,
  FirstAidKit,
  FolderLock,
  Gear,
  IdentificationCard,
  House,
  Lock,
  Scales,
  Siren,
  SpeakerHigh,
  Stop,
  X,
} from "@phosphor-icons/react";
import { useI18n } from "../lib/i18n";

export type ScreenKey =
  | "home"
  | "sos"
  | "vault"
  | "care"
  | "advocate"
  | "guide"
  | "cases"
  | "settings";

const NAV: { key: ScreenKey; icon: typeof House; label: Parameters<
  ReturnType<typeof useI18n>["t"]
>[0] }[] = [
  { key: "home", icon: House, label: "nav_home" },
  { key: "sos", icon: Siren, label: "nav_sos" },
  { key: "vault", icon: FolderLock, label: "nav_vault" },
  { key: "care", icon: FirstAidKit, label: "nav_care" },
  { key: "advocate", icon: Scales, label: "nav_advocate" },
  { key: "guide", icon: ChatCircleDots, label: "nav_guide" },
  { key: "cases", icon: IdentificationCard, label: "nav_cases" },
  { key: "settings", icon: Gear, label: "nav_settings" },
];

/* ------------------------------ read aloud ------------------------------- */

export function SpeakButton({ text }: { text: string }) {
  const { t, lang } = useI18n();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const toggle = () => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const wanted = lang === "am" ? "am" : "en";
    const voice = synth
      .getVoices()
      .find((v) => v.lang?.toLowerCase().startsWith(wanted));
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : "en-US";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#E7DFD2] bg-white px-4 text-[15px] font-semibold text-[#4A443A] transition hover:border-[#9B1C1C]/40 hover:text-[#9B1C1C] active:scale-[0.98]"
    >
      {speaking ? (
        <Stop size={18} weight="fill" />
      ) : (
        <SpeakerHigh size={18} weight="bold" />
      )}
      <span>{speaking ? t("stop_speaking") : t("speak")}</span>
    </button>
  );
}

/* -------------------------------- pin pad -------------------------------- */

export function PinPad({
  title,
  errorText,
  onSubmit,
}: {
  title: string;
  errorText: string;
  onSubmit: (pin: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const press = async (digit: string) => {
    if (busy) return;
    const next = pin + digit;
    setPin(next);
    setError(false);
    if (next.length === 4) {
      setBusy(true);
      let ok = false;
      try {
        ok = await onSubmit(next);
      } catch {
        ok = false;
      }
      setBusy(false);
      if (!ok) {
        setError(true);
        setPin("");
      }
    }
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <div className="w-full">
      <p className="text-center text-[15px] font-semibold text-[#3C3830]">
        {title}
      </p>
      <div className="mt-4 flex items-center justify-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-3.5 w-3.5 rounded-full border ${
              i < pin.length
                ? "border-[#9B1C1C] bg-[#9B1C1C]"
                : "border-[#C9C0AF] bg-transparent"
            }`}
          />
        ))}
      </div>
      <p
        aria-live="polite"
        className={`mt-2 min-h-[20px] text-center text-[13px] font-medium ${
          error ? "text-[#9B1C1C]" : "text-[#8A8171]"
        }`}
      >
        {error ? errorText : `${pin.length}/4`}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => void press(key)}
            className="min-h-[56px] rounded-xl border border-[#E7DFD2] bg-white text-[22px] font-semibold text-[#26221C] transition active:scale-[0.97] active:bg-[#F3EDE2]"
          >
            {key}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setPin("");
            setError(false);
          }}
          aria-label={t("pin_clear")}
          className="flex min-h-[56px] items-center justify-center rounded-xl border border-[#E7DFD2] bg-[#F7F2E9] text-[#6B6357]"
        >
          <X size={20} weight="bold" />
        </button>
        <button
          type="button"
          onClick={() => void press("0")}
          className="min-h-[56px] rounded-xl border border-[#E7DFD2] bg-white text-[22px] font-semibold text-[#26221C] transition active:scale-[0.97] active:bg-[#F3EDE2]"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => setPin((p) => p.slice(0, -1))}
          aria-label={t("pin_clear")}
          className="flex min-h-[56px] items-center justify-center rounded-xl border border-[#E7DFD2] bg-[#F7F2E9] text-[#6B6357]"
        >
          <Backspace size={22} weight="bold" />
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- shell --------------------------------- */

export function Shell({
  screen,
  onNavigate,
  onLock,
  online,
  children,
}: {
  screen: ScreenKey;
  onNavigate: (screen: ScreenKey) => void;
  onLock: () => void;
  online: boolean;
  children: ReactNode;
}) {
  const { t, lang, setLang } = useI18n();

  const quickExit = useCallback(() => {
    window.location.replace("https://en.wikipedia.org/wiki/Main_Page");
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-[#E7DFD2] bg-[#FAF6EF]/95 backdrop-blur">
        <div className="flex items-center justify-between gap-2 px-5 pt-3">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                online ? "bg-[#1B4332]" : "bg-[#A89A80]"
              }`}
            />
            <span className="text-[13px] font-semibold text-[#6B6357]">
              {online ? t("label_online") : t("label_offline")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-[#E7DFD2] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setLang("am")}
                aria-pressed={lang === "am"}
                className={`min-h-[40px] rounded-full px-3 text-[14px] font-semibold transition ${
                  lang === "am"
                    ? "bg-[#26221C] text-[#FAF6EF]"
                    : "text-[#6B6357]"
                }`}
              >
                አማ
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`min-h-[40px] rounded-full px-3 text-[14px] font-semibold transition ${
                  lang === "en"
                    ? "bg-[#26221C] text-[#FAF6EF]"
                    : "text-[#6B6357]"
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={onLock}
              aria-label={t("action_lock")}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E7DFD2] bg-white text-[#3C3830] transition active:scale-95"
            >
              <Lock size={20} weight="bold" />
            </button>
          </div>
        </div>
        <div className="px-5 pb-3 pt-2">
          <button
            type="button"
            onClick={quickExit}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#9B1C1C] text-[15px] font-bold tracking-wide text-white shadow-sm transition hover:bg-[#841717] active:scale-[0.99]"
          >
            <ArrowSquareOut size={18} weight="bold" />
            {t("action_quick_exit")}
          </button>
        </div>
      </header>

      <main className="flex-1 px-5 pb-6 pt-5">{children}</main>

      <nav className="sticky bottom-0 z-20 border-t border-[#E7DFD2] bg-[#FAF6EF]/95 backdrop-blur">
        <div className="grid grid-cols-6 sm:grid-cols-8">
          {NAV.map(({ key, icon: Icon, label }) => {
            const active = key === screen;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(key)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 transition ${
                  active ? "text-[#9B1C1C]" : "text-[#7C7365]"
                }`}
              >
                <Icon size={22} weight={active ? "fill" : "regular"} />
                <span className="text-[13px] leading-none font-semibold">
                  {t(label)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}