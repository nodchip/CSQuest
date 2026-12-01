# 測り台をつないで、配線後の時間を確かめる

CS2023 の AR-Logic を扱う。論理設計を合成し、配置配線後の制約を確かめる。一つのチップで動く複数の部品について、境界の仕様と統合検査を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 合成と配置配線 | 直接 | 別に検証した8ビットのカウンターをYosysでiCE40用に合成。nextpnrでHX1K/TQ144、seed 7、端子自動割当。14/1280論理セル。25 MHzで終了0、380 MHzで終了1。配置後392.77 MHz、配線後365.36 MHzのモデル値。 |
| SoCの統合 | 代替 | CPU、記憶、警報のアドレス・信号・同期・検査条件を固定選択で比較する。 |

実ツールの8ビット回路の報告は配線モデルの推定。基板や製品の実測、SoC全体の製作、ASICの物理検証、自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [YosysHQ nextpnr](https://github.com/YosysHQ/nextpnr)
- [YoWASP nextpnr-ice40 0.11.1](https://pypi.org/project/yowasp-nextpnr-ice40/0.11.1.0.post826/)
- [OpenLane Design Flow](https://openlane2.readthedocs.io/en/dev/getting_started/newcomers/index.html)

## 操作版

各工程が必要とする資料、記録された配線前後の周波数上限との照合、二段の記憶石による警報の読み取り、基板の事前確認を操作する。実際の合成や基板測定は解説と監査の範囲で区別する。

`tests/workshop-circuit-experiments.test.js` で模型の出力と進行を確認する。`scripts/workshop-check-the-circuit-after-wiring.playwright.js` は幅390px・1280pxで操作、保存・再開、達成、結末を検証する。
