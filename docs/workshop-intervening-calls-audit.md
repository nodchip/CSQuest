# 書き換えのあとで帳面を読み直そう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

読み直した差と控えの差を実行して比較し、書く範囲の保証から手順の置換を選ぶ。読みの置換と呼出しの削除を分けるため、呼出しの結果として別途受け取る報告をモデル化する。実際の LLVM 出力での比較は既存の記録を参照。並行実行や例外の全規則、任意の最適化の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Alias Analysis and Mod/Ref](https://llvm.org/docs/AliasAnalysis.html)
- [LLVM Language Reference Memory Effects](https://llvm.org/docs/LangRef.html#function-attributes)
