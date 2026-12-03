# 四刻の航海で灯りが続くか試そう

CS2023 の SF-Reliability を扱う。

## 検証の根拠

灯台の記録から、使える刻の割合と四刻の航海を終えられる出発数を比較する。出発を選び、一刻ずつ航海を進めて中断を見る。修理時間と、各刻の独立した確率で結果がどう変わるかを模型で確かめる。実際の海上安全や灯台の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST CSRC Reliability glossary](https://csrc.nist.gov/glossary/term/reliability)
