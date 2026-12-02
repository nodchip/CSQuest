# 同じ棚を選んだ三枚の札を見つける

CS2023 の AL-Foundational を扱う。

## 検証の根拠

札1、6、11を同じ棚で束ねる場合と、空きまで順に探して置く場合を比較する。削除された枠を未使用扱いにした場合と削除印を残した場合の探索順を記録する。7枠に拡張したとき、旧位置のままでは見つからず、余りから再配置すると11を棚4で見つける。固定の小さい棚であり、平均計算量や実装一般は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 五枠と七枠の照合 | 代替 | Pythonの固定例で1/6/11を1/2/3へ置き、位置2に削除印を入れても11を1/2/3で取得した。現在の札を容量7へ移して1と11は1/4、6は不在。 |

固定の余りと線形探索の例。特定の実言語のHashMap、平均計算量の証明、衝突が集中する実際の入力、自由な実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Dictionary of Algorithms and Data Structures Hash table](https://xlinux.nist.gov/dads/HTML/hashtab.html)
- [Open Data Structures Hash Tables](https://opendatastructures.org/ods-java/5_Hash_Tables.html)
