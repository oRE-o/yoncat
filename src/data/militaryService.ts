export const militaryService = {
  enlistedOn: '2026-10-26',
  dischargedOn: '2028-07-26',
  promotionDates: ['2027-01-01', '2027-07-01', '2028-01-01'],
};

const atKoreanMidnight = (date: string) => Date.parse(`${date}T00:00:00+09:00`);
const dayInSeconds = 24 * 60 * 60;
const start = atKoreanMidnight(militaryService.enlistedOn);
const end = atKoreanMidnight(militaryService.dischargedOn);
const promotionTimes = militaryService.promotionDates.map(atKoreanMidnight);
const serviceFraction = (now: number) => Math.max(0, Math.min(1, (now - start) / (end - start)));

export const promotionMilestones = promotionTimes.map(time => serviceFraction(time) * 100);

export function getMilitaryServiceProgress(now: number) {
  const fraction = serviceFraction(now);
  const remaining = Math.max(0, Math.ceil((end - now) / 1000));

  return {
    percentage: Math.floor(fraction * 1000) / 10,
    days: Math.floor(remaining / dayInSeconds),
    hours: Math.floor((remaining % dayInSeconds) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
    rankIndex: promotionTimes.filter(time => now >= time).length,
    status: now < start ? 'upcoming' : now < end ? 'active' : 'complete',
    isDischargeDay: now >= end && now < end + dayInSeconds * 1000,
  } as const;
}
