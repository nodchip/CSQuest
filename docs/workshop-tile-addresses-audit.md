# 棚の番号をたどって数の札を探そう

CS2023 の FPL-Systems を扱う。

## 検証の根拠

固定の DataView に対し、直接、間接、添字で求めた位置から値を読む。レコードの幅と欄の位置を実際の二件の読出しに使う。既存の C++ と整列の実測例に対応する。任意の配置、境界の外、任意の ABI やコード記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft vector overview](https://eel.is/c++draft/vector.overview)
- [Cornell Memory Layout](https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/mem.html)
