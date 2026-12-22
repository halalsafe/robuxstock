// =========================================================
// Cookie Robux v3.0 — Site Configuration
// Edit this file directly on GitHub OR export it from the Admin Panel
// =========================================================
window.SITE_CONFIG = {
  brandName: "Cookie Robux",
  subtitle: "Clean payout Robux from game revenue",

  // Announcement Banner
  announcementEnabled: true,
  announcementText: "650K+ Clean Robux in Stock • Instant Account & Gamepass Delivery • Group Payouts $6.00/1K",

  // Store Status: "online" | "limited" | "offline"
  storeStatus: "online",
  statusText: "Stock Available",

  // Live Stock & Limits
  stockDisplay: "650K+",
  stockMaxK: 650,
  sliderMinK: 10,
  minOrderK: 50,
  defaultOrderK: 50,

  // Individual Rates per 1,000 Robux (USD)
  rates: {
    gamepass: 3.90,
    account: 3.90,
    group: 6.00
  },

  // Anime Art Assets (all included inside assets/)
  mascotSrc: "assets/mascot.png",
  methodArt: {
    gamepass: "assets/method-gamepass.png",
    account: "assets/method-account.png",
    group: "assets/method-group.png"
  },

  // Roblox Group Info
  groupName: "Sillycool Studios",
  groupUrl: "https://www.roblox.com/communities/925992737/Sillycool-Studios#!",

  // Accepted Middlemen
  middlemen: [
    { name: "Astro MM", handle: "discord.gg/astromm", url: "https://discord.gg/astromm" },
    { name: "Jace MM",  handle: "discord.gg/jace",    url: "https://discord.gg/jace" },
    { name: "Halal MM", handle: "discord.gg/Fdeppp4N8y", url: "https://discord.gg/Fdeppp4N8y" }
  ],

  // Accepted Cryptocurrencies
  cryptos: ["USDT", "LTC", "SOL", "BTC", "ETH"],

  // Optional: External JSON analytics webhook/endpoint (leave empty for local browser tracking)
  analyticsEndpoint: "https://cookie-analytics.choudharyabhinav3112.workers.dev/"
};
