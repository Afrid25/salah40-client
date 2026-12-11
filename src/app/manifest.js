export default function manifest() {
  return {
    name: "Salah40 — Rizazul Fazar Campaign",
    short_name: "Salah40",
    description: "রিজাযুল ফজর ক্যাম্পেইন",
    lang: "bn",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f766e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
