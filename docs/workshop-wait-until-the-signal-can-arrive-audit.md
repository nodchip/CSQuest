# 信号が届くまでの時間を測る

CS2023 の AR-Logic を扱う。回路の最も遅い経路を探し、配線の距離と伝搬時間を期限に含める。パイプラインで前の結果が使える時点を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 遅延と距離 | 直接 | 三つのゲートとレジスタの遅れを固定値から合成し、真空中の光速と0.60cを別々に使う。 |
| パイプラインと依存 | 代替 | 既存の命令パイプラインで4刻・5刻・4刻、青1・3・3。結果が使える時点から待ちと転送を選ぶ。 |

遅延は固定のモデル値。クロックのずれ、ホールド時間、信号品質、PVT条件、一般の命令スケジュールや実回路は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SI Defining Constants](https://www.nist.gov/si-redefinition/meet-constants)
- [MIT 6.004 Sequential Logic](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)

## 操作版

回路の区切り、伝わる速さ、前の命令の結果の渡し方を変え、周期、往復時間、待ち、最後の値を測る。一件の待ち時間と複数件の完了時間も比べる。

`tests/workshop-circuit-experiments.test.js` で模型の出力と進行を確認する。`scripts/workshop-wait-until-the-signal-can-arrive.playwright.js` は幅390px・1280pxで操作、保存・再開、達成、結末を検証する。
