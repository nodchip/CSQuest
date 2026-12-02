# 通行の印がある道を探そう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

既存の探索で橋、森、門を一つずつ調べる。探索を打ち切る札を印の確認より前と後に置いて、実際に立ち寄った場所と返った候補を比較する。台帳に記録がない状態、現地の状態が不明な場合、閉鎖の根拠がある場合を区別する。カットの一般的な作用範囲や任意の節の実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog Control Predicates](https://www.swi-prolog.org/pldoc/man?section=control)
- [W3C OWL 2 Primer](https://www.w3.org/TR/owl2-primer/)
