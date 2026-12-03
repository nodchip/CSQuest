# 門が札をはね返す理由を探そう

CS2023 の SF-Reliability を扱う。

## 検証の根拠

二つの札で欠陥が表れる条件を試し、門の読み取りを控えに切り替えて外への影響を比べる。0組に分ける操作でBigIntの例外を受けて案内の有無を比較する。異常の原因を三つの固定例で追う。任意の製品や実際の門の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Basic Concepts and Taxonomy of Dependable and Secure Computing](https://drum.lib.umd.edu/items/6b297ffc-373b-404f-be3a-70cc849e21fd)
