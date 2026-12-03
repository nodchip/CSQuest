# 工房の鍵を仕事ごとに分ける

CS2023 の OS-Principles を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 受付 | 台帳の確認、工房の決まり、道具の移動をそれぞれ受け付ける場所へ送る。間違った窓口から返事が戻ることも確かめる。 |
| 鍵の割当て | 二人に必要な鍵を選び、既存の門番模型で四組の通行可否を確かめる。余分な鍵があると、本来閉まる扉も開く。 |
| 三つの確認 | 許可、依頼の枚数、道具の持ち場を一つずつ変えて試す。差し戻された場合は元の5枚から変わらず、通った場合だけ7枚になる。 |
| 貸出と返却 | 魔術師の申請を、貸出前、貸出中、返却後に試す。通った変更だけを帳面へ加え、リラによる貸出と返却が記録に残る。 |

架空の工房で許可と拒否の根拠を確かめる模型。実OSや装置に対する操作、入力検査・DMA制限の実装、特定の製品での防御効果は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Credentials](https://docs.kernel.org/security/credentials.html)
- [Win32 Access Control Model](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-model)
- [Linux VFIO](https://docs.kernel.org/driver-api/vfio.html)
