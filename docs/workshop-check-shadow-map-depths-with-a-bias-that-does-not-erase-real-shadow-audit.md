# 光が先に見た面を使って影を選んだ

CS2023 の GIT-Shading を扱う。二段の描画で影を判定し、小さな誤差と、本来の影を保つ条件を比較する。

## 検証の根拠

- 標準深さで値が小さい方が手前。地図 .5、比較点 .5002/.54。バイアス .001 なら境目 .501、.1 なら .6。透過とフィルターは扱わない。

固定の点と深度。実シャドウマップの解像度、投影誤差、斜面バイアス、複雑な透過は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Shading 対応表](coverage-git-shading.md)
