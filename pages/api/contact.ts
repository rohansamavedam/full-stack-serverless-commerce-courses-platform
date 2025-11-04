import type { NextApiRequest, NextApiResponse } from "next";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

const { AWS_REGION_SES, SES_FROM_EMAIL, SES_TO_EMAIL, AWS_ACCESS_KEY_ID_SES, AWS_SECRET_ACCESS_KEY_SES } = process.env;

// --- tiny in-memory rate limit (best-effort in serverless) ---
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQ = 5;
const bucket = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const arr = bucket.get(ip)?.filter((t) => now - t < WINDOW_MS) ?? [];
  arr.push(now);
  bucket.set(ip, arr);
  return arr.length > MAX_REQ;
}

// --- basic validators ---
function isValidEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}
function sanitize(s: string) {
  return (s ?? "").toString().trim();
}

const ses = new SESv2Client({ 
  region: AWS_REGION_SES,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID_SES!,
    secretAccessKey: AWS_SECRET_ACCESS_KEY_SES!,
  }
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown";

  if (rateLimited(ip)) {
    return res
      .status(429)
      .json({ ok: false, error: "Too many requests. Please try again later." });
  }

  try {
    const { email, message } =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const userEmail = sanitize(email);
    const userMessage = sanitize(message);

    if (!isValidEmail(userEmail)) {
      return res.status(400).json({ ok: false, error: "Invalid email address." });
    }
    if (!userMessage || userMessage.length < 5) {
      return res.status(400).json({ ok: false, error: "Message is too short." });
    }

    const now = new Date();
    const timestamp = now.toLocaleString("en-US", {
      timeZone: "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const subject = `Website Inquiry Received from ${userEmail}`;
    const text = [
      `Website Inquiry — ${timestamp} UTC`,
      "",
      `From: ${userEmail}`,
      "",
      "Message:",
      userMessage,
    ].join("\n");

    const cmd = new SendEmailCommand({
      FromEmailAddress: SES_FROM_EMAIL,
      Destination: {
        ToAddresses: [SES_TO_EMAIL],
      },
      ReplyToAddresses: [userEmail],
      Content: {
        Simple: {
          Subject: { Data: subject, Charset: "UTF-8" },
          Body: {
            Text: { Data: text, Charset: "UTF-8" },
          },
        },
      },
    });

    await ses.send(cmd);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return res.status(500).json({ ok: false, error: "Failed to send message." });
  }
}
