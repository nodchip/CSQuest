# 本人に聞き、任せる範囲を調整した

CS2023 の AI-Robotics を扱う。支援に本人の選択を残し、目的を確率で扱い、異なる条件の観測で任せる範囲を調整する。

## 検証の根拠

- 既存 `goal-inference`, `social-coach`, `robot-trust` の固定模型を独立照合。赤棚の事後は事前1/2で4/5、事前1/10で4/13。乾き4/4成功、濡れ1/3成功。会話は教材用の架空例。

実利用者の目的、心理的信頼、支援の効果、医療、実システムでの汎化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [人の目的推定に関する研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC7233691/)
- [社会的支援ロボットの設計研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007659/)
