import { Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import Spinner from '../ui/Spinner'
import StateMessage from '../ui/StateMessage'

// Hides the dashboard from everyone except admins.
// The REAL protection is in the database (see supabase/schema.sql): even if
// someone got past this screen, the database would refuse their requests.
export default function RequireAdmin({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (!supabase)
    return (
      <div className="container-page py-16">
        <StateMessage icon={ShieldAlert} title="Database unavailable" text="The store cannot reach its database. Check the Supabase settings in your .env file." actionLabel="Back to the shop" to="/" />
      </div>
    )
  if (loading) return <Spinner />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  if (!isAdmin)
    return (
      <div className="container-page py-16">
        <StateMessage icon={ShieldAlert} title="Access denied" text="This area is for administrators only." actionLabel="Back to the shop" to="/" />
      </div>
    )
  return children
}
