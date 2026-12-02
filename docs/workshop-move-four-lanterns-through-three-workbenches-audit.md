# 三つの作業台で四つのランタンを仕上げる

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

切断2、研磨3、点検1の作業時間で各台を離散時間で進める。一組目の研磨中に二組目が切断に入り、逐次時の完了時刻6、12、18、24と工程を重ねた時の6、9、12、15を照合する。二席を待つ係で埋めた場合と手伝う係の席を残した場合も比較する。固定時間で段取り替えのない模型であり、任意の工程表、実際の実行枠、性能計測は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定のスケジュール | 直接 | 工程2、3、1の4組をPythonで動的に計算し、最後の組の各工程の終了8、14、15、逐次24を照合した。 |

固定の工程時間、追加の準備費用なしの模型。任意のスケジュール最適化、実際のストリーム、選挙、ロックや実機速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [oneTBB parallel pipeline](https://uxlfoundation.github.io/oneTBB/main/tbb_userguide/Working_on_the_Assembly_Line_pipeline.html)
