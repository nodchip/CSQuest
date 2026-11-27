# 読み直さなくても同じ値か確かめる

CS2023 の FPL-Analysis を扱う。呼出しの効果が分からない版と書かないことが分かる版を実際のLLVMで比べる。読取りを変換した場合の具体的な値と、保つべき動作を検査する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 効果の違い | 読むだけなら差0、同じ場所へ9を書くと差6。読み直しを消すと後者を誤る | 固定の二例を実行 |
| LLVM の変換 | 効果不明は二つの読みを残す。memory(read)は差を0とし、呼出しは残る | opt early-cse,instcombine の実際の出力 |
| 利用の条件 | 変更の可能性が残る場合は読取りを保つ。呼出しの削除とは別 | 修正後の中間表現と出力の判定 |

一つの場所を読む固定例。データ競合、volatile、例外の全規則、自由な最適化の証明やコンパイラ実装を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Alias Analysis and Mod/Ref](https://llvm.org/docs/AliasAnalysis.html)
- [LLVM Language Reference Memory Effects](https://llvm.org/docs/LangRef.html#function-attributes)
