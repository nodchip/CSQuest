# 試した結果と、実行せずに見つけた問題を比べる

CS2023 の FPL-Analysis を扱う。ソースの条件を調べる検査器とLLVMの解析を目的で選ぶ。静的診断、修正の前後の同じ実行試験、確認した性質の範囲を照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ツールと入力 | Clangで0除算の経路。LLVM optで mem2reg と aa-eval の出力 | ローカルの Clang Static Analyzer と LLVM opt を実行 |
| 診断と修正 | 0を除かなければ警告1、修正後0。正常例n=2・−1は両版で同じ結果 | n=0の呼び出しを含むCを静的解析し、実行時は正常な二例のみ照合 |
| 部分検証 | 警告と経路から、調べた性質と未調査の性質を選ぶ | 固定の選択による評価、任意のプログラムの証明は扱わない |

一つの性質を扱う小さなコード。任意の言語、プログラム全体の正しさ、一般のツールの健全性・完全性や自由な修正は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Static Analyzer](https://clang.llvm.org/docs/ClangStaticAnalyzer.html)
- [LLVM Passes](https://llvm.org/docs/Passes.html)
