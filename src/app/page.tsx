import { DashboardClient } from "@components/dashboard/dashboard-client";
import { db } from "@db/index";
import { screenshots } from "@db/schema";
import { createClient } from "@lib/supabase/server";
import { desc, eq } from "drizzle-orm";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const records = user
    ? await db
        .select()
        .from(screenshots)
        .where(eq(screenshots.userId, user.id))
        .orderBy(desc(screenshots.createdAt))
    : [];

  return <DashboardClient initialData={records} />;
}
