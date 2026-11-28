# 二つの特徴の寄与と、近くでだけ成り立つ説明を調べた

CS2023 の AI-ML を扱う。手計算の特徴寄与と近傍近似を使い、説明の忠実度と信頼の条件を比べる。

## 検証の根拠

- 与えた価値関数 v(∅)=0,v(A)=2,v(B)=1,v(AB)=5 から寄与A=3,B=2。LIME の近傍は x=1/2/3 で y=2x、x=7 で y=7。教材は実データではなく、近傍での説明の仕組みを評価。

二特徴と固定の近傍。実ライブラリの実装、相関する特徴の一般的扱い、因果や公平の証明、利用者の認知は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lundberg と Lee の SHAP 論文](https://arxiv.org/abs/1705.07874)
- [Ribeiro らの LIME 論文](https://arxiv.org/abs/1602.04938)
