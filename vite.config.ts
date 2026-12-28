import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
// import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  server: {
    port: 3000,
    // https: true,
  },
  build: {
    lib: {
      entry: {
        index: "./src/index.ts",
        headless: "./src/headlessMoneyHash.ts",
        currencies: "./src/plugins/currencies/index.ts",
        agentic: "./src/plugins/agentic/index.ts",
        "agentic-commerce": "./src/chatWidget/index.ts",
      },
      name: "MoneyHash",
      fileName: (ext, entry) => `${entry}.${ext}.js`,
      formats: ["es", "cjs"],
    },
    rollupOptions: {},
    target: "es2015",
  },
  plugins: [
    dts({ insertTypesEntry: true, bundleTypes: true }),
    // basicSsl()
  ],
  define: {
    SDK_VERSION: JSON.stringify(`js@${process.env.npm_package_version}`),
  },
});
