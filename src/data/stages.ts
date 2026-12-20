import type { StageMeta } from '../types/game';
import type { CpuStageConfig } from '../engines/cpu/cpuEngine';
import type { LogicStageConfig } from '../engines/logic/logicEngine';
import type { RoutingStageConfig } from '../engines/routing/routingEngine';
import type { SubnetStageConfig } from '../engines/subnet/subnetEngine';

export const STAGE_LIST: StageMeta[] = [
  // ========================
  // WORLD 1: ARCHITECTURE — CPU CYCLE
  // ========================
  {
    id: 'arch-cpu-1',
    world: 'architecture',
    moduleType: 'cpu-cycle',
    order: 1,
    title: 'はじめての命令フェッチ＆加算',
    subtitle: 'LOAD と ADD で主記憶からデータを読み込もう',
    difficulty: 1,
    examTopics: ['プログラムカウンタ（PC）', '命令レジスタ（IR）', 'アキュムレータ（ACC）'],
    missionDescription:
      '主記憶の番地 [05] にある「12」と番地 [06] にある「8」を足して、最終的にアキュムレータ（ACC）の値を「20」にして停止（HALT）させよう！',
    clearConditions: {
      star1: '最終 ACC = 20 で HALT 到達',
      star2: '3命令（LOAD / ADD / HALT）以内で達成',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      'まずは番地 [05] の値（12）を ACC に読み込む命令「LOAD [05]」を 00番地に置こう。',
      '次に番地 [06] の値（8）を足す命令「ADD [06]」を 01番地に置き、最後に 02番地へ「HALT」を置けば完了！',
    ],
    unlockedTerms: ['pc', 'ir', 'acc-alu', 'bus'],
    reviewQuestions: [
      {
        id: 'q-cpu-1',
        question: 'CPUにおいて、次に実行すべき命令が格納されている主記憶のアドレスを保持するレジスタはどれか。',
        choices: ['命令レジスタ（IR）', 'プログラムカウンタ（PC）', 'アキュムレータ（ACC）', 'インデックスレジスタ'],
        correctIndex: 1,
        explanation:
          'プログラムカウンタ（PC）は「次に実行する命令のアドレス」を保持します。命令を1つフェッチすると自動的に次の命令アドレスへ更新されます。',
        examRef: '基本情報技術者 テクノロジ系（プロセッサ）',
      },
    ],
  },
  {
    id: 'arch-cpu-2',
    world: 'architecture',
    moduleType: 'cpu-cycle',
    order: 2,
    title: '減算とメモリ書き戻し（STORE）',
    subtitle: 'ALUの演算結果を主記憶へ保存しよう',
    difficulty: 2,
    examTopics: ['ALU（演算装置）', 'データバス双方向転送', 'STORE命令'],
    missionDescription:
      '主記憶 [05]（15）＋ [06]（25）− [07]（10）を計算し、その結果「30」を主記憶の番地 [08] に書き戻して（STORE）停止せよ！',
    clearConditions: {
      star1: '主記憶 [08] = 30 かつ HALT 到達',
      star2: '5命令以内で達成',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      'LOAD [05] → ADD [06] → SUB [07] の順に計算すると、ACC に 30 が入ります。',
      'ACC の値を主記憶に書き込むには「STORE [08]」を使います。最後に HALT を忘れずに！',
    ],
    unlockedTerms: ['acc-alu', 'bus'],
    reviewQuestions: [
      {
        id: 'q-cpu-2',
        question: '命令実行サイクルのうち、命令フェッチ直後に主記憶から取り出された命令そのものが格納される場所はどれか。',
        choices: ['命令レジスタ（IR）', 'プログラムカウンタ（PC）', 'メモリアドレスレジスタ（MAR）', '汎用レジスタ'],
        correctIndex: 0,
        explanation:
          '主記憶からデータバス経由で取り出された命令語は命令レジスタ（IR）に入り、その後制御装置（命令デコーダ）で解読されます。',
        examRef: '基本情報技術者 テクノロジ系（プロセッサ）',
      },
    ],
  },
  {
    id: 'arch-cpu-3',
    world: 'architecture',
    moduleType: 'cpu-cycle',
    order: 3,
    title: '制御装置マニュアル・クロック同期',
    subtitle: '君自身が制御装置になってCPUを動かそう！',
    difficulty: 3,
    examTopics: ['命令実行サイクル', 'フェッチ／デコード／実行の順序', '制御信号'],
    missionDescription:
      '主記憶に配置済みの命令「LOAD [05]」→「ADD [06]」を、制御装置として正しいマイクロ操作の順番で実行せよ！',
    clearConditions: {
      star1: '全6ステップのマイクロ操作を完走',
      star2: 'ミス1回以内で完走',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      '命令を実行する前に必ず「フェッチ（PCの番地から命令を取り出しIRへ入れ、PCを+1）」が必要です。',
      '命令を解読（デコード）した後、オペランド番地を使って主記憶からデータを読み出し、ACC/ALUへ送ります。',
    ],
    unlockedTerms: ['pc', 'ir', 'acc-alu', 'bus'],
    reviewQuestions: [
      {
        id: 'q-cpu-3',
        question: 'ノイマン型コンピュータにおける1命令の基本的な実行手順として、正しい順序はどれか。',
        choices: [
          'デコード → フェッチ → オペランド読出し → 実行',
          'フェッチ → デコード → オペランド読出し → 実行',
          'オペランド読出し → フェッチ → デコード → 実行',
          'フェッチ → 実行 → デコード → PC更新',
        ],
        correctIndex: 1,
        explanation:
          '命令の取出し（フェッチ）→ 解読（デコード）→ 必要なデータの取出し（オペランド読出し）→ 演算・書込み（実行）の順にサイクルが回ります。',
        examRef: '基本情報技術者 テクノロジ系（プロセッサ）',
      },
    ],
  },

  // ========================
  // WORLD 1: ARCHITECTURE — LOGIC CIRCUIT
  // ========================
  {
    id: 'arch-logic-1',
    world: 'architecture',
    moduleType: 'logic',
    order: 4,
    title: 'セキュリティ・ロック回路',
    subtitle: '基本ゲートで「A=1 かつ B=0」のときだけ開く鍵を作ろう',
    difficulty: 1,
    examTopics: ['ANDゲート', 'NOTゲート', '真理値表'],
    missionDescription:
      'スイッチ A が ON（1）で、かつスイッチ B が OFF（0）のときだけ出力 LOCK が 1 になる回路をゲート配置で完成させよ！',
    clearConditions: {
      star1: '真理値表の全4パターンに合格',
      star2: '1回のテスト検証で一発クリア',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      'まず B が 0 のときに 1 を出すには、B の直後に「NOT」ゲートを置きます。',
      '次に A と (NOT B) の両方が 1 のときだけ出力を 1 にするには「AND」ゲートを選びます。',
    ],
    unlockedTerms: ['logic-gates'],
    reviewQuestions: [
      {
        id: 'q-logic-1',
        question: '2つの入力 A, B の値が異なるときだけ 1 を出力し、同じときは 0 を出力する論理ゲートはどれか。',
        choices: ['AND', 'OR', 'XOR（排他的論理和）', 'NAND'],
        correctIndex: 2,
        explanation:
          'XOR（排他的論理和）は (0,1) と (1,0) のとき 1、(0,0) と (1,1) のとき 0 を出力します。',
        examRef: '基本情報技術者 テクノロジ系（論理演算）',
      },
    ],
  },
  {
    id: 'arch-logic-2',
    world: 'architecture',
    moduleType: 'logic',
    order: 5,
    title: '半加算器（Half Adder）を組み立てよ',
    subtitle: '2進数 1桁の足し算を論理ゲートで作ろう',
    difficulty: 2,
    examTopics: ['半加算器', 'XORとANDの組み合わせ', '2進数加算'],
    missionDescription:
      '2進数1ビットの入力 A と B を足し算し、「和 S」と「桁上がり C」を出力する半加算器を完成させよ！（例：1 + 1 = 桁上がり C=1, 和 S=0）',
    clearConditions: {
      star1: '半加算器の真理値表（全4パターン）に合格',
      star2: '1回のテスト検証で一発クリア',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      '1 + 1 のとき和 S は 0、片方だけ 1 のとき S は 1 になります。これは「XOR」ゲートの動きそのものです。',
      '桁上がり C が 1 になるのは A=1 かつ B=1 のときだけ。つまり「AND」ゲートです！',
    ],
    unlockedTerms: ['logic-gates', 'half-adder'],
    reviewQuestions: [
      {
        id: 'q-logic-2',
        question: '半加算器において、入力 A, B に対する和 S と桁上がり C を求める論理ゲートの正しい組合せはどれか。',
        choices: ['S = OR, C = AND', 'S = XOR, C = AND', 'S = AND, C = XOR', 'S = NAND, C = OR'],
        correctIndex: 1,
        explanation:
          '半加算器は 和 S = A XOR B、桁上がり C = A AND B で構成されます。FE試験の超定番問題です。',
        examRef: '基本情報技術者 テクノロジ系（論理回路）',
      },
    ],
  },
  {
    id: 'arch-logic-3',
    world: 'architecture',
    moduleType: 'logic',
    order: 6,
    title: 'ド・モルガン等価回路クラフト',
    subtitle: 'NOT(A OR B) と完全に同じ動きをする回路を作ろう',
    difficulty: 3,
    examTopics: ['ド・モルガンの法則', 'NORとAND/NOTの等価変換', '論理式の変形'],
    missionDescription:
      '入力 A と B の「どちらも 0 のときだけ 1 を出力する回路（NOR：NOT(A OR B)）」を、NOT と AND/OR ゲートのみを使って組み立てよ！',
    clearConditions: {
      star1: '真理値表の全4パターンに合格',
      star2: '1回のテスト検証で一発クリア',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      'ド・モルガンの法則より、NOT(A OR B) = (NOT A) AND (NOT B) が成り立ちます。',
      'A と B をそれぞれ NOT で反転させたあと、最後の合流スロットに「AND」を配置しましょう！',
    ],
    unlockedTerms: ['logic-gates', 'demorgan'],
    reviewQuestions: [
      {
        id: 'q-logic-3',
        question: 'ド・モルガンの法則によって、論理式 NOT(A AND B) と等価になる式はどれか。',
        choices: [
          '(NOT A) AND (NOT B)',
          '(NOT A) OR (NOT B)',
          'A OR (NOT B)',
          'A XOR B',
        ],
        correctIndex: 1,
        explanation:
          'NOT(A AND B) = (NOT A) OR (NOT B) です。否定を個別に分けると AND と OR が反転します。',
        examRef: '基本情報技術者 テクノロジ系（論理演算）',
      },
    ],
  },

  // ========================
  // WORLD 2: NETWORK — PACKET ROUTING
  // ========================
  {
    id: 'net-route-1',
    world: 'network',
    moduleType: 'routing',
    order: 1,
    title: '同一LAN内通信とL2スイッチ',
    subtitle: 'MACアドレステーブルを見てフレームを届けよう',
    difficulty: 1,
    examTopics: ['L2スイッチ', 'MACアドレステーブル', '同一セグメント通信'],
    missionDescription:
      '同じLAN（192.168.1.0/24）にある PC-A（192.168.1.10）から PC-B（192.168.1.20）へデータを送信せよ！フレームの宛先MACとスイッチの出力ポートを正しく選ぼう。',
    clearConditions: {
      star1: 'PC-B へのパケット配送成功',
      star2: 'ノーミス（0ミス）で配送完了',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      '宛先IP（192.168.1.20）は PC-A と同じネットワークなので、宛先MACには直接 PC-B の MAC（BB:BB:00:20）を指定します。',
      'L2スイッチはMACアドレステーブルを見て、BB:BB:00:20 が接続されている Port 2 へフレームを転送します（MACもIPも書き換えません）。',
    ],
    unlockedTerms: ['mac-l2switch'],
    reviewQuestions: [
      {
        id: 'q-route-1',
        question: 'L2スイッチが受信したフレームの転送先ポートを決定するために参照する情報はどれか。',
        choices: ['宛先IPアドレス', '宛先MACアドレス', '宛先ポート番号', '送信元IPアドレス'],
        correctIndex: 1,
        explanation:
          'L2スイッチはデータリンク層（第2層）の機器であり、フレームの「宛先MACアドレス」とMACアドレステーブルを照合して転送ポートを決定します。',
        examRef: '基本情報技術者 テクノロジ系（ネットワーク機器）',
      },
    ],
  },
  {
    id: 'net-route-2',
    world: 'network',
    moduleType: 'routing',
    order: 2,
    title: 'ルータ越え通信とMAC書き換えの謎',
    subtitle: '別ネットワークへ送るとき、MACとIPはどう変わる？',
    difficulty: 2,
    examTopics: ['デフォルトゲートウェイ', 'ルータのL2ヘッダ書き換え', 'IP不変の原則'],
    missionDescription:
      'LAN-1 の PC-A（192.168.1.10）から、ルータの向こう側にある Webサーバ（192.168.2.50）へHTTPリクエストを届けよ！各ホップでの宛先MACとヘッダ変化に注意！',
    clearConditions: {
      star1: 'Webサーバ（192.168.2.50）へ配送成功',
      star2: 'ノーミス（0ミス）で配送完了',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      'Webサーバは別ネットワークなので、PC-A はまずデフォルトゲートウェイ（Router-1 の Gi0/0）のMACアドレスを宛先MACにセットします。',
      'Router-1 が Gi0/1 から転送するとき、送信元/宛先MACは次区間用に書き換わりますが、送信元/宛先IPは変わりません！',
    ],
    unlockedTerms: ['router-l3', 'default-gateway'],
    reviewQuestions: [
      {
        id: 'q-route-2',
        question: 'IPパケットがルータ（NAT機能なし）を通過して次のネットワークへ転送されるとき、書き換わるヘッダ情報はどれか。',
        choices: [
          '送信元IPアドレスと宛先IPアドレス',
          '送信元MACアドレスと宛先MACアドレス',
          '宛先IPアドレスと宛先MACアドレスの両方',
          'MACアドレスもIPアドレスも一切書き換わらない',
        ],
        correctIndex: 1,
        explanation:
          'ルータ通過時、イーサネットフレームの送信元/宛先MACアドレスは次のホップ区間用に書き換わりますが、エンドツーエンドの送信元/宛先IPアドレスは維持されます。',
        examRef: '基本情報技術者 テクノロジ系（ルーティング）',
      },
    ],
  },
  {
    id: 'net-route-3',
    world: 'network',
    moduleType: 'routing',
    order: 3,
    title: 'マルチホップ・ルーティングテーブル攻略',
    subtitle: '2台のルータを越えてデータセンターへパケットを導け',
    difficulty: 3,
    examTopics: ['ルーティングテーブル', 'ネクストホップ', 'マルチホップ転送'],
    missionDescription:
      '本社LAN（10.0.1.0/24）の PC-A から、Router-1 と Router-2 を経由して DC網（10.0.3.0/24）の DBサーバ（10.0.3.99）へパケットを配送せよ！',
    clearConditions: {
      star1: 'DBサーバ（10.0.3.99）へ配送成功',
      star2: 'ノーミス（0ミス）で配送完了',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      'PC-A → Router-1（デフォルトゲートウェイ）へ送った後、Router-1 のルーティングテーブルで 10.0.3.0/24 宛てのネクストホップを確認しよう。',
      'Router-1 と Router-2 の間の区間（10.0.2.0/30）では、宛先MACは Router-2 の入口MACになります。IPはずっと 10.0.1.10 → 10.0.3.99 のままです！',
    ],
    unlockedTerms: ['router-l3', 'default-gateway', 'mac-l2switch'],
    reviewQuestions: [
      {
        id: 'q-route-3',
        question: 'ホストAが異なるネットワーク上のホストBへパケットを送信する際、ホストAが最初にARPでMACアドレスを解決する対象はどれか。',
        choices: [
          'ホストBのIPアドレス',
          'デフォルトゲートウェイ（ルータ）のIPアドレス',
          'DNSサーバのIPアドレス',
          'L2スイッチの管理IPアドレス',
        ],
        correctIndex: 1,
        explanation:
          '別ネットワーク宛ての通信では、フレームをデフォルトゲートウェイへ届ける必要があるため、ARPでデフォルトゲートウェイのMACアドレスを調べます。',
        examRef: '基本情報技術者 テクノロジ系（TCP/IP・ARP）',
      },
    ],
  },

  // ========================
  // WORLD 2: NETWORK — SUBNETTING
  // ========================
  {
    id: 'net-subnet-1',
    world: 'network',
    moduleType: 'subnet',
    order: 4,
    title: '基本のサブネット2分割（/25）',
    subtitle: '256個のアドレス空間を重複なく2部署に分けよう',
    difficulty: 1,
    examTopics: ['CIDR表記（/25）', 'ネットワークアドレス', 'ブロードキャストアドレス'],
    missionDescription:
      '192.168.10.0/24 の空間を、「営業部（100台）」と「開発部（80台）」の2部署に重複なく・境界エラーなしで割り当てよ！',
    clearConditions: {
      star1: '両部署の要件を満たしエラー0で設計完了',
      star2: '最小のプレフィックスサイズ（無駄なし）で設計',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      '100台・80台を収めるには、割当可能ホスト数 126台（2^7 − 2）の「/25（サイズ128）」が必要です。',
      '1つ目の /25 を開始位置 .0（.0〜.127）、2つ目の /25 を開始位置 .128（.128〜.255）に配置しましょう！',
    ],
    unlockedTerms: ['cidr-subnet', 'net-bcast'],
    reviewQuestions: [
      {
        id: 'q-subnet-1',
        question: 'IPv4アドレス 192.168.10.0/25 のネットワークにおいて、ホストに割り当て可能なIPアドレスの最大数はいくつか。',
        choices: ['128個', '126個', '64個', '62個'],
        correctIndex: 1,
        explanation:
          '/25 はホスト部が 32 − 25 = 7ビットなので、全アドレス数は 2^7 = 128個。ネットワークアドレスとブロードキャストアドレスの2つを除き 126個 です。',
        examRef: '基本情報技術者 テクノロジ系（IPアドレス設計）',
      },
    ],
  },
  {
    id: 'net-subnet-2',
    world: 'network',
    moduleType: 'subnet',
    order: 5,
    title: 'VLSM 4部署の最適区画整理',
    subtitle: '部署ごとの台数に合わせて無駄なく /26〜/29 を選ぼう',
    difficulty: 2,
    examTopics: ['VLSM（可変長サブネットマスク）', '2^h − 2 の計算', '境界アライメント'],
    missionDescription:
      '192.168.10.0/24 内に「開発部（60台）」「営業部（28台）」「総務部（12台）」「サーバ室（6台）」を重複・境界エラーなしで配置せよ！',
    clearConditions: {
      star1: '4部署すべて要件を満たしエラー0で配置',
      star2: '全部署を最小サイズ（/26, /27, /28, /29）で最適配置',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      '大きい部署から順に並べると境界を揃えやすいです：60台→/26（62台、サイズ64）、28台→/27（30台、サイズ32）、12台→/28（14台、サイズ16）、6台→/29（6台、サイズ8）。',
      '開始オフセットの例：開発部 .0（/26）→ 営業部 .64（/27）→ 総務部 .96（/28）→ サーバ室 .112（/29）。',
    ],
    unlockedTerms: ['cidr-subnet', 'net-bcast'],
    reviewQuestions: [
      {
        id: 'q-subnet-2',
        question: 'サブネットマスク 255.255.255.224 をCIDR表記で表したものと、1サブネットあたりの割当可能ホスト数の組合せはどれか。',
        choices: ['/26・62台', '/27・30台', '/27・32台', '/28・14台'],
        correctIndex: 1,
        explanation:
          '224 は2進数で 11100000（上位3ビットが1）なので 24 + 3 = /27。ホスト部は5ビットのため 2^5 − 2 = 30台 です。',
        examRef: '基本情報技術者 テクノロジ系（サブネット計算）',
      },
    ],
  },
  {
    id: 'net-subnet-3',
    world: 'network',
    moduleType: 'subnet',
    order: 6,
    title: '既存網を避けるネットワーク拡張設計',
    subtitle: 'ロック済みインフラ網を避けて3部署を境界ルール通りに配置せよ',
    difficulty: 3,
    examTopics: ['サブネット境界ルール', 'ネットワークアドレス計算', '空き帯域の活用'],
    missionDescription:
      '先頭の 192.168.10.0/26（.0〜.63）は既存インフラ網として使用中！残りの空き帯域に「第1開発部（50台）」「品質保証部（20台）」「管理網（10台）」を設計せよ！',
    clearConditions: {
      star1: '既存網と重複せず3部署すべて配置完了',
      star2: '全3部署を最小サイズ（/26, /27, /28）で最適設計',
      star3: 'ヒント未使用 ＆ 確認問題に正解',
    },
    hints: [
      '既存網は .0〜.63 を占有しています。50台用の /26（サイズ64）は 64 の倍数である .64（または .128, .192）から開始できます。',
      '例：第1開発部 .64（/26：.64〜.127）、品質保証部 .128（/27：.128〜.159）、管理網 .160（/28：.160〜.175）！',
    ],
    unlockedTerms: ['cidr-subnet', 'net-bcast'],
    reviewQuestions: [
      {
        id: 'q-subnet-3',
        question: 'IPアドレス 192.168.10.135/26 が属するネットワークアドレスはどれか。',
        choices: ['192.168.10.0', '192.168.10.64', '192.168.10.128', '192.168.10.132'],
        correctIndex: 2,
        explanation:
          '/26 のブロックサイズは 64（.0, .64, .128, .192）。135 は 128〜191 の範囲に含まれるため、ネットワークアドレスは 192.168.10.128 です。',
        examRef: '基本情報技術者 テクノロジ系（IPアドレス計算）',
      },
    ],
  },
];

// =========================================================================
// ENGINE CONFIGURATIONS FOR ALL 12 STAGES
// =========================================================================

export const CPU_STAGE_CONFIGS: Record<string, CpuStageConfig> = {
  'arch-cpu-1': {
    stageId: 'arch-cpu-1',
    mode: 'program',
    programSlots: 4,
    allowedOps: ['LOAD', 'ADD', 'HALT', 'NOP'],
    initialMemory: [
      { address: 0, kind: 'instruction', instruction: { op: 'LOAD', operand: 5 } },
      { address: 1, kind: 'instruction', instruction: { op: 'NOP', operand: null } },
      { address: 2, kind: 'instruction', instruction: { op: 'HALT', operand: null } },
      { address: 3, kind: 'instruction', instruction: { op: 'NOP', operand: null } },
      { address: 4, kind: 'data', value: 0, label: '予備' },
      { address: 5, kind: 'data', value: 12, label: '値A (12)' },
      { address: 6, kind: 'data', value: 8, label: '値B (8)' },
      { address: 7, kind: 'data', value: 5, label: 'ダミー (5)' },
    ],
    targetCheck: { acc: 20 },
    star2MaxInstructions: 3,
  },
  'arch-cpu-2': {
    stageId: 'arch-cpu-2',
    mode: 'program',
    programSlots: 5,
    allowedOps: ['LOAD', 'ADD', 'SUB', 'STORE', 'HALT', 'NOP'],
    initialMemory: [
      { address: 0, kind: 'instruction', instruction: { op: 'LOAD', operand: 5 } },
      { address: 1, kind: 'instruction', instruction: { op: 'NOP', operand: null } },
      { address: 2, kind: 'instruction', instruction: { op: 'NOP', operand: null } },
      { address: 3, kind: 'instruction', instruction: { op: 'NOP', operand: null } },
      { address: 4, kind: 'instruction', instruction: { op: 'HALT', operand: null } },
      { address: 5, kind: 'data', value: 15, label: '入力X (15)' },
      { address: 6, kind: 'data', value: 25, label: '入力Y (25)' },
      { address: 7, kind: 'data', value: 10, label: '控除Z (10)' },
      { address: 8, kind: 'data', value: 0, label: '出力先' },
    ],
    targetCheck: { acc: 30, memory: { 8: 30 } },
    star2MaxInstructions: 5,
  },
  'arch-cpu-3': {
    stageId: 'arch-cpu-3',
    mode: 'manual-control',
    programSlots: 3,
    allowedOps: ['LOAD', 'ADD', 'HALT'],
    initialMemory: [
      { address: 0, kind: 'instruction', instruction: { op: 'LOAD', operand: 5 } },
      { address: 1, kind: 'instruction', instruction: { op: 'ADD', operand: 6 } },
      { address: 2, kind: 'instruction', instruction: { op: 'HALT', operand: null } },
      { address: 5, kind: 'data', value: 14, label: 'データ1 (14)' },
      { address: 6, kind: 'data', value: 26, label: 'データ2 (26)' },
    ],
    targetCheck: { acc: 40 },
    star2MaxMistakes: 1,
    manualSteps: [
      {
        prompt: '【Cycle 1：PC=[00]】最初に制御装置が行うべき「命令フェッチ①」の操作はどれ？',
        correctActionId: 'fetch1',
        options: [
          {
            id: 'fetch1',
            label: 'PCの値 [00] をアドレスバスで主記憶へ送る',
            wrongReason: '',
          },
          {
            id: 'wrong1a',
            label: 'ACCの値をALUへ送って加算する',
            wrongReason: 'まだ命令を主記憶から取り出していないため、何の演算をするか分かりません。',
          },
          {
            id: 'wrong1b',
            label: '主記憶 [05] のデータをいきなりIRに入れる',
            wrongReason: '[05]はデータ領域です。命令の場所は常にPC（今は[00]）が指しています。',
          },
        ],
      },
      {
        prompt: '【Cycle 1：命令読出完了】主記憶 [00] から「LOAD [05]」が読み出された！次に制御装置がすることは？',
        correctActionId: 'fetch2',
        options: [
          {
            id: 'wrong2a',
            label: '命令をACCに格納し、PCは00のままにする',
            wrongReason: '命令はACC（計算用）ではなくIR（命令レジスタ）に入れ、PCは次の命令へ+1します。',
          },
          {
            id: 'fetch2',
            label: '命令を命令レジスタ（IR）に格納し、PCを [01] へ +1 する',
            wrongReason: '',
          },
          {
            id: 'wrong2b',
            label: 'HALT信号を出してCPUを停止する',
            wrongReason: '読み出した命令は LOAD [05] なのでまだ停止しません。',
          },
        ],
      },
      {
        prompt: '【Cycle 1：デコード済】IRに「LOAD [05]」が入っている。実行フェーズとして正しい動きは？',
        correctActionId: 'exec1',
        options: [
          {
            id: 'exec1',
            label: 'オペランド [05] をアドレスバスで指定し、データ「14」をACCへロードする',
            wrongReason: '',
          },
          {
            id: 'wrong3a',
            label: '番地番号の「5」という数値をそのままACCへ入れる',
            wrongReason: 'LOAD [05] は「番地05の中身（14）」を読み込む命令です（直接アドレス指定）。',
          },
          {
            id: 'wrong3b',
            label: 'ACCの値（0）を主記憶 [05] に上書きする',
            wrongReason: 'それは STORE 命令の動きです。LOAD はメモリ→ACC 方向です。',
          },
        ],
      },
      {
        prompt: '【Cycle 2：PC=[01]】次の命令「ADD [06]」を実行する。まず最初に行う操作は？',
        correctActionId: 'fetch3',
        options: [
          {
            id: 'wrong4a',
            label: '前回のIRの中身（LOAD [05]）をもう1回実行する',
            wrongReason: 'PCはすでに [01] に進んでいます。次の命令をフェッチしましょう。',
          },
          {
            id: 'fetch3',
            label: 'PCの値 [01] から「ADD [06]」をフェッチしてIRへ入れ、PCを [02] に +1 する',
            wrongReason: '',
          },
          {
            id: 'wrong4b',
            label: '主記憶 [06] を直接PCに書き込む',
            wrongReason: 'PCには命令アドレスが入ります。データ値をPCに入れると暴走します。',
          },
        ],
      },
      {
        prompt: '【Cycle 2：デコード済】IRは「ADD [06]」、現在の ACC=14。正しい実行操作は？',
        correctActionId: 'exec2',
        options: [
          {
            id: 'wrong5a',
            label: '主記憶 [06] の値「26」でACCを上書きする（ACC=26）',
            wrongReason: '上書きは LOAD の動作です。ADD は現在のACCと加算します。',
          },
          {
            id: 'exec2',
            label: '主記憶 [06] の値「26」を読み出し、ALUで 14+26=40 を計算してACCへ格納する',
            wrongReason: '',
          },
          {
            id: 'wrong5b',
            label: '主記憶 [06] の値を 40 に書き換える',
            wrongReason: 'ADD の結果はACCに格納されます。メモリ書戻しには STORE が必要です。',
          },
        ],
      },
      {
        prompt: '【Cycle 3：PC=[02]】最後に番地 [02] をフェッチすると「HALT」命令だった！どう処理する？',
        correctActionId: 'halt',
        options: [
          {
            id: 'halt',
            label: '制御装置が HALT を解読し、ACC=40 のままプログラムを正常終了する',
            wrongReason: '',
          },
          {
            id: 'wrong6a',
            label: 'ACCを0にリセットしてから終了する',
            wrongReason: 'HALT は計算結果を消さずに命令実行サイクルを停止します。',
          },
          {
            id: 'wrong6b',
            label: 'PCを [00] に戻して無限ループさせる',
            wrongReason: 'HALT は停止命令であり、先頭へのジャンプではありません。',
          },
        ],
      },
    ],
  },
};

export const LOGIC_STAGE_CONFIGS: Record<string, LogicStageConfig> = {
  'arch-logic-1': {
    stageId: 'arch-logic-1',
    inputs: [
      { id: 'A', label: 'A', x: 70, y: 90 },
      { id: 'B', label: 'B', x: 70, y: 210 },
    ],
    gates: [
      {
        id: 'G1',
        label: 'スロット1',
        inputs: ['B'],
        allowedGates: ['NOT', 'BUF'],
        x: 240,
        y: 210,
      },
      {
        id: 'G2',
        label: 'スロット2',
        inputs: ['A', 'G1'],
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
        x: 430,
        y: 150,
      },
    ],
    outputs: [{ id: 'LOCK', label: 'LOCK', sourceId: 'G2', x: 600, y: 150 }],
    truthTable: [
      { inputs: { A: 0, B: 0 }, expected: { LOCK: 0 } },
      { inputs: { A: 0, B: 1 }, expected: { LOCK: 0 } },
      { inputs: { A: 1, B: 0 }, expected: { LOCK: 1 } },
      { inputs: { A: 1, B: 1 }, expected: { LOCK: 0 } },
    ],
  },
  'arch-logic-2': {
    stageId: 'arch-logic-2',
    inputs: [
      { id: 'A', label: 'A', x: 70, y: 90 },
      { id: 'B', label: 'B', x: 70, y: 210 },
    ],
    gates: [
      {
        id: 'G_SUM',
        label: '和ゲート',
        inputs: ['A', 'B'],
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
        x: 330,
        y: 90,
      },
      {
        id: 'G_CARRY',
        label: '桁上りゲート',
        inputs: ['A', 'B'],
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
        x: 330,
        y: 210,
      },
    ],
    outputs: [
      { id: 'S', label: '和 (S)', sourceId: 'G_SUM', x: 580, y: 90 },
      { id: 'C', label: '桁上り (C)', sourceId: 'G_CARRY', x: 580, y: 210 },
    ],
    truthTable: [
      { inputs: { A: 0, B: 0 }, expected: { S: 0, C: 0 } },
      { inputs: { A: 0, B: 1 }, expected: { S: 1, C: 0 } },
      { inputs: { A: 1, B: 0 }, expected: { S: 1, C: 0 } },
      { inputs: { A: 1, B: 1 }, expected: { S: 0, C: 1 } },
    ],
  },
  'arch-logic-3': {
    stageId: 'arch-logic-3',
    inputs: [
      { id: 'A', label: 'A', x: 70, y: 90 },
      { id: 'B', label: 'B', x: 70, y: 210 },
    ],
    gates: [
      {
        id: 'G_NA',
        label: 'A変換',
        inputs: ['A'],
        allowedGates: ['NOT', 'BUF'],
        x: 240,
        y: 90,
      },
      {
        id: 'G_NB',
        label: 'B変換',
        inputs: ['B'],
        allowedGates: ['NOT', 'BUF'],
        x: 240,
        y: 210,
      },
      {
        id: 'G_OUT',
        label: '合流ゲート',
        inputs: ['G_NA', 'G_NB'],
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
        x: 440,
        y: 150,
      },
    ],
    outputs: [{ id: 'Y', label: 'NOR出力', sourceId: 'G_OUT', x: 610, y: 150 }],
    truthTable: [
      { inputs: { A: 0, B: 0 }, expected: { Y: 1 } },
      { inputs: { A: 0, B: 1 }, expected: { Y: 0 } },
      { inputs: { A: 1, B: 0 }, expected: { Y: 0 } },
      { inputs: { A: 1, B: 1 }, expected: { Y: 0 } },
    ],
  },
};

export const ROUTING_STAGE_CONFIGS: Record<string, RoutingStageConfig> = {
  'net-route-1': {
    stageId: 'net-route-1',
    nodes: [
      {
        id: 'pc-a',
        name: 'PC-A',
        kind: 'host',
        x: 110,
        y: 170,
        subnetLabel: '192.168.1.0/24',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.1.10', mac: 'AA:AA:00:10' }],
      },
      {
        id: 'sw-1',
        name: 'L2 Switch',
        kind: 'switch',
        x: 380,
        y: 170,
        interfaces: [
          { id: 'p1', label: 'Port 1', mac: 'SW:00:00:01' },
          { id: 'p2', label: 'Port 2', mac: 'SW:00:00:02' },
          { id: 'p3', label: 'Port 3', mac: 'SW:00:00:03' },
        ],
      },
      {
        id: 'pc-b',
        name: 'PC-B（宛先）',
        kind: 'host',
        x: 660,
        y: 95,
        subnetLabel: '192.168.1.0/24',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.1.20', mac: 'BB:BB:00:20' }],
      },
      {
        id: 'pc-c',
        name: 'PC-C',
        kind: 'host',
        x: 660,
        y: 250,
        subnetLabel: '192.168.1.0/24',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.1.30', mac: 'CC:CC:00:30' }],
      },
    ],
    links: [
      { id: 'l1', fromNodeId: 'pc-a', fromIfId: 'eth0', toNodeId: 'sw-1', toIfId: 'p1' },
      { id: 'l2', fromNodeId: 'sw-1', fromIfId: 'p2', toNodeId: 'pc-b', toIfId: 'eth0' },
      { id: 'l3', fromNodeId: 'sw-1', fromIfId: 'p3', toNodeId: 'pc-c', toIfId: 'eth0' },
    ],
    sourceNodeId: 'pc-a',
    targetNodeId: 'pc-b',
    initialPacket: {
      srcMac: 'AA:AA:00:10',
      dstMac: '??:??:??:??',
      srcIp: '192.168.1.10',
      dstIp: '192.168.1.20',
      payload: 'PING Echo Request',
    },
    referenceTables: [
      {
        title: 'L2 Switch MACアドレステーブル',
        columns: ['MACアドレス', '出力ポート', '接続先'],
        rows: [
          ['AA:AA:00:10', 'Port 1', 'PC-A'],
          ['BB:BB:00:20', 'Port 2', 'PC-B'],
          ['CC:CC:00:30', 'Port 3', 'PC-C'],
        ],
      },
    ],
    decisions: [
      {
        id: 'r1-d1',
        atNodeId: 'pc-a',
        title: 'Step 1：PC-A のフレーム作成',
        prompt: 'PC-B（192.168.1.20）は同じLAN内にあります。フレームの「宛先MACアドレス」に何を設定する？',
        decisionKind: 'select-dst-mac',
        options: [
          {
            id: 'opt-pcb',
            label: 'BB:BB:00:20（PC-B の MAC）',
            sublabel: 'ARPで解決した PC-B の MAC を直接指定',
            resultNextNodeId: 'sw-1',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'BB:BB:00:20',
              srcIp: '192.168.1.10',
              dstIp: '192.168.1.20',
              payload: 'PING Echo Request',
            },
            isCorrect: true,
            feedback: '正解！同一LAN内の通信では、宛先ホスト自身のMACアドレスを宛先MACにセットし、L2スイッチへ送信します。',
          },
          {
            id: 'opt-sw',
            label: 'SW:00:00:01（L2スイッチのポートMAC）',
            sublabel: 'スイッチ宛てにする',
            resultNextNodeId: 'sw-1',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'SW:00:00:01',
              srcIp: '192.168.1.10',
              dstIp: '192.168.1.20',
              payload: 'PING Echo Request',
            },
            isCorrect: false,
            feedback: 'L2スイッチは透過的にフレームを中継するため、スイッチ自身を宛先MACにはしません。',
          },
          {
            id: 'opt-pcc',
            label: 'CC:CC:00:30（PC-C の MAC）',
            sublabel: '別のホストの MAC',
            resultNextNodeId: 'sw-1',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'CC:CC:00:30',
              srcIp: '192.168.1.10',
              dstIp: '192.168.1.20',
              payload: 'PING Echo Request',
            },
            isCorrect: false,
            feedback: 'PC-C のMACを指定すると PC-C へ誤配送され、宛先IP不一致で破棄されます。',
          },
        ],
      },
      {
        id: 'r1-d2',
        atNodeId: 'sw-1',
        title: 'Step 2：L2スイッチの転送判断',
        prompt: 'L2スイッチが宛先MAC「BB:BB:00:20」のフレームを受信！どう転送する？',
        decisionKind: 'select-switch-port',
        options: [
          {
            id: 'opt-p2',
            label: 'Port 2（PC-B側）へそのまま転送（ヘッダ書換なし）',
            sublabel: 'MACアドレステーブル一致',
            resultNextNodeId: 'pc-b',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'BB:BB:00:20',
              srcIp: '192.168.1.10',
              dstIp: '192.168.1.20',
              payload: 'PING Echo Request',
            },
            isCorrect: true,
            feedback: '配送完了！L2スイッチはMACテーブルから Port 2 へ転送します。通過時にMACアドレスもIPアドレスも一切書き換わりません！',
          },
          {
            id: 'opt-p2-rewrite',
            label: '送信元MACをスイッチのMACに書き換えて Port 2 へ転送',
            sublabel: 'ヘッダを書き換える',
            resultNextNodeId: 'pc-b',
            resultingHeaders: {
              srcMac: 'SW:00:00:02',
              dstMac: 'BB:BB:00:20',
              srcIp: '192.168.1.10',
              dstIp: '192.168.1.20',
              payload: 'PING Echo Request',
            },
            isCorrect: false,
            feedback: 'L2スイッチはフレームのMACアドレスを書き換えません！（書き換えるのはL3ルータです）',
          },
          {
            id: 'opt-p3',
            label: 'Port 3（PC-C側）へ転送する',
            sublabel: '別ポートへ送出',
            resultNextNodeId: 'pc-c',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'BB:BB:00:20',
              srcIp: '192.168.1.10',
              dstIp: '192.168.1.20',
              payload: 'PING Echo Request',
            },
            isCorrect: false,
            feedback: 'Port 3 には PC-C しかいません。MACアドレステーブルをもう一度確認しましょう。',
          },
        ],
      },
    ],
    star2MaxMistakes: 0,
  },

  'net-route-2': {
    stageId: 'net-route-2',
    nodes: [
      {
        id: 'pc-a',
        name: 'PC-A',
        kind: 'host',
        x: 110,
        y: 170,
        subnetLabel: '192.168.1.0/24',
        defaultGatewayIp: '192.168.1.1',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.1.10', mac: 'AA:AA:00:10' }],
      },
      {
        id: 'r1',
        name: 'Router-1 (GW)',
        kind: 'router',
        x: 390,
        y: 170,
        interfaces: [
          { id: 'g0', label: 'Gi0/0', ip: '192.168.1.1', mac: 'R1:00:00:01' },
          { id: 'g1', label: 'Gi0/1', ip: '192.168.2.1', mac: 'R1:00:00:02' },
        ],
      },
      {
        id: 'web',
        name: 'Webサーバ（宛先）',
        kind: 'host',
        x: 670,
        y: 170,
        subnetLabel: '192.168.2.0/24',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '192.168.2.50', mac: 'WW:WW:00:50' }],
      },
    ],
    links: [
      { id: 'l1', fromNodeId: 'pc-a', fromIfId: 'eth0', toNodeId: 'r1', toIfId: 'g0' },
      { id: 'l2', fromNodeId: 'r1', fromIfId: 'g1', toNodeId: 'web', toIfId: 'eth0' },
    ],
    sourceNodeId: 'pc-a',
    targetNodeId: 'web',
    initialPacket: {
      srcMac: 'AA:AA:00:10',
      dstMac: '??:??:??:??',
      srcIp: '192.168.1.10',
      dstIp: '192.168.2.50',
      payload: 'HTTP GET /index.html',
    },
    referenceTables: [
      {
        title: 'Router-1 ルーティングテーブル',
        columns: ['宛先ネットワーク', '出力IF', 'ネクストホップ'],
        rows: [
          ['192.168.1.0/24', 'Gi0/0 (R1:00:00:01)', '直接接続'],
          ['192.168.2.0/24', 'Gi0/1 (R1:00:00:02)', '直接接続'],
        ],
      },
    ],
    decisions: [
      {
        id: 'r2-d1',
        atNodeId: 'pc-a',
        title: 'Step 1：PC-A の宛先MAC設定',
        prompt:
          '宛先IP 192.168.2.50 は自分（192.168.1.0/24）とは別のネットワークです。PC-A が設定する宛先MACはどれ？',
        decisionKind: 'select-dst-mac',
        options: [
          {
            id: 'opt-gw',
            label: 'R1:00:00:01（デフォルトゲートウェイ Gi0/0 の MAC）',
            sublabel: '宛先IPは 192.168.2.50 のまま、まずルータへ託す',
            resultNextNodeId: 'r1',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'R1:00:00:01',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET /index.html',
            },
            isCorrect: true,
            feedback:
              '正解！別ネットワーク宛ての場合、宛先IPは最終目的地のまま、フレームの宛先MACにデフォルトゲートウェイ（Router-1）のMACをセットします。',
          },
          {
            id: 'opt-web-direct',
            label: 'WW:WW:00:50（Webサーバの MAC）',
            sublabel: '最終目的地のMACを直接指定',
            resultNextNodeId: 'pc-a',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'WW:WW:00:50',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET /index.html',
            },
            isCorrect: false,
            feedback:
              'Webサーバは別ネットワークにいるため、LAN内でARP解決できずフレームが届きません（ルータを宛先MACにする必要があります）。',
          },
        ],
      },
      {
        id: 'r2-d2',
        atNodeId: 'r1',
        title: 'Step 2：Router-1 の転送とヘッダ書き換え',
        prompt:
          'Router-1 が宛先IP 192.168.2.50 を確認し、Gi0/1 からWebサーバへ転送します。ヘッダはどう書き換わる？',
        decisionKind: 'select-router-route',
        options: [
          {
            id: 'opt-mac-only',
            label: 'MACだけ書き換える（送信元=R1:00:00:02, 宛先=WW:WW:00:50）※IP不変',
            sublabel: 'L2ヘッダ再カプセル化・L3 IPヘッダ維持',
            resultNextNodeId: 'web',
            resultingHeaders: {
              srcMac: 'R1:00:00:02',
              dstMac: 'WW:WW:00:50',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET /index.html',
            },
            isCorrect: true,
            feedback:
              '完璧！ルータ通過時は「MACアドレスは次区間用に書き換わる」が「送信元IP・宛先IPは一切変わらない」のが最大のポイントです！',
          },
          {
            id: 'opt-both-rewrite',
            label: '送信元IPも Gi0/1（192.168.2.1）に書き換えて送出する',
            sublabel: 'IPもMACも両方書き換える',
            resultNextNodeId: 'web',
            resultingHeaders: {
              srcMac: 'R1:00:00:02',
              dstMac: 'WW:WW:00:50',
              srcIp: '192.168.2.1',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET /index.html',
            },
            isCorrect: false,
            feedback:
              '通常のルーティング（NATなし）では、送信元IPを書き換えるとWebサーバがPC-Aへ返信できなくなってしまいます！',
          },
          {
            id: 'opt-no-rewrite',
            label: 'MACもIPも書き換えずに Gi0/1 からそのまま流す',
            sublabel: 'L2スイッチと同じ動作',
            resultNextNodeId: 'web',
            resultingHeaders: {
              srcMac: 'AA:AA:00:10',
              dstMac: 'R1:00:00:01',
              srcIp: '192.168.1.10',
              dstIp: '192.168.2.50',
              payload: 'HTTP GET /index.html',
            },
            isCorrect: false,
            feedback:
              '宛先MACが R1:00:00:01 のままだと、Webサーバ（WW:WW:00:50）は自分宛てではないと判断してフレームを破棄してしまいます。',
          },
        ],
      },
    ],
    star2MaxMistakes: 0,
  },

  'net-route-3': {
    stageId: 'net-route-3',
    nodes: [
      {
        id: 'pc-a',
        name: 'PC-A',
        kind: 'host',
        x: 85,
        y: 170,
        subnetLabel: '10.0.1.0/24',
        defaultGatewayIp: '10.0.1.1',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '10.0.1.10', mac: 'AA:01:00:10' }],
      },
      {
        id: 'r1',
        name: 'Router-1',
        kind: 'router',
        x: 285,
        y: 170,
        interfaces: [
          { id: 'g0', label: 'Gi0/0', ip: '10.0.1.1', mac: 'R1:AA:00:01' },
          { id: 'g1', label: 'Gi0/1', ip: '10.0.2.1', mac: 'R1:BB:00:02' },
        ],
      },
      {
        id: 'r2',
        name: 'Router-2',
        kind: 'router',
        x: 505,
        y: 170,
        interfaces: [
          { id: 'g0', label: 'Gi0/0', ip: '10.0.2.2', mac: 'R2:BB:00:01' },
          { id: 'g1', label: 'Gi0/1', ip: '10.0.3.1', mac: 'R2:CC:00:02' },
        ],
      },
      {
        id: 'db',
        name: 'DBサーバ（宛先）',
        kind: 'host',
        x: 710,
        y: 170,
        subnetLabel: '10.0.3.0/24',
        interfaces: [{ id: 'eth0', label: 'eth0', ip: '10.0.3.99', mac: 'DB:03:00:99' }],
      },
    ],
    links: [
      { id: 'l1', fromNodeId: 'pc-a', fromIfId: 'eth0', toNodeId: 'r1', toIfId: 'g0' },
      { id: 'l2', fromNodeId: 'r1', fromIfId: 'g1', toNodeId: 'r2', toIfId: 'g0' },
      { id: 'l3', fromNodeId: 'r2', fromIfId: 'g1', toNodeId: 'db', toIfId: 'eth0' },
    ],
    sourceNodeId: 'pc-a',
    targetNodeId: 'db',
    initialPacket: {
      srcMac: 'AA:01:00:10',
      dstMac: '??:??:??:??',
      srcIp: '10.0.1.10',
      dstIp: '10.0.3.99',
      payload: 'SQL SELECT *',
    },
    referenceTables: [
      {
        title: 'Router-1 ルーティングテーブル',
        columns: ['宛先ネットワーク', '出力IF', 'ネクストホップ'],
        rows: [
          ['10.0.1.0/24', 'Gi0/0', '直接接続'],
          ['10.0.2.0/30', 'Gi0/1', '直接接続'],
          ['10.0.3.0/24', 'Gi0/1', '10.0.2.2 (Router-2)'],
        ],
      },
      {
        title: 'Router-2 ルーティングテーブル',
        columns: ['宛先ネットワーク', '出力IF', 'ネクストホップ'],
        rows: [
          ['10.0.1.0/24', 'Gi0/0', '10.0.2.1 (Router-1)'],
          ['10.0.3.0/24', 'Gi0/1', '直接接続'],
        ],
      },
    ],
    decisions: [
      {
        id: 'r3-d1',
        atNodeId: 'pc-a',
        title: 'Hop 1：PC-A → デフォルトゲートウェイ',
        prompt: 'PC-A が 10.0.3.99 宛てパケットを送り出します。最初の宛先MACは？',
        decisionKind: 'select-dst-mac',
        options: [
          {
            id: 'gw1',
            label: 'R1:AA:00:01（Router-1 Gi0/0）',
            sublabel: '自LANのデフォルトゲートウェイ',
            resultNextNodeId: 'r1',
            resultingHeaders: {
              srcMac: 'AA:01:00:10',
              dstMac: 'R1:AA:00:01',
              srcIp: '10.0.1.10',
              dstIp: '10.0.3.99',
              payload: 'SQL SELECT *',
            },
            isCorrect: true,
            feedback: '正解！まずは自LANの出口である Router-1（R1:AA:00:01）へ届けます。',
          },
          {
            id: 'gw2-wrong',
            label: 'R2:BB:00:01（Router-2 Gi0/0）',
            sublabel: '1つ先のルータを指定',
            resultNextNodeId: 'pc-a',
            resultingHeaders: {
              srcMac: 'AA:01:00:10',
              dstMac: 'R2:BB:00:01',
              srcIp: '10.0.1.10',
              dstIp: '10.0.3.99',
              payload: 'SQL SELECT *',
            },
            isCorrect: false,
            feedback: 'Router-2 は PC-A と同一LANに存在しないため直接フレームを送れません。',
          },
        ],
      },
      {
        id: 'r3-d2',
        atNodeId: 'r1',
        title: 'Hop 2：Router-1 → ネクストホップ（Router-2）',
        prompt:
          'Router-1 がテーブルを引き「10.0.3.0/24 → Gi0/1, ネクストホップ 10.0.2.2」と判定！送出時のMACヘッダは？',
        decisionKind: 'select-router-route',
        options: [
          {
            id: 'r1-to-r2',
            label: 'SrcMAC: R1:BB:00:02 → DstMAC: R2:BB:00:01（IPは 10.0.1.10 → 10.0.3.99）',
            sublabel: 'ネクストホップ Router-2 の MAC を宛先にする',
            resultNextNodeId: 'r2',
            resultingHeaders: {
              srcMac: 'R1:BB:00:02',
              dstMac: 'R2:BB:00:01',
              srcIp: '10.0.1.10',
              dstIp: '10.0.3.99',
              payload: 'SQL SELECT *',
            },
            isCorrect: true,
            feedback: '正解！ルータ間リンクでも「次ホップのMAC」に書き換わり、IPアドレスは不変のまま Router-2 へ届きます。',
          },
          {
            id: 'r1-to-db-wrong',
            label: 'SrcMAC: R1:BB:00:02 → DstMAC: DB:03:00:99（DBサーバMAC）',
            sublabel: '最終宛先MACを先に入れる',
            resultNextNodeId: 'r1',
            resultingHeaders: {
              srcMac: 'R1:BB:00:02',
              dstMac: 'DB:03:00:99',
              srcIp: '10.0.1.10',
              dstIp: '10.0.3.99',
              payload: 'SQL SELECT *',
            },
            isCorrect: false,
            feedback: '10.0.2.0/30 の区間には DBサーバが存在しません。ネクストホップ（Router-2）のMACを指定しましょう。',
          },
        ],
      },
      {
        id: 'r3-d3',
        atNodeId: 'r2',
        title: 'Hop 3：Router-2 → 最終宛先（DBサーバ）',
        prompt: 'Router-2 は 10.0.3.0/24 に直接接続しています！最後の配送ヘッダは？',
        decisionKind: 'select-router-route',
        options: [
          {
            id: 'r2-to-db',
            label: 'SrcMAC: R2:CC:00:02 → DstMAC: DB:03:00:99（IPは 10.0.1.10 → 10.0.3.99）',
            sublabel: 'Gi0/1 から DBサーバへ最終配送',
            resultNextNodeId: 'db',
            resultingHeaders: {
              srcMac: 'R2:CC:00:02',
              dstMac: 'DB:03:00:99',
              srcIp: '10.0.1.10',
              dstIp: '10.0.3.99',
              payload: 'SQL SELECT *',
            },
            isCorrect: true,
            feedback: 'マルチホップ配送クリア！3区間すべてでMACがバトンリレーのように書き換わり、IPは最初から最後まで変わりませんでした！',
          },
          {
            id: 'r2-loop-wrong',
            label: 'Gi0/0（10.0.2.1側）へ送り返す',
            sublabel: 'Router-1 へ戻る',
            resultNextNodeId: 'r1',
            resultingHeaders: {
              srcMac: 'R2:BB:00:01',
              dstMac: 'R1:BB:00:02',
              srcIp: '10.0.1.10',
              dstIp: '10.0.3.99',
              payload: 'SQL SELECT *',
            },
            isCorrect: false,
            feedback: 'ルーティングループが発生してしまいます！10.0.3.0/24 は Gi0/1 に直接接続されています。',
          },
        ],
      },
    ],
    star2MaxMistakes: 0,
  },
};

export const SUBNET_STAGE_CONFIGS: Record<string, SubnetStageConfig> = {
  'net-subnet-1': {
    stageId: 'net-subnet-1',
    baseNetworkPrefix3Octets: '192.168.10',
    fixedBlocks: [],
    requirements: [
      { id: 'sales', departmentName: '営業部', requiredHosts: 100, color: 'cyan' },
      { id: 'dev', departmentName: '開発部', requiredHosts: 80, color: 'emerald' },
    ],
    allowedPrefixes: [25, 26, 27],
  },
  'net-subnet-2': {
    stageId: 'net-subnet-2',
    baseNetworkPrefix3Octets: '192.168.10',
    fixedBlocks: [],
    requirements: [
      { id: 'dev', departmentName: '開発部', requiredHosts: 60, color: 'cyan' },
      { id: 'sales', departmentName: '営業部', requiredHosts: 28, color: 'emerald' },
      { id: 'hr', departmentName: '総務部', requiredHosts: 12, color: 'amber' },
      { id: 'srv', departmentName: 'サーバ室', requiredHosts: 6, color: 'violet' },
    ],
    allowedPrefixes: [25, 26, 27, 28, 29],
  },
  'net-subnet-3': {
    stageId: 'net-subnet-3',
    baseNetworkPrefix3Octets: '192.168.10',
    fixedBlocks: [
      {
        id: 'infra-fixed',
        departmentName: '既存インフラ網（固定）',
        requiredHosts: 0,
        startOffset: 0,
        prefix: 26,
        locked: true,
        color: 'slate',
      },
    ],
    requirements: [
      { id: 'dev1', departmentName: '第1開発部', requiredHosts: 50, color: 'cyan' },
      { id: 'qa', departmentName: '品質保証部', requiredHosts: 20, color: 'emerald' },
      { id: 'mgmt', departmentName: '管理網', requiredHosts: 10, color: 'amber' },
    ],
    allowedPrefixes: [26, 27, 28, 29],
  },
};

export function getStageMeta(stageId: string): StageMeta | undefined {
  return STAGE_LIST.find((s) => s.id === stageId);
}
