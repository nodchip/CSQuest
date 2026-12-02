# 二つの仕掛けに同じ札を数えさせよう

CS2023 の SPD-Interactive を扱う。

## 検証の根拠

- 基本、重複と空欄、空欄のみの同一入力を両方の実装で処理し、仕様から先に決めた期待値と比較する。
- 二つの方式に同じ大きさと内容の束を渡し、読み取りと照合の回数を計算する。

固定の模擬実装。実行時間・依存関係や生成AIによるコード全体の品質を実測するものではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
