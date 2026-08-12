"use client"

import { TrackProvider } from "@/lib/track/store"

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return <TrackProvider>{children}</TrackProvider>
}
