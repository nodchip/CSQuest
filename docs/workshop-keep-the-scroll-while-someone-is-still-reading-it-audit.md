# 読みかけの巻物を片づける順を決める

CS2023 の PDC-Communication を扱う。

## 検証の根拠

棚と読み手の保持を別々に管理し、棚から外す前に借りた巻物は読み続け、最後に手放すと回収できることを確かめる。目印から保持できる場合とできない場合を操作する。巻物ごとの手放しを数える方法と、棚を外した時に読み進めていた全員が安全な地点へ進むまで待つ模型を比べる。循環検出、アルゴリズムの完全な実装や実測は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 標準C++の固定例 | 直接 | Clang C++20で強い参照2→1の間に値42を読み続け、最後に所有を解放してからweak_ptr::lockが空になることを確認した。 |

C++の一例と固定操作。実際の待機なしアルゴリズム、循環の検出、ハザードポインタ・世代の完全な実装と性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft weak_ptr observers](https://eel.is/c++draft/util.smartptr.weak.obs)
- [Linux RCU overview](https://docs.kernel.org/RCU/whatisRCU.html)
