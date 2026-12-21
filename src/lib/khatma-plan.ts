export const QURAN_VERSE_COUNT = 6236;
export type DayPlan = { day: string; start: number; end: number };
export type KhatmaPlan = {
  startDay: string;
  days: number;
  cursor: number;
  allocation: DayPlan | null;
};

export function allocateDay(plan: KhatmaPlan, today: string): DayPlan {
  if (plan.allocation?.day === today) return plan.allocation;
  const elapsed = Math.max(
    0,
    Math.round(
      (Date.parse(`${today}T12:00:00Z`) - Date.parse(`${plan.startDay}T12:00:00Z`)) / 86400000,
    ),
  );
  const remaining = Math.max(0, QURAN_VERSE_COUNT - plan.cursor + 1);
  const pace = Math.ceil(QURAN_VERSE_COUNT / plan.days);
  // Extend the schedule when needed to keep the daily reading manageable.
  const daysLeft = Math.max(1, plan.days - elapsed, Math.ceil(remaining / pace));
  return {
    day: today,
    start: plan.cursor,
    end: Math.min(QURAN_VERSE_COUNT, plan.cursor + Math.ceil(remaining / daysLeft) - 1),
  };
}
