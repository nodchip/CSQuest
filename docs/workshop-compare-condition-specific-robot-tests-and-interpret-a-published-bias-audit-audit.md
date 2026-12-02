# 荷車の見張りを替え、見落としと止まりすぎを調べよう

CS2023 の SPD-SEP/Robotics を扱う。市場は改良を続けながら日陰での制限を保ち、別の装置の調査も使って点検の観点を増やしました。

## 検証の根拠

- 改良の条件別集計。広場の見落とし／２／100から２／100、日陰の見落とし／５／20から１／20、止まる必要がない時／不要な停止は１／50から６／50。
- 公開研究で調べた範囲。対象／画像と言葉を手がかりに、写真付きの箱を仕分ける方式、観測／調べた指示全体では性別の条件で箱を置く率に約10ポイントの差があり、人種の条件でも差が出た、範囲／偏りの監査自体はシミュレーション。公共の場でそのまま使えると示した結果ではない。

荷車の数値は架空です。公開研究では既存の方式を仮想環境で監査しました。実機での再現、住民への影響、機器の安全認証は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hundt et al., Robots Enact Malignant Stereotypes (FAccT 2022), §§3, 4.3](https://facctconference.org/static/pdfs_2022/facct22-3533138.pdf)
- [NIST Artificial Intelligence Risk Management Framework (AI RMF 1.0)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf)

## 操作型での確認

同じ模擬入力に二つの閾値を適用して、条件別の見落としと不要な停止を計算する。学院の架空の帳面は公開研究と市場の試験で検証範囲が異なることを体験するための対応例。[Hundt らの原論文](https://facctconference.org/static/pdfs_2022/facct22-3533138.pdf)
