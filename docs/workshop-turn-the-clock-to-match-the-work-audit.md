# 作業に合う速さで炉が動きました

CS2023 の AR-Performance-Energy を扱う。計算中と待ち時間では、速度を変える効果が違う。期限と切り替えの費用を含めて調整した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二段階で設定を調べる | 直接 | 既存の数値モデルをPythonの有理数計算で照合した。全18組から、切り替えなしでは7.56、費用0.6では7.936を期限内の最小値として確認した。 |
| DVFSの要点を選ぶ | 代替 | 電圧・周波数、基礎電力、待ち、設定変更と期限を固定選択で組み合わせる。 |

無次元の電力とエネルギーで、時間だけ秒にした固定モデル。実機の電圧・周波数、温度依存、制御アルゴリズム、実機の観測や自由説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux CPU Performance Scaling](https://www.kernel.org/doc/html/latest/admin-guide/pm/cpufreq.html)
- [UC Berkeley CMOS switching and energy](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2019/EECS-2019-146.pdf)
