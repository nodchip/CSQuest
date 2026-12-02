# 札を書き替えても同じ側を選べるか試そう

CS2023 の FPL-Formalism を扱う。

## 検証の根拠

同じ側を返す処理と型の特徴に応じて処理を変える場合を実行する。変換と選択の順を替え、両方の結果を比較する。一般の多相関数の自由定理や任意の処理の検証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Philip Wadler, Theorems for Free](https://homepages.inf.ed.ac.uk/wadler/topics/parametricity.html)
- [Rust size_of](https://doc.rust-lang.org/std/mem/fn.size_of.html)
