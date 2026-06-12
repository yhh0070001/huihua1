import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import 'antd/dist/reset.css'
import './index.css'
import App from './App'
import { useThemeStore } from '@/store/useThemeStore'

function Root() {
  const { theme: appTheme } = useThemeStore()
  const isDark = appTheme === 'dark'

  const lightTokens = {
    colorPrimary: '#6366f1',
    colorBgBase: '#f0f4ff',
    colorBgContainer: 'rgba(255,255,255,0.60)',
    colorBgElevated: 'rgba(248,250,255,0.97)',
    colorBorder: 'rgba(99,102,241,0.18)',
    colorBorderSecondary: 'rgba(99,102,241,0.10)',
    colorText: 'rgba(15,23,42,0.90)',
    colorTextSecondary: 'rgba(51,65,85,0.70)',
    colorTextDisabled: 'rgba(100,116,139,0.45)',
    colorLink: '#6366f1',
    colorSuccess: '#10b981',
    colorWarning: '#f59e0b',
    colorError: '#ef4444',
    colorInfo: '#3b82f6',
    boxShadow: '0 4px 24px rgba(99,102,241,0.10)',
    boxShadowSecondary: '0 2px 12px rgba(0,0,0,0.06)',
  }

  const darkTokens = {
    colorPrimary: '#d4d4d4',
    colorBgBase: '#080808',
    colorBgContainer: 'rgba(255,255,255,0.055)',
    colorBgElevated: 'rgba(17,17,17,0.95)',
    colorBorder: 'rgba(255,255,255,0.10)',
    colorBorderSecondary: 'rgba(255,255,255,0.06)',
    colorText: 'rgba(255,255,255,0.92)',
    colorTextSecondary: 'rgba(255,255,255,0.55)',
    colorTextDisabled: 'rgba(255,255,255,0.25)',
    colorLink: '#e0e0e0',
    colorSuccess: '#34d399',
    colorWarning: '#fbbf24',
    colorError: '#f87171',
    colorInfo: '#60a5fa',
    boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
    boxShadowSecondary: '0 4px 16px rgba(0,0,0,0.3)',
  }

  const sharedTokens = {
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    fontFamily: "'Inter', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif",
    controlHeight: 38,
    motionDurationMid: '0.2s',
    motionEaseInOut: 'cubic-bezier(0.4,0,0.2,1)',
  }

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { ...(isDark ? darkTokens : lightTokens), ...sharedTokens },
        components: isDark ? {
          Layout: {
            bodyBg: 'transparent',
            headerBg: 'rgba(8,8,8,0.72)',
            siderBg: 'rgba(8,8,8,0.55)',
            triggerBg: 'rgba(8,8,8,0.72)',
          },
          Menu: {
            darkItemBg: 'transparent',
            darkItemHoverBg: 'rgba(255,255,255,0.07)',
            darkItemSelectedBg: 'rgba(255,255,255,0.1)',
            darkItemColor: 'rgba(255,255,255,0.55)',
            darkItemSelectedColor: '#ffffff',
          },
          Table: {
            colorBgContainer: 'transparent',
            headerBg: 'rgba(255,255,255,0.04)',
            rowHoverBg: 'rgba(255,255,255,0.05)',
            borderColor: 'rgba(255,255,255,0.06)',
          },
          Modal: { contentBg: 'rgba(17,17,17,0.92)', headerBg: 'transparent' },
          Dropdown: { colorBgElevated: 'rgba(17,17,17,0.95)' },
          Progress: { defaultColor: '#d4d4d4', remainingColor: 'rgba(255,255,255,0.08)' },
          Input: {
            colorBgContainer: 'rgba(255,255,255,0.055)',
            activeBorderColor: 'rgba(255,255,255,0.4)',
            hoverBorderColor: 'rgba(255,255,255,0.18)',
            activeShadow: '0 0 0 3px rgba(255,255,255,0.08)',
          },
          Button: { colorBgContainer: 'rgba(255,255,255,0.055)' },
          Tabs: { inkBarColor: '#d4d4d4', itemActiveColor: '#ffffff', itemSelectedColor: '#ffffff' },
          Popover: { colorBgElevated: 'rgba(17,17,17,0.95)' },
          Message: { colorBgElevated: 'rgba(17,17,17,0.92)' },
          Tag: { defaultBg: 'rgba(255,255,255,0.06)', defaultColor: 'rgba(255,255,255,0.55)' },
        } : {
          Layout: {
            bodyBg: 'transparent',
            headerBg: 'rgba(240,244,255,0.80)',
            siderBg: 'rgba(240,244,255,0.65)',
          },
          Table: {
            colorBgContainer: 'rgba(255,255,255,0.55)',
            headerBg: 'rgba(99,102,241,0.05)',
            rowHoverBg: 'rgba(99,102,241,0.05)',
            borderColor: 'rgba(99,102,241,0.10)',
          },
          Modal: { contentBg: 'rgba(248,250,255,0.97)', headerBg: 'transparent' },
          Dropdown: { colorBgElevated: 'rgba(248,250,255,0.97)' },
          Progress: { defaultColor: '#6366f1', remainingColor: 'rgba(99,102,241,0.10)' },
          Tabs: { inkBarColor: '#6366f1', itemActiveColor: '#4f46e5', itemSelectedColor: '#4f46e5' },
          Popover: { colorBgElevated: 'rgba(248,250,255,0.97)' },
          Message: { colorBgElevated: 'rgba(248,250,255,0.97)' },
          Tag: { defaultBg: 'rgba(99,102,241,0.08)', defaultColor: 'rgba(51,65,85,0.70)' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
