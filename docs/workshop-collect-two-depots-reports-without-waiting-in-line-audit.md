# 二つの倉庫の報告をあわせて集計できました

CS2023 の PDC-Communication を扱う。二つの報告と工房の作業を並べて進め、一定の転送条件と途中の情報を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立した二つの受付 | 代替 | 同一ホストの異なる HTTP ポートで二つの受付を起動。両方が問い合わせを受信してから返答し、7+11=18を照合した。 |

別ポートでのローカル実行と固定時間の模型。実際の複数ホスト、複数転送による帯域競合、故障の分布、任意のコード、ネットワークの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
