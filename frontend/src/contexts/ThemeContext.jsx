import { createContext, useContext, useEffect, useMemo, useState } from 'react'

// Ethereal Glass theme — DARK is the flagship. A light glass variant is
// offered as an accessibility-friendly option.
const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('swd_theme')
    return saved === 'light' ? 'light' : 'dark'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.remove('dark')
      root.classList.add('light')
      root.style.colorScheme = 'light'
    } else {
      root.classList.remove('light')
      root.classList.add('dark')
      root.style.colorScheme = 'dark'
    }
    localStorage.setItem('swd_theme', theme)
    if (theme === 'light') {
      document.body.style.backgroundImage =
        'radial-gradient(at 18% 22%, rgba(34,211,238,0.25) 0, transparent 45%),radial-gradient(at 82% 12%, rgba(167,139,250,0.25) 0, transparent 45%),radial-gradient(at 72% 78%, rgba(244,114,182,0.22) 0, transparent 50%)'
      document.body.style.backgroundColor = '#E2E8F0'
    } else {
      document.body.style.backgroundImage = ''
      document.body.style.backgroundColor = '#0F172A'
    }
  }, [theme])

  const value = useMemo(
    () => ({ theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }),
    [theme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
