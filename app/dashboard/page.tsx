import { DashboardClient } from "@components/dashboard/dashboard-client";
import { db } from "@db/index";
import { screenshots } from "@db/schema";
import { createClient } from "@lib/supabase/server";
import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const records = await db
    .select()
    .from(screenshots)
    .where(eq(screenshots.userId, user.id))
    .orderBy(desc(screenshots.createdAt));

  return <DashboardClient initialData={records} />;
}
