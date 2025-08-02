
import '@/app/globals.css'; // Ensure global styles are imported
import type { AppProps } from 'next/app';

// This _app.tsx is primarily to satisfy the build system if it looks for it.
// For App Router applications, most global setup is done in src/app/layout.tsx.
function MyApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}

export default MyApp;
