# 光を読む時と操作する時を分けられました

CS2023 の AR-Quantum を扱う。光を合わせ直す可逆操作と、結果を読んで状態を更新する操作を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 状態・発展・測定を照合 | 直接 | Pythonで振幅の二乗和、Hの再適用、全体の位相でH後の確率が変わらないことを確認した。直接のHで約99%と1%、0へ射影後のHで各50%。 |
| 三つの規則を使い分ける | 代替 | 入力と操作の条件を選び、正規化、ユニタリー発展、条件付き測定を区別する。 |

理想化した純粋状態の有限例。混合状態、一般化測定、開放系の時間発展、一般の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Single Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)
