import { env } from "@lib/env";
import { Client } from "@upstash/qstash";

const client = new Client({ token: env.QSTASH_TOKEN });

export async function enqueueScreenshotProcessing(screenshotId: string) {
  const baseUrl =
    process.env.APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  const targetUrl = new URL("/api/jobs/process-screenshot", baseUrl).toString();

  await client.publishJSON({
    url: targetUrl,
    body: { screenshotId },
    retries: 5,
  });
}
