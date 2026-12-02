# 結晶を裏返して霧の重なりを見よう

CS2023 の GIT-Visualization を扱う。密度から描画する値を決め、視線上で実際の割合を計算し、サンプルの間隔による見逃しを判断する。

## 検証の根拠

- ２点のα=0.5で、手前重み0.5、奥(1−.5)×.5=.25、背景(1−.5)²=.25。逆方向で赤青だけが入れ替わる。固定の透過で、間隔を変える場合は不透明度の補正も考える。

二点、単一の視線、照明なし。実データの補間、照明、一般の転送関数、間隔の不透明度補正の実装は評価しない。

## 操作型での確認

二色の層に不透明度を設定し、手前から残った透過率を掛けて、赤・青・背景の寄与を算出する。図は色チャンネルをゲーム内で単純に混ぜた概念図。光の散乱や実物の色空間の再現は扱わない。幅0.10の層を0.5刻みと0.2刻みで調べ、当たる点と処理数の変化を数える。[Compositing Digital Images](https://keithp.com/~keithp/porterduff/p253-porter.pdf)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Visualization 対応表](coverage-git-visualization.md)
