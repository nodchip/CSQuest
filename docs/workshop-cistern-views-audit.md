# 一つの水槽の状態を二枚の板に伝える

CS2023 の FPL-Event-Driven を扱う。MVC の入力・状態・表示を分け、同じ指示に対する無状態の変換と水位に依存する状態遷移を比較する。順番と閉鎖後の不変条件を二つの表示で追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 無状態と状態のある操作 | 空、半分、満水で同じ取っ手を引く。記録に空→半分、半分→満水、満水→満水が残る | ゲームで状態遷移を実行 |
| 操作の順序 | 半分で閉じようとして失敗し、水を足してから閉じる。閉鎖後にも放水の取っ手を引く | プレイヤーの操作と同じ順で状態遷移を再現 |
| MVC | 取っ手から水槽に指示を送り、同じ水槽の状態を水位の窓と見張り板で見る。達成解説で三つの役割と照合する | ゲームで二つの表示を確認 |

水槽を扱う固定の対話システム。任意の MVC フレームワーク、UI の自由設計、購読機構や複数スレッドによる更新の検証は直接評価しない。

`tests/workshop-experiments.test.js` で状態遷移を確認する。`scripts/workshop-cistern-views.playwright.js` は幅390px・1280pxで途中保存、閉鎖の失敗と成功、放水の拒否、達成を検証する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CS2023 FPL Event-Driven and Reactive Programming](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
