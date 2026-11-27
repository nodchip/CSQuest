# 荷の記録を調べ、掲示する集計を選ぶ

CS2023 の DM-Security を扱う。初めて見る八件の固定データを安全な内部環境の模型で調べ、個別記録を掲示しない公開方法を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 内部の探索 | 未記録一件、有効値七件。全体と二村の平均・中央値を比べ、20束の確認を選ぶ | NIST 統計手引きの探索と外れ値 |
| 公開条件 | 細かな連続公開の問題と、広い範囲・承認した報告・内部の権限が守れる範囲を比べる | NIST SP 800-188 |

固定データに複数の調べ方を選ぶ代替評価。欠損の統計的な処理、自由な資料探索、一般の匿名性や差分プライバシーの実証、任意の公開資料の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST 探索的データ解析](https://itl.nist.gov/div898/handbook/eda/section1/eda11.htm)
- [NIST 外れ値の調べ方](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm)
- [NIST 公開するデータの保護](https://csrc.nist.gov/pubs/sp/800/188/final)
