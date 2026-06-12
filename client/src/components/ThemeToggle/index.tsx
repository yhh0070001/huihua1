import { SunOutlined, MoonOutlined } from '@ant-design/icons'
import { useThemeStore } from '@/store/useThemeStore'
import styles from './ThemeToggle.module.css'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore()
  const isDark = theme === 'dark'

  return (
    <button
      className={styles.themeToggle}
      onClick={toggleTheme}
      title={isDark ? '切换到明亮模式' : '切换到暗黑模式'}
      aria-label="切换主题"
    >
      <span className={styles.track}>
        <span className={styles.thumb}>
          {isDark
            ? <MoonOutlined style={{ fontSize: 11 }} />
            : <SunOutlined style={{ fontSize: 11 }} />
          }
        </span>
        <span className={styles.icons}>
          <SunOutlined className={styles.iconSun} />
          <MoonOutlined className={styles.iconMoon} />
        </span>
      </span>
    </button>
  )
}
