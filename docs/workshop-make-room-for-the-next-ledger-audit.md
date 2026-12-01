# 次の大きな台帳のために、使える空きを作る

CS2023 の OS-Files を扱う。必要な空きの合計だけでなく、連続している長さを量る。区画の単位、連続配置の範囲、空きを表す方法が、読み書きや変更時の費用を変える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 内部外部の断片化と空き | 直接 | 区画の幅を変えて余りを計算する。荷物を一つ移すと、空きの合計は五つのまま、三つ以上つながる。 |
| 空きの管理 | 直接 | ひもの先頭にある棚を使い、返し、同じ棚が再び割り当てられることを確認する。二重に返しても空きは増えない。 |
| 区画幅の比較 | 代替 | 小さな札を三枚しまう場合と大きな台帳を一冊しまう場合で、区画の数と余りを比べる。 |

決められた配置や単純化した管理方式を扱う。実機の空き領域や性能の測定、圧縮、移動中の電源断、任意の設計の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Free-Space Management](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf)
- [Linux ext4 block and inode bitmaps](https://docs.kernel.org/filesystems/ext4/bitmaps.html)
