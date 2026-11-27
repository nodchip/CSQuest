# 前の作業台へ戻らずに、次へ合計を渡す

CS2023 の FPL-Systems を扱う。和をつくる反復・普通の再帰・末尾呼出しを比べて、機械命令の call と jump を照合する。値渡しと参照先への更新を呼出しの実行・復帰から区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 処理の形と値 | 0〜4で三方式の結果を照合。4なら10、通常の再帰の枠は入口と0を含め5 | Cの三実装と固定の枠模型 |
| 機械命令 | Clang -O0、通常は callq normal、musttail は jmp tail | コンパイルした実際の x86-64 命令 |
| 引数 | 値のコピーでは5が残る。Cでポインター値を渡して参照先へ書くと7。両方の結果は7 | C の実行例と[引数の渡し方の他の比較](workshop-passing-lanterns-audit.md) |

固定の和と Clang の一つのターゲット。任意の言語の末尾最適化、スタックの実バイト数、全ての呼出し規約や引数機構の実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang musttail](https://clang.llvm.org/docs/AttributeReference.html#musttail)
- [LLVM IR call](https://llvm.org/docs/LangRef.html#call-instruction)
