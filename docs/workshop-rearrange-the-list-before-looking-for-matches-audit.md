# 札を探しやすいように並べ替えよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 重複 | 全対、隣だけ、整列して隣だけの比較で番号と組数を照合。 |
| 表現 | ヒープへ値を挿入し、親子の交換と最小値に当たる根を確認。 |
| 費用 | 札の配置・交換、読み取りの模型で一回・六回を比較。 |

比較・配置の単位を固定した模型。実装の壁時計時間や任意のアルゴリズムの計算量証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Heaps](https://opendatastructures.org/ods-java/10_Heaps.html)
- [ヒープ整列の検証](archive-heap-work-audit.md)
