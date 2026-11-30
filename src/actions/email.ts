import { defineAction, ActionError } from "astro:actions";
import { z } from "astro/zod";
import { Resend } from "resend";
import { createHash } from "node:crypto";
import { consumeContactLimit } from "@/lib/contact-rate-limit";

const verificationError = () => new ActionError({
    code: "BAD_REQUEST",
    message: "Please complete the verification again.",
});

export const server = {
    contact: defineAction({
        accept: "form",

        input: z.object({
            name: z.string().trim().min(1).max(100),
            email: z.email().max(254),
            subject: z.string().trim().min(1).max(150),
            message: z.string().trim().min(1).max(5000),

            // Honeypot
            website: z.string().max(5000).nullish(),

            // Turnstile
            "cf-turnstile-response": z.string().max(2048).nullish(),
        }),

        handler: async (input, context) => {
            // Silently discard honeypot submissions
            if (input.website) {
                return { success: true };
            }

            const token = input["cf-turnstile-response"];
            if (!token) throw verificationError();

            const secret = import.meta.env.TURNSTILE_SECRET_KEY;
            const apiKey = import.meta.env.RESEND_API_KEY;
            const from = import.meta.env.CONTACT_FROM_EMAIL;
            const to = import.meta.env.CONTACT_TO_EMAIL;
            if (!secret || !apiKey || !from || !to) {
                throw new ActionError({ code: "SERVICE_UNAVAILABLE", message: "The contact form is temporarily unavailable." });
            }

            const limitSecret = import.meta.env.CONTACT_RATE_LIMIT_SECRET || secret;
            const ip = context.clientAddress;
            const checkLimit = async (scope: "ip" | "recipient", value: string, limit: number, seconds: number) => {
                let allowed: boolean;
                try {
                    allowed = await consumeContactLimit(scope, value, limit, seconds, limitSecret);
                } catch {
                    console.error("Contact rate limit storage unavailable");
                    throw new ActionError({ code: "SERVICE_UNAVAILABLE", message: "The contact form is temporarily unavailable." });
                }
                if (!allowed) {
                    throw new ActionError({ code: "TOO_MANY_REQUESTS", message: "Too many attempts. Please try again later." });
                }
            };
            await checkLimit("ip", ip, 5, 60);

            const hostnames = new Set<string>(
                (import.meta.env.TURNSTILE_HOSTNAMES || (import.meta.env.DEV ? "localhost,127.0.0.1" : "altonrose.dev,www.altonrose.dev"))
                    .split(",").map((hostname: string) => hostname.trim().toLowerCase()).filter(Boolean),
            );
            if (import.meta.env.PROD) {
                hostnames.delete("localhost");
                hostnames.delete("127.0.0.1");
            }

            let verificationResult: { success?: boolean; hostname?: string; action?: string };
            try {
                const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
                    method: "POST",
                    signal: AbortSignal.timeout(10_000),
                    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
                });
                if (!verification.ok) throw new Error("Siteverify unavailable");
                verificationResult = await verification.json();
            } catch {
                throw verificationError();
            }
            if (verificationResult?.success !== true || verificationResult.action !== "contact" ||
                typeof verificationResult.hostname !== "string" || !hostnames.has(verificationResult.hostname.toLowerCase())) {
                throw verificationError();
            }

            await checkLimit("recipient", input.email.toLowerCase(), 3, 3600);
            const resend = new Resend(apiKey);
            const submissionId = createHash("sha256").update(token).digest("hex");

            // Send the contact message to yourself
            const { error } = await resend.emails.send({
                from,
                to,
                replyTo: input.email,
                subject: `Contact Form: ${input.subject}`,
                text: [
                    `Name: ${input.name}`,
                    `Email: ${input.email}`,
                    `Subject: ${input.subject}`,
                    "",
                    input.message,
                ].join("\n"),
            }, { idempotencyKey: `contact/${submissionId}` });

            if (error) {
                console.error("Contact email failed:", error.name);

                throw new ActionError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to send message.",
                });
            }

            // Send an automatic confirmation
            try {
                const { error: confirmationError } =
                    await resend.emails.send({
                        from,
                        to: input.email,
                        replyTo: to,
                        subject: "Thank you for reaching out!",
                        text: [
                            "Hello,",
                            "",
                            "Thank you for contacting me through my website.",
                            "I have received your message and will get back to you as soon as possible.",
                            "",
                            "This is an automated confirmation email.",
                        ].join("\n"),
                    }, { idempotencyKey: `contact-confirmation/${submissionId}` });

                if (confirmationError) {
                    console.error(
                        "Confirmation email failed:",
                        confirmationError.name,
                    );
                }
            } catch {
                console.error("Confirmation email failed");
            }

            return { success: true };
        },
    }),
};
