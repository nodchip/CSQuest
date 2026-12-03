# 灯りを消しても帳面の数を残そう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 保存先 | 手元、書き出し待ちと保存済みの巻物を分け、電源断を模したときに残る値を読む。 |
| 別の番 | 手元の変数とは別に、同じ巻物を別の番から読む。実機の二つのPythonプロセスで書込みと同期を終え、別の番で手元の9が残らず、巻物の14が読めることを照合した。 |
| 途中の停止 | どの操作まで行ったかに応じて、保存済みの中身と封を照合する。 |
| 復旧 | 新旧の記録から読める数を確認し、保存先と書込み順による違いを知る。 |

実際に供給電力を切る試験、装置固有の保存の保証、自由な復旧設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft FlushFileBuffers](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-flushfilebuffers)
- [Linux Persistent Memory](https://nvdimm.docs.kernel.org/)
