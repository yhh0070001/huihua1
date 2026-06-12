import { useRef, useState } from 'react'
import { useBackgroundStore } from '@/store/useBackgroundStore'
import styles from './index.module.css'

const WALLPAPERS = [
  { file: '三叶草background.png',          label: '三叶草' },
  { file: '山脉background.png',            label: '山脉'   },
  { file: '宇宙-引力-星云background.png',   label: '星云'   },
  { file: '橘子洲头毛泽东像background.png', label: '橘子洲' },
  { file: 'ams.jpg',       label: '小爱'   },
  { file: '清晨-雪山background.png',       label: '雪山'   },
  { file: '交通锥-城市街道background.png',  label: '街道'   },
  { file: '大海-晴朗-沙滩background.png',  label: '沙滩'   },
]

export default function BackgroundToggle() {
  const { bgEnabled, bgBlur, bgImage, toggleBg, setBgBlur, setBgImage } = useBackgroundStore()
  const [sliderVisible, setSliderVisible] = useState(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleToggle = () => {
    toggleBg()
    // 开启时显示面板，关闭时隐藏
    if (!bgEnabled) {
      setSliderVisible(true)
      clearTimeout(hideTimer.current!)
    } else {
      setSliderVisible(false)
    }
  }

  const handleMouseEnter = () => {
    if (bgEnabled) {
      clearTimeout(hideTimer.current!)
      setSliderVisible(true)
    }
  }

  const handleMouseLeave = () => {
    hideTimer.current = setTimeout(() => setSliderVisible(false), 700)
  }

  const handleSelectWallpaper = (file: string) => {
    setBgImage(file)
    if (!bgEnabled) toggleBg()
  }

  return (
    <div
      className={styles.wrap}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Toggle button */}
      <button
        className={`${styles.btn} ${bgEnabled ? styles.btnOn : ''}`}
        onClick={handleToggle}
        title={bgEnabled ? '关闭背景' : '开启背景'}
        aria-label="背景图开关"
      >
        {/* 三叶草 icon SVG */}
        <span className={styles.icon}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
          >
            <circle cx="12" cy="8"  r="4" opacity="0.9" />
            <circle cx="7.5"  cy="14.5" r="4" opacity="0.9" />
            <circle cx="16.5" cy="14.5" r="4" opacity="0.9" />
            <line x1="12" y1="12" x2="12" y2="20" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        {/* 状态指示点 */}
        <span className={`${styles.dot} ${bgEnabled ? styles.dotOn : ''}`} />
      </button>

      {/* Panel */}
      <div className={`${styles.panel} ${sliderVisible && bgEnabled ? styles.panelVisible : ''}`}>

        {/* 壁纸选择 */}
        <div className={styles.sectionLabel}>壁纸</div>
        <div className={styles.wallpaperGrid}>
          {WALLPAPERS.map((w) => (
            <button
              key={w.file}
              className={`${styles.wallpaperItem} ${bgImage === w.file ? styles.wallpaperItemSelected : ''}`}
              onClick={() => handleSelectWallpaper(w.file)}
              title={w.label}
              aria-label={w.label}
            >
              <div
                className={styles.wallpaperThumb}
                style={{ backgroundImage: `url(/${encodeURIComponent(w.file)})` }}
              />
              <span className={styles.wallpaperLabel}>{w.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.divider} />

        {/* 模糊滑块 */}
        <div className={styles.panelHeader}>
          <span className={styles.panelLabel}>背景模糊</span>
          <span className={styles.panelValue}>{bgBlur}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={bgBlur}
          onChange={(e) => setBgBlur(Number(e.target.value))}
          className={styles.slider}
          aria-label="背景模糊度"
          style={{ '--slider-pct': `${bgBlur}%` } as React.CSSProperties}
        />
        <div className={styles.sliderTrackLabels}>
          <span>清晰</span>
          <span>模糊</span>
        </div>
      </div>
    </div>
  )
}
