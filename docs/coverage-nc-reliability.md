# NC-Reliability：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.199。[既存の調査](nc-reliability.md)と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。すべて KA Core。固定された消失・再送の例は実プロトコルの一般的な性質や実装能力を証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 信頼性を保証しない配送 | 検証済み | UDP の送受信記録から、観測期間中の欠落、順序の逆転、重複を見つける。実通信での観測は未評価。[確認記録](endgame-datagram-rules-audit.md) |
| 2 | KA Core | 消失・重複・順序の乱れを避ける信頼性 | 検証済み | 中継塔で順序外の到着・累積確認と再送を試し、別の依頼で返事が消えたときの重複を処理する。[確認記録](endgame-window-audit.md) |
| 3 | KA Core | 再送・誤り訂正 | 検証済み | 中継塔で時間切れ後の再送、ハミング符号による１灯の訂正、２灯の誤訂正と再送の判断を操作する。[確認記録](endgame-parity-lantern-audit.md#７灯の訂正と再送) |
| 4 | KA Core | stop-and-wait・ウィンドウによるフロー制御 | 検証済み | １通と最大３通の送信時刻を比較し、受信箱が満杯のときは空くまで送信を止める。[確認記録](endgame-window-audit.md) |
| 5 | KA Core | 輻輳制御 | 検証済み | 中継塔で送信枠の加法増加・乗法減少を操作し、損失による推定と ECN による通知を比較する。[確認記録](endgame-congestion-bridge-audit.md) |
| 6 | KA Core | TCP と性能、輻輳制御の方式 | 検証済み | Tahoe と Reno の損失回復、Vegas の遅延からの判断、CUBIC の枠の変化を比べ、性能の練習記録で届いた量と遅延を評価する。実通信での実測は未評価。[確認記録](endgame-tcp-performance-audit.md) |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 信頼性ある配送プロトコルの動作を説明 | 検証済み | 自由な説明に代えて、Go-Back-N の順序・累積確認・時間切れ後の再送を操作し、別の依頼で重複に対処する。[確認記録](endgame-window-audit.md) |
| 2 | KA Core | 信頼性ある配送の性能に影響する要因を挙げる | 検証済み | 送信窓の幅と確認完了の時刻を比べ、往復時間・回線容量・再送の影響を選ぶ。自由な列挙・実測は未評価。[確認記録](endgame-window-audit.md) |
| 3 | KA Core | TCP の信頼性に関する設計課題を説明 | 検証済み | 中継塔で初期順序番号、バイト単位の累積確認、重複ACKによる高速再送、時間切れと待ち時間の延長を選ぶ。[確認記録](endgame-handshake-towers-audit.md) |
| 4 | KA Core | 単純な信頼性プロトコルを設計・実装 | 検証済み | 代替評価として、送信の規則と受信の処理順を組み、欠落・重複を含む４件の試験に実際にかける。自由な設計・コード記述と実通信での実行は未評価。[確認記録](endgame-datagram-rules-audit.md) |

`tests/delivery.test.js`、`tests/sliding-window.test.js`、`tests/congestion-aimd.test.js`、`tests/tcp-handshake.test.js`、`tests/transport-needs.test.js` 等は固定模型の一部を検査する。詳細な前提と出典は[既存の調査](nc-reliability.md)を参照。

依頼798は容量２通の受信箱に３通を送る固定模型。空きを無視すると３通目があふれ、読み進めた後に届け直す。空きに従う場合は空き０で新規送信を待ち、受信側が読んだ後に再開する。到達可能な操作順について容量・読取順を検査した。空きは即時に正確に伝わり、手紙は１通ずつ即時到着すると仮定する。実際の TCP の確認・経路中のデータ・窓通知の遅延・ゼロウィンドウ探査・輻輳制御を再現せず、受信側のフロー制御だけで通信損失が防げるとも主張しない。参考：[RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html)。
