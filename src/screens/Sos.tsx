import { useCallback, useEffect, useState } from "react";
import {
  CaretRight,
  Clock,
  Crosshair,
  MapPin,
  PaperPlaneTilt,
  Siren,
  Warning,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  getSettings,
  listSosQueue,
  markSosSent,
  queueSos,
  sendTelegram,
  type SosEntry,
} from "../lib/db";
import { useI18n } from "../lib/i18n";
import { SpeakButton } from "../components/Shell";

type Status = "idle" | "locating" | "sending" | "sent" | "queued" | "error";

function readPosition(): Promise<{ lat: number; lon: number } | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    );
  });
}

function buildMessage(coords: string, iso: string): string {
  const lines = [
    `EMERGENCY ALERT — ${iso}`,
    coords ? `Location: ${coords}` : "Location: unavailable",
  ];
  if (coords) {
    lines.push(`Map: https://maps.google.com/?q=${encodeURIComponent(coords)}`);
  }
  lines.push("Sent from a Yesua device.");
  return lines.join("\n");
}

/** Re-send anything still queued. Called by the app when connectivity returns. */
export async function retryPendingSos(): Promise<number> {
  if (!navigator.onLine) return 0;
  const settings = await getSettings();
  if (!settings?.telegramToken || !settings?.telegramChatId) return 0;
  const queue = await listSosQueue();
  let delivered = 0;
  for (const entry of queue) {
    if (entry.sent || entry.id === undefined) continue;
    const ok = await sendTelegram(
      settings.telegramToken,
      settings.telegramChatId,
      entry.payload,
    );
    if (ok) {
      await markSosSent(entry.id);
      delivered += 1;
    }
  }
  return delivered;
}

export default function Sos({
  online,
  onGoSettings,
}: {
  online: boolean;
  onGoSettings: () => void;
}) {
  const { t } = useI18n();
  const [status, setStatus] = useState<Status>("idle");
  const [coords, setCoords] = useState("");
  const [message, setMessage] = useState("");
  const [queue, setQueue] = useState<SosEntry[]>([]);

  const refreshQueue = useCallback(async () => {
    try {
      const rows = await listSosQueue();
      setQueue(rows.filter((row) => !row.sent));
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    void refreshQueue();
  }, [refreshQueue]);

  useEffect(() => {
    if (!online) return;
    let active = true;
    retryPendingSos()
      .then(async (delivered) => {
        if (!active) return;
        await refreshQueue();
        if (delivered > 0) toast.success(t("sos_telegram_sent"));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [online, refreshQueue, t]);

  const sendAlert = async () => {
    if (status === "locating" || status === "sending") return;
    setStatus("locating");
    const position = await readPosition();
    const coordsText = position
      ? `${position.lat.toFixed(5)}, ${position.lon.toFixed(5)}`
      : "";
    setCoords(coordsText);

    const iso = new Date().toISOString();
    const payload = buildMessage(coordsText, iso);
    setMessage(payload);
    setStatus("sending");

    let entryId: number | null = null;
    try {
      entryId = await queueSos({
        createdAt: iso,
        payload,
        gps: coordsText,
        sent: false,
      });
    } catch {
      toast.error(t("sos_error"));
      setStatus("error");
      return;
    }

    const settings = await getSettings();
    let delivered = false;
    if (settings?.telegramToken && settings?.telegramChatId && navigator.onLine) {
      delivered = await sendTelegram(
        settings.telegramToken,
        settings.telegramChatId,
        payload,
      );
    }

    if (delivered && entryId !== null) {
      try {
        await markSosSent(entryId);
      } catch {
        /* keep it queued if the write fails */
      }
      setStatus("sent");
      toast.success(t("sos_telegram_sent"));
    } else {
      setStatus("queued");
      toast.message(t("sos_sent_queued"));
    }
    await refreshQueue();
  };

  const smsBody = encodeURIComponent(message || buildMessage("", new Date().toISOString()));
  const smsHref = `sms:7711?&body=${smsBody}`;

  const locationNote =
    status === "locating"
      ? t("sos_gps_wait")
      : coords
        ? t("sos_gps_ok")
        : status === "idle"
          ? ""
          : t("sos_gps_denied");

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("step_label")} 01
        </p>
        <h2 className="mt-1 text-[26px] font-bold leading-tight text-[#26221C] text-balance">
          {t("sos_title")}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("sos_intro")}
        </p>
      </header>

      <button
        type="button"
        onClick={() => void sendAlert()}
        disabled={status === "locating" || status === "sending"}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl bg-[#9B1C1C] px-5 py-8 text-white shadow-[0_10px_24px_-12px_rgba(155,28,28,0.8)] transition active:scale-[0.99] disabled:opacity-80"
      >
        <Siren size={40} weight="fill" />
        <span className="text-[20px] font-bold">
          {status === "locating"
            ? t("sos_gps_wait")
            : status === "sending"
              ? t("sos_sending")
              : t("sos_send")}
        </span>
        <span className="text-[13px] font-medium text-white/80">
          {online ? t("label_online") : t("label_offline")}
        </span>
      </button>

      {locationNote && (
        <p className="flex items-center gap-2 rounded-xl border border-[#E7DFD2] bg-white px-4 py-3 text-[14px] font-medium text-[#4A443A]">
          <Crosshair size={18} weight="bold" className="text-[#1B4332]" />
          {locationNote}
        </p>
      )}

      {(status === "queued" || status === "sent") && (
        <p className="rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/8 px-4 py-3 text-[15px] font-semibold text-[#1B4332]">
          {status === "sent" ? t("sos_sent_local") : t("sos_sent_queued")}
        </p>
      )}
      {status === "error" && (
        <p className="rounded-xl border border-[#9B1C1C]/25 bg-[#9B1C1C]/8 px-4 py-3 text-[15px] font-semibold text-[#9B1C1C]">
          {t("sos_error")}
        </p>
      )}

      <a
        href={smsHref}
        className="flex min-h-[56px] w-full items-center justify-between gap-2 rounded-xl border border-[#E7DFD2] bg-white px-4 text-[16px] font-bold text-[#26221C] transition hover:border-[#9B1C1C]/40"
      >
        <span className="flex items-center gap-3">
          <PaperPlaneTilt size={22} weight="bold" className="text-[#9B1C1C]" />
          {t("sos_sms")}
        </span>
        <CaretRight size={18} weight="bold" className="text-[#8A8171]" />
      </a>
      <p className="text-[13px] leading-relaxed text-[#7C7365]">
        {t("sos_sms_hint")}
      </p>

      {message && (
        <div className="rounded-xl border border-[#E7DFD2] bg-white p-4">
          <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-[#7C7365]">
            <Clock size={16} weight="bold" />
            {t("sos_last_alert")}
          </p>
          <pre className="mt-2 whitespace-pre-wrap break-words font-sans text-[14px] leading-relaxed text-[#3C3830]">
            {message}
          </pre>
          {coords && (
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(coords)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#1B4332] underline decoration-[#1B4332]/40 underline-offset-4"
            >
              <MapPin size={18} weight="bold" />
              {coords}
            </a>
          )}
        </div>
      )}

      <div className="rounded-xl border border-[#E7DFD2] bg-white p-4">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-[#7C7365]">
          {t("sos_queue_title")}
        </p>
        {queue.length === 0 ? (
          <p className="mt-2 text-[15px] text-[#5C5548]">{t("sos_queue_none")}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {queue.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-2 text-[14px] text-[#3C3830]"
              >
                <Warning size={16} weight="bold" className="text-[#9B1C1C]" />
                {new Date(entry.createdAt).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[14px] leading-relaxed text-[#7C7365]">
          {t("sos_telegram_missing")}
        </p>
        <button
          type="button"
          onClick={onGoSettings}
          className="mt-2 inline-flex min-h-[48px] items-center gap-1 text-[15px] font-bold text-[#9B1C1C]"
        >
          {t("sos_open_settings")}
          <CaretRight size={16} weight="bold" />
        </button>
      </div>

      <SpeakButton text={`${t("sos_title")}. ${t("sos_intro")}`} />
    </div>
  );
}