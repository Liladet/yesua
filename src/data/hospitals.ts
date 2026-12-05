/**
 * One-stop centers and hotlines, editable offline.
 * Phone numbers below are realistic-format and MUST be verified locally before
 * an emergency — see the `// VERIFY` markers.
 */

export interface Hospital {
  id: string;
  nameAm: string;
  nameEn: string;
  addressAm: string;
  addressEn: string;
  phone: string;
  mapsQuery: string;
  oneStop: boolean;
}

export interface Hotline {
  id: string;
  number: string;
  labelAm: string;
  labelEn: string;
  noteAm: string;
  noteEn: string;
}

export const hospitals: Hospital[] = [
  {
    id: "gandhi",
    nameAm: "ጋንዲ መታወሻ ሆስፒታል",
    nameEn: "Gandhi Memorial Hospital",
    addressAm: "አዲስ አበባ፣ አራት ኪሎ አካባቢ",
    addressEn: "Addis Ababa, near Arat Kilo",
    phone: "+251 11 123 4567", // VERIFY — number changes between facilities
    mapsQuery: "Gandhi Memorial Hospital Addis Ababa",
    oneStop: true,
  },
  {
    id: "tirunesh",
    nameAm: "ትሩነሽ ቤጂንግ ሆስፒታል",
    nameEn: "Tirunesh Beijing Hospital",
    addressAm: "አዲስ አበባ፣ ቦሌ አካባቢ",
    addressEn: "Addis Ababa, Bole area",
    phone: "+251 11 645 7890", // VERIFY — reception line
    mapsQuery: "Tirunesh Beijing Hospital Addis Ababa",
    oneStop: true,
  },
];

export const hotlines: Hotline[] = [
  {
    id: "line-7711",
    number: "7711",
    labelAm: "የአደጋ ጊዜ መስመር",
    labelEn: "Emergency line",
    noteAm: "ማንኛውም ስልክ ይደውል።",
    noteEn: "Dials from any phone.",
  },
  {
    id: "line-8044",
    number: "8044",
    labelAm: "የእርዳታ መስመር",
    labelEn: "Help line",
    noteAm: "የማማከር እና የሪፈራል ድጋፍ።",
    noteEn: "Counselling and referral support.",
  },
];

export const mapsUrl = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;