/**
 * Offline bilingual legal guide, bundled as plain data.
 * A deterministic decision tree — no fetch, no API keys, no external AI.
 * Every path ends in concrete advice and (optionally) a referral button.
 */

export type Referral = "care" | "advocate" | "hotline";

export interface GuideOption {
  labelAm: string;
  labelEn: string;
  next: string;
}

export interface GuideNode {
  id: string;
  questionAm: string;
  questionEn: string;
  options?: GuideOption[];
  adviceAm?: string;
  adviceEn?: string;
  referral?: Referral;
}

export const GUIDE_START = "start";

export const legalGuide: Record<string, GuideNode> = {
  start: {
    id: "start",
    questionAm:
      "አሁን በአደጋ ላይ ነህ/ናት? ሰው እየረበሸህ/ሽ ወይም እየተደረሰብህ/ሽ ነው?",
    questionEn: "Are you in immediate danger right now?",
    options: [
      {
        labelAm: "አዎ — አሁን አደጋ ላይ ነው",
        labelEn: "Yes — I am in danger now",
        next: "danger_now",
      },
      {
        labelAm: "አይ — ከአደጋ ውጭ ነው",
        labelEn: "No — I am safe for now",
        next: "after_safety",
      },
    ],
  },
  danger_now: {
    id: "danger_now",
    questionAm: "አደጋውን ለማቆም ምን ማድረግ ትችላለህ/ሺ?",
    questionEn: "What can you do to stop the danger?",
    adviceAm:
      "ወደ ደህንነት ቦታ ሄደህ/ሽ የ7711 ቸኮሌት ደውል። በመተግበሪያው ውስጥ SOS ተኳት — አድራሻህን/ሽ ይላካል። ለሕክምና ወደ አንድ-ቦታ ማዕከል ሂድ/ሪ።",
    adviceEn:
      "Move somewhere safe and call 7711. Tap SOS in this app to share your location. Go to a one-stop center for medical care.",
    referral: "hotline",
    options: [
      {
        labelAm: "ከአደጋው በኋላ ምን ማድረግ አለብኝ?",
        labelEn: "What should I do after?",
        next: "after_safety",
      },
    ],
  },
  after_safety: {
    id: "after_safety",
    questionAm: "ቀጥሎ ምን ይረዳሃል/ሻል?",
    questionEn: "What do you need next?",
    options: [
      {
        labelAm: "ሕክምና እና ማረጋገጫ ማሰባሰብ",
        labelEn: "Medical care and evidence",
        next: "medical",
      },
      {
        labelAm: "ለፖሊስ ሪፖርት ማድረፍ",
        labelEn: "Reporting to the police",
        next: "police",
      },
      {
        labelAm: "ለማረጋገጫ ማስረጃ መጠበቅ",
        labelEn: "Preserving evidence",
        next: "evidence",
      },
      {
        labelAm: "የመጠለያ ቦታ",
        labelEn: "Finding shelter",
        next: "shelter",
      },
      {
        labelAm: "ነጻ የሕግ ምክር",
        labelEn: "Free legal aid",
        next: "legal_aid",
      },
      {
        labelAm: "የጥበቃ ትዕዛዝ",
        labelEn: "A protection order",
        next: "protection",
      },
    ],
  },
  medical: {
    id: "medical",
    questionAm: "ሕክምና ስለ ጥቃት",
    questionEn: "About medical care after an assault",
    adviceAm:
      "በ72 ሰዓት ውስጥ ወደ አንድ-ቦታ ማዕከል ሂድ/ሪ። PEP (ከሽምግልና በኋላ መከላከያ) እና ድንገተኛ የእርግዝና መከላከያ ሊሰጥ ይችላል። ለሕክምና የፖሊስ ሪፖርት አያስፈልግም።",
    adviceEn:
      "Go to a one-stop center within 72 hours. PEP (post-exposure prophylaxis) and emergency contraception may be offered. You do NOT need a police report to get medical care.",
    referral: "care",
  },
  police: {
    id: "police",
    questionAm: "ሪፖርት ስለ መስጠት",
    questionEn: "About making a police report",
    adviceAm:
      "ከኤክስፐርት ጋር ለመነጋገር የሴት ሰራዊት መጠየቅ ትችላለህ/ሺ። ሪፖርት ስትሰጥ የጽሑፍ ደረሰኝ ጠይቅ/ጪ። አንድ-ቦታ ማዕከል ለሕክምና የፖሊስ ሪፖርት አያስፈልግም።",
    adviceEn:
      "You can ask for a female officer. When you report, request a written receipt. Remember: a one-stop center gives care without a police report.",
    referral: "advocate",
  },
  evidence: {
    id: "evidence",
    questionAm: "ማረጋገጫ ስለ መጠበቅ",
    questionEn: "About preserving evidence",
    adviceAm:
      "የቁሳቁስ ላብሻ ከመቀየርህ/ሽ በፊት ፎቶ አንሳ/ሪ። የጊዜ ማሰሙኛዎች ወሳኝ ናቸው። በመተግበሪያው ውስጥ ባለው ደረጃ ማረጋገጫ ማከማቻ (Vault) ፋይሎችን በ SHA-256 አሻሚ ማስቀመጥ ትችላለህ/ሺ።",
    adviceEn:
      "Photograph injuries before washing or changing clothes — timestamps matter. You can store files with a SHA-256 fingerprint in the Evidence vault in this app.",
    referral: "care",
  },
  shelter: {
    id: "shelter",
    questionAm: "ስለ መጠለያ",
    questionEn: "About finding shelter",
    adviceAm:
      "AWSAD (ለሴቶች መጠለያ እና ልማት ማህበር) ደህንነቱ የተጠበቀ መጠለያ እና ስነ-ፈረጃዊ ድጋፍ ይሰጣል።",
    adviceEn:
      "AWSAD (Association for Women's Sanctuary and Development) offers safe shelter and psychosocial support.",
    referral: "advocate",
  },
  legal_aid: {
    id: "legal_aid",
    questionAm: "ስለ ነጻ የሕግ ድጋፍ",
    questionEn: "About free legal aid",
    adviceAm:
      "EWLA (የኢትዮጵያ የሴቶች ዓቃቤ ሕግ ማህበር) ነጻ የሕግ ምክርና ውክልና ይሰጣል። በመተግበሪያው ውስጥ ጉዳይ ኮድ ፍጠር እና ለዓቃቤ ሕግህ/ሽ አሳይ/ሪ።",
    adviceEn:
      "EWLA (Ethiopian Women Lawyers Association) provides free legal counselling and representation. Create a case code in this app to share with your advocate.",
    referral: "advocate",
  },
  protection: {
    id: "protection",
    questionAm: "ስለ የጥበቃ ትዕዛዝ",
    questionEn: "About a protection order",
    adviceAm:
      "ከጠባቂ ጋር ለመሄድ ወደ ፍርድ ቤት ማመልከት መቻል ትችላለህ/ሺ። የ EWLA ዓቃቤ ሕግ ሊረዳሃል/ሻል። ማረጋገጫና ሪፖርት አብረውህ/ሽ ይሁኑ።",
    adviceEn:
      "You can apply to a court for a protection order, and a lawyer from EWLA can help. Bring your evidence and any report numbers with you.",
    referral: "advocate",
  },
};
