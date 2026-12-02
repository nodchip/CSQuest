# 帳面と完了の札を順に渡そう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

既存の逐次一貫のインターリーブを実行し、担当ごとの順を守る場合に二人とも0を読む順がないことを確認する。書込みと受渡しの順を操作し、早すぎる合図・合図だけの確認から数を保証できないことを比べる。作業台の表示は既存の Clang 出力をもとにした模型で、任意の最適化、実機の弱いメモリ動作や未定義動作は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GCC atomic builtins](https://gcc.gnu.org/onlinedocs/gcc/_005f_005fatomic-Builtins.html)
- [Rust Ordering](https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html)
- [C11 N1570 §5.1.2.4](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
