import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import * as schema from "./schema";

export type Database = ReturnType<typeof drizzle<typeof schema>>;

let connection: Promise<Database> | undefined;

async function connect(): Promise<Database> {
    const isLocal = import.meta.env.DEV;
    const url = isLocal ? "file:./local.db" : (
        process.env.DATABASE_URL || process.env.ASTRO_DB_REMOTE_URL ||
        import.meta.env.DATABASE_URL || import.meta.env.ASTRO_DB_REMOTE_URL
    );
    const authToken = isLocal ? undefined : (
        process.env.DATABASE_AUTH_TOKEN || process.env.ASTRO_DB_APP_TOKEN ||
        import.meta.env.DATABASE_AUTH_TOKEN || import.meta.env.ASTRO_DB_APP_TOKEN
    );
    if (!url || (!isLocal && !authToken)) {
        throw new Error("Remote database configuration is missing.");
    }
    if (!isLocal && !/^(libsql|https|wss):\/\//.test(url)) {
        throw new Error("Production requires a remote libSQL database.");
    }

    const client = createClient({ url, authToken });
    try {
        const db = drizzle(client, { schema });
        // Only the development file is migrated automatically; production is explicit.
        if (isLocal) await migrate(db, { migrationsFolder: "./drizzle" });
        return db;
    } catch (error) {
        client.close();
        throw error;
    }
}

export function getDb(): Promise<Database> {
    connection ??= connect().catch((error) => {
        connection = undefined;
        throw error;
    });
    return connection;
}
