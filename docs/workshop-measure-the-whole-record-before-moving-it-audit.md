# 棚を開く札で読める範囲を測ろう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 範囲と操作 | 先頭、残り、個数、読み書きの許可を固定された棚で確認する。 |
| ページと個別の札 | 同じ場所を指すときの棚全体と制限付き札を比較する。 |
| 委任 | 印のない札と狭い札を使い、実際に値を読めるか確認する。 |
| 意味と寿命 | 範囲内でも今日の参照と値が合うか照合する。 |

固定された局所模型。実装置のケーパビリティ、互換性、性能、任意の入力の安全性の監査は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cambridge CHERI Instruction-Set Architecture](https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-987.html)
- [Cambridge CHERI FAQ](https://www.cl.cam.ac.uk/research/security/ctsrd/cheri/cheri-faq.html)
