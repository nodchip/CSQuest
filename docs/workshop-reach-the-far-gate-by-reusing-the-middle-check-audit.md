# 峠を中継して東へ行けると確かめられました

CS2023 の AL-Complexity を扱う。中継で分ける領域の節約と、決定性の構成数で時間に上限をつける議論を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 領域を再利用する到達判定 | 固定例と一般構成の要点 | 歩数上限2^kの判定は各中継候補で2^(k−1)ずつを調べ、長さ0も許して短い経路を含める。M構成の最短到達経路はM−1辺以下。s(n) ≥ log n なら、各段の構成と管理情報にO(s)を使い深さO(s)でNSPACE(s) ⊆ DSPACE(s²)。決定性で停止する多項式領域の判定機械の遷移数は構成総数を超えない。 |

小さい道と構成表による選択式の代替。定理の形式証明、未知の機械からの構成作成、PSPACEとEXPの厳密な分離は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [Savitch の原論文](https://doi.org/10.1016/S0022-0000(70)80006-X)
- [MIT の講義資料](https://live.ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/88f789664d3236a64481714fc911d119_MIT18_404f20_lec18.pdf)
