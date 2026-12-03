# 油の残りが九つに変わる場所を探そう

CS2023 の SF-Overview を扱う。

## 検証の根拠

- 帳面を開けない、油の欄が破れている、油が0の三つを実行し、失敗に気づいた場所と当番への案内を比べる。
- 二通りの失敗の扱いを試した後、仕掛けを一手ずつ止めて読んだ0と予備値9を区別する。
- 修正前に0が9になること、修正後に0と4がそのまま表示されること、欠落と破損の扱いが保たれることを確認する。
- 固定の数と帳面を使う。未知のプログラムのデバッグや例外処理の記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Inspector API](https://nodejs.org/api/inspector.html)
- [ECMAScript の Nullish Coalescing](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html#sec-binary-logical-operators)
