# 葉から組み上げて、すべての式の性質を調べる

CS2023 の FPL-Formalism を扱う。数字と足し算から作る式の木に対し、各葉を1増やすと値が葉の数だけ増えることを、構造的帰納法で示す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 葉 | 値は元の数に1を足し、葉は一つ | 固定の基底の証明 |
| 結合 | 左右それぞれの式で成立することを使い、増える数を足す | jsCoqで帰納法を実行し、定理に追加の公理がないことを確認 |
| 照合 | 値0→1、5→7、6→9 | ゲームの式の評価器と、証明支援系の例を照合 |

自然数の葉と足し算からなる有限の式を扱う。自由な証明の記述、未提示の構文や任意のプログラムの性質は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Induction](https://softwarefoundations.cis.upenn.edu/lf-current/Induction.html)
- [jsCoq](https://github.com/jscoq/jscoq)

## 証明支援系で照合した例

```coq
From Coq Require Import Arith.PeanoNat.

Inductive Expr :=
| leaf : nat -> Expr
| joined : Expr -> Expr -> Expr.
Fixpoint value e :=
 match e with
 | leaf n => n
 | joined e1 e2 => value e1 + value e2
 end.
Fixpoint leaves e :=
 match e with
 | leaf _ => 1
 | joined e1 e2 => leaves e1 + leaves e2
 end.
Fixpoint boost e :=
 match e with
 | leaf n => leaf (S n)
 | joined e1 e2 => joined (boost e1) (boost e2)
 end.

Theorem boost_adds_one_per_leaf :
 forall e, value (boost e) = value e + leaves e.
Proof.
 induction e as [n | e1 IHleft e2 IHright]; simpl.
 - now rewrite Nat.add_1_r.
 - rewrite IHleft, IHright. apply Nat.add_shuffle1.
Qed.
Print Assumptions boost_adds_one_per_leaf.
Compute value (boost (joined (leaf 1) (joined (leaf 2) (leaf 3)))).
```
