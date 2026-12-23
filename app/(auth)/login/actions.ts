'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { authSchema } from '@/lib/validations';
import { fieldErrors, pesanAuth } from '@/lib/auth-errors';
import { getToday, getTodayRangeInTz } from '@/lib/date';
import { buildDemoTransactions, DEMO_BUDGETS } from '@/lib/demo-data';
import { createClient } from '@/lib/supabase/server';

export type LoginState = {
  /** Pesan umum, tampil di atas tombol. */
  error?: string;
  /** Pesan per field, tampil di bawah field. */
  fieldErrors?: Record<string, string>;
  /** True kalau kata sandinya salah, field kata sandi ikut bergetar. */
  getar?: boolean;
};

export async function login(
  prevState: LoginState | null,
  formData: FormData,
): Promise<LoginState> {
  const validated = authSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validated.success) {
    return { fieldErrors: fieldErrors(validated.error.issues) };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    return {
      error: pesanAuth(error),
      getar: error.code === 'invalid_credentials',
    };
  }

  redirect('/dashboard');
}

export async function loginWithGoogle() {
  const headersList = await headers();
  const origin = headersList.get('origin') || `https://${headersList.get('host')}`;

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    // Detail asli (bahasa Inggris) cuma ke console, gak pernah sampai
    // ke layar atau URL.
    console.error('Gagal login Google:', error.code, error.message);
    redirect('/login?error=google_gagal');
  }

  redirect(data.url)
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Isi akun demo yang baru dibuat. Lempar error kalau ada yang gagal.
async function isiDataDemo(supabase: Supabase, userId: string) {
  const { data: kategori, error } = await supabase
    .from('categories')
    .select('id, name, type')
    .is('user_id', null);
  if (error) throw error;

  // "Lainnya" ada di dua jenis, jadi nama saja gak cukup.
  const idKategori = new Map(
    kategori.map((k) => [`${k.type}:${k.name}`, k.id as string]),
  );
  const cariId = (type: string, name: string) => {
    const id = idKategori.get(`${type}:${name}`);
    if (!id) throw new Error(`Kategori ${name} (${type}) gak ketemu`);
    return id;
  };

  // Jam tiap transaksi dihitung dari awal hari ini di zona aplikasi. Yang
  // jamnya belum lewat dibuang, biar gak ada transaksi dari masa depan.
  const today = getToday();
  const awalHariIni = Date.parse(getTodayRangeInTz().startIso);
  const sekarang = Date.now();
  const contoh = buildDemoTransactions(today)
    .map((t) => ({
      ...t,
      dibuat:
        awalHariIni +
        (Date.parse(t.date) - Date.parse(today)) +
        t.menit * 60_000,
    }))
    .filter((t) => t.dibuat <= sekarang);

  const { error: errorTransaksi } = await supabase.from('transactions').insert(
    contoh.map((t) => ({
      user_id: userId,
      amount: t.amount,
      type: t.type,
      category_id: cariId(t.type, t.categoryName),
      note: t.note,
      date: t.date,
      created_at: new Date(t.dibuat).toISOString(),
    })),
  );
  if (errorTransaksi) throw errorTransaksi;

  const { error: errorAnggaran } = await supabase.from('budgets').insert(
    DEMO_BUDGETS.map((b) => ({
      user_id: userId,
      category_id: b.categoryName ? cariId('expense', b.categoryName) : null,
      monthly_limit: b.monthlyLimit,
    })),
  );
  if (errorAnggaran) throw errorAnggaran;
}

export async function startDemo(): Promise<LoginState> {
  const gagal = { error: 'Mode demo sedang tidak bisa dibuka. Coba beberapa menit lagi.' };
  const supabase = await createClient();

  // Sesi yang masih nyala jangan ditimpa akun demo baru.
  const { data: sesi } = await supabase.auth.getUser();
  if (sesi.user) redirect('/dashboard');

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    console.error('Gagal masuk demo:', error?.code, error?.message);
    return gagal;
  }

  try {
    await isiDataDemo(supabase, data.user.id);
  } catch (e) {
    console.error('Gagal mengisi data demo:', e);
    await supabase.auth.signOut();
    return gagal;
  }

  redirect('/dashboard');
}
