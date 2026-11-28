# 注文の種類に合う台が揃いました

CS2023 の AR-Performance-Energy を扱う。命令を並べる方法と、仕事ごと専用機に預ける方法を、依存・費用・正しさから使い分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実際のコンパイル結果を読む | 直接 | Clang 23.1.5のHexagon V68出力で、二つの加算を同じ束に置く例と、加算→XOR→加算を三つに分ける例を照合した。 |
| 仕事ごとに計算機を提案する | 代替 | 固定費と条件別の依存を見て候補と測定計画を選ぶ。 |

確認したのは二つのHexagonコンパイラ出力と固定費のモデル。HexagonやItaniumでの実行時間、新しい命令セットの設計、自由形式の提案は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Qualcomm Hexagon V68 Programmer’s Reference](https://docs.qualcomm.com/doc/80-N2040-46/80-N2040-46_REV_B_Hexagon_V68_Programmers_Reference_Manual.pdf)
- [Intel Itanium Architecture Software Developer’s Manual](https://www.intel.com/content/dam/www/public/us/en/documents/manuals/itanium-architecture-software-developer-rev-2-3-vol-1-manual.pdf)
