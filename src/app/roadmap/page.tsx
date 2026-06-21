import Link from "next/link";
import RoadmapMap from "@/components/RoadmapMap";
import LogoutButton from "@/components/LogoutButton";
import { demoLevels, demoProgress } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Level, Profile, Progress } from "@/lib/types";

export default async function RoadmapPage() {
  const supabaseEnabled = isSupabaseConfigured();
  let levels: Level[] = demoLevels;
  let progress: Progress[] = demoProgress;
  let profile: Pick<Profile, "role" | "full_name"> | null = {
    role: "admin",
    full_name: "Demo student",
  };
  let displayName = "Demo classroom";

  if (supabaseEnabled) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [{ data: levelRows }, { data: progressRows }, { data: profileRow }] =
      await Promise.all([
        supabase
          .from("levels")
          .select("*")
          .eq("is_published", true)
          .order("zone_order", { ascending: true })
          .order("level_order", { ascending: true }),
        supabase.from("progress").select("*").eq("user_id", user!.id),
        supabase
          .from("profiles")
          .select("role, full_name")
          .eq("id", user!.id)
          .single(),
      ]);

    levels = (levelRows ?? []) as Level[];
    progress = (progressRows ?? []) as Progress[];
    profile = profileRow as Pick<Profile, "role" | "full_name"> | null;
    displayName = profile?.full_name ?? user?.email ?? "Student";
  }

  return (
    <main className="app-page">
      <header className="app-header">
        <Link className="brand" href="/roadmap">
          <span>Code</span>Quest
        </Link>
        <div className="header-actions">
          <span className="user-label">{displayName}</span>
          {profile?.role === "admin" ? (
            <Link className="ghost-button" href="/admin">
              Admin
            </Link>
          ) : null}
          <LogoutButton supabaseEnabled={supabaseEnabled} />
        </div>
      </header>

      <RoadmapMap levels={levels} progress={progress} demoMode={!supabaseEnabled} />
    </main>
  );
}
