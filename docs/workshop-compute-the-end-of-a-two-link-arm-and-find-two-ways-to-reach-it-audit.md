# 二つの棒をつないだ腕で、先端の位置と角度を確かめよう

CS2023 の SPD-Robot を扱う。小さな腕は同じ場所へ二通りに届き、手前に他の道具があるときは通れる姿勢を選びました。

## 検証の根拠

- 角度から先端の位置を求める。長さ２の最初の棒／右へ２、上は０、長さ１の次の棒／右へ０、上へ１、基準の位置／(0,0)。
- 位置から角度を求める。(2,1)／(0度,90度) と (約53.13度,−90度) の両方で届く、(4,0)／原点から距離４。二つの長さの合計３より遠い、実際に選ぶ／肘の位置、障害物、関節が曲がれる範囲も確認。
- Pythonで２リンク平面の先端を計算し、長さ２・１、角度(0,90)度と(53.130,−90)度の両方が(2,1)になることを照合。距離４は長さの合計３を越える。

平面の２リンクの固定例です。Pythonで２つの角度と(2,1)の一致を確認しました。実機、自由な式の記述や一般の逆運動学、安全な動作は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Modern Robotics: Inverse Kinematics of Open Chains](https://modernrobotics.northwestern.edu/nu-gm-book-resource/inverse-kinematics-of-open-chains/)
