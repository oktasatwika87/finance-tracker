import { GoogleGenAI } from '@google/genai';

// Pakai yang lite: versi biasanya sering lewat 20 detik, padahal tugasnya
// cuma nulis beberapa kalimat.
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const PROMPT_VERSION = 'v1';

// Lewat dari ini dianggap gagal, biar user gak nunggu tanpa kabar.
const BATAS_WAKTU_MS = 20_000;

const PROMPT_TEMPLATE = `Kamu adalah asisten keuangan pribadi. Berdasarkan ringkasan data transaksi user di bawah, buat SATU insight singkat dalam Bahasa Indonesia tentang kebiasaan keuangan mereka bulan ini.

Aturan ketat:
- Hanya gunakan angka yang ada di ringkasan ini. Jangan mengarang angka, kategori, atau tren yang tidak disebutkan di data.
- Maksimal 4 kalimat.
- Bahasa natural, santai tapi sopan — bukan bahasa robot atau laporan formal.
- Jangan pakai format markdown (tanpa bold, tanpa bullet, tanpa heading). Teks polos saja.
- Jangan menghakimi atau menggurui, cukup deskriptif dan kalau relevan kasih satu observasi yang membantu.

Data:
{ringkasan}`;

// Lazy-init klien: cek env & instantiate cuma pas bener-bener
// dipanggil, biar import modul ini gak throw waktu Next.js lagi
// collect page data meskipun GEMINI_API_KEY belum diisi.
let _client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (_client) return _client;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY belum di-set di environment. Tambahkan ke .env.local.'
    );
  }
  _client = new GoogleGenAI({ apiKey, httpOptions: { timeout: BATAS_WAKTU_MS } });
  return _client;
}

// Wrapper server-only di sekitar @google/genai. Panggil Gemini,
// return teks insight. Kalau kepake di client, build bakal protes
// karena process.env.GEMINI_API_KEY gak tersedia di browser.
export async function generateInsight(ringkasan: string): Promise<string> {
  // Pakai function, bukan string langsung: replace() nganggep pola kayak
  // $& atau $' di string pengganti sebagai perintah khusus, jadi nama
  // kategori yang kebetulan ada tanda $ bisa bikin prompt berantakan.
  const prompt = PROMPT_TEMPLATE.replace('{ringkasan}', () => ringkasan);

  let response;
  try {
    response = await getClient().models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Gemini API error: ${message}`);
  }

  const text = response.text;
  if (!text) {
    throw new Error('Gemini mengembalikan respons kosong');
  }
  return text;
}
