# NC-Routing：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.199–200。[既存の調査](nc-routing.md)と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。固定模型は実ネットワークの実装・運用や自由な説明を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 経路制御の方式と階層 | 検証済み | 中継塔でドメイン内外と集中・分散を判別し、距離ベクトル、リンクステート、送信元経路、仮想回線、QoS の条件で判断する。実網での設定は未評価。[確認記録](endgame-routing-choices-audit.md) |
| 2 | KA Core | 転送表と照合方法 | 検証済み | 中継塔で４ビットの練習に続き、IPv4 の転送表で最長一致・既定経路・一致する行がない場合を選ぶ。[確認記録](endgame-route-prefix-audit.md) |
| 3 | KA Core | IP と規模拡張、NAT・CIDR・BGP・IP の版 | 検証済み | 中継塔で経路集約と例外、AS 間の経路方針と撤回、アドレス・ポートの変換、IPv6 のアドレス空間を扱う。実網での設定と測定は未評価。[確認記録](endgame-network-scale-audit.md) |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 経路制御の方式と階層を説明 | 検証済み | 自由な説明に代えて、使う情報、決定する場所、組織の境界を見分け、経路と転送先を選ぶ。[確認記録](endgame-routing-choices-audit.md) |
| 2 | KA Core | IP 網でのパケット転送を説明 | 検証済み | 転送表と TTL で転送・破棄を選び、別の依頼で次の区間の MAC アドレスを選ぶ。自由な説明と実網は未評価。[確認記録](endgame-route-prefix-audit.md) |
| 3 | KA Core | インターネットの規模拡張への対応を説明 | 検証済み | 説明の代替として経路表、組織間の方針、外部アドレスの共有、アドレス空間の課題に合う仕組みを選ぶ。自由な説明は未評価。[確認記録](endgame-network-scale-audit.md) |

`tests/routes.test.js`、`tests/prefix.test.js`、`tests/route-aggregation.test.js`、`tests/distance-vector.test.js`、`tests/link-state.test.js` 等は各模型の一部を検査する。前提・出典と限界は[既存の調査](nc-routing.md)を参照。
