import type { GlossaryTerm } from '../types/game';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // Architecture
  {
    id: 'pc',
    term: 'プログラムカウンタ（PC）',
    reading: 'Program Counter',
    world: 'architecture',
    category: 'CPU内部構造',
    shortDesc: '次に実行すべき命令が格納されている主記憶のアドレスを保持するレジスタ。',
    detailDesc:
      '命令をフェッチ（取出し）するたびに自動的に次の命令アドレスへ更新（インクリメント）されます。分岐命令（JUMP等）が実行されると、分岐先アドレスに書き換わります。',
    examTip: '「次に実行する命令のアドレス」を保持するのがPC。「今実行中の命令そのもの」を保持する命令レジスタ（IR）とのひっかけ問題が頻出です。',
  },
  {
    id: 'ir',
    term: '命令レジスタ（IR）',
    reading: 'Instruction Register',
    world: 'architecture',
    category: 'CPU内部構造',
    shortDesc: '主記憶から取り出した（フェッチした）現在実行中の命令を保持するレジスタ。',
    detailDesc:
      '命令フェッチで主記憶から読み出された命令語（命令部＋オペランド部）が格納され、命令デコーダによって解読されます。',
    examTip: '「PCが指す番地から読み込んだ命令が入る場所」とセットで覚えましょう。',
  },
  {
    id: 'acc-alu',
    term: 'アキュムレータ（ACC）＆ ALU',
    reading: 'Accumulator & Arithmetic Logic Unit',
    world: 'architecture',
    category: 'CPU内部構造',
    shortDesc: 'ALUは算術・論理演算を行う装置。ACCは演算対象や演算結果を一時保持するレジスタ。',
    detailDesc:
      '加算（ADD）や減算（SUB）を行う際、ALUはACCの値とメモリから読み出した値を使って計算し、結果を再びACCへ格納します。',
    examTip: 'CPUは「制御装置」「演算装置（ALU）」「レジスタ群」で構成されます。',
  },
  {
    id: 'bus',
    term: 'アドレスバス・データバス',
    reading: 'Address Bus / Data Bus',
    world: 'architecture',
    category: 'CPU内部構造',
    shortDesc: 'CPUと主記憶の間で「番地（アドレス）」や「データ・命令」を運ぶ信号線。',
    detailDesc:
      'アドレスバスはCPUからメモリへ参照先番地を指定する単方向バス。データバスは命令や数値データをやり取りする双方向バスです。',
    examTip: 'アドレスバスの本数が n 本のとき、直接指定できるメモリ空間は 2^n バイトになります。',
  },
  {
    id: 'logic-gates',
    term: '基本論理ゲート（AND / OR / NOT / XOR）',
    reading: 'Logic Gates',
    world: 'architecture',
    category: '論理回路',
    shortDesc: '0と1のビット信号に対して論理演算を行うデジタル回路の基本素子。',
    detailDesc:
      'ANDは両方1のとき1、ORはどちらか1のとき1、NOTは反転、XOR（排他的論理和）は入力が異なるときだけ1を出力します。',
    examTip: 'XORは「一致検出の反転」や「2進数1桁の和（桁上がりなし）」として頻出です。',
  },
  {
    id: 'half-adder',
    term: '半加算器（Half Adder）',
    reading: 'Half Adder',
    world: 'architecture',
    category: '論理回路',
    shortDesc: '2進数1桁同士の加算を行い、和（S）と桁上がり（C）を出力する回路。',
    detailDesc:
      '入力A, Bに対して、和 S = A XOR B、桁上がり C = A AND B で構成されます。下位桁からの桁上がり入力（Cin）は考慮しません。',
    examTip: '半加算器＝「XOR＋AND」。全加算器は下位からの桁上がりCinも含めた3入力加算回路で、半加算器2つとORゲート1つで作れます。',
  },
  {
    id: 'demorgan',
    term: 'ド・モルガンの法則',
    reading: "De Morgan's Laws",
    world: 'architecture',
    category: '論理回路',
    shortDesc: 'NOT(A OR B) = (NOT A) AND (NOT B) および NOT(A AND B) = (NOT A) OR (NOT B)。',
    detailDesc:
      '否定を分解するときにANDとORが入れ替わる法則です。複雑な論理式の簡単化やNAND/NORゲートのみでの回路構成に使われます。',
    examTip: '「バーを切ったら記号（・と＋）がひっくり返る」と覚えると計算ミスを防げます。',
  },

  // Network
  {
    id: 'mac-l2switch',
    term: 'L2スイッチ ＆ MACアドレス',
    reading: 'Layer 2 Switch & MAC Address',
    world: 'network',
    category: 'データリンク層（L2）',
    shortDesc: '同一LAN内でMACアドレスを見てフレームを該当ポートへ転送する機器。',
    detailDesc:
      'L2スイッチは受信したフレームの送信元MACアドレスを学習して「MACアドレステーブル」を作成し、宛先MACに一致するポートだけへ転送します。通過時にMACアドレスもIPアドレスも書き換えません。',
    examTip: 'MACアドレスは「同一ネットワーク内（1ホップ間）の届け先」を指定します。',
  },
  {
    id: 'router-l3',
    term: 'ルータ ＆ ルーティングテーブル',
    reading: 'Router & Routing Table',
    world: 'network',
    category: 'ネットワーク層（L3）',
    shortDesc: '異なるネットワーク同士を接続し、宛先IPアドレスを見て最適な次ホップへ転送する機器。',
    detailDesc:
      'ルータは受信フレームのEthernetヘッダを外して宛先IPアドレスを確認し、ルーティングテーブルから出力先を決定します。送信時は次の区間用に「送信元MAC＝自分の出力IFのMAC、宛先MAC＝次ホップのMAC」に書き換えます。',
    examTip: '超頻出ポイント：ルータ通過時に「MACアドレスは書き換わる」が「IPアドレスは送信元・宛先とも変わらない（NAT除く）」。',
  },
  {
    id: 'default-gateway',
    term: 'デフォルトゲートウェイ ＆ ARP',
    reading: 'Default Gateway & ARP',
    world: 'network',
    category: 'ネットワーク層（L3）',
    shortDesc: '別ネットワーク宛てパケットを託す出口ルータ（デフォルトゲートウェイ）と、IPからMACを調べるARP。',
    detailDesc:
      '宛先IPが自分と異なるネットワークにある場合、送信元PCは宛先IPを最終目的地のままにしつつ、フレームの宛先MACには「デフォルトゲートウェイのMACアドレス」をセットします。',
    examTip: 'ARPは「IPアドレスからMACアドレスを求める」プロトコル。LAN内にブロードキャストで問い合わせます。',
  },
  {
    id: 'cidr-subnet',
    term: 'サブネットマスク ＆ CIDR表記',
    reading: 'Subnet Mask & CIDR',
    world: 'network',
    category: 'IPアドレス設計',
    shortDesc: 'IPv4アドレス（32ビット）のどこまでがネットワーク部で、どこからがホスト部かを示す境界。',
    detailDesc:
      '例：/26 は先頭26ビットがネットワーク部、残り6ビットがホスト部。サブネットマスクは 255.255.255.192、ブロックサイズは 2^6 = 64 個のアドレスとなります。',
    examTip: 'プレフィックス長が1増えるごとに、アドレス数は半分になります（/24=256, /25=128, /26=64, /27=32, /28=16, /29=8, /30=4）。',
  },
  {
    id: 'net-bcast',
    term: 'ネットワークアドレス ＆ ブロードキャストアドレス',
    reading: 'Network & Broadcast Address',
    world: 'network',
    category: 'IPアドレス設計',
    shortDesc: '各サブネットの先頭（ホスト部全0）と末尾（ホスト部全1）。ホストには割り当て不可。',
    detailDesc:
      'そのため、ホスト部が h ビットのサブネットでPC等に割り当て可能なホスト数は必ず「2^h − 2」個になります。',
    examTip: '「ホスト数60台必要」なとき、/27（32-2=30台）では足りず、/26（64-2=62台）を選ぶ必要があります。',
  },
];
