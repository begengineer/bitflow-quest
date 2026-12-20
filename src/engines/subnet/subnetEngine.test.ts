import { describe, expect, it } from 'vitest';
import {
  evaluateSubnetPlan,
  formatLastOctetBinary,
  minimalPrefixForHosts,
  prefixToBlockSize,
  prefixToSubnetMask,
  prefixToUsableHosts,
} from './subnetEngine';

describe('subnetEngine', () => {
  it('computes CIDR block size, usable hosts, and subnet mask accurately', () => {
    expect(prefixToBlockSize(25)).toBe(128);
    expect(prefixToUsableHosts(25)).toBe(126);
    expect(prefixToSubnetMask(25)).toBe('255.255.255.128');

    expect(prefixToBlockSize(26)).toBe(64);
    expect(prefixToUsableHosts(26)).toBe(62);
    expect(prefixToSubnetMask(26)).toBe('255.255.255.192');

    expect(prefixToBlockSize(27)).toBe(32);
    expect(prefixToUsableHosts(27)).toBe(30);
    expect(prefixToSubnetMask(27)).toBe('255.255.255.224');

    expect(prefixToBlockSize(28)).toBe(16);
    expect(prefixToUsableHosts(28)).toBe(14);
    expect(prefixToSubnetMask(28)).toBe('255.255.255.240');

    expect(prefixToBlockSize(29)).toBe(8);
    expect(prefixToUsableHosts(29)).toBe(6);
    expect(prefixToSubnetMask(29)).toBe('255.255.255.248');
  });

  it('finds minimal prefix for required host counts', () => {
    expect(minimalPrefixForHosts(100)).toBe(25);
    expect(minimalPrefixForHosts(60)).toBe(26);
    expect(minimalPrefixForHosts(30)).toBe(27);
    expect(minimalPrefixForHosts(28)).toBe(27);
    expect(minimalPrefixForHosts(12)).toBe(28);
    expect(minimalPrefixForHosts(6)).toBe(29);
  });

  it('formats binary boundary clearly', () => {
    expect(formatLastOctetBinary(192, 26)).toBe('11 | 000000');
    expect(formatLastOctetBinary(128, 25)).toBe('1 | 0000000');
  });

  it('validates optimal VLSM allocation and catches misalignment/overlaps', () => {
    const valid = evaluateSubnetPlan('192.168.10', [
      { id: 'd1', departmentName: '開発部', requiredHosts: 60, startOffset: 0, prefix: 26, color: 'cyan' },
      { id: 'd2', departmentName: '営業部', requiredHosts: 28, startOffset: 64, prefix: 27, color: 'emerald' },
      { id: 'd3', departmentName: '総務部', requiredHosts: 12, startOffset: 96, prefix: 28, color: 'amber' },
      { id: 'd4', departmentName: 'サーバ室', requiredHosts: 6, startOffset: 112, prefix: 29, color: 'violet' },
    ]);
    expect(valid.allValid).toBe(true);
    expect(valid.allMinimal).toBe(true);
    expect(valid.computed[0].networkAddress).toBe('192.168.10.0');
    expect(valid.computed[0].broadcastAddress).toBe('192.168.10.63');
    expect(valid.computed[0].firstHost).toBe('192.168.10.1');
    expect(valid.computed[0].lastHost).toBe('192.168.10.62');

    // Misaligned /26 starting at .32
    const misaligned = evaluateSubnetPlan('192.168.10', [
      { id: 'd1', departmentName: '開発部', requiredHosts: 60, startOffset: 32, prefix: 26, color: 'cyan' },
    ]);
    expect(misaligned.allValid).toBe(false);
    expect(misaligned.computed[0].isAligned).toBe(false);
  });
});
