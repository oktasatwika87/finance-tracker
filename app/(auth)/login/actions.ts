'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { authSchema } from '@/lib/validations'
import { createClient } from '@/lib/supabase/server'

export async function login(prevState: { error?: string } | null, formData: FormData) {
  const rawData = {
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const validated = authSchema.safeParse(rawData)

  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/dashboard')
}

export async function loginWithGoogle() {
  const headersList = await headers()
  const origin = headersList.get('origin') || `https://${headersList.get('host')}`

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`)
  }

  redirect(data.url)
}
