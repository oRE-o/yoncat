import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMilitaryServiceProgress, militaryService, promotionMilestones } from '../../data/militaryService';
import type { LanguageCode } from '../../data/i18n';
import Icon from './Icon';
import './MilitaryService.css';

const serviceCopy = {
  kr: {
    organization: '대한민국 공군 현역병',
    cohort: '884기',
    ranks: ['이병', '일병', '상병', '병장'],
    title: '해방까지',
    progress: '복무 진행률',
    upcoming: '입대 예정',
    complete: '전역 완료',
    dischargeDay: '오늘 전역',
    day: '일',
    duration: ['일', '시간', '분', '초'],
  },
  en: {
    organization: 'Republic of Korea Air Force · Active-Duty Airman',
    cohort: 'Class 884',
    ranks: ['Airman', 'Airman First Class', 'Senior Airman', 'Staff Sergeant'],
    title: 'Until discharge',
    progress: 'Service progress',
    upcoming: 'Awaiting enlistment',
    complete: 'Service complete',
    dischargeDay: 'Discharge day',
    day: 'd',
    duration: [' days', ' hours', ' minutes', ' seconds'],
  },
  jp: {
    organization: '大韓民国空軍 現役兵',
    cohort: '884期',
    ranks: ['二等兵', '一等兵', '上等兵', '兵長'],
    title: '除隊まで',
    progress: '兵役の進捗',
    upcoming: '入隊予定',
    complete: '除隊済み',
    dischargeDay: '本日除隊',
    day: '日',
    duration: ['日', '時間', '分', '秒'],
  },
};

function useServiceClock(interval: number) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = window.setInterval(update, interval);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [interval]);

  return getMilitaryServiceProgress(now);
}

function ServiceProgressBar({ percentage, label, milestones }: { percentage: number; label: string; milestones?: readonly number[] }) {
  return (
    <div className="service-progress" role="progressbar" aria-label={label} aria-valuenow={percentage}>
      <span className="service-progress-fill" style={{ width: `${percentage}%` }} />
      {milestones?.map(position => (
        <span className="service-progress-marker" key={position} style={{ left: `${position}%` }} aria-hidden="true" />
      ))}
    </div>
  );
}

export function MilitaryServiceCountdown({ language }: { language: LanguageCode }) {
  const copy = serviceCopy[language];
  const { days, hours, minutes, seconds, percentage, status, isDischargeDay } = useServiceClock(1000);
  const complete = status === 'complete';
  const clock = [hours, minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');
  const duration = [days, hours, minutes, seconds].map((value, index) => `${value}${copy.duration[index]}`).join(' ');

  return (
    <Link className="service-countdown" to="/#military-service">
      <span className="service-countdown-heading">
        <span className="service-countdown-label">
          <Icon name={complete ? 'lock-open' : 'lock'} />
          {copy.title}
        </span>
        <span className="service-countdown-percent">
          {!complete && <Icon name="gun" />}
          {percentage.toFixed(1)}%
        </span>
      </span>
      {complete ? (
        <span className="service-countdown-clock">{isDischargeDay ? copy.dischargeDay : copy.complete}</span>
      ) : (
        <>
          <span className="service-countdown-clock" aria-hidden="true">
            {days}<span className="service-countdown-unit">{copy.day}</span><span className="service-countdown-colon">:</span>{clock}
          </span>
          <span className="sr-only">{duration}</span>
        </>
      )}
      <ServiceProgressBar percentage={percentage} label={copy.progress} />
    </Link>
  );
}

function ServiceDate({ date }: { date: string }) {
  return <time dateTime={date}>{date.replaceAll('-', '.')}</time>;
}

export function MilitaryServiceExperience({ language }: { language: LanguageCode }) {
  const copy = serviceCopy[language];
  const { percentage, status, rankIndex } = useServiceClock(1000 * 60);
  const role = status === 'active' ? copy.ranks[rankIndex] : copy[status];

  return (
    <article className="experience-entry service-experience" id="military-service">
      <p className="experience-period">
        <ServiceDate date={militaryService.enlistedOn} /> — <ServiceDate date={militaryService.dischargedOn} />
      </p>
      <h5>{copy.organization}</h5>
      <p className="experience-position">{copy.cohort} / {role}</p>
      <div className="service-experience-progress">
        <ServiceProgressBar percentage={percentage} label={copy.progress} milestones={promotionMilestones} />
        <span>{percentage.toFixed(1)}%</span>
      </div>
    </article>
  );
}
