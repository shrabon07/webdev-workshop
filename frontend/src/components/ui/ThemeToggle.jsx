import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

/** Dark (Ethereal Glass flagship) / light toggle. */
export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur transition hover:border-white/30 ${className}`}
    >
      {dark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-indigo-400" />}
    </button>
  )
}
