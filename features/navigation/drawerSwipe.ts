export type SwipePoint = { x: number; y: number; time: number };

export function isDrawerSwipe(start: SwipePoint, end: SwipePoint): boolean {
  const dx = end.x - start.x;
  const dy = Math.abs(end.y - start.y);
  const elapsed = end.time - start.time;
  return elapsed >= 0 && elapsed <= 800 && dx <= -64 && Math.abs(dx) > dy * 2;
}
