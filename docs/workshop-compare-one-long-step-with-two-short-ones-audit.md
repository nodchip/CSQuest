# 同じ計算を、一刻と二刻に分けて動かす

CS2023 の AR-Organization を扱う。同じ命令の結果を保って、各命令に使う時間と部品の構成を変えられる。刻数と周期、結果の依存、部品の共有の条件を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 違うデータパスの実行 | 直接 | YoWASP Yosysの時系列SATで、初期6の一刻型は5刻で終了、二刻型は10刻で終了、両方の作業値と出力9。初期13で分岐し両方0、二刻型は8刻で終了。 |
| 周期と部品の比較 | 代替 | 仮定された周期に対する時間、途中の値の置き場所、処理を重ねると増える条件を選択。 |

4ビットの短い固定プログラムと仮定した周期。実機のタイミング、例外、命令やデータの全範囲、汎用パイプライン・自由設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
