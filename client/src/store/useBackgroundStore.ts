import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface BackgroundStore {
  /** 背景图开关 */
  bgEnabled: boolean
  /** 模糊度 0-100 */
  bgBlur: number
  /** 当前壁纸文件名 */
  bgImage: string
  toggleBg: () => void
  setBgBlur: (v: number) => void
  setBgImage: (img: string) => void
}

export const useBackgroundStore = create<BackgroundStore>()(
  persist(
    (set, get) => ({
      bgEnabled: false,
      bgBlur: 50,
      bgImage: '三叶草background.png',
      toggleBg: () => set({ bgEnabled: !get().bgEnabled }),
      setBgBlur: (v: number) => set({ bgBlur: v }),
      setBgImage: (img: string) => set({ bgImage: img }),
    }),
    { name: 'zildisk-background' }
  )
)