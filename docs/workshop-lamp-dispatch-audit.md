# 灯りの札から点検帳を選ぶ

同じ灯りの札だけを替えると手順の候補が変わることと、同じ札を掛けたまま灯りを替えて発動する合図が変わることを別に試す。数の例では引数ごとの変換の要否から優先される候補を求め、優劣が付き切らない組は曖昧と表示する。C# の例と用語は達成後の解説で照合する。

CS2023 の FPL-Types を扱う。型変数による再利用、上位型での利用、同名候補の選び方、暗黙の型変換を区別し、静的オーバーロードと実行時の仮想メソッドを比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 基底型と派生型 | MoonLamp を Lamp で受け取っても同じ対象を参照。Signal で派生の実装を選ぶ | C# 仕様 Classes/Conversions |
| 静的な候補選び | Inspect の引数、Quantity の型、OnlyWide の変換、曖昧な Pick | C# 仕様 Expressions。ローカルの .NET SDK 11.0.100 で出力8行と、曖昧な呼出し CS0121、派生への暗黙代入 CS0266 を照合 |
| 多相性の仕組み | 共通の型変数、上位型、同名の候補、変換を四分類 | Cornell の多相性の講義、既存 overloadResult |

固定した C# の宣言と呼出しの判定を評価する。拡張メソッド、dynamic、多重メソッド、言語ごとの候補選びの全規則、自由な議論やコードの記述は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C# Language Specification Classes](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/classes)
- [C# Language Specification Expressions](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/expressions)
- [C# Language Specification Conversions](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/conversions)
- [Cornell CS 4110 Lecture 24](https://www.cs.cornell.edu/courses/cs4110/2021fa/lectures/lecture24.pdf)
