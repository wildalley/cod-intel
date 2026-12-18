export type Rect = {x:number; y:number; w:number; h:number};
export const overlap = (a:Rect,b:Rect) => Math.abs(a.x-b.x) < a.w+b.w && Math.abs(a.y-b.y) < a.h+b.h;

// Keep the highest-priority marker at its real coordinates. Each other
// marker belongs to exactly one group even if it touches several groups.
export function groupPins<T extends Rect & {priority:number}>(pins:T[]) {
  const groups = new Map<T,T[]>();
  const visible:T[] = [];
  for (const pin of [...pins].sort((a,b)=>b.priority-a.priority)) {
    const parent = visible.find(other=>overlap(pin,other));
    if (parent) groups.get(parent)!.push(pin);
    else {
      visible.push(pin);
      groups.set(pin,[pin]);
    }
  }
  return groups;
}
