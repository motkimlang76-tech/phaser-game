const STORAGE_KEY = "coin-climber-unlocked-level-count";

const clampUnlockedLevelCount = (
  unlockedLevelCount: number,
  totalLevels: number,
): number => {
  const safeTotalLevels = Math.max(1, totalLevels);

  return Math.max(1, Math.min(Math.floor(unlockedLevelCount), safeTotalLevels));
};

export const readUnlockedLevelCount = (totalLevels: number): number => {
  if (typeof window === "undefined") {
    return 1;
  }

  const savedValue = window.localStorage.getItem(STORAGE_KEY);

  if (!savedValue) {
    return 1;
  }

  const parsedValue = Number.parseInt(savedValue, 10);

  if (Number.isNaN(parsedValue)) {
    return 1;
  }

  return clampUnlockedLevelCount(parsedValue, totalLevels);
};

export const unlockLevelCount = (
  unlockedLevelCount: number,
  totalLevels: number,
): number => {
  const nextValue = clampUnlockedLevelCount(
    Math.max(readUnlockedLevelCount(totalLevels), unlockedLevelCount),
    totalLevels,
  );

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, String(nextValue));
  }

  return nextValue;
};
