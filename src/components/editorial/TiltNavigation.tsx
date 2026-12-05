import { useEffect, useEffectEvent, useState } from 'react';
import { FaMobileScreenButton } from 'react-icons/fa6';
import type { LanguageCode } from '../../data/i18n';
import { createTiltGesture, getScreenTilt, type TiltDirection } from '../../hooks/tiltGesture';
import './TiltNavigation.css';

type OrientationSource = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

type TiltStatus = 'off' | 'requesting' | 'starting' | 'on';
type TiltMessage = 'on' | 'off' | 'denied' | 'unavailable';

const tiltCopy = {
  kr: {
    label: '기울여 이동',
    on: '폰을 오른쪽이나 왼쪽으로 빠르게 기울여 이동하세요.',
    off: '기울여 이동을 껐어요.',
    denied: '기기 움직임 권한을 허용해야 해요.',
    unavailable: '이 브라우저에서 기기 움직임을 읽을 수 없어요.',
  },
  en: {
    label: 'Tilt to navigate',
    on: 'Quickly tilt right for next, left for previous.',
    off: 'Tilt navigation is off.',
    denied: 'Allow motion access to use tilt navigation.',
    unavailable: 'This browser could not read device motion.',
  },
  jp: {
    label: '傾けて移動',
    on: 'すばやく右に傾けると次へ、左に傾けると前へ。',
    off: '傾けて移動をオフにしました。',
    denied: '端末の動きへのアクセスを許可してください。',
    unavailable: 'このブラウザーでは端末の動きを検出できません。',
  },
};

function getScreenAngle() {
  return window.screen.orientation?.angle ?? window.orientation ?? 0;
}

export default function TiltNavigation({ language, onStep }: { language: LanguageCode; onStep: (direction: TiltDirection) => void }) {
  const [status, setStatus] = useState<TiltStatus>('off');
  const [message, setMessage] = useState<TiltMessage | null>(null);
  const copy = tiltCopy[language];
  const supported = window.isSecureContext && navigator.maxTouchPoints > 0 && typeof window.DeviceOrientationEvent === 'function';
  const listening = status === 'starting' || status === 'on';
  const step = useEffectEvent(onStep);

  useEffect(() => {
    if (!listening) return;

    let calibrated = false;
    let screenAngle = getScreenAngle();
    let readGesture = createTiltGesture();
    const reset = () => { readGesture = createTiltGesture(); };
    const timeout = window.setTimeout(() => {
      setStatus('off');
      setMessage('unavailable');
    }, 3000);

    const handleOrientation = ({ beta, gamma, timeStamp }: DeviceOrientationEvent) => {
      if (document.hidden || beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;
      if (!calibrated) {
        calibrated = true;
        window.clearTimeout(timeout);
        setStatus('on');
        setMessage('on');
      }
      const nextScreenAngle = getScreenAngle();
      if (screenAngle !== nextScreenAngle) {
        screenAngle = nextScreenAngle;
        reset();
      }
      const direction = readGesture(getScreenTilt(beta, gamma, screenAngle), timeStamp);
      if (direction) step(direction);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('deviceorientation', handleOrientation);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [listening]);

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [message]);

  const toggle = async () => {
    if (listening) {
      setStatus('off');
      setMessage('off');
      return;
    }

    setMessage(null);
    setStatus('requesting');
    const source = window.DeviceOrientationEvent as OrientationSource;
    try {
      if (source.requestPermission && await source.requestPermission() !== 'granted') {
        setStatus('off');
        setMessage('denied');
        return;
      }
      setStatus('starting');
    } catch {
      setStatus('off');
      setMessage('unavailable');
    }
  };

  if (!supported) return null;

  return (
    <>
      <button className="tilt-navigation-button" type="button" aria-label={copy.label} title={copy.label} aria-pressed={listening} disabled={status === 'requesting'} onClick={toggle}>
        <FaMobileScreenButton className="fa-icon" aria-hidden="true" focusable="false" />
      </button>
      <div className="tilt-navigation-status" role="status">
        {message && <span>{copy[message]}</span>}
      </div>
    </>
  );
}
