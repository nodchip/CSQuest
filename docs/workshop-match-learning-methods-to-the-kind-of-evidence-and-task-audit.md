# 荷の知らせと数字札を調べよう

CS2023 の AI-ML を扱う。分野と条件に合わせて五手法を使い分け、実試験で単純な比較手法の意味を読む。

## 検証の根拠

- 言語、期限判断、関連した観測は架空の題材、手書きの89と90は感覚単元の実UCI試験で再現。固定条件でそれぞれに向く手法を比較し、万能な順位は定めない。

固定事例の比較であり、全手法を自由に実装し性能を比較する試験ではない。分野全体の優劣は評価しない。

## 操作型での確認

仕分けの分岐と遅れの確率を荷札の条件から計算する。雨の例では事前確率50%、雨なら濡れの確率80%、雨でなくても20%と仮定し、写しの出所の扱いで80%と94.12%を比較する。数字はUCI Optical Recognition of Handwritten Digitsの学習・評価用ファイルを分け、同じ評価用の90枚（3・5・8を各30枚）を、既存の小型CNN（89枚正解）と学習用各100枚から選ぶ最近傍法（90枚正解）で再計算する。比較は三種類の小標本に限る。[UCI Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 光学手書き数字データ](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
