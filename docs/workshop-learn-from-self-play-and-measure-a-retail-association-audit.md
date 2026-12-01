# 石取りを練習して市の帳面を読もう

CS2023 の AI-ML を扱う。自己対戦からの学習と実取引のパターン発見を比べ、集計の意味と時期別の限界を読む。

## 検証の根拠

- Silver らの自己対戦研究を参照。UCI の Online Retail 原ファイルを、2010-12-08より前と12-08〜12-14で分割。正の数量・数字の取引IDと品ID、同一取引内同品重複除去。品22632/22633は早期619中83/86/49、後期522中4/3/2。支持度49/619と2/522、信頼度49/83と2/4。後期 lift (2/4)/(3/522)=87。

棋譜やゲームを再現せず、自己対戦の実装は扱わない。取引の集計はごく短い期間で、個人の購入や原因の推定は評価しない。

## 操作型での確認

一つか二つ取って最後の石で勝つ盤で、人形同士の40試合から残り石の数と手の評価を更新する。固定した乱数で再現し、練習前後に二通りの固定方針の相手と試す。これは自己対戦の例で、AlphaZeroの探索や機能全体は扱わない。UCI Online Retailの二期間の既存集計を使って、支持度・信頼度・リフトをその場で計算する。組み合わせの強さは因果関係を示さない。[AlphaZero 原論文](https://doi.org/10.1126/science.aar6404) [UCI Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AlphaZero の原論文](https://doi.org/10.1126/science.aar6404)
- [UCI Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail)
