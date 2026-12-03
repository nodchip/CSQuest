# 読まれない控えを外し、伝票の字数を確かめよう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

未使用の置き場所を確認する試しと、字数を出す処理の試験を分ける。独立したClangの確認でも修正前の警告一件、修正後の警告なし、両版の出力12・68・0を照合した。任意の静的解析や実環境は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Static Analyzer](https://clang.llvm.org/docs/ClangStaticAnalyzer.html)
