# 今の記録を残して棚を空けよう

CS2023 の OS-Devices を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 記録の読み方 | 帯・板・水晶で同じ位置を開き、送った長さ、読み取り口の移動の有無を比べる。歴史は達成後に扱う。 |
| 取寄せ順 | 既存模型で全四件を流し、磁気の254対144と、フラッシュの40対40を記す。 |
| 消去と有効な記録 | 二つを書き直し、古い棚の消去を試す。有効な頁を移すまでは拒否し、無事に消去できた時点の書込み・移動回数を示す。 |
| 物理と仮想 | 東0、西0、東4で対応先を調べ、一つの水晶を止めて両窓口への影響を調べる。 |

有限の模型で記録の置き方と依存関係を学ぶ。実機の回転待ち、並列性、耐久性、故障からの復旧や管理手順は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM RAMAC](https://www.ibm.com/history/ramac)
- [OSTEP Flash-based SSDs](https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf)
- [Linux dm-linear](https://docs.kernel.org/admin-guide/device-mapper/linear.html)
