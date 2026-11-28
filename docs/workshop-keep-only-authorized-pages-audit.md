# 別の作業に替わっても、使ってよい記憶だけを開く

CS2023 の OS-Memory を扱う。データのキャッシュとアドレスの変換を区別し、別の仕事の記憶やファイルへの操作を制限する。緩和策やアクセス制御の範囲と、再利用できる情報の範囲を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 番地の再利用 | 直接 | 既存のTLB模型で切替え時の消去と空間別の保持を比較し、三参照の変換し直しが3回と2回になることを照合。 |
| 実行環境の制限 | 直接 | Node.jsの権限機能で実験用の二ファイルを使い、許可したファイルはworkshopを返し、別のファイルはERR_ACCESS_DENIEDとなることを確認。 |
| 保護とキャッシュ | 代替 | CPUの共有状態の扱い、ページ表の変更後の無効化、OSと実行環境の保護の範囲を選ぶ。 |

Node.jsの権限機能の一例は、信頼するコードの誤操作を防ぐ用途として扱う。OSによる隔離や任意のコードの安全性は保証しない。実際のCPUの測定や緩和策の効果は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux cache and TLB flushing](https://docs.kernel.org/core-api/cachetlb.html)
- [Linux Landlock](https://docs.kernel.org/userspace-api/landlock.html)
- [Node.js Permission Model](https://nodejs.org/api/permissions.html)
- [Linux Spectre mitigations](https://docs.kernel.org/admin-guide/hw-vuln/spectre.html)
