# 温室の炉を動かす部品をつなぐ

CS2023 の AR-Assembly を扱う。プログラムとデータを読み出す経路を区別し、組込み機器を入力・記憶・演算・制御・出力に分けて、値をどう渡すかを決める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 記憶と機能単位の比較 | 代替 | 三種類の命令／数の記憶構成と、センサーや制御・演算、出力の構成を選ぶ。 |
| しきい値判定 | 直接 | 既存温室モデルを確認し、別のWindowsのネイティブCプログラムでセンサー値16,19,20,24°Cに出力1,1,0,0を検査。 |

仮想の温室装置とソフトウェアでのしきい値判定。機器の回路、センサーの校正、制御安定性、任意の命令とメモリの統合設計、自由な議論は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 The Beta Instruction Set](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c9/c9s1/)
- [Computer History Museum Stored-Program Computer](https://www.computerhistory.org/revolution/birth-of-the-computer/4/87)
