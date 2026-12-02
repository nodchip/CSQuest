# 枝の先の数字を増やし、全体を確かめよう

CS2023 の FPL-Formalism を扱う。

## 検証の根拠

枝の先と結合を実際に評価し、左右の増え方がそろう理由を調べる。掛け算へ替えた場合の反例を使って、足し算の木に適用できる範囲を区別する。既存の jsCoq の検証を参照し、任意の証明は直接評価しない。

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
