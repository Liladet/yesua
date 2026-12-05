import { useCallback, useRef, useState } from "react";
import { CloudSun } from "@phosphor-icons/react";
import type { DisguiseMode } from "../lib/db";
import { PinPad } from "./Shell";
import { useI18n } from "../lib/i18n";

interface DisguisesProps {
  mode: DisguiseMode;
  onUnlock: () => void;
  submitPin: (pin: string) => Promise<boolean>;
}

/* ------------------------------- calculator ------------------------------- */

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded);
}

function calculate(a: number, b: number, op: string): number {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

function Calculator({ onUnlock }: { onUnlock: () => void }) {
  const [display, setDisplay] = useState("0");
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const longPress = useRef<number | null>(null);
  const longFired = useRef(false);

  const reset = () => {
    setDisplay("0");
    setAccumulator(null);
    setOperator(null);
    setFresh(true);
  };

  const digit = (value: string) => {
    longFired.current = false;
    if (fresh) {
      setDisplay(value === "." ? "0." : value);
      setFresh(false);
      return;
    }
    if (value === ".") {
      if (!display.includes(".")) setDisplay(`${display}.`);
      return;
    }
    if (display.replace("-", "").replace(".", "").length >= 12) return;
    setDisplay(display === "0" ? value : display + value);
  };

  const chooseOperator = (op: string) => {
    const current = parseFloat(display);
    if (accumulator !== null && operator && !fresh) {
      const result = calculate(accumulator, current, operator);
      setAccumulator(result);
      setDisplay(formatNumber(result));
    } else {
      setAccumulator(current);
    }
    setOperator(op);
    setFresh(true);
  };

  const equals = () => {
    // Discreet trigger: the display reads 1234 and "=" is pressed.
    if (display === "1234") {
      onUnlock();
      return;
    }
    const current = parseFloat(display);
    if (accumulator !== null && operator) {
      const result = calculate(accumulator, current, operator);
      setDisplay(formatNumber(result));
      setAccumulator(null);
      setOperator(null);
      setFresh(true);
    }
  };

  const unary = (kind: "clear" | "sign" | "percent") => {
    if (kind === "clear") {
      reset();
      return;
    }
    const current = parseFloat(display) || 0;
    setDisplay(
      formatNumber(kind === "sign" ? current * -1 : current / 100),
    );
    setFresh(true);
  };

  const startLongPress = () => {
    longFired.current = false;
    longPress.current = window.setTimeout(() => {
      longFired.current = true;
      onUnlock();
    }, 800);
  };

  const cancelLongPress = () => {
    if (longPress.current !== null) {
      window.clearTimeout(longPress.current);
      longPress.current = null;
    }
  };

  const keyClass =
    "flex min-h-[64px] items-center justify-center rounded-2xl text-[24px] font-medium transition active:scale-[0.97]";
  const digitClass = `${keyClass} bg-[#F1F0EE] text-[#1C1C1C] hover:bg-[#E6E4E1]`;
  const fnClass = `${keyClass} bg-[#DDE1E3] text-[#1C1C1C] hover:bg-[#D0D5D8]`;
  const opClass = `${keyClass} bg-[#4B5358] text-white hover:bg-[#3C4347]`;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAF8] px-4 pb-6 pt-8">
      <div className="flex-1" />
      <div className="mb-5 text-right">
        <p className="text-[13px] font-medium text-[#8B8B8B]">=</p>
        <p
          className="truncate text-[52px] font-light leading-none tracking-tight text-[#1C1C1C]"
          aria-live="polite"
        >
          {display}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        <button type="button" className={fnClass} onClick={() => unary("clear")}>
          C
        </button>
        <button type="button" className={fnClass} onClick={() => unary("sign")}>
          ±
        </button>
        <button
          type="button"
          className={fnClass}
          onClick={() => unary("percent")}
        >
          %
        </button>
        <button
          type="button"
          className={opClass}
          onClick={() => chooseOperator("÷")}
          aria-label="divide"
        >
          ÷
        </button>

        {["7", "8", "9"].map((n) => (
          <button
            key={n}
            type="button"
            className={digitClass}
            onClick={() => digit(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className={opClass}
          onClick={() => chooseOperator("×")}
          aria-label="multiply"
        >
          ×
        </button>

        {["4", "5", "6"].map((n) => (
          <button
            key={n}
            type="button"
            className={digitClass}
            onClick={() => digit(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className={opClass}
          onClick={() => chooseOperator("−")}
          aria-label="subtract"
        >
          −
        </button>

        {["1", "2", "3"].map((n) => (
          <button
            key={n}
            type="button"
            className={digitClass}
            onClick={() => digit(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className={opClass}
          onClick={() => chooseOperator("+")}
          aria-label="add"
        >
          +
        </button>

        <button
          type="button"
          className={`${digitClass} col-span-2`}
          onClick={() => digit("0")}
        >
          0
        </button>
        <button type="button" className={digitClass} onClick={() => digit(".")}>
          .
        </button>
        <button
          type="button"
          className={opClass}
          onPointerDown={startLongPress}
          onPointerUp={cancelLongPress}
          onPointerLeave={cancelLongPress}
          onPointerCancel={cancelLongPress}
          onClick={() => {
            if (longFired.current) {
              longFired.current = false;
              return;
            }
            equals();
          }}
        >
          =
        </button>
      </div>
    </div>
  );
}

/* -------------------------------- weather -------------------------------- */

const HOURS = [
  { time: "Now", temp: 24, icon: "partly" },
  { time: "11", temp: 25, icon: "partly" },
  { time: "12", temp: 27, icon: "sun" },
  { time: "13", temp: 28, icon: "sun" },
  { time: "14", temp: 27, icon: "partly" },
  { time: "15", temp: 25, icon: "cloud" },
];

const DAYS = [
  { day: "Mon", high: 26, low: 14 },
  { day: "Tue", high: 25, low: 13 },
  { day: "Wed", high: 24, low: 13 },
  { day: "Thu", high: 23, low: 12 },
  { day: "Fri", high: 25, low: 14 },
];

function Weather({
  onUnlock,
  submitPin,
}: {
  onUnlock: () => void;
  submitPin: (pin: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [pinOpen, setPinOpen] = useState(false);
  const longPress = useRef<number | null>(null);

  const start = () => {
    longPress.current = window.setTimeout(() => setPinOpen(true), 800);
  };
  const cancel = () => {
    if (longPress.current !== null) {
      window.clearTimeout(longPress.current);
      longPress.current = null;
    }
  };

  const handlePin = useCallback(
    async (pin: string) => {
      const ok = await submitPin(pin);
      if (ok) {
        setPinOpen(false);
        onUnlock();
      }
      return ok;
    },
    [onUnlock, submitPin],
  );

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#2C4A6B] via-[#3E6187] to-[#7C97B3] px-5 pb-8 pt-12 text-white">
      <div className="text-center">
        <p className="text-[17px] font-medium text-white/85">Addis Ababa</p>
        <button
          type="button"
          onPointerDown={start}
          onPointerUp={cancel}
          onPointerLeave={cancel}
          onPointerCancel={cancel}
          className="mx-auto mt-1 block text-[86px] font-thin leading-none tracking-tighter"
          aria-label="Current temperature"
        >
          24°
        </button>
        <p className="mt-1 text-[16px] font-medium text-white/85">
          Partly Cloudy
        </p>
        <p className="text-[15px] text-white/70">H:27° L:15°</p>
      </div>

      <div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur">
        <p className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-white/70">
          Hourly forecast
        </p>
        <div className="flex justify-between gap-1">
          {HOURS.map((hour) => (
            <div key={hour.time} className="flex flex-col items-center gap-2">
              <span className="text-[13px] text-white/75">{hour.time}</span>
              <CloudSun size={22} weight="duotone" />
              <span className="text-[15px] font-semibold">{hour.temp}°</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur">
        <p className="mb-2 text-[13px] font-semibold uppercase tracking-wider text-white/70">
          5-day forecast
        </p>
        <ul>
          {DAYS.map((day) => (
            <li
              key={day.day}
              className="flex items-center justify-between border-b border-white/10 py-2.5 last:border-0"
            >
              <span className="w-12 text-[15px] font-medium">{day.day}</span>
              <CloudSun size={20} weight="duotone" />
              <span className="text-[15px] tabular-nums text-white/80">
                {day.low}° / {day.high}°
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 text-center text-[13px] text-white/55">
        Updated just now · Offline forecast
      </p>

      {pinOpen && (
        <div className="absolute inset-0 z-10 flex items-end bg-black/40 p-3 backdrop-blur-sm">
          <div className="w-full rounded-2xl border border-[#E7DFD2] bg-[#FAF6EF] p-4">
            <PinPad
              title={t("pin_enter")}
              errorText={t("vault_pin_wrong")}
              onSubmit={handlePin}
            />
            <button
              type="button"
              onClick={() => setPinOpen(false)}
              className="mt-3 min-h-[48px] w-full rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-semibold text-[#6B6357]"
            >
              {t("close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------- switch -------------------------------- */

export default function Disguises({
  mode,
  onUnlock,
  submitPin,
}: DisguisesProps) {
  if (mode === "weather") {
    return <Weather onUnlock={onUnlock} submitPin={submitPin} />;
  }
  return <Calculator onUnlock={onUnlock} />;
}