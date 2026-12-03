# 札と数の通り道をつないで台を直そう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 停止 | 停止後に書込みを許した場合と禁止した場合の変化を有限の模型で比較する。 |
| 通過する場合 | 7から8になり書込み後に停止するまで一枚ずつ追う。 |
| 分岐する場合 | 15から0になり、書込みを飛ばして3を保持するまで追う。 |
| 元の値 | 二つの経路と、命令が変更しない初期の値を照合する。 |

4ビットの短い固定プログラム。任意の命令、制御回路の実機、メモリタイミングや自由設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
