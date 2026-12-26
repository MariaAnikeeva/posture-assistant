import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset paths allow the same Vite build to run from file:// inside Electron.
  base: "./"
});
