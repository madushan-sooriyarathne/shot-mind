import { db } from "@db/index";
import { screenshots } from "@db/schema";
import { analyzeScreenshot } from "@lib/ai/vision";
import { env } from "@lib/env";
import { Receiver } from "@upstash/qstash";
import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";

const receiver = new Receiver({
  currentSigningKey: env.QSTASH_CURRENT_SIGNING_KEY,
  nextSigningKey: env.QSTASH_NEXT_SIGNING_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get("Upstash-Signature");
    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 401 });
    }

    const bodyText = await req.text();
    const isValid = await receiver.verify({
      signature,
      body: bodyText,
    });

    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const { screenshotId } = JSON.parse(bodyText);

    // Update status to processing
    await db
      .update(screenshots)
      .set({ status: "processing" })
      .where(eq(screenshots.id, screenshotId));

    // Fetch record to get publicUrl
    // Note: In Drizzle, db.query is available if schema is passed to drizzle()
    // We configured it in db/index.ts: drizzle({ client, schema })
    const records = await db
      .select()
      .from(screenshots)
      .where(eq(screenshots.id, screenshotId))
      .limit(1);

    const record = records[0];

    if (!record?.publicUrl) {
      throw new Error(`Screenshot ${screenshotId} not found or missing URL`);
    }

    // Process
    const result = await analyzeScreenshot(record.publicUrl);

    // On Success
    await db
      .update(screenshots)
      .set({
        title: result.title,
        summary: result.summary,
        tags: result.tags,
        ocrText: result.ocrText,
        aiProvider: result.provider,
        aiModel: result.model,
        status: "completed",
        updatedAt: new Date(),
      })
      .where(eq(screenshots.id, screenshotId));

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Job Failed:", err);
    // Throwing error tells QStash to retry
    throw err;
  }
}
