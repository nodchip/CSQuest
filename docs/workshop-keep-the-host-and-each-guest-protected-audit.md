# 借りる工房に必要な鍵だけ渡そう

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 共用の場所 | 使う構成を選び、保守や管理の対象がどう変わるかを確認。 |
| 必要な仕事への鍵 | 読む、書く、荷を受け取る仕事を選び、渡した鍵でできる操作を確かめる。 |
| 設定と有効な許可 | 鍵束を試し、管理室まで開く状態を見つける。鍵を絞り、管理室と隣の工房には入れず注文を読めることを確かめる。 |
| 道具の棚 | 道具に割り当てた範囲を切り替え、用意した棚だけを扱える場合と範囲が広がる場合を比較。 |

架空の許可と割当ての模型。製品の隔離強度、脆弱性の再現、実環境の設定や安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [QEMU Security](https://www.qemu.org/docs/master/system/security.html)
- [OCI Linux Container Configuration](https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md)
- [Linux VFIO](https://docs.kernel.org/driver-api/vfio.html)
