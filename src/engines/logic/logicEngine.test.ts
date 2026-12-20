import { describe, expect, it } from 'vitest';
import { evalGate, verifyTruthTable, type LogicStageConfig } from './logicEngine';

describe('logicEngine', () => {
  it('evaluates basic logic gates correctly', () => {
    expect(evalGate('AND', [1, 1])).toBe(1);
    expect(evalGate('AND', [1, 0])).toBe(0);
    expect(evalGate('OR', [0, 1])).toBe(1);
    expect(evalGate('OR', [0, 0])).toBe(0);
    expect(evalGate('NOT', [1])).toBe(0);
    expect(evalGate('NOT', [0])).toBe(1);
    expect(evalGate('XOR', [1, 0])).toBe(1);
    expect(evalGate('XOR', [1, 1])).toBe(0);
    expect(evalGate('NAND', [1, 1])).toBe(0);
    expect(evalGate('NAND', [1, 0])).toBe(1);
  });

  it('verifies a Half Adder truth table (S = A XOR B, C = A AND B)', () => {
    const halfAdder: LogicStageConfig = {
      stageId: 'test-ha',
      inputs: [
        { id: 'A', label: 'A', x: 60, y: 80 },
        { id: 'B', label: 'B', x: 60, y: 200 },
      ],
      gates: [
        { id: 'G1', label: '和 (S)', inputs: ['A', 'B'], allowedGates: ['AND', 'OR', 'XOR', 'NAND'], x: 260, y: 80 },
        { id: 'G2', label: '桁上り (C)', inputs: ['A', 'B'], allowedGates: ['AND', 'OR', 'XOR', 'NAND'], x: 260, y: 200 },
      ],
      outputs: [
        { id: 'S', label: 'S', sourceId: 'G1', x: 460, y: 80 },
        { id: 'C', label: 'C', sourceId: 'G2', x: 460, y: 200 },
      ],
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { S: 0, C: 0 } },
        { inputs: { A: 0, B: 1 }, expected: { S: 1, C: 0 } },
        { inputs: { A: 1, B: 0 }, expected: { S: 1, C: 0 } },
        { inputs: { A: 1, B: 1 }, expected: { S: 0, C: 1 } },
      ],
    };

    const pass = verifyTruthTable(halfAdder, { G1: 'XOR', G2: 'AND' });
    expect(pass.allPassed).toBe(true);
    expect(pass.passedCount).toBe(4);

    const fail = verifyTruthTable(halfAdder, { G1: 'OR', G2: 'AND' });
    expect(fail.allPassed).toBe(false);
    expect(fail.passedCount).toBe(3);
  });
});
