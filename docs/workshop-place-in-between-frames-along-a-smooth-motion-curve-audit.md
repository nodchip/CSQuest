# 決めた姿勢のあいだを滑らかな動きでつなごう

CS2023 の GIT-Animation を扱う。決めた姿勢の間に、動き始めと止まる位置が伝わる軌道が入りました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| t | = | 1 | / | 4 | 、 | 2 | ( | 3 | t | ² | − | 2 | t | ³ | ) | = | 5 | / | 1 | 6 | = | . | 3 | 1 | 2 | 5 | 、 | 線 | 形 | 1 | / | 2 | 。 | 符 | 号 | の | 異 | な | る | 単 | 位 | 回 | 転 | の | 成 | 分 | 補 | 間 | に | は | 長 | さ | 0 | の | 可 | 能 | 性 | 。 |

指定した補間式と手順を組み立てます。構文を書いたり一般の時間列や３次元曲線をプログラムしたりする力は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [glTF 2.0: Interpolation](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#appendix-c-spline-interpolation)
