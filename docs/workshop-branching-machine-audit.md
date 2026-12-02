# 石を数える指示札の道をつなごう

CS2023 の FPL-Systems を扱う。

## 検証の根拠

既存の命令と分岐先を使い、途中で打ち切る接続と、次の反復へ戻る接続を実行する。初めに石が三つある場合の変化を途中で追い、五入力の反復回数と合計を計算する。既存の低水準の例に対応する固定機械であり、任意のコードを書いたり、コンパイラを実装したりする能力は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM IR br instruction](https://llvm.org/docs/LangRef.html#br-instruction)
- [Cornell Control Flow](https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/asm-ctrl.html)
