# 使っている記録を保ち、読み終えてから回収できました

CS2023 の PDC-Communication を扱う。記録を外した後も所有する読み手を保ち、最後に使えなくなる条件を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 標準C++の固定例 | 直接 | Clang C++20で強い参照2→1の間に値42を読み続け、最後に所有を解放してからweak_ptr::lockが空になることを確認した。 |

C++の一例と固定操作。実際の待機なしアルゴリズム、循環の検出、ハザードポインタ・世代の完全な実装と性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft weak_ptr observers](https://eel.is/c++draft/util.smartptr.weak.obs)
- [Linux RCU overview](https://docs.kernel.org/RCU/whatisRCU.html)
