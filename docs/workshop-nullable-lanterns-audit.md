# 空の灯りを読まないよう約束を添える

CS2023 の FPL-Semantics を扱う。実際のC#で、null状態の静的解析、条件を伝える注釈、約束を実装が破った場合の挙動を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分岐の状態 | 無確認・明示した分岐・注釈なしの関数・条件注釈の4例。CS8602の有無を検査 | Microsoft Nullable static analysis、実際のcsc |
| 注釈の制約 | nullを受け取りtrueを返せば注釈と矛盾する。確認版も常にtrueの版も、この用例のコンパイルに警告は出なかった | SDK 11.0.100 のcscで警告をエラーにして個別に確認 |
| 実行した結果 | 空の引数で、確認版は0を返し、条件を守らない版はNullReferenceException。教材でも三つの値を比較 | C# 二つの固定実行例、ゲームの独立した模型 |

C#のnull状態と一つの条件注釈を扱う。コンパイラの結果は照合に使った版と固定の用例を記録した。任意の注釈を設計すること、他の静的解析器や別言語、正しさの一般証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft Nullable static analysis attributes](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/attributes/nullable-analysis)
- [Microsoft Nullable reference types](https://learn.microsoft.com/en-us/dotnet/csharp/nullable-references)
