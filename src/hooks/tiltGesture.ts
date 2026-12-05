export type TiltDirection = -1 | 1;

const radians = Math.PI / 180;
const activationAngle = 18;
const resetAngle = 7;

export function getScreenTilt(beta: number, gamma: number, screenAngle: number) {
  // Project gravity onto the horizontal axis of the current screen orientation.
  const horizontal = Math.cos(beta * radians) * Math.sin(gamma * radians);
  const vertical = Math.sin(beta * radians);
  const screenHorizontal = horizontal * Math.cos(screenAngle * radians) - vertical * Math.sin(screenAngle * radians);
  return Math.asin(Math.max(-1, Math.min(1, screenHorizontal))) / radians;
}

export function createTiltGesture() {
  let center: number | undefined;
  let locked = false;

  return (angle: number): TiltDirection | undefined => {
    center ??= angle;
    const delta = angle - center;

    if (locked) {
      if (Math.abs(delta) <= resetAngle) locked = false;
      return;
    }
    if (Math.abs(delta) < activationAngle) return;

    locked = true;
    return delta > 0 ? 1 : -1;
  };
}
