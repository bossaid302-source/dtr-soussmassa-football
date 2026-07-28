'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '4rem', fontWeight: 800, margin: 0, color: '#0f6b3f' }}>500</h1>
      <p style={{ fontSize: '1.25rem', color: '#666' }}>حدث خطأ ما</p>
      <button onClick={() => reset()} style={{ marginTop: '1.5rem', padding: '0.75rem 2rem', background: '#0f6b3f', color: '#fff', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>
        حاول مرة أخرى
      </button>
    </div>
  );
}
