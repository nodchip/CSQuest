# 灯りに貼った札と実際の道具を見分ける

CS2023 の FPL-OOP を扱う。C#で、式の宣言型によるメンバー選択、実際の型で決まる仮想メソッド、型と個体のフィールドを確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 見えるメンバー | Tool の式では Lamp にだけある Adjust は CS1061。Lamp にキャストした式から呼べる | C# .NET SDK 11.0.100 のコンパイルと実行 |
| 仮想と隠蔽 | Display → Lamp、Stamp → Tool stamp、キャスト後の Stamp → Lamp stamp | C# 実行結果と固定模型の照合 |
| 型と個体のフィールド | a と b はそれぞれ3、4、型で共有する Count は2。a.Count はCS0176 | C# 実行値とコンパイル診断を確認 |

単一の継承階層を使った C# 固定例。任意の仮想呼出し・型変換の検証、dynamic による束縛、汎用型の静的フィールドは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C# 言語仕様 Classes](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/classes)
- [C# 言語仕様 Expressions](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/expressions)
