
import { Html, Head, Main, NextScript } from 'next/document';

// This _document.tsx is primarily to satisfy the build system if it looks for it.
// For App Router applications, customization of <html> and <body> is typically not needed
// as src/app/layout.tsx provides the root layout.
export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
