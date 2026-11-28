# 決めた姿勢のあいだを滑らかな動きでつなごう

CS2023 の GIT-Animation を扱う。決めた姿勢の間に、動き始めと止まる位置が伝わる軌道が入りました。

## 検証の根拠

- t=1/4、2(3t²−2t³)=5/16=.3125、線形1/2。符号の異なる単位回転の成分補間には長さ0の可能性。

指定した補間式と手順を組み立てます。構文を書いたり一般の時間列や３次元曲線をプログラムしたりする力は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [glTF 2.0: Interpolation](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#appendix-c-spline-interpolation)
