import { db } from "@db/index";
import { screenshots } from "@db/schema";
import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const dlqPayload = await req.json();

    let screenshotId: string | undefined;

    try {
      const originalBodyStr = dlqPayload.body;
      if (originalBodyStr) {
        // QStash DLQ payload encodes the original body in base64 if it's not JSON natively, or it just passes it.
        // It's safer to try decoding if it looks like base64, or just parsing it directly.
        let bodyStr = originalBodyStr;
        if (typeof originalBodyStr === "string") {
          try {
            const decoded = Buffer.from(originalBodyStr, "base64").toString("utf8");
            if (decoded.includes("screenshotId")) {
              bodyStr = decoded;
            }
          } catch {
            // Ignore
          }
          const parsed = JSON.parse(bodyStr);
          screenshotId = parsed.screenshotId;
        } else if (typeof originalBodyStr === "object") {
          screenshotId = originalBodyStr.screenshotId;
        }
      }
    } catch (e) {
      console.error("Failed to parse DLQ body", e);
    }

    if (screenshotId) {
      await db
        .update(screenshots)
        .set({
          status: "failed",
          failureReason: "Exhausted retries (DLQ)",
          updatedAt: new Date(),
        })
        .where(eq(screenshots.id, screenshotId));
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
