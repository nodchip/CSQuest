# 四組の部品を流れるように仕上げられました

CS2023 の PDC-Coordination を扱う。部品を別工程に入れ、最初の組と全体の完了時刻を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定のスケジュール | 直接 | 工程2、3、1の4組をPythonで動的に計算し、最後の組の各工程の終了8、14、15、逐次24を照合した。 |

固定の工程時間、追加の準備費用なしの模型。任意のスケジュール最適化、実際のストリーム、選挙、ロックや実機速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [oneTBB parallel pipeline](https://uxlfoundation.github.io/oneTBB/main/tbb_userguide/Working_on_the_Assembly_Line_pipeline.html)
