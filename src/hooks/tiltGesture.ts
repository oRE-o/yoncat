export type TiltDirection = -1 | 1;

const radians = Math.PI / 180;
const activationAngle = 28;
const neutralAngle = 7;
const minimumTravel = 18;
const gestureWindow = 320;

export function getScreenTilt(beta: number, gamma: number, screenAngle: number) {
  // Project gravity onto the horizontal axis of the current screen orientation.
  const horizontal = Math.cos(beta * radians) * Math.sin(gamma * radians);
  const vertical = Math.sin(beta * radians);
  const screenHorizontal = horizontal * Math.cos(screenAngle * radians) - vertical * Math.sin(screenAngle * radians);
  return Math.asin(Math.max(-1, Math.min(1, screenHorizontal))) / radians;
}

export function createTiltGesture() {
  let center: number | undefined;
  let waitingForCenter = false;
  let stroke: { direction: TiltDirection; angle: number; startedAt: number } | undefined;

  return (angle: number, time: number): TiltDirection | undefined => {
    center ??= angle;
    const delta = angle - center;

    if (Math.abs(delta) <= neutralAngle) {
      waitingForCenter = false;
      stroke = undefined;
      return;
    }
    if (waitingForCenter) return;

    const direction = delta > 0 ? 1 : -1;
    if (stroke?.direction !== direction) {
      stroke = { direction, angle, startedAt: time };
      return;
    }

    // Time the observed movement outside the neutral zone, without counting a single sensor jump.
    if (time - stroke.startedAt > gestureWindow) {
      waitingForCenter = true;
      return;
    }
    if (Math.abs(delta) < activationAngle || (angle - stroke.angle) * direction < minimumTravel) return;

    waitingForCenter = true;
    return direction;
  };
}
