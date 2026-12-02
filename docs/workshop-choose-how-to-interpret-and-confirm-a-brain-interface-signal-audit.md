# 二枚の鏡で、旅人が選びたい札を確かめよう

CS2023 の GIT-Interaction を扱う。工房は推定を確かめられる札を用意し、曖昧なときも本人が選べるようにしました。

## 検証の根拠

- 合成の信頼度２例、観測と操作意図は別。信号の種類と入力を保留する場合、保存範囲を選ぶ。

公開された研究方式の概念と合成した入力の例です。計測機器や体への処置の作業、臨床での適用、誰かの脳活動の収集は扱いません。

## 操作型での確認

光の揺れを加えた値から、二枚の鏡で観測結果がどう違うかをモデル化した。20点差を境に候補の有無を計算し、本人の確認や一覧での代替と、札名だけの記帳を試す。値と閾値には教材用の設定を使う。神経活動の計測・推定は実機での評価が必要。実際の頭皮脳波に混ざり得る成分は[頭皮脳波のアーティファクト除去の研究](https://pubmed.ncbi.nlm.nih.gov/26863159/)および[観測方式を同時に比較した研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC13584699/)を参照。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Wolpaw and McFarland: Control of a two-dimensional movement signal by a noninvasive brain–computer interface](https://doi.org/10.1073/pnas.0403504101)
- [Hochberg et al.: Neuronal ensemble control of prosthetic devices](https://doi.org/10.1038/nature04970)
