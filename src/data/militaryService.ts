export const militaryService = {
  enlistedOn: '2026-10-26',
  dischargedOn: '2027-07-26',
  promotions: [
    { date: '2027-01-01', title: { kr: '일병', en: 'Airman First Class', jp: '一等兵' } },
    { date: '2027-07-01', title: { kr: '상병', en: 'Senior Airman', jp: '上等兵' } },
    { date: '2028-01-01', title: { kr: '병장', en: 'Staff Sergeant', jp: '兵長' } },
  ],
};

const dayInSeconds = 24 * 60 * 60;
const start = Date.parse(`${militaryService.enlistedOn}T00:00:00+09:00`);
const end = Date.parse(`${militaryService.dischargedOn}T00:00:00+09:00`);

export function getMilitaryServiceProgress(now: number) {
  const fraction = Math.max(0, Math.min(1, (now - start) / (end - start)));
  const remaining = Math.max(0, Math.ceil((end - now) / 1000));

  return {
    percentage: Math.floor(fraction * 1000) / 10,
    days: Math.floor(remaining / dayInSeconds),
    hours: Math.floor((remaining % dayInSeconds) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
    status: now < start ? 'upcoming' : now < end ? 'active' : 'complete',
    isDischargeDay: now >= end && now < end + dayInSeconds * 1000,
  } as const;
}
