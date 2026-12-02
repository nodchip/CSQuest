# 木の門で通行の約束を確かめる

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

門の駒を動かし、空から一人、二人への遷移を確認する。初期状態から到達状態を列挙し、人数違反と北を含まない循環の、異なる反例を示す。公平性の仮定を加え、次に詰まり状態を加えて保証の範囲を確かめる。固定の模型の補助体験であり、汎用のモデル検査や任意の時間論理を評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| TLCの三つの設定 | 直接 | 無制限の入場では一人以下の不変条件が破れた。弱い公平性は3状態でAの活性違反を報告。強い公平性では同じ3状態でエラーを報告しなかった。 |

固定された門のTLA+模型。UMLやプログラム論理の全体、任意のモデルを自身で記述する能力、実装や状態数の大きい環境は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+ TLC 公式配布](https://github.com/tlaplus/tlaplus/releases/tag/v1.8.0)
- [TLA+ Foundations](https://lamport.azurewebsites.net/tla/book.html)

## TLC で照合したモデル

```tla
---- MODULE CounterGate ----
EXTENDS Naturals, FiniteSets
VARIABLE inside
vars == <<inside>>
Init == inside = {}
EnterA == /\ inside = {}
          /\ inside' = {"A"}
EnterB == /\ inside = {}
          /\ inside' = {"B"}
Exit == /\ inside # {}
        /\ inside' = {}
Next == EnterA \/ EnterB \/ Exit
WeakSpec == Init /\ [][Next]_vars /\ WF_vars(Exit) /\ WF_vars(EnterA) /\ WF_vars(EnterB)
FairSpec == Init /\ [][Next]_vars /\ WF_vars(Exit) /\ SF_vars(EnterA) /\ SF_vars(EnterB)
Add(p) == /\ p \notin inside
          /\ inside' = inside \cup {p}
UnsafeSpec == Init /\ [][Add("A") \/ Add("B") \/ Exit]_vars
OneAtATime == Cardinality(inside) <= 1
ServingA == []<> ("A" \in inside)
====
```

三つの設定は、それぞれ独立して確認した。

```text
SPECIFICATION WeakSpec
INVARIANT OneAtATime
PROPERTY ServingA
```

```text
SPECIFICATION FairSpec
INVARIANT OneAtATime
PROPERTY ServingA
```

```text
SPECIFICATION UnsafeSpec
INVARIANT OneAtATime
```
