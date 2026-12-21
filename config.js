// Կարգավորումներ. լրացրեք ձեր տվյալները (տես INTEGRATION.md)։
window.APP = {
  BRAND: "GnumnerAI",
  BRAND_SHORT: "TI",
  // Supabase -> Project Settings -> API
  SUPABASE_URL: "https://wgnaftlerwyavvlvjnfo.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndnbmFmdGxlcnd5YXZ2bHZqbmZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4ODgzNzYsImV4cCI6MjExMTQ2NDM3Nn0.6tsNmpeXu8cyCttBl_NzQ-w9vKhyrtzHP7J5ulyIfEI",

  PRICES: { month: 6900, year: 59000, consult: 24900 },
  LAUNCH_PRICES: { month: 4900, year: 39000, consult: 19900 },
  LAUNCH_SEATS: 50,

  // Telegram բոտի անունը (առանց @), օրինակ՝ "TenderIntelligenceBot"
  TELEGRAM_BOT: "GnumnerAI_bot",

  // Հրապարակային տվյալներ (գներ, սև ցուցակ)՝ հայտարարությունները հավաքող GitHub Pages կայքից
  DATA_URL: "https://gnumner-oratert.github.io/data",
  TRIAL_DAYS: 7,

  // Հաշիվ-ապրանքագրի տվյալներ (բանկային փոխանցման համար)
  PAYEE: {
    name: "ԱՁ Լենա Մարկոսյան",
    tin: "76828414",
    bank: "Ամերիաբանկ ՓԲԸ",
    account: "1570035945772900",
    contact: "info@gnumnerai.am"
  },

  // Կապի տվյալներ «Կապ» էջի համար (դատարկը չի ցուցադրվի)
  CONTACT: {
    email: "info@gnumnerai.am",
    phone: "+374 95 12 21 96",
    address: { hy: "Երևան, Մովսես Խորենացու փողոց 15", ru: "Ереван, ул. Мовсеса Хоренаци, 15", en: "15 Movses Khorenatsi St, Yerevan" },
    hours: { hy: "Առցանց՝ 24/7, հեռախոսով՝ 10:00–20:00", ru: "Онлайн — 24/7, по телефону — 10:00–20:00", en: "Online 24/7, by phone 10:00–20:00" }
  }
};
