import { notFound, redirect } from "next/navigation";
import LevelPlayer from "@/components/LevelPlayer";
import { DEMO_USER_ID, demoLevels, getNextLevelId } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Level } from "@/lib/types";

interface LevelPageProps {
  params: Promise<{ id: string }>;
}

export default async function LevelPage({ params }: LevelPageProps) {
  const { id } = await params;
  const supabaseEnabled = isSupabaseConfigured();

  if (!supabaseEnabled) {
    const level = demoLevels.find((item) => item.id === id);
    if (!level) notFound();

    return (
      <LevelPlayer
        level={level}
        userId={DEMO_USER_ID}
        initialCompleted={false}
        nextLevelId={getNextLevelId(level)}
        supabaseEnabled={false}
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: level } = await supabase
    .from("levels")
    .select("*")
    .eq("id", id)
    .eq("is_published", true)
    .single();

  if (!level) notFound();

  const [{ data: progress }, { data: allLevels }] = await Promise.all([
    supabase
      .from("progress")
      .select("*")
      .eq("user_id", user.id)
      .eq("level_id", id)
      .maybeSingle(),
    supabase
      .from("levels")
      .select("id, zone_order, level_order")
      .eq("is_published", true)
      .order("zone_order", { ascending: true })
      .order("level_order", { ascending: true }),
  ]);

  const sortedLevels = (allLevels ?? []) as Pick<
    Level,
    "id" | "zone_order" | "level_order"
  >[];
  const currentIndex = sortedLevels.findIndex((item) => item.id === id);
  const nextLevelId = sortedLevels[currentIndex + 1]?.id ?? null;

  return (
    <LevelPlayer
      level={level as Level}
      userId={user.id}
      initialCompleted={progress?.completed ?? false}
      nextLevelId={nextLevelId}
      supabaseEnabled
    />
  );
}
