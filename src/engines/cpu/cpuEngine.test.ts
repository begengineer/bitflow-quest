import { describe, expect, it } from 'vitest';
import { evaluateCpuResult, simulateCpuProgram, type MemoryCell } from './cpuEngine';

describe('cpuEngine', () => {
  const baseMemory: MemoryCell[] = [
    { address: 0, kind: 'instruction' },
    { address: 1, kind: 'instruction' },
    { address: 2, kind: 'instruction' },
    { address: 3, kind: 'instruction' },
    { address: 4, kind: 'instruction' },
    { address: 5, kind: 'data', value: 12, label: 'データA' },
    { address: 6, kind: 'data', value: 8, label: 'データB' },
    { address: 7, kind: 'data', value: 5, label: 'データC' },
    { address: 8, kind: 'data', value: 0, label: '結果格納' },
  ];

  it('executes LOAD, ADD, SUB, STORE, HALT and updates ACC & Memory accurately', () => {
    const snapshots = simulateCpuProgram(baseMemory, [
      { op: 'LOAD', operand: 5 },
      { op: 'ADD', operand: 6 },
      { op: 'SUB', operand: 7 },
      { op: 'STORE', operand: 8 },
      { op: 'HALT', operand: null },
    ]);

    const res = evaluateCpuResult(snapshots, { acc: 15, memory: { 8: 15 } });
    expect(res.passed).toBe(true);

    const last = snapshots[snapshots.length - 1];
    expect(last.phase).toBe('HALTED');
    expect(last.pc).toBe(5);
    expect(last.acc).toBe(15);
    expect(last.memory.find((m) => m.address === 8)?.value).toBe(15);
  });

  it('increments PC during FETCH_INST micro-step', () => {
    const snapshots = simulateCpuProgram(baseMemory, [
      { op: 'LOAD', operand: 5 },
      { op: 'HALT', operand: null },
    ]);

    const fetchAddr = snapshots.find((s) => s.phase === 'FETCH_ADDR' && s.cycle === 1);
    const fetchInst = snapshots.find((s) => s.phase === 'FETCH_INST' && s.cycle === 1);
    expect(fetchAddr?.pc).toBe(0);
    expect(fetchInst?.pc).toBe(1);
    expect(fetchInst?.ir?.op).toBe('LOAD');
  });

  it('reports an error when HALT is missing and PC enters data region', () => {
    const snapshots = simulateCpuProgram(baseMemory, [
      { op: 'LOAD', operand: 5 },
      { op: 'NOP', operand: null },
      { op: 'NOP', operand: null },
      { op: 'NOP', operand: null },
      { op: 'NOP', operand: null },
    ]);

    const res = evaluateCpuResult(snapshots, { acc: 12 });
    expect(res.passed).toBe(false);
    expect(snapshots[snapshots.length - 1].phase).toBe('ERROR');
  });
});
