export const LV = ['Dễ', 'Trung bình', 'Khó'];
export const BASE = [10, 20, 30];

export const sh = (a) =>
  a
    .map((x) => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);

export const fmt = (ms) => (ms / 1000).toFixed(1) + 's';

export const topicsOf = (tp, qs, any) =>
  Object.keys(tp).filter((t) => qs.some((q) => q.t === t && (any || q.st !== 'del')));
