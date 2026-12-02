# 数を足す仕事を次の机に渡そう

CS2023 の FPL-Systems を扱う。

## 検証の根拠

同じ和を反復・通常の再帰・枠を再利用する末尾呼出しで計算する。通常の再帰の呼出し・復帰を一手ずつ追い、末尾呼出しと区別する。写しと同じ記録への更新を行い、呼出し側で元の値と返り値を比べる。末尾呼出しの再利用は既存の Clang x86-64 の例に対応し、すべての処理系の最適化や呼出し規約の実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang musttail](https://clang.llvm.org/docs/AttributeReference.html#musttail)
- [LLVM IR call](https://llvm.org/docs/LangRef.html#call-instruction)
