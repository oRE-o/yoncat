import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMilitaryServiceProgress, militaryService } from '../../data/militaryService';
import type { LanguageCode } from '../../data/i18n';
import Icon from './Icon';
import './MilitaryService.css';

const serviceCopy = {
  kr: {
    organization: '대한민국 공군 병 884기',
    title: '해방까지',
    progress: '복무 진행률',
    upcoming: '입대 예정',
    active: '현역 복무 중',
    complete: '전역 완료',
    dischargeDay: '오늘 전역',
    day: '일',
    enlistment: '입대',
    discharge: '전역',
    dateConflict: '전역일 이후 · 일정 확인 필요',
    duration: ['일', '시간', '분', '초'],
  },
  en: {
    organization: 'Republic of Korea Air Force · Class 884',
    title: 'Until discharge',
    progress: 'Service progress',
    upcoming: 'Awaiting enlistment',
    active: 'Active duty',
    complete: 'Service complete',
    dischargeDay: 'Discharge day',
    day: 'd',
    enlistment: 'Enlisted',
    discharge: 'Discharge',
    dateConflict: 'After discharge · date to confirm',
    duration: [' days', ' hours', ' minutes', ' seconds'],
  },
  jp: {
    organization: '大韓民国空軍 兵884期',
    title: '除隊まで',
    progress: '兵役の進捗',
    upcoming: '入隊予定',
    active: '現役服務中',
    complete: '除隊済み',
    dischargeDay: '本日除隊',
    day: '日',
    enlistment: '入隊',
    discharge: '除隊',
    dateConflict: '除隊日以降 · 日程要確認',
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

function ServiceProgressBar({ percentage, label }: { percentage: number; label: string }) {
  return (
    <div className="service-progress" role="progressbar" aria-label={label} aria-valuenow={percentage}>
      <span style={{ width: `${percentage}%` }} />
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
  const { percentage, status } = useServiceClock(1000 * 60);

  return (
    <article className="experience-entry service-experience" id="military-service">
      <div className="service-experience-heading">
        <h5>{copy.organization}</h5>
        <span className="service-experience-status">{copy[status]}</span>
      </div>
      <p className="experience-period service-experience-period">
        {copy.enlistment} <ServiceDate date={militaryService.enlistedOn} />
        <span aria-hidden="true"> · </span>
        {copy.discharge} <ServiceDate date={militaryService.dischargedOn} />
      </p>
      <div className="service-experience-progress">
        <ServiceProgressBar percentage={percentage} label={copy.progress} />
        <span>{percentage.toFixed(1)}%</span>
      </div>
      <dl className="service-promotions">
        {militaryService.promotions.map(({ date, title }) => (
          <div key={date}>
            <dt>{title[language]}</dt>
            <dd><ServiceDate date={date} /></dd>
            {date > militaryService.dischargedOn && <dd className="service-promotion-note">{copy.dateConflict}</dd>}
          </div>
        ))}
      </dl>
    </article>
  );
}
