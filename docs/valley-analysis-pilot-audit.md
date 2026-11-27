# 不足の予測を小さく試し、村の声を聞く

CS2023 の DM-Analytics を扱う。薬草不足の予測を例に、目的から現場での受入れまでと、収集および試験での差を扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 目的から受入れ | 六段階を並べ、試す範囲、利用者からの確認、不足を知らせる代替法と中断条件を考える | IBM CRISP-DM と NIST AI RMF の運用後の評価 |
| 収集時の偏り | 予定数に対する受取数で比較し、未記録を不足なしと扱わない条件を選ぶ | NIST AI RMF のデータ代表性 |
| 利用時の違い | 全体と二地域で不足を検出できた割合を比べ、件数と未確認の影響を示す | NIST AI RMF の用途別評価 |

順序と固定した結果の理解、導入時の確認を選ぶ代替評価。実際の現場でのモデル構築、代表性や原因の立証、すべての公平性指標の計算、利用者の受入れ調査、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM CRISP-DM の流れ](https://www.ibm.com/docs/en/SS3RA7_19.0.0/pdf/ModelerCRISPDM.pdf)
- [NIST AI RMF の測定](https://airc.nist.gov/airmf-resources/playbook/measure/)
