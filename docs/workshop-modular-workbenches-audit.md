# 共通で使う道具の境界を決める

CS2023 の FPL-Pragmatics を扱う。配達と台帳から共通の料金の操作を呼び、入れ替えて保つ結果と、循環する依存を除く方法を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 境界 | 配達と台帳が共通料金を呼ぶ | Node.jsの独立したESモジュールを使用 |
| 入れ替え | 各料金1、5、9、合計15を保つ版と、合計12の誤った版 | 三つの実装と同じ利用側の実行を比較 |
| 依存 | 共通料金へ必要な値だけ渡して循環を避ける | 固定の依存の模型を判断 |

三つの責任に分けた縮小例。実際の大規模開発の規模、任意の依存循環、バージョン移行、自由な設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript modules](https://tc39.es/ecma262/multipage/ecmascript-language-scripts-and-modules.html#sec-modules)
