import { env } from "@lib/env";
import { Client } from "@upstash/qstash";

const client = new Client({ token: env.QSTASH_TOKEN });

export async function enqueueScreenshotProcessing(screenshotId: string) {
  const targetUrl = new URL("/api/jobs/process-screenshot", env.QSTASH_URL).toString();

  await client.publishJSON({
    url: targetUrl,
    body: { screenshotId },
    retries: 5,
  });
}
