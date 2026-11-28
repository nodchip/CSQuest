# 同じ場所に当たる札も、削除の後に探せました

CS2023 の AL-Foundational を扱う。衝突を保ったまま検索し、削除と容量の変更後も札を見つけた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 五枠と七枠の照合 | 代替 | Pythonの固定例で1/6/11を1/2/3へ置き、位置2に削除印を入れても11を1/2/3で取得した。現在の札を容量7へ移して1と11は1/4、6は不在。 |

固定の余りと線形探索の例。特定の実言語のHashMap、平均計算量の証明、衝突が集中する実際の入力、自由な実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Dictionary of Algorithms and Data Structures Hash table](https://xlinux.nist.gov/dads/HTML/hashtab.html)
- [Open Data Structures Hash Tables](https://opendatastructures.org/ods-java/5_Hash_Tables.html)
