# 仕事に合わせて時計の速さを変えよう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 速さと力 | 三つの動作点を変更し、電圧の二乗・周波数から求めた動的電力と時間を比較。 |
| 待つ時間 | 四秒の期限で、記憶応答の二秒を残したまま設定を変える。 |
| 切替費用 | 0.6を追加して、同じ候補のエネルギーと期限を比べる。 |
| 選定 | 利用可能な組み合わせを列挙する既存の判定と照合する。 |

実機の動作点、温度、遅延を自分で測る技能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux CPU Performance Scaling](https://www.kernel.org/doc/html/latest/admin-guide/pm/cpufreq.html)
- [UC Berkeley CMOS switching and energy](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2019/EECS-2019-146.pdf)
