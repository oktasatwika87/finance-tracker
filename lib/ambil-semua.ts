const UKURAN_HALAMAN = 1000;

type Balasan<T> = PromiseLike<{
  data: T[] | null;
  error: unknown;
  count: number | null;
}>;

// Ambil semua baris satu query, 1000 per permintaan. Supabase membatasi
// jumlah baris per respons, dan sisanya kepotong tanpa error.
//
// Query-nya wajib pakai count 'exact' dan urutan yang pasti (akhiri dengan
// id), biar gak ada baris yang dobel atau kelewat antar halaman.
export async function ambilSemua<T>(
  ambil: (dari: number, sampai: number) => Balasan<T>,
): Promise<T[]> {
  const rows: T[] = [];

  for (;;) {
    const { data, error, count } = await ambil(
      rows.length,
      rows.length + UKURAN_HALAMAN - 1,
    );
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data?.length || rows.length >= (count ?? 0)) return rows;
  }
}
