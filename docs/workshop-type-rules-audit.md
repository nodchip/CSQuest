# 小さな規則で式の型を組み立てる

CS2023 の FPL-Types を扱う。部分式の型から全体を作り、関数・積・和の型規則と全称型、再帰型の値と条件を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 合成的な規則 | 数、真偽、1を足す、条件分岐を使い、内側の誤りと二枝の不一致を判定 | 既存 ruleDerivation、Harper の型規則 |
| 積、和、関数 | 両方を持つ／タグ付きで片方／正しい型の引数を渡す。構成と取出しを区別 | Harper の積・和・関数 |
| 全称型と再帰型 | ∀T. T → T の二種類への具体化と、空または数と列の組となる再帰リスト | Harper、Pfenning の再帰型講義 |

固定例の選択・導出・不適合の判定を評価する。型規則の自由な記述と証明、型推論や多相型の処理系実装は別の学習内容。一般の再帰型や型システムを定義する能力を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Harper Practical Foundations for Programming Languages](https://www.cs.cmu.edu/~rwh/pfpl/index.html)
- [Pfenning Recursive Types](https://www.cs.cmu.edu/afs/cs.cmu.edu/Web/People/fp/courses/15312-f04/handouts/13-rectypes.pdf)
