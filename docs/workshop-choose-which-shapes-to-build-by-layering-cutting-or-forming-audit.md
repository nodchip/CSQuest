# 品物の形に合う作り方を探そう

CS2023 の GIT-Physical を扱う。工房は三つの品に合う作り方を選び、作り始める前に形の制約を確かめました。

## 検証の根拠

- 複雑な飾り台、上から加工できる溝、薄い透明な覆いの三例。層と支え、工具半径と固定、引っかかりと薄さを照合。

方式と形の条件を選ぶ固定例です。実機を操作し、安全範囲や材料の性質を求めたり、製造品質を評価したりしません。

## 操作型での確認

飾り台の断面で足場のないセルを3か所から2か所に変え、閉じた空間の支え6か所はどちらの向きでも断面内から取り出せないことを確認する。横に口を開けると外から到達できる。溝の幅3 mmには半径2 mmの刃は入らず、半径1 mmの刃で切れるが四隅に約0.86 mm²が残る。板の成形は断面の長さの比から平均の厚さを概算し、引き抜く向きに張り出した型では抜けないことを判定する。実材料の局所的な薄さや、実機の積層・切削・成形の品質は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST: What is Additive Manufacturing?](https://www.nist.gov/additive-manufacturing/what-additive-manufacturing)
- [UC Davis: Vacuum Forming](https://techfoundry.ucdavis.edu/vacuum-forming)
