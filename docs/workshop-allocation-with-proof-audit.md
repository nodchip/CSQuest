# 頼まれた数と、棚に残す数をそろえよう

CS2023 の FPL-Methodologies を扱う。

## 検証の根拠

既存の配分・判定を実行し、入力の大小別の結果と根拠を確認する。全部渡す案の反例と自然数の条件を照合する。Coq の証明は既存記録を参照し、一般の証明を自由に書く力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [jsCoq](https://github.com/jscoq/jscoq)
- [Software Foundations, Proof Objects](https://softwarefoundations.cis.upenn.edu/lf-current/ProofObjects.html)

## 証明支援系で照合した例

```coq
From Coq Require Import Arith.PeanoNat.
Definition allocate (capacity demand : nat) : nat * nat :=
 if demand <=? capacity then (demand, capacity - demand) else (capacity, 0).
Definition meets (capacity demand : nat) (pair : nat * nat) : Prop :=
 let '(sent, remaining) := pair in
 sent + remaining = capacity /\ sent <= demand /\ (sent = demand \/ remaining = 0).
Theorem allocate_meets : forall capacity demand, meets capacity demand (allocate capacity demand).
Proof.
 intros capacity demand. unfold allocate.
 destruct (demand <=? capacity) eqn:Boundary; unfold meets.
 - apply Nat.leb_le in Boundary.
   split. rewrite Nat.add_comm. apply Nat.sub_add. exact Boundary.
   split. apply Nat.le_refl. left. reflexivity.
 - apply Nat.leb_gt in Boundary.
   split. apply Nat.add_0_r.
   split. apply Nat.lt_le_incl. exact Boundary. right. reflexivity.
Qed.
Definition certified_allocate capacity demand : {pair : nat * nat | meets capacity demand pair} :=
 exist _ (allocate capacity demand) (allocate_meets capacity demand).
Print Assumptions allocate_meets.
Eval cbv in proj1_sig (certified_allocate 4 7).
Eval cbv in proj1_sig (certified_allocate 7 4).
Eval cbv in proj1_sig (certified_allocate 0 2).
```
