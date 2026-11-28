# 配分の結果に、約束どおりだという根拠を添える

CS2023 の FPL-Methodologies を扱う。配分の完全な入出力仕様を定め、入力の大小の場合を証明し、値と証拠の組を実際のCoqで確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 仕様 | 渡す数と残す数の和、希望以下、渡せる分を渡す | 事後条件を論理式で定義 |
| 証明 | 希望以下の場合と、希望より少ない場合。全ての自然数の入力 | Coqで両場合を証明し、追加の公理がないことを確認 |
| 結果と証拠 | 自然数の任意の組に対し、仕様に合う結果と証明を返す | Coqの依存対を型検査。結果4・0、4・3、0・0を実行 |
| 反例 | 使える数が希望より多いとき、全て渡す案は希望を超える | ゲームと固定の表で確認 |

自然数と二つの値を扱う固定例。任意の仕様や証明を独力で作る力、実運用の認証・並行更新、処理時間は直接評価しない。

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
