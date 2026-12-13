"use client";

import { useState } from "react";
import { Done } from "@/components/password-forms";
import { ErrorNote, Field, Form, Loaded, Panel } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const ROWS = [["FAJR", "fajr"], ["sunrise", "sunrise"], ["DHUHR", "dhuhr"], ["ASR", "asr"], ["MAGHRIB", "maghrib"], ["ISHA", "isha"]];
const SOURCE = { ENV: "locationFromEnv", ADMIN: "locationFromAdmin" };

function TimesTable({ times }) {
  const { t, clock, day } = useText();
  return (
    <table className="w-full text-left">
      <caption className="pb-2 text-left text-sm text-muted-foreground">{day(times.date)}</caption>
      <tbody>
        {ROWS.map(([label, key]) => (
          <tr key={key} className="border-t">
            <th scope="row" className="py-2 font-medium">{t(label)}</th>
            <td className="py-2 text-right tabular-nums">{clock(times[key])}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LocationForm({ location, onSaved }) {
  const { t } = useText();
  const action = useAction();
  const [isSaved, setSaved] = useState(false);
  async function save({ lat, lng }) {
    setSaved(false);
    await api.put("/admin/prayer-location", { lat: Number(lat), lng: Number(lng) });
    setSaved(true);
    onSaved();
  }
  return (
    <>
      {isSaved && <Done>{t("locationSaved")}</Done>}
      <Form action={action} onSubmit={save} submitLabel={t("saveLocation")}>
        <Field label={t("latitude")} name="lat" type="number" step="any" min={-90} max={90} defaultValue={location?.lat} required />
        <Field label={t("longitude")} name="lng" type="number" step="any" min={-180} max={180} defaultValue={location?.lng} required />
      </Form>
    </>
  );
}

/** Today's start times and where they are worked out for. Changing the place is audited. */
export function PrayerTimesSettings() {
  const { t } = useText();
  const info = useLoad("admin|prayer-location", () => api.get("/admin/prayer-location"));
  return (
    <Panel title={t("prayerTimesTitle")}>
      <p className="leading-relaxed text-muted-foreground">{t("prayerTimesHelp")}</p>
      <Loaded from={info}>{({ location, today, times }) => (
        <>
          {times ? <TimesTable times={{ ...times, date: today }} /> : <ErrorNote error={{ code: "PRAYER_LOCATION_MISSING" }} />}
          {location && <p className="text-sm text-muted-foreground">{t(SOURCE[location.source])}: {location.lat}, {location.lng}</p>}
          <LocationForm key={`${location?.lat},${location?.lng}`} location={location} onSaved={info.reload} />
        </>
      )}</Loaded>
    </Panel>
  );
}
