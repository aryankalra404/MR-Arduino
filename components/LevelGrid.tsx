"use client";

import { useEffect, useState } from "react";
import { levels } from "@/lib/mockData";
import { getProgress, onProgressChange, syncProgressFromCloud } from "@/lib/progress";
import { LevelCard } from "@/components/LevelCard";

export function LevelGrid() {
  const [progress, setProgress] = useState(getProgress);
  useEffect(() => {
    void syncProgressFromCloud().then(setProgress);
    return onProgressChange(() => setProgress(getProgress()));
  }, []);

  return <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {levels.map((level, index) => {
      const completed = progress.completedLevelIds.includes(level.id);
      const unlockedByProgress = index === 0 || progress.completedLevelIds.includes(levels[index - 1].id);
      return <LevelCard key={level.id} index={index} level={{ ...level, completed, locked: level.locked || !unlockedByProgress }} />;
    })}
  </div>;
}
