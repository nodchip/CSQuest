# 二つの鐘の揺れを見分けよう

CS2023 の SPD-Interactive を扱う。

## 検証の根拠

- 同じ平均のずれを持つ単音と合成波を標本化し、離散フーリエ変換で片側の振幅を計算する。
- 900Hzを低い標本化速度で記録し、観測時間を延長しても700Hzへの折り返しが残ることと、標本化速度を上げると900Hzになることを比較する。

理想的な合成波の模型。現物の楽器、雑音、窓関数の選択は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
