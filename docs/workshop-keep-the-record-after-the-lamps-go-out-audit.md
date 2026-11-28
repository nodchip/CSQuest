# 灯りを消した後も記録が残りました

CS2023 の AR-Heterogeneity を扱う。一時的な作業値と不揮発性の記録を分け、保存したことを確認できる値だけで再開した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ファイルの再読込み | 直接 | Windowsで一時ファイルに14を書き、FileStream.Flush(true)で保存処理を求めた後、別のNodeプロセスで14を読んだ。新しいプロセスの作業配列は空だった。 |
| 中断点で保存状態を見分ける | 直接 | 旧記録7、計算14、値14の確定前、確定後の四つの中断点をPythonの独立計算で照合し、7、7、7、14を確認した。 |
| 二種類の記憶を選ぶ | 代替 | 装置別の配置、書込み順、保存とキャッシュの境界、再開時に読む値を既定の設定から選ぶ。 |

実機ではプロセスを切り替えてファイルを再読込みした。電源断、SSD内部の書込み途中の挙動、DAXの物理装置、複雑なトランザクションは検証していない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft FlushFileBuffers](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-flushfilebuffers)
- [Linux Persistent Memory](https://nvdimm.docs.kernel.org/)
