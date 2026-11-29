// Կարգավորումներ. լրացրեք ձեր տվյալները (տես INTEGRATION.md)։
window.APP = {
  BRAND: "Tender Intelligence",
  BRAND_SHORT: "TI",
  // Supabase -> Project Settings -> API
  SUPABASE_URL: "https://YOUR-PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-ANON-PUBLIC-KEY",

  PRICES: { month: 4900, year: 39000, consult: 19900 },   // դրամ; consult = ամսական, մինչև 15 հաճախորդ
  CONSULT_CLIENTS: 15,

  // Telegram բոտի անունը (առանց @), օրինակ՝ "TenderIntelligenceBot"
  TELEGRAM_BOT: "ԼՐԱՑՆԵԼ",

  // Հրապարակային տվյալներ (գներ, սև ցուցակ)՝ հայտարարությունները հավաքող GitHub Pages կայքից
  DATA_URL: "https://gnumner-oratert.github.io/data",
  TRIAL_DAYS: 14,

  // Հաշիվ-ապրանքագրի տվյալներ (բանկային փոխանցման համար)
  PAYEE: {
    name: "ԼՐԱՑՆԵԼ — ԱՁ կամ ՍՊԸ անվանում",
    tin: "ԼՐԱՑՆԵԼ — ՀՎՀՀ",
    bank: "ԼՐԱՑՆԵԼ — բանկի անվանում",
    account: "ԼՐԱՑՆԵԼ — հաշվեհամար",
    contact: "ԼՐԱՑՆԵԼ — էլ. փոստ կամ հեռախոս"
  },

  // Կապի տվյալներ «Կապ» էջի համար (դատարկը չի ցուցադրվի)
  CONTACT: {
    email: "ԼՐԱՑՆԵԼ — info@ձեր-դոմեն.am",
    phone: "",
    address: "Երևան, Հայաստան",
    hours: "Երկ.–Ուրբ., 10:00–18:00"
  }
};
