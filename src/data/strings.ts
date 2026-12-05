/** Amharic + English dictionary for every visible string. Default: Amharic. */

export type Lang = "am" | "en";

export interface Entry {
  am: string;
  en: string;
}

export const strings = {
  brand_name: { am: "የሱዋ", en: "Yesua" },
  brand_tagline: {
    am: "የግል ደህንነት አጋዥ",
    en: "Your private safety companion",
  },

  nav_home: { am: "መነሻ", en: "Home" },
  nav_sos: { am: "እርዳታ", en: "SOS" },
  nav_vault: { am: "ማስረጃ", en: "Vault" },
  nav_care: { am: "ህክምና", en: "Care" },
  nav_advocate: { am: "ሕግ", en: "Advocate" },
  nav_settings: { am: "ቅንብር", en: "Settings" },
  action_lock: { am: "መቆለፍ", en: "Lock" },
  action_quick_exit: { am: "ፈጣን መውጫ", en: "Quick Exit" },
  label_online: { am: "መስመር ላይ", en: "Online" },
  label_offline: { am: "ከመስመር ውጪ", en: "Offline" },
  speak: { am: "አንብብ", en: "Read aloud" },
  stop_speaking: { am: "አቁም", en: "Stop" },

  home_title: { am: "ደህንነትዎ በእጅዎ", en: "Your safety, one step at a time" },
  home_intro: {
    am: "ሁሉም የሚያስቀምጡት መረጃ በዚህ ስልክ ውስጥ ብቻ ይቆጠባል። ያለ ኢንተርኔት ይሰራል።",
    en: "Everything you save stays inside this phone, and the app keeps working without internet.",
  },
  home_local_note: {
    am: "መረጃዎ ወደ ውጭ አይላክም።",
    en: "Nothing leaves this device unless you send it.",
  },
  step_label: { am: "እርከን", en: "Step" },
  home_open: { am: "ክፈት", en: "Open" },

  step1_title: { am: "ፈጣን እርዳታ", en: "Emergency alert" },
  step1_desc: {
    am: "ቦታዎን ያካፍሉ እና እርዳታ ይጠይቁ።",
    en: "Share your location and call for help.",
  },
  step2_title: { am: "የማስረጃ ማህደር", en: "Evidence vault" },
  step2_desc: {
    am: "ፎቶ፣ ድምጽ እና ሰነዶችን በጸጥታ ያስቀምጡ።",
    en: "Store photos, audio and reports quietly.",
  },
  step3_title: { am: "የህክምና አገልግሎት", en: "Medical care" },
  step3_desc: {
    am: "የአንድ ጣቢያ ማዕከላትን በአንድ ንክኪ ይደውሉ።",
    en: "Reach one-stop centers in a single tap.",
  },
  step4_title: { am: "ሕጋዊ ድጋፍ", en: "Legal advocate" },
  step4_desc: {
    am: "ፍቃድ ይስጡ እና ሪፖርት ያዘጋጁ።",
    en: "Give consent and prepare a report.",
  },

  sos_title: { am: "የአደጋ ጊዜ እርዳታ", en: "Emergency alert" },
  sos_intro: {
    am: "አንድ ጊዜ ብቻ ይንኩ። ቦታዎ ተመዝግቦ መልእክት ይዘጋጃል።",
    en: "One tap. Your location is captured and the alert is written for you.",
  },
  sos_send: { am: "እርዳታ ላክ", en: "Send alert" },
  sos_sending: { am: "በመላክ ላይ…", en: "Sending…" },
  sos_sent_queued: {
    am: "መልእክቱ ተዘጋጅቷል። መስመር ሲመጣ በራሱ ይላካል።",
    en: "Alert saved. It will send on its own as soon as you are online.",
  },
  sos_sent_local: { am: "መልእክቱ ተልኳል።", en: "Alert delivered." },
  sos_error: {
    am: "መልእክቱን መላክ አልተቻለም። በSMS ይላኩ።",
    en: "Could not deliver the alert. Please use SMS instead.",
  },
  sos_gps_wait: { am: "ቦታ በመፈለግ ላይ…", en: "Finding your location…" },
  sos_gps_denied: {
    am: "ቦታ አልተገኘም። መልእክቱ ያለ ቦታ ይላካል።",
    en: "Location unavailable. The alert still sends without it.",
  },
  sos_gps_ok: { am: "ቦታ ተገኝቷል።", en: "Location captured." },
  sos_queue_title: {
    am: "በመጠባበቅ ላይ ያሉ መልእክቶች",
    en: "Alerts waiting to send",
  },
  sos_queue_none: { am: "ምንም አልተጠበቀም።", en: "Nothing is waiting." },
  sos_sms: { am: "በSMS ላክ", en: "Send by SMS" },
  sos_sms_hint: {
    am: "SMS ያለ ኢንተርኔት ይሰራል።",
    en: "SMS works with no internet at all.",
  },
  sos_telegram_missing: {
    am: "ራሱ በራሱ እንዲላክ በቅንብር ውስጥ የቴሌግራም መስመር ያክሉ።",
    en: "Add a Telegram relay in Settings for hands-off delivery.",
  },
  sos_telegram_sent: {
    am: "በቴሌግራም ተልኳል።",
    en: "Delivered through Telegram.",
  },
  sos_last_alert: { am: "የመጨረሻ መልእክት", en: "Last alert" },
  sos_no_alert: {
    am: "እስካሁን መልእክት አልተላከም።",
    en: "No alert sent yet.",
  },
  sos_open_settings: { am: "ወደ ቅንብር", en: "Open settings" },

  vault_title: { am: "የማስረጃ ማህደር", en: "Evidence vault" },
  vault_intro: {
    am: "እያንዳንዱ ፋይል የራሱ የ SHA-256 ምልክት ያገኛል።",
    en: "Every file gets its own SHA-256 fingerprint the moment it is saved.",
  },
  vault_locked: {
    am: "ማህደሩን ለመክፈት የይለፍ ቁጥርዎን ያስገቡ።",
    en: "Enter your passcode to open the vault.",
  },
  vault_pin_hint: { am: "የ4 አሃዝ ቁጥር", en: "4 digits" },
  vault_pin_wrong: {
    am: "የተሳሳተ የይለፍ ቁጥር።",
    en: "That passcode is not correct.",
  },
  vault_add: { am: "ማስረጃ ጨምር", en: "Add evidence" },
  vault_adding: { am: "እየተቀመጠ ነው…", en: "Saving…" },
  vault_empty: {
    am: "እስካሁን ማስረጃ አልተቀመጠም።",
    en: "No evidence saved yet.",
  },
  vault_verified: { am: "ተረጋግጧል", en: "Verified" },
  vault_delete: { am: "አጥፋ", en: "Delete" },
  vault_hash: { am: "የምልክት ቁጥር", en: "Fingerprint" },
  vault_no_gps: { am: "ቦታ አልተመዘገበም", en: "No location recorded" },
  vault_checklist_title: { am: "የዝግጅት ዝርዝር", en: "Preparation checklist" },
  vault_checklist_note: {
    am: "ምልክት ያደረጉት በዚህ ስልክ ላይ ይቀመጣል።",
    en: "Your ticks are saved on this phone.",
  },
  vault_file_error: {
    am: "ፋይሉን ማስቀመጥ አልተቻለም።",
    en: "That file could not be saved.",
  },
  vault_delete_error: { am: "ማጥፋት አልተቻለም።", en: "Could not delete that item." },
  chk1: { am: "የጉዳት ፎቶዎች", en: "Photos of injuries" },
  chk2: { am: "መልእክቶች እና ስክሪንሾቶች", en: "Messages and screenshots" },
  chk3: { am: "የህክምና ሪፖርቶች", en: "Medical reports" },
  chk4: { am: "ቀን እና ሰዓት", en: "Dates and times" },
  chk5: { am: "የምስክሮች ስም", en: "Witness names" },
  chk6: { am: "የድምጽ ቅጂ", en: "Audio recordings" },

  care_title: { am: "የህክምና አገልግሎት", en: "Medical care" },
  care_intro: {
    am: "የአንድ ጣቢያ ማዕከላት ህክምና፣ ምርመራ እና የማስረጃ ድጋፍ በአንድ ቦታ ይሰጣሉ።",
    en: "One-stop centers gather medicine, forensics and evidence support in one building.",
  },
  care_one_stop: { am: "የአንድ ጣቢያ ማዕከል", en: "One-stop center" },
  care_address: { am: "አድራሻ", en: "Address" },
  care_call: { am: "ይደውሉ", en: "Call" },
  care_maps: { am: "በካርታ ክፈት", en: "Open in Maps" },
  care_hotlines: { am: "የአደጋ ጊዜ መስመሮች", en: "Emergency hotlines" },
  care_offline_note: {
    am: "ይህ ገጽ ያለ ኢንተርኔት ይሰራል።",
    en: "This page keeps working offline.",
  },
  care_verify_note: {
    am: "ስልክ ቁጥሮች ሊቀየሩ ይችላሉ። ከመፈለጋቸው በፊት ያረጋግጡ።",
    en: "Phone numbers can change — confirm them before you need them.",
  },

  advocate_title: { am: "ሕጋዊ ድጋፍ", en: "Legal advocate" },
  advocate_intro: {
    am: "ሁሉም መስኮች አማራጭ ናቸው። የፃፉት በዚህ ስልክ ላይ ብቻ ይቀመጣል።",
    en: "Every field is optional. What you write stays on this phone.",
  },
  advocate_form_title: { am: "የፍቃድ ማመልከቻ", en: "Consent and details" },
  advocate_optional: { am: "አማራጭ", en: "Optional" },
  field_alias: { am: "ስም ወይም ቅርጽ ስም", en: "Name or alias" },
  field_contact: { am: "የመገኛ መንገድ", en: "How to reach you" },
  field_region: { am: "ክልል / ከተማ", en: "Region or city" },
  field_incident: { am: "የተፈጠረው ነገር", en: "What happened" },
  field_urgency: { am: "አስቸኳይነት", en: "Urgency" },
  urgency_low: { am: "ዝቅተኛ", en: "Low" },
  urgency_medium: { am: "መካከለኛ", en: "Medium" },
  urgency_high: { am: "ከፍተኛ", en: "High" },
  advocate_orgs: { am: "ለማነጋገር የፈለጉት ድርጅቶች", en: "Organizations to contact" },
  advocate_save: { am: "ረቂቁን አስቀምጥ", en: "Save draft" },
  advocate_saved: { am: "ረቂቁ ተቀምጧል።", en: "Draft saved on this device." },
  advocate_download: { am: "ሪፖርት አውጣ", en: "Print report" },
  advocate_print_hint: {
    am: "የሚከፈተው ገጽ በራሱ \"Save as PDF\" ይደረጋል።",
    en: "The opened page can be saved as a PDF from the print dialog.",
  },
  advocate_rights: { am: "የተጎጂ መብቶች", en: "Your rights" },
  right1: {
    am: "ያለ ፍርሃት ሪፖርት ማድረግ መብትዎ ነው።",
    en: "You can get medical care at a one-stop center without filing a police report.",
  },
  right2: {
    am: "የህክምና ምርመራ እና ማስረጃ ማሰባሰብ መብትዎ ነው።",
    en: "You can ask for a female officer when you report to the police.",
  },
  right3: {
    am: "ጠበቃ እና አስተርጓሚ ማግኘት መብትዎ ነው።",
    en: "You are entitled to free legal aid, including through the Ethiopian Women Lawyers Association (EWLA).",
  },
  right4: {
    am: "የሚሰጡትን መረጃ መጠን ራስዎ ይወስናሉ።",
    en: "Your information stays confidential, and you decide what to share and when.",
  },

  settings_title: { am: "ቅንብር", en: "Settings" },
  settings_language: { am: "ቋንቋ", en: "Language" },
  settings_security: { am: "ደህንነት", en: "Security" },
  settings_current_pin: { am: "የአሁኑ የይለፍ ቁጥር", en: "Current passcode" },
  settings_new_pin: { am: "አዲስ የይለፍ ቁጥር", en: "New passcode" },
  settings_change_pin: { am: "የይለፍ ቁጥር ቀይር", en: "Change passcode" },
  settings_pin_saved: { am: "የይለፍ ቁጥሩ ተቀይሯል።", en: "Passcode updated." },
  settings_pin_wrong: {
    am: "የአሁኑ የይለፍ ቁጥር ትክክል አይደለም።",
    en: "The current passcode is not correct.",
  },
  settings_pin_short: {
    am: "ቢያንስ 4 አሃዝ ያስፈልጋል።",
    en: "Use at least 4 digits.",
  },
  settings_duress: { am: "የግዳጅ የይለፍ ቁጥር", en: "Duress passcode" },
  settings_duress_note: {
    am: "ይህ ቁጥር የባዶ ማህደር ያሳያል እና በጸጥታ እርዳታ ይልካል። ነባሪው 9119 ነው።",
    en: "This passcode opens an empty decoy vault and silently sends an alert. Default is 9119.",
  },
  settings_disguise: { am: "የመደበቂያ ገጽ", en: "Disguise screen" },
  disguise_calculator: { am: "ካልኩሌተር", en: "Calculator" },
  disguise_weather: { am: "የአየር ሁኔታ", en: "Weather" },
  settings_telegram: { am: "የቴሌግራም ማስተላለፊያ", en: "Telegram relay" },
  settings_telegram_note: {
    am: "የሚያስገቡት መረጃ በዚህ ስልክ ላይ ብቻ ይቀመጣል።",
    en: "Credentials you enter are kept only on this device.",
  },
  settings_token: { am: "የቦት ቶከን", en: "Bot token" },
  settings_chat: { am: "የቻት መለያ", en: "Chat ID" },
  settings_save: { am: "አስቀምጥ", en: "Save" },
  settings_saved: { am: "ተቀምጧል።", en: "Saved." },
  settings_wipe: { am: "ሁሉንም አጥፋ", en: "Wipe everything" },
  settings_wipe_note: {
    am: "ማስረጃ፣ ረቂቅ እና ቅንብር ሁሉ ይጠፋል። መመለስ አይቻልም።",
    en: "Evidence, drafts and settings are erased permanently.",
  },
  settings_wipe_do: { am: "አዎ፣ አጥፋ", en: "Yes, wipe it" },
  settings_cancel: { am: "ተው", en: "Cancel" },
  settings_privacy_title: { am: "ግላዊነትዎ", en: "Your privacy" },
  privacy1: {
    am: "ማስረጃ፣ ረቂቅ እና ቅንብር በIndexedDB ውስጥ በዚህ ስልክ ላይ ብቻ ይቀመጣሉ።",
    en: "Evidence, drafts and settings live in this browser's IndexedDB — on this phone only.",
  },
  privacy2: {
    am: "የይለፍ ቁጥርዎ በ salt የተጠበቀ የSHA-256 ምልክት ብቻ ነው የሚቀመጠው።",
    en: "Your passcode is only ever stored as a salted SHA-256 hash.",
  },
  privacy3: {
    am: "ፈጣን መውጫ የአሁኑን ገጽ በአዲስ ገጽ ይተካል፤ በታሪክ ውስጥ አይቀመጥም።",
    en: "Quick Exit replaces this page so it is not left in your browser history.",
  },
  settings_tips_title: { am: "የደህንነት ምክሮች", en: "Safety tips" },
  tip1: {
    am: "ስልክዎን ከእጅዎ አያርቁ፤ ፈጣን መውጫውን አስቀድመው ይሞክሩት።",
    en: "Keep the phone within reach and try Quick Exit once so you know where it is.",
  },
  tip2: {
    am: "ማስረጃዎችን በተቻለ ፍጥነት ያስቀምጡ።",
    en: "Save evidence as early as you safely can — timestamps matter.",
  },
  tip3: {
    am: "የግዳጅ የይለፍ ቁጥርዎን ከእርስዎ ብቻ ያውቁት።",
    en: "Let only yourself know your duress passcode.",
  },
  tip4: {
    am: "የህክምና እርዳታ ከማስረጃ ማሰባሰብ በፊት ይምጣ።",
    en: "Medical care comes before evidence collection.",
  },
  tip5: {
    am: "ወደ ማዕከሉ ሲሄዱ የሚያምኑትን ሰው ይዘው ይሂዱ።",
    en: "Bring someone you trust with you to the center if you can.",
  },

  pin_enter: { am: "የይለፍ ቁጥር ያስገቡ", en: "Enter passcode" },
  pin_clear: { am: "አጽዳ", en: "Clear" },
  loading: { am: "በመጫን ላይ…", en: "Loading…" },
  close: { am: "ዝጋ", en: "Close" },
  nav_guide: { am: "መመሪያ", en: "Guide" },
  nav_cases: { am: "ጉዳዮች", en: "Cases" },
  right5: {
    am: "ከጎዱዎት ሰው ለመጠበቅ የጥበቃ ትዕዛዝ ማመልከት ይችላሉ።",
    en: "You can apply for a protection order to keep you safe from the person who harmed you.",
  },
  guide_title: { am: "የመብቶች መመሪያ", en: "Know-your-rights guide" },
  guide_intro: {
    am: "በጥቂት ጥያቄዎች በኩል ይምሩ — ሙሉ በሙሉ ያለ ኢንተርኔት ይሰራል።",
    en: "Answer a few questions to find your next step. Works fully offline.",
  },
  guide_start: { am: "ጀምር", en: "Start" },
  guide_start_over: { am: "እንደገና ጀምር", en: "Start over" },
  guide_back: { am: "ተመለስ", en: "Back" },
  guide_disclaimer: {
    am: "ይህ አጠቃላይ መረጃ ነው እንጂ የሕግ ምክር አይደለም።",
    en: "This is general guidance, not legal advice.",
  },
  guide_ref_care: { am: "ወደ ሕክምና ማዕከል ክፈት", en: "Open medical care" },
  guide_ref_advocate: { am: "ወደ ዓቃቤ ሕግ ክፈት", en: "Open advocate" },
  guide_ref_hotline: { am: "የአደጋ ጥሪ 7711", en: "Emergency call 7711" },
  cases_title: { am: "የዓቃቤ ሕግ ጉዳዮች", en: "Advocate cases" },
  cases_intro: {
    am: "የተፈጠሩ ጉዳይ ኮዶችን ይመልከቱ፣ በኮድ ይፈልጉ፣ ሁኔታና ማስታወሻ ያስተካክሉ።",
    en: "Review case codes, look one up by code, and update its status and notes.",
  },
  cases_set_password: {
    am: "ለዚህ ዳሽቦርድ የይለፍ ቃል ይፍጠሩ",
    en: "Create a password for this dashboard",
  },
  cases_password_confirm: { am: "ይለፍ ቃል ያረጋግጡ", en: "Confirm password" },
  cases_password_short: { am: "ቢያንስ 4 ፊደላት ይጠቀሙ።", en: "Use at least 4 characters." },
  cases_password_mismatch: {
    am: "የይለፍ ቃሎቹ አይዛመዱም።",
    en: "The passwords do not match.",
  },
  cases_password_saved: { am: "የይለፍ ቃል ተቀመጠ።", en: "Password saved." },
  cases_unlock_title: { am: "ዳሽቦርዱን ክፈት", en: "Unlock the dashboard" },
  cases_unlock: { am: "ክፈት", en: "Unlock" },
  cases_password_wrong: {
    am: "የይለፍ ቃል ትክክል አይደለም።",
    en: "That password is not correct.",
  },
  cases_search_placeholder: {
    am: "በ6 ፊደል ኮድ ፈልግ",
    en: "Search by 6-character code",
  },
  cases_new_case: { am: "አዲስ ጉዳይ", en: "New case" },
  cases_empty: {
    am: "እስካሁን ጉዳይ አልተፈጠረም። ከፈቃደኛ ቅጹ 'ጉዳይ ኮድ ፍጠር' የሚለውን ይንኩ።",
    en: "No cases yet. Use 'Create case code' on the consent form.",
  },
  cases_code_label: { am: "ጉዳይ ኮድ", en: "Case code" },
  cases_alias: { am: "ስም ወይም ጠባይ", en: "Name or alias" },
  cases_region: { am: "ክልል / ከተማ", en: "Region or city" },
  cases_urgency: { am: "አስቸኳይነት", en: "Urgency" },
  cases_incident: { am: "ምን ተከሰተ", en: "What happened" },
  cases_orgs: { am: "የተመረጡ ድርጅቶች", en: "Organizations" },
  cases_status: { am: "ሁኔታ", en: "Status" },
  cases_status_new: { am: "አዲስ", en: "New" },
  cases_status_in_review: { am: "በግምገማ ላይ", en: "In review" },
  cases_status_supported: { am: "ድጋፍ ተሰጥቷል", en: "Supported" },
  cases_status_closed: { am: "ተዘግቷል", en: "Closed" },
  cases_notes: { am: "ማስታወሻዎች", en: "Notes" },
  cases_save: { am: "አስቀምጥ", en: "Save update" },
  cases_saved: { am: "ጉዳዩ ተዘምኗል።", en: "Case updated." },
  cases_copy: { am: "ኮድ ቅዳ", en: "Copy code" },
  cases_copied: { am: "ኮዱ ተቀድቷል።", en: "Code copied." },
  cases_created: { am: "ጉዳይ ተፈጠረ", en: "Case created" },
  cases_created_hint: {
    am: "ይህን ኮድ ለዓቃቤ ሕግዎ ይንገሩ።",
    en: "Share this code with your advocate.",
  },
  backup_title: { am: "ሚስጥራዊ ማደግፊያ", en: "Encrypted backup" },
  backup_export: { am: "ማደግፊያ ላክ", en: "Export backup" },
  backup_import: { am: "ማደግፊያ አስገባ", en: "Import backup" },
  backup_password_label: { am: "የማደግፊያ ይለፍ ቃል", en: "Backup password" },
  backup_run_export: { am: "ፋይል አውርድ", en: "Download file" },
  backup_run_import: { am: "አስገባ እና ዳርግ", en: "Restore" },
  backup_pick_file: { am: ".yesua ፋይል ይምረጡ", en: "Choose a .yesua file" },
  backup_file_label: { am: "የተመረጠ ፋይል", en: "Selected file" },
  backup_exported: {
    am: "የተመሰጠረ ማደግፊያ ተዘጋጅቷል።",
    en: "Encrypted backup downloaded.",
  },
  backup_imported: { am: "መረጃው ተመልሷል።", en: "Backup restored." },
  backup_error_password: {
    am: "የይለፍ ቃል ትክክል አይደለም — ምንም አልተቀየረም።",
    en: "Wrong password — nothing was changed.",
  },
  backup_error_file: { am: "ይህ ፋይል ማደግፊያ አይደለም።", en: "That file is not a valid backup." },
  backup_error_short: {
    am: "ቢያንስ 4 ፊደላት ያለው ይለፍ ቃል ይጠቀሙ።",
    en: "Use a password of at least 4 characters.",
  },
  backup_note: {
    am: "ፋይሉ በኮምፒውተርዎ ላይ ብቻ ይመሰተዋል፤ ምንም ወደ ውጭ አይሄድም።",
    en: "The file is encrypted on this device and never leaves it by itself.",
  },
  backup_cancel: { am: "ሰርዝ", en: "Cancel" },
} as const satisfies Record<string, Entry>;

export type StringKey = keyof typeof strings;