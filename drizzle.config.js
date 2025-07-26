import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./utils/schema.js",
  out: "./drizzle",
  dbCredentials: {
    url: 'postgresql://neondb_owner:npg_uo87cIVmqCDn@ep-shiny-rice-a8yiq4m9-pooler.eastus2.azure.neon.tech/ai-interview-mocker?sslmode=require',
  },
});

