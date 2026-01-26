/// <reference types="vite/client" />

interface ImportMetaEnv {
  // EmailJS
  readonly VITE_EMAILJS_SERVICE_ID: string;
  readonly VITE_EMAILJS_TEMPLATE_ID: string;
  readonly VITE_EMAILJS_PUBLIC_KEY: string;

  // Google Sheet (Verify Certificate)
  readonly VITE_GOOGLE_SHEET_ID: string;
  readonly VITE_GOOGLE_SHEET_NAME: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

export default ImportMetaEnv;