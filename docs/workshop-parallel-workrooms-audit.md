# 作業台を分けて数を集めよう

CS2023 の FPL-Constructs を扱う。

## 検証の根拠

各台を別々に動かし、部分和の受渡しに失敗する例と成功する例を試す。8部分を加算して、回数と依存の段数を数える。台の数・総仕事量を変える模型では分配と集約の費用を含め、実際の性能測定とは分ける。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rayon Parallel Iterators](https://docs.rs/rayon/latest/rayon/iter/index.html)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [MPI Forum](https://www.mpi-forum.org/docs/)
