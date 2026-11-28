# 伝言の前の言葉を記憶しながら読んだ

CS2023 の AI-NLP を扱う。一語ずつ前の記憶を受け、異なる語順と遠い時点への信号を比べる。

## 検証の根拠

- h0=0、h(t)=h(t-1)/2+x(t)。末尾同一で1.5対1、順序交換で1対2。状態間の微分は(1/2)^4=1/16。

単一値の線形模型。自由な系列、実モデルの学習、埋込みとゲート付き方式は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-NLP 対応表](coverage-ai-nlp.md)
