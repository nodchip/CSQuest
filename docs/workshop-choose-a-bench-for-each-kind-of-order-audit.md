# 注文に合う計算台を選ぼう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 束と依存 | 独立した二つの和と、順に使う和・XORを動かして完成値14と16を照合する。 |
| 動作中の並べ替え | 部材が二刻目に届く条件で、束を待つ方式とBだけ先に動かす方式を比べる。 |
| 運ぶ負担 | 5個と80個の加算結果を計算し、既存の3・4.5・40・12の時間模型と照合する。 |
| 小口と大口 | 実行結果と二注文の合計時間で、15刻以内に満たす構成を確認する。 |

実機の命令幅や転送時間を測る操作ではない。既存のHexagon V68の出力とItaniumの資料は実例。自由なコードで他の仕事を配置する技能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Qualcomm Hexagon V68 Programmer’s Reference](https://docs.qualcomm.com/doc/80-N2040-46/80-N2040-46_REV_B_Hexagon_V68_Programmers_Reference_Manual.pdf)
- [Intel Itanium Architecture Software Developer’s Manual](https://www.intel.com/content/dam/www/public/us/en/documents/manuals/itanium-architecture-software-developer-rev-2-3-vol-1-manual.pdf)
