# 空いた棚に台帳を収めよう

CS2023 の OS-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 離れた空き棚 | 三つ並ぶ空きがない状況で連続・連結・索引を試し、台帳を置けるか、最後の頁までに何回棚を調べるかを記す。 |
| つながり表 | 青の末尾を棚5につなぐ。赤の棚1と3を順に空け、新しい台帳に回す。青は0→2→4→5のまま。 |
| 名前の案内 | 東と西の同名の台帳を開く。入口の別名から東と同じ台帳が開くことを調べる。 |
| 続けて置く範囲と索引 | 連続する棚の隣が埋まった状態で新しい範囲へ一頁を足す。最後の頁だけ探す場合は連結と索引を比較する。 |

棚を調べる回数は手掛かりを開く回数を含む模型上の値。実際のファイルシステムによるキャッシュ、媒体の性能、自力で実装する能力の評価には使わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP File System Implementation](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf)
- [Linux ext4 on-disk structures](https://docs.kernel.org/filesystems/ext4/ondisk/index.html)
