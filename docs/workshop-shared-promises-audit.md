# 点灯の約束と付け足せる鈴を選ぶ

CS2023 の FPL-OOP を扱う。Python の抽象基底クラスとミックスイン、Rust のトレイトによる必須操作・既定実装・二つの同名メソッドを比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 抽象基底クラスとミックスイン | Lampは強さ4と鈴、Towerは強さ6で鈴なし、UnfinishedはTypeError | Python abc で３クラスを実行し、固定の模型と照合 |
| トレイトの必須と既定 | Lampがlightを実装すると Light の status は4。light が未実装ならE0046 | Rust で正例を実行し、欠落例をコンパイル |
| 同名操作の解決 | Lampの二つのstatusは4と9、トレイトの指定を省くとE0034、Towerでは候補一つで6 | rustc の２つの診断と実行値を照合 |

２言語の固定例で選択と観察を行う。任意の継承やトレイトの設計、型境界・トレイトオブジェクト・複雑なメタクラスは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python abc](https://docs.python.org/3/library/abc.html)
- [Rust Reference Traits](https://doc.rust-lang.org/reference/items/traits.html)
