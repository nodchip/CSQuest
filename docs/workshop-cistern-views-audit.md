# 一つの水槽の状態を二枚の板に伝える

CS2023 の FPL-Event-Driven を扱う。MVC の入力・状態・表示を分け、同じ指示に対する無状態の変換と水位に依存する状態遷移を比較する。順番と閉鎖後の不変条件を二つの表示で追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 無状態と状態のある操作 | 同じ pour は同じ fill。一方で水位は0→1、1→2、2→2 | ゲームで状態遷移を実行 |
| 操作の順序 | 閉鎖を先に試すと満水でも開放、最後に試すと閉鎖。閉鎖後の放水を拒否 | 固定の二順序および状態遷移の検査 |
| MVC | コントローラーからモデルへ指示し、同じモデルの結果を水位の窓と見張り板に使う | 固定の役の対応と表示結果を検査 |

水槽を扱う固定の対話システム。任意の MVC フレームワーク、UI の自由設計、購読機構や複数スレッドによる更新の検証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CS2023 FPL Event-Driven and Reactive Programming](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
