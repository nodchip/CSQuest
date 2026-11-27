# 記録を預けて使う間の守り方を決める

CS2023 の DM-Security を扱う。窓口の記録が保存・送信・処理・廃止される間の技術上、法的、倫理上の条件を固定の例で整理する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保存・通信・処理 | 媒体の暗号化と鍵管理、正しい相手との通信、平文・権限・出力範囲をそれぞれ確認 | NIST CSF 2.0 の PR.DS |
| EU と日本の例 | EU のリスクに応じた安全・復旧、日本の安全管理と委託先の監督を区別 | GDPR 第5条・第32条、日本の個人情報保護法 第23条・第25条 |
| 受取から廃止 | 目的、必要な範囲、権限、委託、復旧や廃止と事故対応を計画に含める | NIST CSF と各法令に基づく固定の相談例 |

原典の説明を複数の候補から選ぶ代替評価。暗号方式や鍵の実装、実際のクラウドや装置の処理中の保護、本人への報告の要否、具体の案件への法域や法律の適用、適法性や自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST CSF 2.0 の保護](https://csrc.nist.gov/Projects/cybersecurity-framework/Filters)
- [EU 一般データ保護規則](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- [日本の個人情報保護委員会 通則編](https://www.ppc.go.jp/personalinfo/legal/guidelines_tsusoku/)
