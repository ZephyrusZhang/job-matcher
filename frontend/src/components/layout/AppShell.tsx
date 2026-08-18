"use client"

import { Sidebar } from "./Sidebar"
import { MobileNav } from "./MobileNav"
import { FloatingFavorites } from "@/components/common/FloatingFavorites"
import { TrackProvider } from "@/lib/track/store"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    // TrackProvider 放在全局：/jobs 页面一键加入追踪时写入的
    // 公司/节点状态，需要与 /track 各页面共享同一份 store。
    <TrackProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <MobileNav />
          <main className="flex-1 overflow-y-auto bg-bg-primary">
            {children}
          </main>
        </div>
        <FloatingFavorites />
      </div>
    </TrackProvider>
  )
}
