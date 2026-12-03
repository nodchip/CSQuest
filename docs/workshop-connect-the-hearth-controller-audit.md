# 温室の炉に火を入れる番をしよう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 操作の順番 | 既存の温室模型で、手順を取得し、入力を記憶し、比較し、出力する順を試す。 |
| 記憶の構成 | 共用、分離、手元の控えを分ける構成で、同じ刻に読めるかを比較する。手元が空の場合も試す。 |
| 境界 | 16、19、20、24度で未満を比較し、20度で以下を選ぶと温室の条件を外れることを確かめる。4点は C11 の静的アサートでも再確認した。 |
| 再起動 | 既存模型で炉を動かした状態から点け直し、残る手順と消える測定値、再度入力してから動くことを確かめる。 |

架空の温室と入出力の模型。センサーの校正、実機の記憶や回路の設計、任意の温度制御は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 The Beta Instruction Set](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c9/c9s1/)
- [Computer History Museum Stored-Program Computer](https://www.computerhistory.org/revolution/birth-of-the-computer/4/87)
