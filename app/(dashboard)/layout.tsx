import { createClient } from '@/lib/supabase/server'
import { logout } from './actions'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div>
      <header style={{ padding: '1rem', borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>User: {user?.email}</span>
        <form action={logout}>
          <button type="submit">Logout</button>
        </form>
      </header>
      <main>{children}</main>
    </div>
  )
}
