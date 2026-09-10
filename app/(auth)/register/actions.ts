'use server'

import { authSchema } from '@/lib/validations'
import { createClient } from '@/lib/supabase/server'

export async function register(
  prevState: { error?: string; success?: boolean } | null,
  formData: FormData
) {
  const rawData = {
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const validated = authSchema.safeParse(rawData)

  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const confirmPassword = formData.get('confirmPassword')

  if (validated.data.password !== confirmPassword) {
    return { error: 'Password tidak cocok' }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
