# 荷物の列をつなぎ、逆順と集め方を決める

CS2023 の FPL-Logic を扱う。開いた列の連結と、先頭に加えて逆順を作る再帰を試す。利用者定義の項を使い、答えの全件、組別の重複、集合を見分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 差分リスト | 開いた部分同士をつないで [灯り, 油, 葦]。閉じる操作と区別 | SWI-Prolog で末尾を共有した節を実行 |
| 逆順 | 追加の列を引数で渡し、基本と再帰を選ぶ。通常、空、重複を試す | SWI-Prolog 10.1.21、ゲームの列の固定実行 |
| 複合項と収集 | 場所・種類の項から重複を含む全件、場所別、種類だけの集合、解なしの違いを検査 | SWI-Prolog findall/3・bagof/3・setof/3。表示する日本語の原子について収集順を照合 |

既定の差分リストと一般的な反転規則の有限例。自由な Prolog コード、循環項、任意のアルゴリズムの実装、実メモリや時間の測定は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Carnegie Mellon Difference Lists](https://www.cs.cmu.edu/afs/cs/Web/People/fp/courses/lp/lectures/11-diff.pdf)
- [SWI-Prolog Finding all Solutions](https://www.swi-prolog.org/pldoc/man?section=allsolutions)
