/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ASSET_CDN_URL: string;
  // Add other env variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

