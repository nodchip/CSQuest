# 作業の呼出しを重ね、別の箱で数える

CS2023 の FPL-Systems を扱う。固定の抽象機械の命令を実行し、再帰の枠と箱を別々に扱う。三つの呼出しを戻した後に大域を介してヒープを読み、局所データの復帰時の寿命を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 四つの領域 | コードの指示、大域の箱参照、局所の枠、別のヒープを区別 | 既存 runtime-regions の命令と状態をテーマ別に再利用 |
| 再帰と復帰 | 2、1、0で呼び、0、1、2で戻る。ヒープ値2 | Clang -O0 の C プログラムで呼出し・復帰ログを確認 |
| 寿命 | 全ての枠を外しても箱が残る。手動で解放した後に参照を外す | 同じ C の固定例。解放後に実メモリを参照せず、模型で無効を区別 |

固定の命令と三つの再帰枠。全てのコンパイラの内部表現や、自由な抽象機械の実装、解放済みの実メモリ、一般の制御フローの証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Memory Layout](https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/mem.html)
- [C11 draft N1570 Storage Durations](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
