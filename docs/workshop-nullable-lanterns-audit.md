# 灯があるか確かめてから、油の量を読もう

CS2023 の FPL-Semantics を扱う。

## 検証の根拠

既存の三つの入力とC#の警告・実行例の記録を用い、画面では台を確かめる方法と二人の返事を実際に比較する。以前のC#実測ではSDK 11.0.100で固定の四例を調べ、警告が無くても約束違反の例でNullReferenceExceptionが起きることを確認した。任意のプログラムは分析しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft Nullable static analysis attributes](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/attributes/nullable-analysis)
- [Microsoft Nullable reference types](https://learn.microsoft.com/en-us/dotnet/csharp/nullable-references)
