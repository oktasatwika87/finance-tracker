const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

// 3 stat tile ringkasan bulan ini: Pemasukan, Pengeluaran, Saldo Bersih.
// Warna accent di border-left saja — teks nominal pakai warna default
// supaya gak bergantung warna buat bedain income/expense (sesuai scope).
export function BalanceSummaryCard({
  totalIncome,
  totalExpense,
  balance,
}: {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}) {
  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 12,
        marginBottom: 24,
      }}
    >
      <Tile label="Total Pemasukan" value={totalIncome} accent="#2a78d6" />
      <Tile label="Total Pengeluaran" value={totalExpense} accent="#eb6834" />
      <Tile label="Saldo Bersih" value={balance} accent="#1baf7a" />
    </section>
  );
}

function Tile({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div
      style={{
        border: '1px solid #e1e0d9',
        borderLeft: `4px solid ${accent}`,
        borderRadius: 6,
        padding: '12px 16px',
        background: '#fafaf7',
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: '#666',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 600, marginTop: 6 }}>
        {formatIDR.format(value)}
      </div>
    </div>
  );
}
