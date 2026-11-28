# 計算を分ける段数で、待ち時間が変わる

CS2023 の AR-Organization を扱う。段数、周期、ハザードによる待機や取り消しを組み合わせて、命令の処理がどの程度重なるかを判断する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 段数・周期・予測外れ | 直接 | Python Decimalで待ちなしは四段11刻/17.6ns、六段13刻/14.3ns。分岐外れを独立に3件足す時は四段17刻/27.2ns、六段25刻/27.5ns。 |
| ハザードや重なりの判断 | 代替 | 必要値の生成・転送・待ち、独立な命令、実装に必要な制約を固定例で選ぶ。 |

待ちが重ならない固定の模型。命令セット、キャッシュ、予測器、電力、実回路や自由な議論を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
