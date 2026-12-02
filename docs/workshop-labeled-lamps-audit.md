# 灯りに貼った札と実際の道具を見分ける

CS2023 の FPL-OOP を扱う。

## 検証の根拠

C# の一つの継承階層を、同じ灯りと付け替えられる札で表す。札による操作の可否、仮想呼出しと名前の隠蔽、各灯りの明るさと共有する台数を、実行後の返事から比較する。任意の型変換、動的束縛、汎用型の静的フィールドは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C# 言語仕様 Classes](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/classes)
- [C# 言語仕様 Expressions](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/expressions)
