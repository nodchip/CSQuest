# 札の範囲に収まる記録だけを移せました

CS2023 の AR-Security を扱う。要求の先頭と幅、札の有効性、操作の権限を確かめてから、範囲に収まる記録だけを移した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 境界と読み書きを照合 | 直接 | WindowsのCで検査を先に行う固定例を実行した。許可された二件の合計62と41、範囲外、過大な幅、無権限の書込み、絞った範囲外、無効な札が拒否されることを確認した。拒否した要求では読み書きを実行していない。 |
| ISAの保護と一般の制約 | 代替 | CHERIを簡略化した表で、タグのない数値、導出で絞る範囲、互換性と時間、許された範囲内の誤りや寿命を選択で区別する。 |

固定のCによる防御側の境界検査と、ISAの概念模型。CHERI実機の例外、能力の圧縮表現・詳細命令、解放後の安全性全体、領域外の読み書きの実行や再現、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cambridge CHERI Instruction-Set Architecture](https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-987.html)
- [Cambridge CHERI FAQ](https://www.cl.cam.ac.uk/research/security/ctsrd/cheri/cheri-faq.html)
