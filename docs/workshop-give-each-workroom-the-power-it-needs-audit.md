# 月と星の道具に作業部屋を用意しよう

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 道具と土台 | 旧・新の土台を共有する場合、別々に用意する場合で、既存の互換性模型の二件を動かす。 |
| 台の貸し方 | 共用・固定配分と星の仕事量を変え、月4→1と2→2、空き0と2を比べる。 |
| 見える範囲と使える量 | 台帳の許しと台の分け方を別々に変え、片方だけの違いを示す。 |
| 注文の条件 | 二件の互換性と月が二件進む条件を同時に確かめ、どちらで足りないか返す。 |

四枠の模型で、実際の仮想機械、コンテナ、カーネルの互換性や実性能、最低性能の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OCI Linux Container Configuration](https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md)
- [Linux cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)
- [Microsoft Hyper-V architecture](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture)
