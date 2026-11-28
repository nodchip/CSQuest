# 一回の正解から練習を考え、視覚の判断と比べた

CS2023 の AI-ML を扱う。教育と視覚の応用で、記録、状態やラベル、評価の違いを判定する。

## 検証の根拠

- Corbett・Anderson の実研究を参照。教材の仮定は P(K)=1/4、P(correct|K)=9/10、P(correct|not K)=1/5。正答後は9/(9+6)=3/5。手書きは既存のUCI試験の表現。

架空の学習者の確率で実装を代替。実教育の効果、将来の能力、他の画像作業の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Corbett と Anderson の知識追跡研究](https://doi.org/10.1007/BF01099821)
- [UCI 手書き数字](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
