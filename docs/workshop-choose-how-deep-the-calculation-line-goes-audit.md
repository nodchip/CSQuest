# 机の数を替えて札の仕上がりを測ろう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 段と周期 | 8命令の四段と六段の終了時刻を実際に計算する。 |
| 分岐 | 外れの回数を変え、余分な刻を加えると比較が逆転することを調べる。 |
| 依存する値 | Aの数が揃う刻の前後で、Bと独立なCを始められるか調べる。 |
| 複数の条件 | 資源が一刻だけふさがる条件も加え、二種類の仕事を照合する。 |

待機なしの11刻・13刻と外れ三回後の17刻・25刻、それぞれの実時間をPython Decimalで再確認した。待ちの重複、実機の予測器・キャッシュ、電力や任意の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
