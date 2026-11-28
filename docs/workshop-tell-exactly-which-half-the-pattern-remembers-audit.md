# リボンの後半が前半と同じか確かめられました

CS2023 の AL-Models を扱う。言語に依存する追加機能を区別し、正規言語・文脈自由言語との境界を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 捕獲した左を右に照らす | 固定の実行例 | 0、1、# の7文字以下を列挙し、JavaScriptの後方参照を前後の完全一致と照合した。文脈自由でないことは、0^p1^p#0^p1^p にポンピング補題を用いる。長さp以下の窓では左右で対応する同じ連続部分の両方に届かない。印#の個数を変えるか、少なくとも一方で対応部分の長さを変えてしまう。 |

固定した記法と例による代替。任意の言語処理系の表現力や性能、補題の自由な証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Models 対応表](coverage-al-models.md)
- [ECMAScript の後方参照の定義](https://tc39.es/ecma262/2024/multipage/text-processing.html#sec-backreferencematcher)
