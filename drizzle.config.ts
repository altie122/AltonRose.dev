import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL || process.env.ASTRO_DB_REMOTE_URL;
const authToken = process.env.DATABASE_AUTH_TOKEN || process.env.ASTRO_DB_APP_TOKEN;

// Generation does not need credentials; migration does and must target a remote DB.
export default defineConfig({
    schema: "./src/db/schema.ts",
    out: "./drizzle",
    dialect: "turso",
    ...(url && authToken && /^(libsql|https|wss):\/\//.test(url)
        ? { dbCredentials: { url, authToken } }
        : {}),
});
