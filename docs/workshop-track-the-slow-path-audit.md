# 近くで終わる読取りと、取り寄せる読取りを比べる

CS2023 の SF-Evaluation を扱う。既存模型の細かな値と、三つの排他的な経路に分ける集計を使う。ページのロードを伴う場合を一つ選び、各フォールトで必ず装置から読むという設定にはしない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 短い経路と繰り返す待ち | 直接 | 既存のキャッシュ競合と命令依存モデルで、周期と正しさを照合する。 |
| キャッシュとページ | 直接 | 主記憶にあるミスとページを読み込む例を区別し、千件の集計で頻度×費用を数える。 |

説明用に固定した周期で、実機のサービスやイベントの頻度を測定した値ではない。別のコアや命令が並行できる場合などでは、周期をそのまま加えられない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Operating Systems: Three Easy Pieces](https://research.cs.wisc.edu/wind/OSTEP/)
- [Cornell CS3410 Pipelining and Performance](https://courses.cs.cornell.edu/cs3410/2026sp/notes/pipelining.html)
