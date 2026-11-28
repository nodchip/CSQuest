# 台帳の持ち主と、操作してよい範囲を確かめる

CS2023 の OS-Principles を扱う。OSが管理する対象の操作について、依頼を受ける場所と起こり得る被害を把握し、機能ごとに必要な保護を選ぶ。許可する操作だけが成立し、拒否の後に守る対象が変わっていないことを確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 許可と拒否の両方 | 直接 | 既存の権限模型で二人と二対象の組合せをすべて照合する。 |
| OS境界と保護 | 代替 | 状況ごとに守る対象、受付、権限確認と入力の検査、装置側の制限、変更の記録を結びつける。 |

架空の関係者と対象に対する防御側の選択。実OSの脆弱性の再現、攻撃手順の作成、特定の製品の保護機能が通用することの保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Credentials](https://docs.kernel.org/security/credentials.html)
- [Win32 Access Control Model](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-model)
- [Linux VFIO](https://docs.kernel.org/driver-api/vfio.html)
