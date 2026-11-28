# 工房の人数と板の枚数を変えて時間を比べる

CS2023 の SF-Overview を扱う。模型は437番のpdcScalingResultを使う。実測では1件あたり160,000回の整数更新を行い、Node.jsのworker_threadsに連続する範囲を渡した。計測環境でavailableParallelism()は24。ワーカーの起動時間を含めず、要求送信から応答取りまとめまでを計測した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 工房の時間 | 直接 | 板16枚固定と一人16枚固定、人数1・2・4・8の時間を既存モデルで照合する。 |
| 実際の実行時間 | 代替 | Node.js の Worker を1・2・4本、事前起動して反復。ウォームアップを除いた各5回の中央値を比較し、全結果のチェックサムを一人で同じ総量を計算した値と照合した。 |

時間はこの一環境、この計算の結果。働き手を追加した場合の一般的な保証、実計測計画を自力で実装する力、複数台での通信・共有メモリの影響までは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NERSC Strong and Weak Scaling](https://docs.nersc.gov/performance/parallelism/)
