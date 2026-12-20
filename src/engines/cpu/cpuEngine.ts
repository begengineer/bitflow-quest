export type CpuOpCode = 'LOAD' | 'ADD' | 'SUB' | 'STORE' | 'HALT' | 'NOP';

export interface CpuInstruction {
  op: CpuOpCode;
  operand: number | null; // Memory address (0..15)
}

export interface MemoryCell {
  address: number;
  kind: 'instruction' | 'data';
  instruction?: CpuInstruction;
  value?: number;
  label?: string;
}

export type CpuPhase =
  | 'IDLE'
  | 'FETCH_ADDR'     // PC -> MAR -> Address Bus
  | 'FETCH_INST'     // Memory[MAR] -> Data Bus -> IR, PC + 1
  | 'DECODE'         // Control Unit decodes IR
  | 'EXEC_ADDR'      // IR.operand -> MAR -> Address Bus (for LOAD/ADD/SUB/STORE)
  | 'EXEC_OP'        // ALU/ACC/Memory execution
  | 'HALTED'
  | 'ERROR';

export interface BusActivity {
  addressBus?: { from: string; to: string; value: string };
  dataBus?: { from: string; to: string; value: string };
  controlBus?: { label: string };
  highlightComponents: string[]; // 'PC' | 'MAR' | 'IR' | 'CU' | 'ALU' | 'ACC' | `MEM_${addr}`
}

export interface CpuSnapshot {
  step: number;
  cycle: number;
  phase: CpuPhase;
  pc: number;
  mar: number | null;
  ir: CpuInstruction | null;
  acc: number;
  aluSummary: string;
  memory: MemoryCell[];
  bus: BusActivity;
  narration: string;
  error?: string;
}

export interface CpuStageConfig {
  stageId: string;
  mode: 'program' | 'manual-control';
  programSlots: number; // Number of editable instruction slots (0..programSlots-1)
  allowedOps: CpuOpCode[];
  initialMemory: MemoryCell[];
  initialAcc?: number;
  targetCheck: {
    acc?: number;
    memory?: Record<number, number>;
  };
  star2MaxInstructions?: number;
  star2MaxMistakes?: number;
  /** Used in manual-control mode: sequence of micro-action choices */
  manualSteps?: {
    prompt: string;
    correctActionId: string;
    options: { id: string; label: string; wrongReason: string }[];
  }[];
}

export function formatInstruction(inst: CpuInstruction | null | undefined): string {
  if (!inst) return '---';
  if (inst.op === 'HALT' || inst.op === 'NOP') return inst.op;
  const addr = inst.operand !== null ? inst.operand.toString().padStart(2, '0') : '??';
  return `${inst.op} [${addr}]`;
}

export function formatAddress(addr: number | null): string {
  if (addr === null) return '--';
  return `[${addr.toString().padStart(2, '0')}]`;
}

function cloneMemory(mem: MemoryCell[]): MemoryCell[] {
  return mem.map((c) => ({
    ...c,
    instruction: c.instruction ? { ...c.instruction } : undefined,
  }));
}

/**
 * Generates the complete micro-step trace of executing a program on our FE-model CPU.
 * Pure & deterministic so UI can scrub forward/backward step-by-step.
 */
export function simulateCpuProgram(
  initialMemory: MemoryCell[],
  program: CpuInstruction[],
  initialAcc = 0,
  maxCycles = 12
): CpuSnapshot[] {
  const mem = cloneMemory(initialMemory);
  program.forEach((inst, idx) => {
    const cell = mem.find((c) => c.address === idx);
    if (cell) {
      cell.kind = 'instruction';
      cell.instruction = { ...inst };
      cell.value = undefined;
    } else {
      mem.push({ address: idx, kind: 'instruction', instruction: { ...inst } });
    }
  });
  mem.sort((a, b) => a.address - b.address);

  const snapshots: CpuSnapshot[] = [];
  let pc = 0;
  let mar: number | null = null;
  let ir: CpuInstruction | null = null;
  let acc = initialAcc;
  let step = 0;

  snapshots.push({
    step: step++,
    cycle: 0,
    phase: 'IDLE',
    pc,
    mar,
    ir,
    acc,
    aluSummary: '待機中',
    memory: cloneMemory(mem),
    bus: { highlightComponents: ['PC'] },
    narration: '初期状態：プログラムカウンタ（PC）は先頭番地 [00] を指しています。実行を開始しましょう。',
  });

  for (let cycle = 1; cycle <= maxCycles; cycle++) {
    const fetchAddr = pc;
    mar = fetchAddr;
    snapshots.push({
      step: step++,
      cycle,
      phase: 'FETCH_ADDR',
      pc,
      mar,
      ir,
      acc,
      aluSummary: '待機中',
      memory: cloneMemory(mem),
      bus: {
        addressBus: { from: 'PC/MAR', to: `MEM_${fetchAddr}`, value: formatAddress(fetchAddr) },
        controlBus: { label: 'READ（命令読出）' },
        highlightComponents: ['PC', 'MAR', `MEM_${fetchAddr}`],
      },
      narration: `【フェッチ①】PCの値 ${formatAddress(fetchAddr)} をアドレスバス経由で主記憶へ送り、次の命令を要求します。`,
    });

    const instCell = mem.find((c) => c.address === fetchAddr);
    if (!instCell || instCell.kind !== 'instruction' || !instCell.instruction) {
      snapshots.push({
        step: step++,
        cycle,
        phase: 'ERROR',
        pc,
        mar,
        ir,
        acc,
        aluSummary: 'エラー',
        memory: cloneMemory(mem),
        bus: { highlightComponents: ['PC', `MEM_${fetchAddr}`] },
        narration: `番地 ${formatAddress(fetchAddr)} に有効な命令がありません（HALT命令を忘れていませんか？）。`,
        error: `番地 ${formatAddress(fetchAddr)} に命令が存在しません。プログラムの最後に HALT を配置してください。`,
      });
      return snapshots;
    }

    ir = { ...instCell.instruction };
    pc = pc + 1;
    snapshots.push({
      step: step++,
      cycle,
      phase: 'FETCH_INST',
      pc,
      mar,
      ir,
      acc,
      aluSummary: '待機中',
      memory: cloneMemory(mem),
      bus: {
        dataBus: { from: `MEM_${fetchAddr}`, to: 'IR', value: formatInstruction(ir) },
        controlBus: { label: 'PC ← PC + 1' },
        highlightComponents: [`MEM_${fetchAddr}`, 'IR', 'PC'],
      },
      narration: `【フェッチ②】主記憶 ${formatAddress(fetchAddr)} から命令「${formatInstruction(ir)}」をデータバス経由でIRへ格納。同時にPCは次の番地 ${formatAddress(pc)} へ +1 されます。`,
    });

    // DECODE
    const decodeText =
      ir.op === 'HALT'
        ? '制御装置が HALT 命令を解読：プログラムを正常終了します。'
        : ir.op === 'NOP'
          ? '制御装置が NOP 命令を解読：何もしません。'
          : `制御装置が「${formatInstruction(ir)}」を解読：対象番地は ${formatAddress(ir.operand)} です。`;

    snapshots.push({
      step: step++,
      cycle,
      phase: 'DECODE',
      pc,
      mar,
      ir,
      acc,
      aluSummary: ir.op === 'ADD' ? '加算準備' : ir.op === 'SUB' ? '減算準備' : '待機中',
      memory: cloneMemory(mem),
      bus: {
        controlBus: { label: `DECODE: ${ir.op}` },
        highlightComponents: ['IR', 'CU'],
      },
      narration: `【デコード】${decodeText}`,
    });

    if (ir.op === 'HALT') {
      snapshots.push({
        step: step++,
        cycle,
        phase: 'HALTED',
        pc,
        mar,
        ir,
        acc,
        aluSummary: '完了',
        memory: cloneMemory(mem),
        bus: {
          controlBus: { label: 'HALT' },
          highlightComponents: ['CU', 'ACC'],
        },
        narration: `【完了】HALT 命令を実行し、CPUを安全に停止しました（最終 ACC = ${acc}）。`,
      });
      return snapshots;
    }

    if (ir.op === 'NOP') {
      continue;
    }

    // Validate operand
    if (ir.operand === null) {
      snapshots.push({
        step: step++,
        cycle,
        phase: 'ERROR',
        pc,
        mar,
        ir,
        acc,
        aluSummary: 'エラー',
        memory: cloneMemory(mem),
        bus: { highlightComponents: ['IR', 'CU'] },
        narration: `命令 ${ir.op} にオペランド（メモリ番地）が指定されていません。`,
        error: `命令 ${ir.op} には参照先のメモリ番地を指定してください。`,
      });
      return snapshots;
    }

    const opAddr = ir.operand;
    const dataCell = mem.find((c) => c.address === opAddr);
    if (!dataCell || dataCell.kind !== 'data') {
      snapshots.push({
        step: step++,
        cycle,
        phase: 'ERROR',
        pc,
        mar,
        ir,
        acc,
        aluSummary: 'エラー',
        memory: cloneMemory(mem),
        bus: { highlightComponents: ['MAR', `MEM_${opAddr}`] },
        narration: `番地 ${formatAddress(opAddr)} はデータ領域ではありません。`,
        error: `番地 ${formatAddress(opAddr)} は命令領域または未定義のためデータ操作できません。`,
      });
      return snapshots;
    }

    mar = opAddr;
    snapshots.push({
      step: step++,
      cycle,
      phase: 'EXEC_ADDR',
      pc,
      mar,
      ir,
      acc,
      aluSummary: ir.op === 'STORE' ? '書込準備' : 'データ待機',
      memory: cloneMemory(mem),
      bus: {
        addressBus: { from: 'IR/MAR', to: `MEM_${opAddr}`, value: formatAddress(opAddr) },
        controlBus: { label: ir.op === 'STORE' ? 'WRITE（書込指定）' : 'READ（データ読出）' },
        highlightComponents: ['IR', 'MAR', `MEM_${opAddr}`],
      },
      narration: `【実行①】オペランド番地 ${formatAddress(opAddr)} をアドレスバスで主記憶へ指定します。`,
    });

    if (ir.op === 'LOAD') {
      const val = dataCell.value ?? 0;
      acc = val;
      snapshots.push({
        step: step++,
        cycle,
        phase: 'EXEC_OP',
        pc,
        mar,
        ir,
        acc,
        aluSummary: `転送: ${val}`,
        memory: cloneMemory(mem),
        bus: {
          dataBus: { from: `MEM_${opAddr}`, to: 'ACC', value: String(val) },
          controlBus: { label: 'LOAD → ACC' },
          highlightComponents: [`MEM_${opAddr}`, 'ACC'],
        },
        narration: `【実行②】主記憶 ${formatAddress(opAddr)} の値「${val}」をデータバス経由でアキュムレータ（ACC）へロードしました。`,
      });
    } else if (ir.op === 'ADD') {
      const val = dataCell.value ?? 0;
      const before = acc;
      acc = before + val;
      snapshots.push({
        step: step++,
        cycle,
        phase: 'EXEC_OP',
        pc,
        mar,
        ir,
        acc,
        aluSummary: `${before} + ${val} = ${acc}`,
        memory: cloneMemory(mem),
        bus: {
          dataBus: { from: `MEM_${opAddr}`, to: 'ALU', value: String(val) },
          controlBus: { label: 'ALU: ADD' },
          highlightComponents: [`MEM_${opAddr}`, 'ALU', 'ACC'],
        },
        narration: `【実行②】主記憶 ${formatAddress(opAddr)} の値「${val}」をALUへ送り、ACC（${before}）と加算。結果「${acc}」をACCへ格納しました。`,
      });
    } else if (ir.op === 'SUB') {
      const val = dataCell.value ?? 0;
      const before = acc;
      acc = before - val;
      snapshots.push({
        step: step++,
        cycle,
        phase: 'EXEC_OP',
        pc,
        mar,
        ir,
        acc,
        aluSummary: `${before} - ${val} = ${acc}`,
        memory: cloneMemory(mem),
        bus: {
          dataBus: { from: `MEM_${opAddr}`, to: 'ALU', value: String(val) },
          controlBus: { label: 'ALU: SUB' },
          highlightComponents: [`MEM_${opAddr}`, 'ALU', 'ACC'],
        },
        narration: `【実行②】主記憶 ${formatAddress(opAddr)} の値「${val}」をALUへ送り、ACC（${before}）から減算。結果「${acc}」をACCへ格納しました。`,
      });
    } else if (ir.op === 'STORE') {
      dataCell.value = acc;
      snapshots.push({
        step: step++,
        cycle,
        phase: 'EXEC_OP',
        pc,
        mar,
        ir,
        acc,
        aluSummary: `書込: ${acc}`,
        memory: cloneMemory(mem),
        bus: {
          dataBus: { from: 'ACC', to: `MEM_${opAddr}`, value: String(acc) },
          controlBus: { label: 'STORE → MEM' },
          highlightComponents: ['ACC', `MEM_${opAddr}`],
        },
        narration: `【実行②】ACCの値「${acc}」をデータバス経由で主記憶 ${formatAddress(opAddr)} へ書き戻しました。`,
      });
    }
  }

  snapshots.push({
    step: step++,
    cycle: maxCycles,
    phase: 'ERROR',
    pc,
    mar,
    ir,
    acc,
    aluSummary: 'タイムアウト',
    memory: cloneMemory(mem),
    bus: { highlightComponents: ['CU'] },
    narration: '最大サイクル数に達しました。HALT命令が実行されていません。',
    error: '最大サイクル数を超過しました。最後に HALT を配置してください。',
  });
  return snapshots;
}

export function evaluateCpuResult(
  snapshots: CpuSnapshot[],
  target: CpuStageConfig['targetCheck']
): { passed: boolean; message: string } {
  const last = snapshots[snapshots.length - 1];
  if (!last) return { passed: false, message: 'シミュレーション結果がありません。' };
  if (last.phase === 'ERROR') {
    return { passed: false, message: last.error ?? '実行中にエラーが発生しました。' };
  }
  if (last.phase !== 'HALTED') {
    return { passed: false, message: 'プログラムが HALT 命令で正常終了していません。' };
  }
  if (target.acc !== undefined && last.acc !== target.acc) {
    return {
      passed: false,
      message: `最終 ACC の値が ${last.acc} です（目標: ${target.acc}）。命令と参照番地を見直しましょう。`,
    };
  }
  if (target.memory) {
    for (const [addrStr, expected] of Object.entries(target.memory)) {
      const addr = Number(addrStr);
      const cell = last.memory.find((c) => c.address === addr);
      if (!cell || cell.value !== expected) {
        return {
          passed: false,
          message: `主記憶 ${formatAddress(addr)} の値が ${cell?.value ?? '未定義'} です（目標: ${expected}）。STORE 命令で書き戻しましょう。`,
        };
      }
    }
  }
  return { passed: true, message: 'ミッション達成！CPU命令サイクルを完璧に制御しました！' };
}
