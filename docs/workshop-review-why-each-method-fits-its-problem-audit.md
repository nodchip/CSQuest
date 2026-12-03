# 工房の仕事を進める手順を選び分けよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 探索と縮約 | 全候補、一つの整列範囲、互除法の残りを計算。 |
| 変換と再利用 | 併合・整列・小問題の結果の記憶を動かす。 |
| 改善と費用 | 貪欲・近似・反復改善と、前処理・枝の打切り・乱数試行を比べる。 |
| 実装と量子 | 反復・再帰と全探索・理想の振幅増幅の結果を確認する。 |

分類を固定例で扱う。自由な事例の設計、一般の証明や量子の実性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Strategies 対応表](coverage-al-strategies.md)
- [AL-Foundational 対応表](coverage-al-foundational.md)
- [量子手法の固定検証](workshop-choose-the-quantum-method-that-matches-the-puzzle-audit.md)
