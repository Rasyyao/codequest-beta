"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ZONES } from "@/lib/demo-data";
import type { Level, Progress } from "@/lib/types";

interface RoadmapMapProps {
  levels: Level[];
  progress: Progress[];
  demoMode: boolean;
}

const zoneColors: Record<string, string> = {
  "HTML Structure": "#f97316",
  "CSS Styling": "#38bdf8",
  "JS Interaction": "#eab308",
  "DOM Manipulation": "#22c55e",
};

export default function RoadmapMap({ levels, progress, demoMode }: RoadmapMapProps) {
  const demoSnapshot = useSyncExternalStore(
    subscribeToDemoProgress,
    getDemoProgressSnapshot,
    () => "[]",
  );
  const demoProgress = useMemo(() => {
    if (!demoMode) return [];
    try {
      const ids = JSON.parse(demoSnapshot) as string[];
      return ids.map((id) => ({
        user_id: "demo-user",
        level_id: id,
        completed: true,
        attempts: 1,
      }));
    } catch {
      return [];
    }
  }, [demoMode, demoSnapshot]);

  const mergedProgress = demoMode ? demoProgress : progress;
  const completedIds = useMemo(
    () => new Set(mergedProgress.filter((item) => item.completed).map((item) => item.level_id)),
    [mergedProgress],
  );
  const unlockedIds = useMemo(
    () => computeUnlocked(levels, mergedProgress),
    [levels, mergedProgress],
  );
  const completedCount = completedIds.size;

  return (
    <div className="roadmap-shell">
      <div className="roadmap-summary">
        <div>
          <span className="eyebrow">Learning path</span>
          <h2>Build the web from markup to motion.</h2>
        </div>
        <div className="progress-meter" aria-label={`${completedCount} of ${levels.length} levels done`}>
          <span>{completedCount}</span>
          <small>/ {levels.length} done</small>
        </div>
      </div>

      <div className="zone-stack">
        {ZONES.map((zone, zoneIndex) => {
          const zoneLevels = levels
            .filter((level) => level.zone === zone.zone)
            .sort((a, b) => a.level_order - b.level_order);
          const previousZone = ZONES[zoneIndex - 1];
          const previousLevels = previousZone
            ? levels.filter((level) => level.zone === previousZone.zone)
            : [];
          const zoneUnlocked =
            zoneIndex === 0 || previousLevels.every((level) => completedIds.has(level.id));
          const doneInZone = zoneLevels.filter((level) => completedIds.has(level.id)).length;

          return (
            <section className="zone-row" key={zone.zone}>
              <div className="zone-heading">
                <div
                  className="zone-marker"
                  style={{ borderColor: zoneColors[zone.zone] }}
                  aria-hidden="true"
                >
                  {zone.short}
                </div>
                <div>
                  <h3>{zone.label}</h3>
                  <p>
                    {zoneUnlocked
                      ? `${doneInZone} of ${zoneLevels.length} levels complete`
                      : "Locked until the previous zone is done"}
                  </p>
                </div>
              </div>

              <div className="level-track">
                {zoneLevels.map((level) => (
                  <LevelCard
                    key={level.id}
                    level={level}
                    completed={completedIds.has(level.id)}
                    unlocked={unlockedIds.has(level.id)}
                    color={zoneColors[level.zone]}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function subscribeToDemoProgress(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("codequest-progress", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("codequest-progress", callback);
  };
}

function getDemoProgressSnapshot() {
  return window.localStorage.getItem("codequest:demo-progress") ?? "[]";
}

function computeUnlocked(levels: Level[], progress: Progress[]) {
  const completedIds = new Set(
    progress.filter((item) => item.completed).map((item) => item.level_id),
  );
  const unlockedIds = new Set<string>();

  const byZone = ZONES.map((zone) =>
    levels
      .filter((level) => level.zone === zone.zone)
      .sort((a, b) => a.level_order - b.level_order),
  );

  byZone.forEach((zoneLevels, zoneIndex) => {
    const previousZone = zoneIndex > 0 ? byZone[zoneIndex - 1] : null;
    const zoneUnlocked =
      !previousZone || previousZone.every((level) => completedIds.has(level.id));
    if (!zoneUnlocked) return;

    zoneLevels.forEach((level, levelIndex) => {
      const previousLevel = levelIndex > 0 ? zoneLevels[levelIndex - 1] : null;
      if (!previousLevel || completedIds.has(previousLevel.id)) {
        unlockedIds.add(level.id);
      }
    });
  });

  return unlockedIds;
}

function LevelCard({
  level,
  completed,
  unlocked,
  color,
}: {
  level: Level;
  completed: boolean;
  unlocked: boolean;
  color: string;
}) {
  const status = completed ? "Done" : unlocked ? "Open" : "Locked";
  const card = (
    <article
      className={`level-card ${completed ? "completed" : ""} ${
        unlocked ? "unlocked" : "locked"
      }`}
      style={{ ["--zone-color" as string]: color }}
    >
      <div className="level-card-top">
        <span>{level.id}</span>
        <strong>{status}</strong>
      </div>
      <h4>{level.title}</h4>
      <p>{level.instruction}</p>
    </article>
  );

  if (!unlocked && !completed) return card;

  return (
    <Link className="level-link" href={`/level/${level.id}`} aria-label={`Open ${level.title}`}>
      {card}
    </Link>
  );
}
