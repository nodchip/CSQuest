# 式が進んでも、値の種類を保つことを確かめる

CS2023 の FPL-Formalism を扱う。閉じた式の型を導き、進行と保存の根拠を、値・足し算・条件分岐の場合に分けて選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 型と一段の評価 | 数、真偽、和、条件に型を付けて一段ずつ確認 | ゲームの型判断と評価器 |
| 進行 | 値、部分式の進行、演算・分岐の規則に分ける | 閉じた式の型付けによる帰納。Coqで進行の証明を確認 |
| 保存 | 評価規則ごとに、部分式と全体の型が保たれる理由を選ぶ | Coqで評価規則の全場合の保存を証明し、追加の公理がないことを確認 |

変数や関数のない小さな閉じた式を扱う。自由な証明、あらゆる型体系、一般の実言語の安全性を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Properties of STLC](https://softwarefoundations.cis.upenn.edu/plf-current/StlcProp.html)
- [jsCoq](https://github.com/jscoq/jscoq)

## 証明支援系で照合した例

```coq
Inductive Ty := Num | Flag.
Inductive Expr := N : nat -> Expr | B : bool -> Expr
 | Add : Expr -> Expr -> Expr | Choose : Expr -> Expr -> Expr -> Expr.
Inductive Typed : Expr -> Ty -> Prop :=
 | TNum n : Typed (N n) Num
 | TFlag b : Typed (B b) Flag
 | TAdd e1 e2 : Typed e1 Num -> Typed e2 Num -> Typed (Add e1 e2) Num
 | TChoose c e1 e2 t : Typed c Flag -> Typed e1 t -> Typed e2 t -> Typed (Choose c e1 e2) t.
Inductive Value : Expr -> Prop :=
 | VNum n : Value (N n)
 | VFlag b : Value (B b).
Inductive Step : Expr -> Expr -> Prop :=
 | SAddL x x' y : Step x x' -> Step (Add x y) (Add x' y)
 | SAddR n y y' : Step y y' -> Step (Add (N n) y) (Add (N n) y')
 | SSum n m : Step (Add (N n) (N m)) (N (n + m))
 | SChooseC c c' x y : Step c c' -> Step (Choose c x y) (Choose c' x y)
 | SChooseT x y : Step (Choose (B true) x y) x
 | SChooseF x y : Step (Choose (B false) x y) y.
Lemma numeric_value e : Typed e Num -> Value e -> exists n, e = N n.
Proof. intros T V; destruct V. eauto. inversion T. Qed.
Lemma boolean_value e : Typed e Flag -> Value e -> exists b, e = B b.
Proof. intros T V; destruct V. inversion T. eauto. Qed.
Theorem progress : forall e t, Typed e t -> Value e \/ exists e', Step e e'.
Proof.
 intros e t H; induction H as [n|b|lhs rhs Hleft IHleft Hright IHright|cond yes no t Hcond IHcond Hyes IHyes Hno IHno].
 - left; constructor.
 - left; constructor.
 - right.
   destruct IHleft as [Vleft | [x Hx]].
   + destruct (numeric_value lhs Hleft Vleft) as [n ->].
     destruct IHright as [Vright | [y Hy]].
     * destruct (numeric_value rhs Hright Vright) as [m ->].
       eexists; apply SSum.
     * eexists; apply SAddR; exact Hy.
   + eexists; apply SAddL; exact Hx.
 - right.
   destruct IHcond as [Vcond | [x Hx]].
   + destruct (boolean_value cond Hcond Vcond) as [b ->].
     destruct b.
     * eexists; apply SChooseT.
     * eexists; apply SChooseF.
   + eexists; apply SChooseC; exact Hx.
Qed.
Theorem preservation : forall e e', Step e e' -> forall t, Typed e t -> Typed e' t.
Proof. intros e e' H; induction H; intros t HT; inversion HT; subst; eauto using Typed. Qed.
Print Assumptions progress.
Print Assumptions preservation.
```
