import { describe, expect, it } from 'vitest';
import { MinHeap } from '../priorityQueue';

describe('MinHeap', () => {
  it('pops items in ascending priority order', () => {
    const heap = new MinHeap<number>((a, b) => a - b);
    for (const value of [19, 3, 14, 1, 8, 3, 25, 0]) {
      heap.push(value);
    }

    const popped: number[] = [];
    while (!heap.isEmpty()) {
      popped.push(heap.pop() as number);
    }

    expect(popped).toEqual([0, 1, 3, 3, 8, 14, 19, 25]);
  });

  it('returns undefined when peeking or popping an empty heap', () => {
    const heap = new MinHeap<{ score: number }>((a, b) => a.score - b.score);
    expect(heap.size).toBe(0);
    expect(heap.peek()).toBeUndefined();
    expect(heap.pop()).toBeUndefined();

    heap.push({ score: 42 });
    expect(heap.size).toBe(1);
    expect(heap.peek()).toEqual({ score: 42 });
    expect(heap.pop()).toEqual({ score: 42 });
    expect(heap.size).toBe(0);
  });
});
