"use client"; // replaces the root layout, so it brings its own document and no app styles

import { useEffect } from "react";

/** Only when the root layout itself fails. Bilingual, as the chosen language may not be readable. */
export default function GlobalError({ error, retry }) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);
  return (
    <html lang="bn">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, padding: 16, textAlign: "center" }}>
        <main>
          <title>সালাহ৪০ · Salah40</title>
          <h1 style={{ fontSize: 20 }}>কিছু একটা সমস্যা হয়েছে · Something went wrong</h1>
          <button type="button" onClick={() => retry()} style={{ minHeight: 44, padding: "0 20px", fontSize: 16 }}>
            আবার চেষ্টা করুন · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
