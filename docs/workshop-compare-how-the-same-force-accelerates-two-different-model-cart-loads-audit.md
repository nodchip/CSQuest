# 同じ力でも、荷物で車の動きがどう変わるか確かめよう

CS2023 の SPD-Robot を扱う。工房は載せる荷で車の加速が変わることを確かめました。

## 検証の根拠

- 力と加速度の模型。２kg／力６を質量２で割る、３kg／力６を質量３で割る、この条件／車体を含む全質量。正味の力は一定と設定。
- 凡その模型と実際の動き。床と車輪／摩擦、滑り、段差や向き、荷物と車／車を含めた質量と、使える力、時間／指示してから加速したか、いつ速度を読み取ったか。
- 固定入力をPythonでも照合。正味の力６Nを２kg・３kgに加えた場合の加速度は3m/s²・2m/s²。

正味の力と全質量が固定された１次元の模型です。実機の動作、摩擦の推定や安全性は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
