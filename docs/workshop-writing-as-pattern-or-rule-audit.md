# 札から品名と番号を拾おう

CS2023 の FPL-Constructs を扱う。

## 検証の根拠

二桁の番号と二種類の品名を固定の正規表現で取り出す。末尾や桁数が違う札で照合の失敗を見て、合う札だけを置換する。在庫を変えて同じ指示を表示・計算し、任意コードは実行しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript eval](https://tc39.es/ecma262/multipage/global-object.html#sec-eval-x)
- [ECMAScript RegExp replace](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype-@@replace)
