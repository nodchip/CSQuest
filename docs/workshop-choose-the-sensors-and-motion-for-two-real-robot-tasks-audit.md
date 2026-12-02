# 地面と空を進む見回りの道具を試そう

CS2023 の AI-Robotics を扱う。二つの実ロボットの能力・処理・限界を比較し、三つの観測目的に測り方を割り当てる。

## 検証の根拠

- NASA の比較では Perseverance が走行中の左右画像から三次元地図と経路を更新。Astrobee の実機はカメラ・慣性計測装置、空気を送るファン、手すりを把持する腕を使う。第三場面は架空の機器選択。

提示した資料と固定候補で区別する。全機能の自由な列挙、実機操作、具体的な測距性能、安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NASA Perseverance の自律走行](https://science.nasa.gov/resource/how-perseverance-drives-on-mars/)
- [NASA Astrobee](https://www.nasa.gov/ames/astrobee/)
- [NASA AstroLoc 実機の位置推定研究](https://ntrs.nasa.gov/api/citations/20220002537/downloads/icra_2022_final_paper.pdf)

## ???????

障害物がある道で停止して観測する場合と進みながら観測する場合の手順数を比べる。浮かぶ機械の観測、移動、把持を別々に試し、部品が返す手掛かりを確かめる。

- [NASA の走行方式の比較](https://science.nasa.gov/resource/how-perseverance-drives-on-mars/)
- [NASA の Astrobee の解説](https://www.nasa.gov/ames/astrobee/)
