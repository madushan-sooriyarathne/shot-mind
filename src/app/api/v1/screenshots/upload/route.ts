import { db } from "@db/index";
import { screenshots } from "@db/schema";
import { env } from "@lib/env";
import { enqueueScreenshotProcessing } from "@lib/queue/qstash";
import { createClient as createSupabaseServerClient } from "@lib/supabase/server";
import { createClient } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    let authUserId: string | null = null;

    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      if (token !== env.API_SECRET_TOKEN) {
        return NextResponse.json({ error: "Invalid API token" }, { status: 401 });
      }

      const supabaseAdmin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY);
      const { data: usersData, error } = await supabaseAdmin.auth.admin.listUsers();
      if (!error && usersData.users.length > 0) {
        authUserId = usersData.users[0].id;
      }
    } else {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      authUserId = user.id;
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    let userId = formData.get("userId") as string | null;

    if (!userId) {
      userId = authUserId;
    }

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const storagePath = `${userId}/${timestamp}-${sanitizedFileName}`;

    const supabaseAdmin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY);

    const { error: uploadError } = await supabaseAdmin.storage
      .from("screenshots")
      .upload(storagePath, file, {
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from("screenshots")
      .getPublicUrl(storagePath);

    const [record] = await db
      .insert(screenshots)
      .values({
        userId,
        storagePath,
        publicUrl: publicUrlData.publicUrl,
        status: "pending",
      })
      .returning({ id: screenshots.id });

    await enqueueScreenshotProcessing(record.id);

    return NextResponse.json(
      {
        success: true,
        message: "Screenshot uploaded and queued for processing",
        id: record.id,
      },
      { status: 202 },
    );
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Upload error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
