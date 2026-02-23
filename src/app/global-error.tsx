'use client';

/**
 * Global Error Boundary Component
 * 
 * This component handles errors that occur in the root layout.
 * It must be a client component and should NOT be prerendered.
 * 
 * IMPORTANT FOR HOSTINGER: This file must NOT be statically generated.
 * It only runs at runtime when errors occur.
 */

// Prevent static generation - critical for Hostinger
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const errorMessage = error?.message || 'An unexpected error occurred';
  const isChunkError = typeof errorMessage === 'string' && (errorMessage.includes('Failed to load chunk') || errorMessage.includes('ChunkLoadError'));
  const hint = isChunkError
    ? 'The app was updated. Do a hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac), or clear your browser cache and reload.'
    : 'An unexpected error occurred. Please try again.';

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" key="charset" />
        <meta name="viewport" content="width=device-width, initial-scale=1" key="viewport" />
        <title key="title">Error</title>
      </head>
      <body style={{ margin: 0, padding: 0, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: '#0a0e27',
          color: '#fff',
          padding: '20px',
          boxSizing: 'border-box',
        }}>
          <h1 style={{ fontSize: '2rem', margin: '0 0 1rem 0' }}>Something went wrong!</h1>
          <p style={{ margin: '0 0 1rem 0', color: '#999', maxWidth: '520px', textAlign: 'center' }}>
            {hint}
          </p>
          {!isChunkError && (
            <p style={{ margin: '0 0 2rem 0', color: '#666', fontSize: '0.85rem', fontFamily: 'monospace' }}>
              {errorMessage}
            </p>
          )}
          <button
            onClick={() => {
              if (typeof window !== 'undefined') {
                if (typeof reset === 'function') {
                  try {
                    reset();
                  } catch {
                    window.location.reload();
                  }
                } else {
                  window.location.reload();
                }
              }
            }}
            style={{
              padding: '10px 20px',
              backgroundColor: '#04b4d4',
              color: '#0B0F19',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
