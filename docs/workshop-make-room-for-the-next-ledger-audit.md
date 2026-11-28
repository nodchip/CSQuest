# 次の大きな台帳のために、使える空きを作る

CS2023 の OS-Files を扱う。必要な空きの合計だけでなく、連続している長さを量る。区画の単位、連続配置の範囲、空きを表す方法が、読み書きや変更時の費用を変える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 内部外部の断片化と空き | 直接 | 10 KiBに4 KiBを三つ割り当てると2 KiBが余る。既存模型で空き5の配列と区画1の解放後を比較。 |
| 配置と管理方式 | 代替 | 読み取り方、サイズ、伸び方に応じ、複数の配置と空き管理の費用、再配置で必要な更新を選ぶ。 |

決められた配置や単純化した管理方式を扱う。実機の空き領域や性能の測定、圧縮、移動中の電源断、任意の設計の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Free-Space Management](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf)
- [Linux ext4 block and inode bitmaps](https://docs.kernel.org/filesystems/ext4/bitmaps.html)
