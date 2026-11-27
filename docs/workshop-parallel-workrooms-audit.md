# いくつもの作業台から答えを集める

CS2023 の FPL-Constructs を扱う。仕事を分け、同じ答えになるまとめ方を選ぼう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有メモリー | Rustの2スレッドで二乗和204 | 実際のRayonの並列イテレーターと逐次計算 |
| メッセージ | 別々のプロセスから30と174、全体204 | Node.js の IPC |
| 規模 | 8部分を順に足すと7段、木でまとめると3段。合計7回 | 固定模型で、実行時間の測定とは区別 |

実際の比較は小さなローカルの入力。大規模クラスター、MPIやOpenMPの実装や性能測定、自由な並列実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rayon Parallel Iterators](https://docs.rs/rayon/latest/rayon/iter/index.html)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [MPI Forum](https://www.mpi-forum.org/docs/)
