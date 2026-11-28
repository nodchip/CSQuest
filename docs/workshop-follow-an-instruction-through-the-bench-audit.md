# 計算台が命令を一つずつ進めるところを見る

CS2023 の AR-Assembly を扱う。命令の位置、命令の種類、レジスタや記憶に起きる変化を段階ごとに追い、条件分岐の後に読む位置を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令の進行 | 直接 | 既存のmachineStepの受け入れた操作を実行し、入力0で0/1/4と記憶0、入力3で0/1/2/3/4と記憶5を比較。 |
| 実装との区別 | 代替 | 命令の意味と処理段階、実際の装置での命令長や複数命令の重なりを区別する。 |

LOAD・JZ・ADD・STORE・HALTを持つ架空機械。一般の命令セット、割込み、パイプラインのタイミングや制御回路の設計はここでは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
