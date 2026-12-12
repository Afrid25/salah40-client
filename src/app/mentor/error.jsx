"use client"; // error boundaries are Client Components

import { ErrorCard } from "@/components/error-card";

export default function SegmentError({ error, retry }) {
  return <div className="p-4 md:p-6"><ErrorCard error={error} retry={retry} /></div>;
}
