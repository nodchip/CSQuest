# 主成分と予測器の検証

CS2023 の `MSF-Statistics` の KA Core 学習成果 5.b、6.a、6.b、6.d、6.e（原典の印刷ページ 190–191）を、冒険で既に遊べる三つの依頼に照合した。

| 学習成果 | 対応する場面と判定 |
|---|---|
| 5.b 主成分分析の幾何学的解釈 | [光の絵を少ない数字で残す](garden-compress-patterns-audit.md) で、平均を引いた三点を第一軸、45度の方向、第二軸へ直交射影する。残差の二乗和は順に 0、9、18。元の点を最もよく表す直線を選ぶ。 |
| 6.a 次元削減への適用 | 同じ依頼で、元の二つの特徴を一つの成分で表し、平均を足して再構成する。12マスの絵８枚でも、画像ごとの数を少ない係数に置き換える。 |
| 6.b 圧縮と再構成 | 共通の絵の平均と模様は別に残す。係数を１、２、３個残したときの各絵の二乗誤差は 5、1、0。誤差１以下という条件では二つを選ぶ。 |
| 6.d 過学習 | [手本に合いすぎる予測を調べる](observatory-learning-curves-audit.md) で、１近傍は訓練の誤差が 0、別の測定では 0.25。比較した直線は訓練で 0.175、別の測定では 0.075。アヤメの固定分割でも訓練と検証の差を調べ、対処を選ぶ。 |
| 6.e 交差検証 | [記録を入れ替えて鑑定法を選ぶ](observatory-model-search-audit.md) で、二種類100件のうち20件を最終テスト用に取り置く。残る80件で４分割を作り、どの組も検証を一度だけ担当する。検証の得点で設定を選んで固定し、取り置いた20件で調べる。 |

主成分では固定データに対する射影の比較と再構成を評価し、任意のデータでの成分の導出や実ファイルの容量は評価しない。交差検証では既知の記録での分割、候補の順位と手順を評価し、別の地域や日付の未知データへの一般化や自由な設計は評価範囲外。

幅 213・390・1200 px の Edge で、三つの依頼の操作、誤答、保存・再開、達成と専用の結末を再確認した。

- [庭園の圧縮テスト](../tests/garden-compress-patterns.test.js) [ブラウザーの検証](../scripts/garden-compress-patterns.playwright.js)
- [学習曲線のテスト](../tests/observatory-learning-curves.test.js) [ブラウザーの検証](../scripts/observatory-learning-curves.playwright.js)
- [モデル選択のテスト](../tests/observatory-model-search.test.js) [ブラウザーの検証](../scripts/observatory-model-search.playwright.js)
- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
