# AIの使用回数と、電気や排出の範囲を調べた

CS2023 の AI-SEP を扱う。公表済みの消費電力の条件を読み、利用の総量と排出を試算し、別に測る範囲を区別する。

## 検証の根拠

- Luccioni らの Table 1 の1,000件推論の平均、文章分類0.002 kWh、画像生成2.907 kWh。１万回と0.4 kg CO₂e/kWhは教材の仮定。29.07 kWh、11.628 kg CO₂e。

論文の固定表と架空の原単位。個々のモデルの排出計測、学習・機器・水の実際の費用、自由な環境評価は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Luccioni らの推論エネルギーの研究](https://arxiv.org/html/2311.16863)
