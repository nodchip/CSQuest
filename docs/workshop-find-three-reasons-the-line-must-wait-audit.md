# 計算台の作業列が止まる三つの理由を探る

CS2023 の AR-Assembly を扱う。段を重ねて処理できることと、値・道具・分岐先の制約で待ちややり直しが発生することを、別々に時刻表で確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 五段の時間と三種類のハザード | 代替 | 既存の依存関係と転送の模型を踏まえ、待ちのないスループット、load-use、構造、制御の3例の時刻表を検証する。 |

仮定した五段・一命令幅で判定する。分岐予測器やスーパースカラー、実機の遅延・キャッシュ、複数ハザードが同時に起きた性能、自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
