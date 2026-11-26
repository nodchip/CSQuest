# NC-Mobility：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.201。[既存の調査](nc-mobility.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | セルラー通信の原理 | 検証済み | セルと周波数再利用、5G の登録区域と呼び出し、通信中のハンドオーバーを扱う。[確認記録](endgame-mobile-handoff-audit.md) |
| 2 | KA Core | 無線 LAN、主に 802.11 の原理 | 検証済み | Wi-Fi の候補探索と切り替え、802.11k/r の役割、IP ネットワークの変更を扱う。[確認記録](endgame-mobile-handoff-audit.md) |
| 3 | KA Core | 端末間通信 | 検証済み | Bluetooth LE 計測器と受信機の探索・接続・通知を並べ、遠隔への転送と区別する。[確認記録](endgame-intermittent-delivery-audit.md) |
| 4 | KA Core | 複数区間無線、アドホック、機会的・遅延耐性通信 | 検証済み | 同時につながる複数区間と、接触の間に知らせを保持する経路を比較する。[確認記録](endgame-intermittent-delivery-audit.md) |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | セルラー通信の登録等を説明 | 検証済み | 自由な説明に代えて登録の順序を組み、区域を出たときの更新と呼び出し先、通信中の切り替えを判断する。[確認記録](endgame-mobile-handoff-audit.md) |
| 2 | KA Core | 802.11 の移動利用者支援を説明 | 検証済み | 自由な説明に代えて、接続先の候補や切り替え機能を選び、接続後のアドレスと通信を判断する。[確認記録](endgame-mobile-handoff-audit.md) |
| 3 | KA Core | 端末間・複数区間通信の実用例を説明 | 検証済み | 自由な説明に代えて、計測器、現場の調査隊、NASA の宇宙ステーションのデータに合う通信を選ぶ。[確認記録](endgame-intermittent-delivery-audit.md) |
| 4 | KA Core | アドホック等の移動ネットワークを説明 | 検証済み | 自由な説明に代えて、動く端末間で経路を選び直し、接触時刻と期限から配送可否を予測する。[確認記録](endgame-intermittent-delivery-audit.md) |
