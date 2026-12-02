# 四台分の道具を棚に収める

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

札が使う64または256に、道具の24を足して一つ分の88または280を求める。四台の構成を変えて1,000幅の棚に入るか確かめる。棚が同じでも、二番目の荷の到着時刻で待ちが変わることを比較する。固定の環境と関数の模型で、呼出し全体や最適化で変わる値、実運用での性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| コンパイラの出力で照合 | 直接 | Clang x64 Windowsの -O0 -fstack-usage。配列64と256バイトの二関数それぞれについて、局所のスタックの値は88と280、両方がstatic。四つの280は1120。全実行の上限ではない。 |

二つの固定関数と一つのアーキテクチャ・最適化条件。再帰を含む呼出し全体、他の処理系、静的解析器の実装、正しさ全般、待ちや電力量の実測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang command-line reference](https://clang.llvm.org/docs/ClangCommandLineReference.html#cmdoption-clang-fstack-usage)
