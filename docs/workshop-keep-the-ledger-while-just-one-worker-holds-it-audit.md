# 帳面を一人ずつ借りて二人の数を残そう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 更新衝突 | 共有の古い値から書く、不可分に足す、個別に数えて集める場合を比べる。 |
| 比較交換 | 空きと取得を一体で進め、ほかの係が所有中は操作を拒否し、解放後に次の係が更新する。 |
| 結果の照合 | Nodeの4ワーカー、各10,000回で、不可分の加算と比較交換で取得するロックをそれぞれ実行し、共有値40,000を再確認した。 |
| 待ちの長さ | 保護範囲を長くした模型と個別の帳面を比べ、最終値だけから公平さが分からないことを扱う。 |

待ちの分布、実機の公平性、任意の同期設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel 64 and IA-32 Instruction Set Reference](https://www.intel.com/content/dam/www/public/us/en/documents/manuals/64-ia-32-architectures-software-developer-vol-2a-manual.pdf)
- [Linux Kernel Lock Types](https://docs.kernel.org/locking/locktypes.html)
