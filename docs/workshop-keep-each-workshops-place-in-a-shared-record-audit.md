# 工房どうしで帳面の記録を保てました

CS2023 の PDC-Communication を扱う。二人でキーごとの値を管理し、分割・複製・版の扱いを区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| キーと写し | 直接 | 固定のキー・範囲・版を分けて検証。共有と複製の区別、変更を適用する時の版の比較は既存の谷の帳面の依頼と照合する。 |

二人と二つの版の固定例。複製や取引の実装、実負荷、書込みの権限、複数キーの原子的な更新や同期方式は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [etcd MVCC model](https://etcd.io/docs/v3.6/learning/api/#revisions)
