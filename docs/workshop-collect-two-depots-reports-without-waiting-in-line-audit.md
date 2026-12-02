# 二つの倉から荷の報告を集める

CS2023 の PDC-Communication を扱う。

## 検証の根拠

二つの独立した問い合わせと見出しの準備を同じ時計で進め、全件がそろう時刻を計算する。往復の時間と荷の量を変え、荷を運ぶ速度による時間を加算する。期限までに得た部分結果を明記し、遅れた応答と再送応答を依頼の印で照合する。実通信の競合、障害頻度、転送性能は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立した二つの受付 | 代替 | 同一ホストの異なる HTTP ポートで二つの受付を起動。両方が問い合わせを受信してから返答し、7+11=18を照合した。 |

別ポートでのローカル実行と固定時間の模型。実際の複数ホスト、複数転送による帯域競合、故障の分布、任意のコード、ネットワークの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
