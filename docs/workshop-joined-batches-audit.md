# 西と東の区画の広さを合わせよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

二人分の計算を別々に進め、両方の受取り後に合流する。区画が重なった場合の誤りを実際に集計し、二要素ずつの処理と余りの扱い、足す順と引く順を既存の計算と照合する。既存の実スレッド例と対応する固定範囲のモデルであり、実機の性能や一般の演算の並列性は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Deterministic Parallel Java specification](https://dpj.cs.illinois.edu/DPJ/Download_files/DPJSpecification.html)
- [Rust scoped threads](https://doc.rust-lang.org/std/thread/fn.scope.html)
