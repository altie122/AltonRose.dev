import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { ContactRateLimit } from "@/db/schema";

/** Shared, atomic fixed-window counters across application instances. */
export async function consumeContactLimit(
    scope: "ip" | "recipient",
    value: string,
    limit: number,
    windowSeconds: number,
    secret: string,
) {
    const now = Math.floor(Date.now() / 1000);
    const id = createHmac("sha256", secret).update(`${scope}:${value}`).digest("hex");
    const expiresAt = now + windowSeconds;
    const db = await getDb();

    // Periodically reclaim expired counters without retaining raw IPs or emails.
    if (Math.random() < 0.01) {
        await db.delete(ContactRateLimit).where(lt(ContactRateLimit.expiresAt, now));
    }

    const rows = await db.insert(ContactRateLimit)
        .values({ id, count: 1, expiresAt })
        .onConflictDoUpdate({
            target: ContactRateLimit.id,
            set: {
                count: sql`case when ${ContactRateLimit.expiresAt} <= ${now} then 1 else ${ContactRateLimit.count} + 1 end`,
                expiresAt: sql`case when ${ContactRateLimit.expiresAt} <= ${now} then ${expiresAt} else ${ContactRateLimit.expiresAt} end`,
            },
            where: sql`${ContactRateLimit.expiresAt} <= ${now} or ${ContactRateLimit.count} < ${limit}`,
        })
        .returning({ id: ContactRateLimit.id });

    return rows.length > 0;
}
