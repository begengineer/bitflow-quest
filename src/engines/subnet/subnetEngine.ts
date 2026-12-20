export interface SubnetBlockInfo {
  id: string;
  departmentName: string;
  requiredHosts: number;
  startOffset: number; // 0..255 within the /24 base network
  prefix: number;      // 25..30
  locked?: boolean;    // Pre-existing network block that cannot be moved
  color: string;
}

export interface ComputedSubnet {
  id: string;
  departmentName: string;
  requiredHosts: number;
  startOffset: number;
  endOffset: number;     // inclusive (0..255)
  prefix: number;
  blockSize: number;     // 2^(32 - prefix)
  usableHosts: number;   // blockSize - 2
  subnetMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstHost: string;
  lastHost: string;
  isAligned: boolean;    // startOffset % blockSize === 0
  inBounds: boolean;     // endOffset <= 255
  meetsHostRequirement: boolean;
  isMinimalPrefix: boolean; // smallest block that satisfies requiredHosts
  overlapsWith: string[];
  binaryBoundary: string;   // Last octet binary with "|" separator
}

export interface SubnetRequirement {
  id: string;
  departmentName: string;
  requiredHosts: number;
  color: string;
}

export interface SubnetStageConfig {
  stageId: string;
  baseNetworkPrefix3Octets: string; // e.g., "192.168.10"
  fixedBlocks: SubnetBlockInfo[];
  requirements: SubnetRequirement[];
  allowedPrefixes: number[];
}

export function prefixToBlockSize(prefix: number): number {
  if (prefix < 24 || prefix > 30) {
    throw new RangeError(`Unsupported prefix /${prefix}`);
  }
  return 1 << (32 - prefix);
}

export function prefixToUsableHosts(prefix: number): number {
  return prefixToBlockSize(prefix) - 2;
}

export function prefixToSubnetMask(prefix: number): string {
  const hostBits = 32 - prefix;
  const lastOctet = (0xff << hostBits) & 0xff;
  return `255.255.255.${lastOctet}`;
}

export function minimalPrefixForHosts(requiredHosts: number): number {
  for (let prefix = 30; prefix >= 24; prefix--) {
    if (prefixToUsableHosts(prefix) >= requiredHosts) {
      return prefix;
    }
  }
  return 24;
}

export function formatLastOctetBinary(offset: number, prefix: number): string {
  const bin = offset.toString(2).padStart(8, '0');
  const splitIdx = Math.max(0, Math.min(8, prefix - 24));
  return `${bin.slice(0, splitIdx)} | ${bin.slice(splitIdx)}`;
}

export function evaluateSubnetPlan(
  base3Octets: string,
  blocks: SubnetBlockInfo[]
): {
  computed: ComputedSubnet[];
  allValid: boolean;
  allMinimal: boolean;
  totalAllocatedAddresses: number;
  errors: string[];
} {
  const computed: ComputedSubnet[] = blocks.map((b) => {
    const blockSize = prefixToBlockSize(b.prefix);
    const usableHosts = blockSize - 2;
    const endOffset = b.startOffset + blockSize - 1;
    const isAligned = b.startOffset >= 0 && b.startOffset % blockSize === 0;
    const inBounds = b.startOffset >= 0 && endOffset <= 255;
    const meetsHostRequirement = b.locked ? true : usableHosts >= b.requiredHosts;
    const isMinimalPrefix = b.locked ? true : b.prefix === minimalPrefixForHosts(b.requiredHosts);

    return {
      id: b.id,
      departmentName: b.departmentName,
      requiredHosts: b.requiredHosts,
      startOffset: b.startOffset,
      endOffset,
      prefix: b.prefix,
      blockSize,
      usableHosts,
      subnetMask: prefixToSubnetMask(b.prefix),
      networkAddress: `${base3Octets}.${b.startOffset}`,
      broadcastAddress: `${base3Octets}.${Math.min(255, endOffset)}`,
      firstHost: `${base3Octets}.${b.startOffset + 1}`,
      lastHost: `${base3Octets}.${Math.min(255, endOffset - 1)}`,
      isAligned,
      inBounds,
      meetsHostRequirement,
      isMinimalPrefix,
      overlapsWith: [],
      binaryBoundary: formatLastOctetBinary(b.startOffset, b.prefix),
    };
  });

  // Detect overlaps
  for (let i = 0; i < computed.length; i++) {
    for (let j = i + 1; j < computed.length; j++) {
      const a = computed[i];
      const b = computed[j];
      const overlaps = a.startOffset <= b.endOffset && b.startOffset <= a.endOffset;
      if (overlaps) {
        a.overlapsWith.push(b.departmentName);
        b.overlapsWith.push(a.departmentName);
      }
    }
  }

  const errors: string[] = [];
  for (const c of computed) {
    if (!c.inBounds) {
      errors.push(`「${c.departmentName}」が .255 の範囲を超えています（終了 .${c.endOffset}）。`);
    }
    if (!c.isAligned) {
      errors.push(
        `「${c.departmentName}」の開始位置 .${c.startOffset} は /${c.prefix}（サイズ ${c.blockSize}）の倍数ではありません。ネットワークアドレス境界に揃えてください。`
      );
    }
    if (!c.meetsHostRequirement) {
      errors.push(
        `「${c.departmentName}」は ${c.requiredHosts} 台必要ですが、/${c.prefix} の割当可能ホスト数は ${c.usableHosts} 台（${c.blockSize} − 2）で不足しています。`
      );
    }
    if (c.overlapsWith.length > 0) {
      errors.push(`「${c.departmentName}」が ${c.overlapsWith.join('・')} とアドレス重複しています。`);
    }
  }

  const allValid = errors.length === 0 && computed.length > 0;
  const allMinimal = allValid && computed.every((c) => c.isMinimalPrefix);
  const totalAllocatedAddresses = computed.reduce((sum, c) => sum + c.blockSize, 0);

  return { computed, allValid, allMinimal, totalAllocatedAddresses, errors };
}
