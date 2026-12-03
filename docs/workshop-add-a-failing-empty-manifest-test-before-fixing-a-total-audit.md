# 荷物表が空なら、合計を0と伝えよう

CS2023 の SE-Construction を扱う。

## 検証の根拠

空と[3,4]の値を事前に決め、古い実装・修正・整理の順に通過件数を計算する。元のNode.jsの実験でも1、2、2件通過した。コードやテストの自由作成と、全入力の証明は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js: Test runner](https://nodejs.org/api/test.html)
