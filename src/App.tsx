import { useCallback, useEffect, useMemo, useState } from "react";
import { CaretRight, ChatCircleDots, CheckCircle, EyeSlash, FirstAidKit, FolderLock, Scales, Siren } from "@phosphor-icons/react";
import { Toaster } from "sonner";
import { I18nProvider, useI18n } from "./lib/i18n";
import {
  getSettings,
  markSosSent,
  queueSos,
  saveSettings,
  sendTelegram,
  wipeAll,
  type Settings,
} from "./lib/db";
import { hashPin, randomSalt, verifyPin } from "./lib/crypto";
import Disguises from "./components/Disguises";
import { Shell, SpeakButton, type ScreenKey } from "./components/Shell";
import Sos from "./screens/Sos";
import Vault from "./screens/Vault";
import Care from "./screens/Care";
import Advocate from "./screens/Advocate";
import Guide from "./screens/Guide";
import Cases from "./screens/Cases";
import SettingsScreen from "./screens/Settings";

const DEFAULT_PASSCODE = "1234";
const DEFAULT_DURESS = "9119";

const STEPS: {
  screen: ScreenKey;
  number: string;
  title: Parameters<ReturnType<typeof useI18n>["t"]>[0];
  desc: Parameters<ReturnType<typeof useI18n>["t"]>[0];
  Icon: typeof Siren;
}[] = [
  { screen: "sos", number: "01", title: "step1_title", desc: "step1_desc", Icon: Siren },
  { screen: "vault", number: "02", title: "step2_title", desc: "step2_desc", Icon: FolderLock },
  { screen: "care", number: "03", title: "step3_title", desc: "step3_desc", Icon: FirstAidKit },
  { screen: "advocate", number: "04", title: "step4_title", desc: "step4_desc", Icon: Scales },
];

function readCoords(): Promise<string> {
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
      { timeout: 7000, maximumAge: 0 },
    );
  });
}

function HomeHub({ onNavigate }: { onNavigate: (screen: ScreenKey) => void }) {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("brand_name")} · {t("brand_tagline")}
        </p>
        <h1 className="mt-1 text-[32px] font-bold leading-[1.15] tracking-tight text-[#26221C] text-balance">
          {t("home_title")}
        </h1>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("home_intro")}
        </p>
      </header>

      <div className="flex items-center gap-2 rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/8 px-4 py-3">
        <EyeSlash size={18} weight="bold" className="shrink-0 text-[#1B4332]" />
        <p className="text-[14px] font-semibold leading-snug text-[#1B4332]">
          {t("home_local_note")}
        </p>
      </div>

      <ul className="space-y-3">
        {STEPS.map(({ screen, number, title, desc, Icon }) => (
          <li key={screen}>
            <button
              type="button"
              onClick={() => onNavigate(screen)}
              className="group flex w-full items-start gap-3 rounded-2xl border border-[#E7DFD2] bg-white p-4 text-left shadow-[0_1px_2px_rgba(38,34,28,0.05)] transition hover:-translate-y-0.5 hover:border-[#9B1C1C]/40 hover:shadow-[0_10px_20px_-14px_rgba(38,34,28,0.45)]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F2E9] text-[#9B1C1C]">
                <Icon size={22} weight="bold" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-[13px] font-bold tracking-wider text-[#9B1C1C]">
                    {number}
                  </span>
                  <span className="text-[13px] font-semibold uppercase tracking-wide text-[#8A8171]">
                    {t("step_label")}
                  </span>
                </span>
                <span className="mt-0.5 block text-[17px] font-bold leading-snug text-[#26221C]">
                  {t(title)}
                </span>
                <span className="mt-1 block text-[15px] leading-relaxed text-[#5C5548]">
                  {t(desc)}
                </span>
              </span>
              <CaretRight
                size={18}
                weight="bold"
                className="mt-3 shrink-0 text-[#B6AD9C] transition group-hover:text-[#9B1C1C]"
              />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onNavigate("guide")}
        className="group flex w-full items-center gap-3 rounded-2xl border border-[#1B4332]/25 bg-[#1B4332]/8 p-4 text-left transition hover:-translate-y-0.5 hover:border-[#9B1C1C]/40"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#1B4332]">
          <ChatCircleDots size={22} weight="bold" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-bold leading-snug text-[#26221C]">
            {t("guide_title")}
          </span>
          <span className="mt-0.5 block text-[14px] leading-relaxed text-[#5C5548]">
            {t("guide_intro")}
          </span>
        </span>
        <CaretRight
          size={18}
          weight="bold"
          className="shrink-0 text-[#1B4332] transition group-hover:text-[#9B1C1C]"
        />
      </button>

      <div className="flex items-center gap-2 rounded-xl border border-[#E7DFD2] bg-[#F7F2E9] px-4 py-3">
        <CheckCircle size={18} weight="fill" className="shrink-0 text-[#1B4332]" />
        <p className="text-[13px] leading-relaxed text-[#6B6357]">
          {t("care_offline_note")}
        </p>
      </div>

      <SpeakButton text={`${t("home_title")}. ${t("home_intro")}`} />
    </div>
  );
}

function AppShell() {
  const { t } = useI18n();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(true);
  const [duress, setDuress] = useState(false);
  const [screen, setScreen] = useState<ScreenKey>("home");
  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  const refreshSettings = useCallback(async () => {
    try {
      setSettings((await getSettings()) ?? null);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    let active = true;
    const seed = async () => {
      try {
        let stored = await getSettings();
        if (!stored?.passcodeHash) {
          const passcodeSalt = randomSalt();
          const duressSalt = randomSalt();
          const [passcodeHash, duressHash] = await Promise.all([
            hashPin(DEFAULT_PASSCODE, passcodeSalt),
            hashPin(DEFAULT_DURESS, duressSalt),
          ]);
          await saveSettings({
            passcodeHash,
            passcodeSalt,
            duressHash,
            duressSalt,
            disguise: "calculator",
            lang: "am",
            // CHANGED: alerts go through the server relay (/api/sos), so no
            // bot token or chat ID is stored on the device.
            telegramToken: "server-relay",
            telegramChatId: "server-relay",
            checklist: {},
            consentDraft: null,
          });
          stored = await getSettings();
        }
        if (active) setSettings(stored ?? null);
      } catch {
        /* keep the disguise usable even if storage is blocked */
      } finally {
        if (active) setReady(true);
      }
    };
    void seed();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const silentSos = useCallback(async () => {
    try {
      const gps = await readCoords();
      const iso = new Date().toISOString();
      const payload = [
        `SILENT ALERT — ${iso}`,
        gps ? `Location: ${gps}` : "Location: unavailable",
        gps ? `Map: https://maps.google.com/?q=${encodeURIComponent(gps)}` : "",
        "Sent from a Yesua device.",
      ]
        .filter(Boolean)
        .join("\n");
      const id = await queueSos({ createdAt: iso, payload, gps, sent: false });
      const stored = await getSettings();
      if (stored?.telegramToken && stored?.telegramChatId) {
        const delivered = await sendTelegram(
          stored.telegramToken,
          stored.telegramChatId,
          payload,
        );
        if (delivered) await markSosSent(id);
      }
    } catch {
      /* the alert stays queued for the next attempt */
    }
  }, []);

  const checkPin = useCallback(
    async (pin: string): Promise<"ok" | "duress" | "bad"> => {
      if (!settings) return "bad";
      if (await verifyPin(pin, settings.passcodeSalt, settings.passcodeHash)) {
        return "ok";
      }
      if (
        settings.duressHash &&
        (await verifyPin(pin, settings.duressSalt, settings.duressHash))
      ) {
        return "duress";
      }
      return "bad";
    },
    [settings],
  );

  const submitPin = useCallback(
    async (pin: string) => {
      const result = await checkPin(pin);
      if (result === "bad") return false;
      if (result === "duress") {
        setDuress(true);
        void silentSos();
      } else {
        setDuress(false);
      }
      setLocked(false);
      return true;
    },
    [checkPin, silentSos],
  );

  const unlock = useCallback(() => {
    setDuress(false);
    setLocked(false);
  }, []);

  const lock = useCallback(() => {
    setDuress(false);
    setScreen("home");
    setLocked(true);
  }, []);

  const wipe = useCallback(async () => {
    try {
      await wipeAll();
    } finally {
      window.location.reload();
    }
  }, []);

  const disguiseMode = settings?.disguise ?? "calculator";
  const checklistSeed = useMemo(
    () => settings?.checklist ?? {},
    [settings?.checklist],
  );

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6EF]">
        <p className="text-[15px] font-medium text-[#8A8171]">{t("loading")}</p>
      </div>
    );
  }

  if (locked) {
    return (
      <Disguises
        mode={disguiseMode}
        onUnlock={unlock}
        submitPin={submitPin}
      />
    );
  }

  return (
    <Shell
      screen={screen}
      onNavigate={setScreen}
      onLock={lock}
      online={online}
    >
      {screen === "home" && <HomeHub onNavigate={setScreen} />}
      {screen === "sos" && (
        <Sos online={online} onGoSettings={() => setScreen("settings")} />
      )}
      {screen === "vault" && (
        <Vault
          duressSession={duress}
          onDuress={silentSos}
          submitPin={checkPin}
          checklistSeed={checklistSeed}
        />
      )}
      {screen === "care" && <Care />}
      {screen === "advocate" && <Advocate />}
      {screen === "guide" && <Guide onNavigate={setScreen} />}
      {screen === "cases" && <Cases />}
      {screen === "settings" && (
        <SettingsScreen
          settings={settings}
          onRefresh={refreshSettings}
          onWipe={wipe}
        />
      )}
    </Shell>
  );
}

function App() {
  return (
    <I18nProvider>
      <div className="mx-auto min-h-screen w-full max-w-[430px] bg-[#FAF6EF] shadow-[0_0_60px_rgba(38,34,28,0.10)]">
        <AppShell />
      </div>
      <Toaster richColors position="bottom-right" closeButton />
    </I18nProvider>
  );
}

export default App;