# 一枚の札を探す時間を、まとめて測ろう

CS2023 の SE-Validation を扱う。

## 検証の根拠

進めるための比較は同じ作業の時間に対する表示時計の補正を再現する。任意の実測では1枚と2,048枚の検索を各5回試し、準備を含めるかを切り替え、中央値とその一回あたりの値を表示する。個別検索の最悪時間や、別の端末の分解能は推定しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: High Resolution Time](https://www.w3.org/TR/hr-time/)
