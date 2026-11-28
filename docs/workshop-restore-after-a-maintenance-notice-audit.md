# 保守のお知らせを読み、正常な台帳から仕事を再開する

CS2023 の OS-Protection を扱う。実OSの保守情報から、問題が起きる仕組みと影響する資源を区別する。影響を抑えて修正済みの状態を確かめ、正常な別の写しで作業を再開する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実OSの保守情報 | 代替 | 二件の歴史的な公開情報で対象の機能と影響を比べ、適用対象と有効化を確認する手順を選ぶ。 |
| 三種類の写しの復元 | 直接 | 既存のバックアップ模型で更新前、更新後、破損後の写しを戻し、最近の注文が含まれる正常な状態を見つける。 |

歴史上の事例を防御側から分類した選択課題と有限の復元模型。脆弱性の再現、実機の修正適用や復元作業、未知の事例の自由記述による説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CVE-2016-5195](https://www.cve.org/CVERecord?id=CVE-2016-5195)
- [Microsoft CVE-2021-34527](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2021-34527)
- [CISA StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
