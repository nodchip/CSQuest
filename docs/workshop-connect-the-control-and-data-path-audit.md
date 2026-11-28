# 制御器と値の通り道をつなぎ、一台の計算機を動かす

CS2023 の AR-Organization を扱う。命令表、PC、制御器、演算部、記憶をつなぎ、違う入力で次に読む位置と結果の書き込み先を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 統合して動かす | 直接 | YoWASP Yosysの固定4ビットRTLを時系列SATで検証。入力7からPC3で記憶書込みを出し最終8、入力15はPC5へ分岐し記憶1を3に保持。両方で入力記憶を保持。 |
| プロセッサーの設計判断 | 代替 | 各部品をつなぐ経路、信号、次のPC、状態を変える範囲を選択して二通りを比較。 |

小さな固定命令ROMと4ビットの回路。一般のプロセッサ設計、パイプライン、実物への合成配置、自由な記述・設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
