import { ArrowSquareOut, FirstAidKit, MapPin, Phone } from "@phosphor-icons/react";
import { hospitals, hotlines, mapsUrl } from "../data/hospitals";
import { useI18n } from "../lib/i18n";
import { SpeakButton } from "../components/Shell";

export default function Care() {
  const { t, lang } = useI18n();

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9B1C1C]">
          {t("step_label")} 03
        </p>
        <h2 className="mt-1 text-[26px] font-bold leading-tight text-[#26221C] text-balance">
          {t("care_title")}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#5C5548] text-pretty">
          {t("care_intro")}
        </p>
      </header>

      <ul className="space-y-3">
        {hospitals.map((hospital) => {
          const name = lang === "am" ? hospital.nameAm : hospital.nameEn;
          const address = lang === "am" ? hospital.addressAm : hospital.addressEn;
          return (
            <li
              key={hospital.id}
              className="rounded-2xl border border-[#E7DFD2] bg-white p-4 shadow-[0_1px_2px_rgba(38,34,28,0.05)]"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#9B1C1C]/8 text-[#9B1C1C]">
                  <FirstAidKit size={22} weight="bold" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold leading-snug text-[#26221C]">
                    {name}
                  </h3>
                  {hospital.oneStop && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#1B4332]/10 px-2.5 py-0.5 text-[13px] font-semibold text-[#1B4332]">
                      {t("care_one_stop")}
                    </span>
                  )}
                  <p className="mt-2 flex items-start gap-1.5 text-[15px] leading-relaxed text-[#5C5548]">
                    <MapPin size={17} weight="bold" className="mt-0.5 shrink-0 text-[#8A8171]" />
                    {address}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href={`tel:${hospital.phone.replace(/\s/g, "")}`}
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#1B4332] text-[15px] font-bold text-white transition active:scale-[0.99]"
                >
                  <Phone size={18} weight="bold" />
                  {t("care_call")} · {hospital.phone}
                </a>
                <a
                  href={mapsUrl(hospital.mapsQuery)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[#E7DFD2] bg-white text-[15px] font-bold text-[#26221C] transition hover:border-[#9B1C1C]/40"
                >
                  <ArrowSquareOut size={18} weight="bold" />
                  {t("care_maps")}
                </a>
              </div>

              <div className="mt-3">
                <SpeakButton text={`${name}. ${address}. ${hospital.phone}`} />
              </div>
            </li>
          );
        })}
      </ul>

      <section className="rounded-2xl border border-[#E7DFD2] bg-[#F7F2E9] p-4">
        <h3 className="text-[13px] font-semibold uppercase tracking-wide text-[#7C7365]">
          {t("care_hotlines")}
        </h3>
        <ul className="mt-2 space-y-2">
          {hotlines.map((line) => (
            <li key={line.id}>
              <a
                href={`tel:${line.number}`}
                className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-[#E7DFD2] bg-white px-4 transition hover:border-[#9B1C1C]/40"
              >
                <span className="flex flex-col">
                  <span className="text-[17px] font-bold text-[#26221C]">
                    {lang === "am" ? line.labelAm : line.labelEn}
                  </span>
                  <span className="text-[13px] text-[#7C7365]">
                    {lang === "am" ? line.noteAm : line.noteEn}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-[#9B1C1C] px-3 py-2 text-[15px] font-bold text-white">
                  <Phone size={16} weight="bold" />
                  {line.number}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] leading-relaxed text-[#7C7365]">
          {t("care_offline_note")} {t("care_verify_note")}
        </p>
      </section>

      <SpeakButton text={`${t("care_title")}. ${t("care_intro")}`} />
    </div>
  );
}