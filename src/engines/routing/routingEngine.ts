export type NodeKind = 'host' | 'switch' | 'router';

export interface NetworkInterface {
  id: string;
  label: string; // e.g., "eth0", "Gi0/0"
  ip?: string;
  prefix?: number;
  mac: string;
}

export interface NetworkNode {
  id: string;
  name: string;
  kind: NodeKind;
  x: number; // 0..800 canvas coords
  y: number; // 0..340 canvas coords
  subnetLabel?: string;
  defaultGatewayIp?: string;
  interfaces: NetworkInterface[];
}

export interface NetworkLink {
  id: string;
  fromNodeId: string;
  fromIfId: string;
  toNodeId: string;
  toIfId: string;
}

export interface PacketHeaders {
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  payload: string;
}

export interface RoutingDecisionStep {
  id: string;
  atNodeId: string;
  title: string;
  prompt: string;
  decisionKind: 'select-dst-mac' | 'select-switch-port' | 'select-router-route';
  options: {
    id: string;
    label: string;
    sublabel?: string;
    resultNextNodeId?: string;
    /** Resulting packet headers after this node forwards the frame */
    resultingHeaders: PacketHeaders;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface RoutingSnapshot {
  step: number;
  currentNodeId: string;
  fromNodeId?: string;
  toNodeId?: string;
  headers: PacketHeaders;
  macChanged: boolean;
  ipChanged: boolean;
  status: 'ready' | 'forwarding' | 'delivered' | 'dropped';
  narration: string;
  errorReason?: string;
}

export interface RoutingStageConfig {
  stageId: string;
  nodes: NetworkNode[];
  links: NetworkLink[];
  sourceNodeId: string;
  targetNodeId: string;
  initialPacket: PacketHeaders;
  /** Reference info shown in Inspector (MAC table / Routing table) */
  referenceTables: {
    title: string;
    columns: string[];
    rows: string[][];
  }[];
  decisions: RoutingDecisionStep[];
  star2MaxMistakes: number;
}

/**
 * Simulates the packet journey given a map of player decisions (decisionId -> optionId).
 * Returns step-by-step snapshots showing exact L2 MAC rewrites vs unchanged L3 IP addresses.
 */
export function simulateRoutingJourney(
  config: RoutingStageConfig,
  selections: Record<string, string | null>
): { snapshots: RoutingSnapshot[]; delivered: boolean; failedStepId?: string } {
  const snapshots: RoutingSnapshot[] = [];
  let step = 0;

  const srcNode = config.nodes.find((n) => n.id === config.sourceNodeId);
  snapshots.push({
    step: step++,
    currentNodeId: config.sourceNodeId,
    headers: { ...config.initialPacket },
    macChanged: false,
    ipChanged: false,
    status: 'ready',
    narration: `${srcNode?.name ?? '送信元'} が ${config.initialPacket.dstIp} 宛てのパケットを作成しました。各機器での転送・アドレス設定を行いましょう。`,
  });

  let prevHeaders = { ...config.initialPacket };

  for (const decision of config.decisions) {
    const chosenId = selections[decision.id];
    if (!chosenId) {
      return {
        snapshots,
        delivered: false,
        failedStepId: decision.id,
      };
    }

    const opt = decision.options.find((o) => o.id === chosenId);
    if (!opt) {
      return {
        snapshots,
        delivered: false,
        failedStepId: decision.id,
      };
    }

    const nextHeaders = { ...opt.resultingHeaders };
    const macChanged =
      nextHeaders.srcMac !== prevHeaders.srcMac || nextHeaders.dstMac !== prevHeaders.dstMac;
    const ipChanged =
      nextHeaders.srcIp !== prevHeaders.srcIp || nextHeaders.dstIp !== prevHeaders.dstIp;

    if (!opt.isCorrect) {
      snapshots.push({
        step: step++,
        currentNodeId: decision.atNodeId,
        fromNodeId: decision.atNodeId,
        toNodeId: opt.resultNextNodeId,
        headers: nextHeaders,
        macChanged,
        ipChanged,
        status: 'dropped',
        narration: `【配送失敗】${opt.feedback}`,
        errorReason: opt.feedback,
      });
      return { snapshots, delivered: false, failedStepId: decision.id };
    }

    const arrivedTarget = opt.resultNextNodeId === config.targetNodeId;
    snapshots.push({
      step: step++,
      currentNodeId: opt.resultNextNodeId ?? decision.atNodeId,
      fromNodeId: decision.atNodeId,
      toNodeId: opt.resultNextNodeId,
      headers: nextHeaders,
      macChanged,
      ipChanged,
      status: arrivedTarget ? 'delivered' : 'forwarding',
      narration: opt.feedback,
    });

    prevHeaders = nextHeaders;
  }

  const last = snapshots[snapshots.length - 1];
  const delivered = last?.status === 'delivered';
  return { snapshots, delivered };
}
