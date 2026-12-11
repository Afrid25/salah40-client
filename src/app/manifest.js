const NAVY = "#0b1b3a";

export default function manifest() {
  return {
    name: "Salah40 — রিজাজুল ফজর ক্যাম্পেইন",
    short_name: "Salah40",
    description: "রিজাজুল ফজর ক্যাম্পেইন",
    lang: "bn",
    start_url: "/",
    display: "standalone",
    background_color: NAVY,
    theme_color: NAVY,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
