# 二十一枚の札を二つの約数で並べられました

CS2023 の AR-Quantum を扱う。周期を調べる量子部分を選び、後は通常の計算で約数を見つけた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 量子の部分の分布を照合 | 直接 | ゲームが512位置から底2・4の余りと合流確率を計算し、別実装のPythonでN=21について分布の総和1と各山の位置、周期6・3を照合した。 |
| プログラムを組む代替体験 | 代替 | 部品の並び、測定結果の解釈、周期候補の検査、古典の因数の検証を選択する。 |

21と底2・4の固定教材。自由なプログラム、一般の量子回路構成、実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Shor Original Paper](https://arxiv.org/abs/quant-ph/9508027)
- [IBM Quantum Shor Algorithm](https://quantum.cloud.ibm.com/docs/en/tutorials/shors-algorithm)
