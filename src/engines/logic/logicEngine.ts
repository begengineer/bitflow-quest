export type GateType = 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'BUF';

export interface LogicInputNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface LogicGateSlot {
  id: string;
  label: string;
  inputs: string[]; // IDs of input nodes or upstream gate slots (1 for NOT/BUF, 2 for binary gates)
  fixedGate?: GateType; // If locked
  allowedGates: GateType[];
  x: number;
  y: number;
}

export interface LogicOutputNode {
  id: string;
  label: string;
  sourceId: string; // ID of gate slot or input
  x: number;
  y: number;
}

export interface TruthTableRow {
  inputs: Record<string, 0 | 1>;
  expected: Record<string, 0 | 1>;
}

export interface LogicStageConfig {
  stageId: string;
  inputs: LogicInputNode[];
  gates: LogicGateSlot[];
  outputs: LogicOutputNode[];
  truthTable: TruthTableRow[];
  star2TargetGates?: Record<string, GateType[]>; // Optional optimal gate restriction or max non-BUF gates
  star2MaxActiveGates?: number;
}

export function evalGate(type: GateType, inVals: (0 | 1)[]): 0 | 1 {
  const a = inVals[0] ?? 0;
  const b = inVals[1] ?? 0;
  switch (type) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'NOT':
      return a === 1 ? 0 : 1;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1;
    case 'BUF':
      return a;
  }
}

export interface CircuitEvaluation {
  nodeValues: Record<string, 0 | 1>;
  outputValues: Record<string, 0 | 1>;
  incompleteSlots: string[];
}

/**
 * Evaluates a DAG logic circuit for a given input vector and selected gate assignments.
 */
export function evaluateCircuit(
  config: LogicStageConfig,
  inputValues: Record<string, 0 | 1>,
  selectedGates: Record<string, GateType | null>
): CircuitEvaluation {
  const nodeValues: Record<string, 0 | 1> = { ...inputValues };
  const incompleteSlots: string[] = [];

  // Gates are ordered topologically in stage definitions; iterate up to gates.length passes to be safe
  for (let pass = 0; pass < config.gates.length; pass++) {
    for (const slot of config.gates) {
      const gateType = slot.fixedGate ?? selectedGates[slot.id] ?? null;
      if (!gateType) {
        if (pass === 0) incompleteSlots.push(slot.id);
        nodeValues[slot.id] = 0;
        continue;
      }
      const inVals = slot.inputs.map((srcId) => nodeValues[srcId] ?? 0);
      nodeValues[slot.id] = evalGate(gateType, inVals);
    }
  }

  const outputValues: Record<string, 0 | 1> = {};
  for (const out of config.outputs) {
    outputValues[out.id] = nodeValues[out.sourceId] ?? 0;
  }

  return { nodeValues, outputValues, incompleteSlots };
}

export interface TruthTableCheckRow {
  inputs: Record<string, 0 | 1>;
  expected: Record<string, 0 | 1>;
  actual: Record<string, 0 | 1>;
  passed: boolean;
}

export interface TruthTableVerification {
  allPassed: boolean;
  incompleteSlots: string[];
  rows: TruthTableCheckRow[];
  passedCount: number;
}

export function verifyTruthTable(
  config: LogicStageConfig,
  selectedGates: Record<string, GateType | null>
): TruthTableVerification {
  let incompleteSlots: string[] = [];
  const rows: TruthTableCheckRow[] = config.truthTable.map((row) => {
    const res = evaluateCircuit(config, row.inputs, selectedGates);
    if (res.incompleteSlots.length > 0) {
      incompleteSlots = res.incompleteSlots;
    }
    const passed =
      res.incompleteSlots.length === 0 &&
      Object.entries(row.expected).every(([outId, exp]) => res.outputValues[outId] === exp);
    return {
      inputs: row.inputs,
      expected: row.expected,
      actual: res.outputValues,
      passed,
    };
  });

  const passedCount = rows.filter((r) => r.passed).length;
  return {
    allPassed: incompleteSlots.length === 0 && passedCount === rows.length,
    incompleteSlots,
    rows,
    passedCount,
  };
}
