# 同じ部品が届くように、選んだ版を書き残そう

CS2023 の SE-Tools を扱う。

## 検証の根拠

限定した版の集合で範囲の絞り込みを計算し、どの版を固定したかと照合する。両工房の入力を揃える試行を行う。一般のSemVer範囲解決、すべての間接依存や実案件への適用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html)
- [npm: npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci)
