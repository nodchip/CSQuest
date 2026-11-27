# 記憶の棚を置き直し、まとめて返す

CS2023 の FPL-Run-Time を扱う。手動の確保と解放、マーク・スイープ、コピーと参照更新、参照計数、リージョンの一括解放を固定の棚で比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 手動の棚 | 大小の空きに長さ2・3・4の要求を照合し、解放の時点を確認 | WG14 N1570 §7.22.3、固定のfirst-fit |
| 回収の移動 | 根から届く箱に印を付け、位置を保つ場合とコピーで詰めて参照を直す場合を比較 | Cornell Memory Management and Garbage Collection、固定の転送位置 |
| 寿命の別管理 | 参照計数の循環と、同じ寿命をまとめるアリーナを比較 | LLVM BumpPtrAllocator、既存の参照計数 |

固定の短い棚と参照グラフで調べる。一般のアロケータ、実VMの時間や並行回収時の競合、メモリ管理コードを自由に書く能力は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Copying Collection](https://www.cs.cornell.edu/courses/cs4120/2018sp/lectures/39gc/lec39-sp18.pdf)
- [LLVM BumpPtrAllocator](https://llvm.org/docs/doxygen/classllvm_1_1BumpPtrAllocatorImpl.html)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
