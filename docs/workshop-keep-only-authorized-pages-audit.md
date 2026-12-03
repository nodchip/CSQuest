# 職人ごとに棚の案内と許しを確かめる

CS2023 の OS-Memory を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 帳面の一貫性 | 既存模型で、東の変更後に西の写しを残す場合と破棄する場合を一手ずつ動かす。両方が1を控えてから更新すると、写しを使わずに読んでも二件の加算で合計が2に留まる。 |
| 交代と案内 | 既存のTLB模型で東・西・東の参照を実行する。切替えで破棄すると3回、持ち主で区別して残すと2回、棚を調べる。 |
| 道具の範囲 | 自室の許可された帳面、同じ部屋の対象外の帳面、別の部屋を比べる。Node.jsの例では信頼するコードが許可されたファイルを読め、対象外は拒否された。 |
| 許しの更新 | 東の許しを変えると古い案内では開けない。該当する控えを破棄して今の許しを確認し、西の有効な案内を引き続き使う。 |

OS全体の隔離、任意のコードの安全性、実CPUや緩和策の測定は評価しない。正規の読み取りと拒否の観察を、工房の模型で行う。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux cache and TLB flushing](https://docs.kernel.org/core-api/cachetlb.html)
- [Linux Landlock](https://docs.kernel.org/userspace-api/landlock.html)
- [Node.js Permission Model](https://nodejs.org/api/permissions.html)
- [Linux Spectre mitigations](https://docs.kernel.org/admin-guide/hw-vuln/spectre.html)
