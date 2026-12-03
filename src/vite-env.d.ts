interface ImportMetaEnv { readonly DEV: boolean }
interface ImportMeta { readonly env: ImportMetaEnv }
declare module "*?raw" { const text: string; export default text; }
declare module "*.css";
