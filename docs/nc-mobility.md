# NC-Mobility：移動と通信

出典：[CS2023 NC-Mobility](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.201。以下は原典の要約と限定的な対応であり、固定模型の達成は実ネットワークの設計や自由な説明能力を保証しない。

| トピック | 区分 | 内容と対応状況 |
|---:|---|---|
| 1 | KA Core | 中継塔でセルラー通信のセル、登録・呼び出しと基地局の切り替えを扱う。[確認記録](endgame-mobile-handoff-audit.md) |
| 2 | KA Core | 中継塔で無線 LAN の接続先探索と切り替え、IP ネットワークが変わる場合を比較する。[確認記録](endgame-mobile-handoff-audit.md) |
| 3 | KA Core | Bluetooth LE の計測器と受信機の直接通信を扱う。[確認記録](endgame-intermittent-delivery-audit.md) |
| 4 | KA Core | アドホック網の複数区間と、接触時刻や期限を考えた遅延耐性通信を比べる。[確認記録](endgame-intermittent-delivery-audit.md) |

| 例示学習成果 | 区分 | 対応状況 |
|---:|---|---|
| 1 | KA Core | 登録の手順と更新する場所を選び、更新前後の呼び出し先を判断する。自由な説明は未評価。[確認記録](endgame-mobile-handoff-audit.md) |
| 2 | KA Core | 802.11k と 802.11r の役割を見分け、切り替え後に通信が途切れ得る条件を選ぶ。自由な説明は未評価。[確認記録](endgame-mobile-handoff-audit.md) |
| 3 | KA Core | 計測器、調査隊、宇宙ステーションの実験データに合う通信を選ぶ。自由な説明は未評価。[確認記録](endgame-intermittent-delivery-audit.md) |
| 4 | KA Core | 動く端末を経由する経路を選び、接触時刻と期限から届くかを予測する。自由な説明は未評価。[確認記録](endgame-intermittent-delivery-audit.md) |

依頼316は３人の伝令、既知の接触予定、手紙１通、各時間に１回の受け渡しか待機という固定模型。中継者が接続のない時間に手紙を保持し、次の接触時に渡す。これは保存・運搬・転送の考え方の例で、配送保証、実際の複製、期限、認証や無線の詳細は扱わない。参考：[RFC 9171: Bundle Protocol Version 7](https://www.rfc-editor.org/rfc/rfc9171.html)。

依頼317は同じネットワーク名の２接続先を持つ架空の無線 LAN で、探索・簡略化した接続前確認・接続・送信と、範囲外へ移動後の再接続を操作する。確認は暗号認証ではなく、実際のセキュリティ手順や通信継続条件は未対応。参考：[Cisco: 802.11 WLAN and Roaming](https://www.cisco.com/c/en/us/support/docs/wireless-mobility/wireless-lan-wlan/116493-technote-technology-00.html)。

依頼318は北・南それぞれ１塔の登録区域の架空模型で、初期登録と、あえて更新を遅らせた移動後の呼び出し・登録更新を比較する。実際には登録区域に複数の追跡区域が含まれ得るほか、認証・呼び出し再試行・基地局間の移動等が必要となる。参考：[ETSI / 3GPP TS 23.501: System Architecture](https://www.etsi.org/deliver/etsi_ts/123500_123599/123501/18.11.00_60/ts_123501v181100p.pdf)。

依頼316の３つ目の場面は、接触予定に従い直接待機で２刻目、中継で３刻目の到着を比べられる。予め予定が分かる固定例であり、一般の経路選択や実性能は評価しない。

依頼318では、古い登録に呼び出す例に加え、移動後に塔を検出して先に登録を更新してから呼び出す例を比較する。各区域１塔の固定模型であり、実際の追跡区域、登録とページングの全手順や到達性は保証しない。`tests/cellular-registration.test.js` は両順序、移動時の検出無効化、旧途中記録を検査する。

依頼317では、A の範囲外になってから B へつなぐ場面と、両方の電波が届く場所で A に接続したまま B を探して切り替える場面を扱う。後者は B に切り替えて送る課題であり、A からの送信ができないことを意味しない。実際の接続の継続、切替遅延、安全性は評価しない。`tests/wireless-roaming.test.js` は候補選択・旧記録・到達条件を検査する。
