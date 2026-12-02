# 文庫の七つの困りごとを片づける

CS2023 の AL-Foundational を扱う。

## 検証の根拠

ヒープと基数の整列を途中の並びで照合する。片道の到達関係と依存の順を操作する。接頭辞表と右側からの不一致による文字探索で同じ位置を探し、共通部分列を選んで最長値と照合する。繰り返しを含む規則で全体を検査する。固定の小例で、任意の実装や証明は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| KA Core の七項目 | 代替 | ヒープ整列、桶・計数・基数整列、Warshall、Kahn、KMP/Boyer–Moore、最長共通部分列、正規表現。既存の各操作と検証記録に、固定の七場面の確認を追加する。 |

既存の個別検証と、復習用の固定七場面による代替評価。任意の入力・証明・実装と、自由な説明を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ヒープ整列](archive-heap-work-audit.md)
- [桶・計数・基数整列](archive-distribution-work-audit.md)
- [推移閉包・トポロジカルソート](harbor-dependencies-audit.md)
- [文字列照合](archive-pattern-work-audit.md)
- [最長共通部分列](archive-common-work-audit.md)
- [正規表現](archive-regex-work-audit.md)
