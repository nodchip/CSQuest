# 扉から届いた札で隠れた印を探そう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 単独の質問 | 各位置の内積の偶奇を計算して、四手がかりを読む。 |
| 位相問い合わせ | 四ビットで振幅を構成し、Walsh–Hadamard変換の前後も表示。 |
| Simon | 既存のsimonCandidatesで同じ条件、独立な条件を追加し、二扉の候補を得る。 |

固定オラクルを使用。一般の関数実装、実機のエラーとサンプル効率、規模の評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Bernstein and Vazirani](https://epubs.siam.org/doi/pdf/10.1137/S0097539796300921)
- [Simon](https://epubs.siam.org/doi/abs/10.1137/S0097539796298637)
