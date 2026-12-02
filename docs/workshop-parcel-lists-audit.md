# 荷札をつないで荷ほどきの順を作ろう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

末尾を閉じる前後で列がつながるか確認し、札を一枚ずつ移して前と後ろに置く違いを比べる。空の列と重複を含む列を既存の反転の実装で試す。荷物の項を全件・場所別・種類別で収集し、対象が空の場合も観察する。有限の固定例で、任意の Prolog コードや循環項、実メモリ量と実行時間の計測は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Carnegie Mellon Difference Lists](https://www.cs.cmu.edu/afs/cs/Web/People/fp/courses/lp/lectures/11-diff.pdf)
- [SWI-Prolog Finding all Solutions](https://www.swi-prolog.org/pldoc/man?section=allsolutions)
