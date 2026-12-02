# 島の絵を見回し、旗を横から見よう

CS2023 の GIT-Immersion を扱う。展示係は一か所で見回す映像と、柱の裏まで回り込める模型を置き分けました。

## 検証の根拠

- 幅720、方位+90°の列は540。±180°は継ぎ目。時間のコマと観察方位は別の入力。

横方向の整数の固定例です。360動画の継ぎ目処理、魚眼の校正、実機での表示や自由視点合成は評価しません。

## 操作型での確認

方位角を横720画素の列に折り返し、角度と時刻を別々に選ぶ。二つの旗には既存の透視投影を使い、固定位置の帯と視点が左右へ動く模型で見かけの間隔を計算する。二枚の絵と深度の例では既存の再投影で中央の列を復元し、入力にない場所を未確定として出す。実写映像や実データでの深度推定は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [McMillan and Bishop: Plenoptic Modeling](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/mcmillan95.pdf)
