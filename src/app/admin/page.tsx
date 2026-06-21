import Link from "next/link";
import { redirect } from "next/navigation";
import AdminLevelList from "@/components/AdminLevelList";
import { demoLevels } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Level } from "@/lib/types";

export default async function AdminPage() {
  const supabaseEnabled = isSupabaseConfigured();
  let levels: Level[] = demoLevels;
  let completionMap: Record<string, number> = {};

  if (supabaseEnabled) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "admin") redirect("/roadmap");

    const [{ data: levelRows }, { data: progressStats }] = await Promise.all([
      supabase
        .from("levels")
        .select("*")
        .order("zone_order", { ascending: true })
        .order("level_order", { ascending: true }),
      supabase.from("progress").select("level_id, completed").eq("completed", true),
    ]);

    levels = (levelRows ?? []) as Level[];
    completionMap = {};
    progressStats?.forEach((item) => {
      completionMap[item.level_id] = (completionMap[item.level_id] ?? 0) + 1;
    });
  }

  return (
    <main className="app-page">
      <header className="app-header">
        <Link className="brand" href="/roadmap">
          <span>Code</span>Quest Admin
        </Link>
        <div className="header-actions">
          <Link className="ghost-button" href="/roadmap">
            Roadmap
          </Link>
          <Link className="primary-button compact" href="/admin/levels/new">
            Add level
          </Link>
        </div>
      </header>

      <section className="admin-shell">
        <div className="section-heading">
          <span className="eyebrow">Curriculum control</span>
          <h1>{levels.length} levels across 4 zones</h1>
          {!supabaseEnabled ? (
            <p>Demo mode is read-only. Connect Supabase to add real curriculum.</p>
          ) : (
            <p>Review published lessons and student completion counts.</p>
          )}
        </div>
        <AdminLevelList levels={levels} completionMap={completionMap} />
      </section>
    </main>
  );
}
