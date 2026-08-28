import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Spinner from './ui/Button'

/** Restricts a route to authenticated admins. */
export default function RequireAdmin({ children }) {
  const { user, booting } = useAuth()

  if (booting) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (!user.is_admin) return <Navigate to="/dashboard" replace />

  return children
}
