/**
 * Offline bilingual legal guide — a deterministic, chat-style decision tree.
 * No fetch, no API keys, no external AI. Every path ends in advice or a referral.
 */
import { useState } from "react";
import {
  ArrowClockwise,
  ArrowLeft,
  ChatCircleDots,
  FirstAidKit,
  Phone,
  Scales,
} from "@phosphor-icons/react";
import { useI18n } from "../lib/i18n";
import { SpeakButton, type ScreenKey } from "../components/Shell";
import { GUIDE_START, legalGuide, type Referral } from "../data/legalGuide";

const REFERRAL_META: Record<
  Referral,
  { label: "guide_ref_care" | "guide_ref_advocate" | "guide_ref_hotline"; Icon: typeof Phone }
> = {
  care: { label: "guide_ref_care", Icon: FirstAidKit },
  advocate: { label: "guide_ref_advocate", Icon: Scales },
  hotline: { label: "guide_ref_hotline", Icon: Phone },
};

export default function Guide({
  onNavigate,
}: {
  onNavigate: (screen: ScreenKey) => void;
}) {
  const { t, lang } = useI18n();
  const [trail, setTrail] = useState<string[]>([GUIDE_START]);
  const current = legalGuide[trail[trail.length - 1]];

  const choose = (next: string) => {
    if (legalGuide[next]) setTrail((prev) => [...prev, next]);
  };
  const back = () => setTrail((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  const restart = () => setTrail([GUIDE_START]);

  const question = lang === "am" ? current.questionAm : current.questionEn;
  const advice = lang === "am" ? current.adviceAm : current.adviceEn;

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("guide_title")}
        </p>
        <h2 className="mt-1 flex items-center gap-2 text-[24px] font-bold leading-tight text-[#26221C] text-balance">
          <ChatCircleDots size={24} weight="bold" className="text-[#1B4332]" />
          {t("guide_title")}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("guide_intro")}
        </p>
      </header>

      <div className="space-y-3 rounded-2xl border border-[#E7DFD2] bg-white p-4">
        {trail.map((id, index) => {
          const node = legalGuide[id];
          const q = lang === "am" ? node.questionAm : node.questionEn;
          const a = lang === "am" ? node.adviceAm : node.adviceEn;
          const isLast = index === trail.length - 1;
          return (
            <div key={`${id}-${index}`} className="space-y-2">
              <div className="flex justify-start">
                <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#F3EDE2] px-4 py-2.5 text-[16px] leading-relaxed text-[#26221C]">
                  {q}
                </p>
              </div>
              {a ? (
                <div className="flex justify-end">
                  <div className="max-w-[90%] rounded-2xl rounded-tr-sm border border-[#1B4332]/25 bg-[#1B4332]/8 px-4 py-3">
                    <p className="text-[16px] leading-relaxed text-[#24402F]">{a}</p>
                    <div className="mt-2">
                      <SpeakButton text={a} />
                    </div>
                    {node.referral && isLast ? (
                      <ReferralButton
                        referral={node.referral}
                        onNavigate={onNavigate}
                      />
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}

        {current.options && current.options.length > 0 ? (
          <div className="space-y-2 pt-1">
            {current.options.map((opt) => (
              <button
                key={opt.next}
                type="button"
                onClick={() => choose(opt.next)}
                className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border border-[#E7DFD2] bg-white px-4 text-left text-[16px] font-semibold text-[#26221C] transition hover:border-[#9B1C1C]/40 hover:bg-[#F7F2E9] active:scale-[0.99]"
              >
                <span>{lang === "am" ? opt.labelAm : opt.labelEn}</span>
                <ArrowLeft
                  size={16}
                  weight="bold"
                  className="shrink-0 rotate-180 text-[#9B1C1C]"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {trail.length > 1 ? (
          <button
            type="button"
            onClick={back}
            className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E7DFD2] bg-white px-4 text-[15px] font-semibold text-[#3C3830] transition active:scale-[0.98]"
          >
            <ArrowLeft size={18} weight="bold" />
            {t("guide_back")}
          </button>
        ) : null}
        <button
          type="button"
          onClick={restart}
          className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E7DFD2] bg-white px-4 text-[15px] font-semibold text-[#3C3830] transition active:scale-[0.98]"
        >
          <ArrowClockwise size={18} weight="bold" />
          {t("guide_start_over")}
        </button>
      </div>

      <p className="text-[13px] leading-relaxed text-[#7C7365]">
        {t("guide_disclaimer")}
      </p>
    </div>
  );
}

function ReferralButton({
  referral,
  onNavigate,
}: {
  referral: Referral;
  onNavigate: (screen: ScreenKey) => void;
}) {
  const { t } = useI18n();
  const meta = REFERRAL_META[referral];
  const Icon = meta.Icon;

  if (referral === "hotline") {
    return (
      <a
        href="tel:7711"
        className="mt-2 flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#9B1C1C] px-4 text-[15px] font-bold text-white transition active:scale-[0.99]"
      >
        <Icon size={18} weight="bold" />
        {t(meta.label)}
      </a>
    );
  }

  const target: ScreenKey = referral === "care" ? "care" : "advocate";
  return (
    <button
      type="button"
      onClick={() => onNavigate(target)}
      className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 text-[15px] font-bold text-white transition active:scale-[0.99]"
    >
      <Icon size={18} weight="bold" />
      {t(meta.label)}
    </button>
  );
}
