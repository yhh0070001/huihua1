import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import router from './router'
import { useThemeStore } from '@/store/useThemeStore'
import { useBackgroundStore } from '@/store/useBackgroundStore'
import './App.css'

export default function App() {
  const { theme } = useThemeStore()
  const { bgEnabled, bgBlur, bgImage } = useBackgroundStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // 开启时：给 body 加 class，CSS 里对应把 body 背景色透明
  useEffect(() => {
    if (bgEnabled) {
      document.body.classList.add('clover-bg-on')
    } else {
      document.body.classList.remove('clover-bg-on')
    }
  }, [bgEnabled])

  return (
    <>
      {/* 背景图容器：overflow:hidden 裁剪 blur 白边，z-index:0 在最底层 */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          opacity: bgEnabled ? 1 : 0,
          transition: 'opacity 0.9s cubic-bezier(0.4,0,0.2,1)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '-8%', // 四周各多出 8%，裁剪 blur 白边
            backgroundImage: `url(/${encodeURIComponent(bgImage)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: `blur(${(bgBlur / 100) * 14}px)`,
            transition: 'filter 0.35s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
      <RouterProvider router={router} />
    </>
  )
}
