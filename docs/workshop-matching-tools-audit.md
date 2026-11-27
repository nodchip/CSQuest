# 同じ道具として使えるか確かめる

CS2023 の FPL-Types を扱う。型の同一性と受入れ方を比較し、クラス継承以外の共通型の例、事前条件・事後条件を守る振る舞いの置換を扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同値と互換性 | 位置・斥候位置・地図点・文字位置を名前、全項目、必要な項目、派生で比較 | TypeScript構造互換性の説明、既存 recordComparison |
| 継承と共通の型 | 基底クラス、別々に実装したインターフェース、宣言の共有が不要な構造の模型を照合 | C# Language Specification Interfaces/Conversions |
| 振る舞いの置換 | 入力を拒む・受け取って失う・より多い入力を受け、元の条件を守る場合を比較 | Liskov・Wing、既存 bagResult |

記録は読み取り専用の固定模型。実言語の全ルール、可変フィールド・分散、動作の一般的な履歴の証明は評価対象外。袋は空から預け、取り出す一組の操作に限る。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TypeScript Type Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility)
- [C# Language Specification Interfaces](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/interfaces)
- [Liskov・Wing A Behavioral Notion of Subtyping](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
