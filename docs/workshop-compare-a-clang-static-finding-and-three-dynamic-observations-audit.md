# 実行前の指摘と、動かして確かめた結果を区別しよう

CS2023 の SEC-Coding を扱う。工房は読まれない値を取り除く方針と、結果を確かめる試験を分けました。

## 検証の根拠

- 二つの結果。静的な確認／estimate の初期値を使う箇所がないと、Clang が指摘、実行した確認／１人は12字、８人は68字、９人は範囲外を示す０、引き継ぐ約束／１〜８人の数量と、範囲外の扱いを保つ。
- 確認の範囲。静的な確認／解析器が辿った条件や規則について指摘を得た、実行した確認／選んだ三つの値で出力を観測した、追加する確認／他の境界や、実装が採らない経路も対象を決めて調べる。
- Clang 23.1.5 の -fsyntax-only と -Wunused-variable を使い、修正前は unused variable 'estimate' を1件検出し、変数を除くと警告が消えた。実行前後とも one=12 eight=68 nine=0。

Clang 静的解析と、三入力を実行した固定例です。一般の欠陥検出、自由な修正、動的な侵入の再現は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Static Analyzer](https://clang.llvm.org/docs/ClangStaticAnalyzer.html)
