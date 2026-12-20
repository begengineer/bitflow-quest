import { describe, expect, it } from 'vitest';
import { simulateRoutingJourney, type RoutingStageConfig } from './routingEngine';

describe('routingEngine', () => {
  const sampleConfig: RoutingStageConfig = {
    stageId: 'test-route',
    nodes: [
      { id: 'pc1', name: 'PC-A', kind: 'host', x: 80, y: 150, interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.1.10', mac: 'AA:AA:AA:01' }] },
      { id: 'r1', name: 'Router-1', kind: 'router', x: 350, y: 150, interfaces: [{ id: 'g0', label: 'Gi0/0', ip: '192.168.1.1', mac: 'RR:RR:01:00' }, { id: 'g1', label: 'Gi0/1', ip: '192.168.2.1', mac: 'RR:RR:02:00' }] },
      { id: 'srv', name: 'WebServer', kind: 'host', x: 650, y: 150, interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.2.50', mac: 'SS:SS:SS:50' }] },
    ],
    links: [
      { id: 'l1', fromNodeId: 'pc1', fromIfId: 'eth0', toNodeId: 'r1', toIfId: 'g0' },
      { id: 'l2', fromNodeId: 'r1', fromIfId: 'g1', toNodeId: 'srv', toIfId: 'eth0' },
    ],
    sourceNodeId: 'pc1',
    targetNodeId: 'srv',
    initialPacket: {
      srcMac: 'AA:AA:AA:01',
      dstMac: '??:??:??:??',
      srcIp: '192.168.1.10',
      dstIp: '192.168.2.50',
      payload: 'HTTP GET',
    },
    referenceTables: [],
    decisions: [
      {
        id: 'd1',
        atNodeId: 'pc1',
        title: 'PC-A の宛先MAC決定',
        prompt: '別ネットワーク宛てのフレームの宛先MACは？',
        decisionKind: 'select-dst-mac',
        options: [
          {
            id: 'gw',
            label: 'Router-1 (RR:RR:01:00)',
            resultNextNodeId: 'r1',
            resultingHeaders: {
              srcMac: 'AA:AA:AA:01',
              dstMac: 'RR:RR:01:00',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET',
            },
            isCorrect: true,
            feedback: '正解！デフォルトゲートウェイ宛てに送信しました。',
          },
          {
            id: 'srv',
            label: 'WebServer (SS:SS:SS:50)',
            resultNextNodeId: 'pc1',
            resultingHeaders: {
              srcMac: 'AA:AA:AA:01',
              dstMac: 'SS:SS:SS:50',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET',
            },
            isCorrect: false,
            feedback: '同一LANに存在しないため届きません。',
          },
        ],
      },
      {
        id: 'd2',
        atNodeId: 'r1',
        title: 'Router-1 の転送とヘッダ書換',
        prompt: 'Gi0/1から送出する際のヘッダは？',
        decisionKind: 'select-router-route',
        options: [
          {
            id: 'rewrite',
            label: 'MACのみ書き換えて Gi0/1 から送出',
            resultNextNodeId: 'srv',
            resultingHeaders: {
              srcMac: 'RR:RR:02:00',
              dstMac: 'SS:SS:SS:50',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET',
            },
            isCorrect: true,
            feedback: '正解！MACは書き換わり、IPは変わりません。',
          },
        ],
      },
    ],
    star2MaxMistakes: 0,
  };

  it('tracks MAC rewrite vs unchanged IP across L3 router hops', () => {
    const res = simulateRoutingJourney(sampleConfig, { d1: 'gw', d2: 'rewrite' });
    expect(res.delivered).toBe(true);
    const last = res.snapshots[res.snapshots.length - 1];
    expect(last.status).toBe('delivered');
    expect(last.macChanged).toBe(true);
    expect(last.ipChanged).toBe(false);
    expect(last.headers.srcIp).toBe('192.168.1.10');
    expect(last.headers.dstIp).toBe('192.168.2.50');
    expect(last.headers.srcMac).toBe('RR:RR:02:00');
    expect(last.headers.dstMac).toBe('SS:SS:SS:50');
  });

  it('drops packet with clear error on incorrect L2 destination', () => {
    const res = simulateRoutingJourney(sampleConfig, { d1: 'srv' });
    expect(res.delivered).toBe(false);
    expect(res.snapshots[res.snapshots.length - 1].status).toBe('dropped');
  });
});
