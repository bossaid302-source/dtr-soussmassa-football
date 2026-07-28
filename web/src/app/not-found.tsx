import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '4rem', fontWeight: 800, margin: 0, color: '#0f6b3f' }}>404</h1>
      <p style={{ fontSize: '1.25rem', color: '#666' }}>الصفحة غير موجودة</p>
      <Link href="/ar" style={{ marginTop: '1.5rem', padding: '0.75rem 2rem', background: '#0f6b3f', color: '#fff', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: 500 }}>
        العودة للرئيسية
      </Link>
    </div>
  );
}
