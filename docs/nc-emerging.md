# NC-Emerging：新しいネットワークの話題

出典：[CS2023 NC-Emerging](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.201。原典の要約と限定的な対応であり、固定模型の達成は実際のネットワーク設計・運用や自由な説明能力を証明しない。

| トピック | 区分 | 内容と対応状況 |
|---:|---|---|
| 1 | KA Core | 中継塔で負荷分散、CDN、NAT、フィルタと学習モデルの警告を扱う。[確認記録](endgame-programmable-relay-audit.md) |
| 2 | KA Core | 中継塔で SDN の制御・転送、規則の配り直し、VXLAN の識別子と包みを扱う。[確認記録](endgame-programmable-relay-audit.md) |
| 3 | KA Core | 量子ネットワークのもつれ交換、損失と保持、テレポーテーション、鍵配送を扱う。[確認記録](endgame-quantum-link-audit.md) |
| 4 | KA Core | 衛星の往復時間の下限と切り替え、ミリ波・可視光の直達路および反射経路を比べる。実機の測定は未評価。[確認記録](endgame-propagation-paths-audit.md) |

| 例示学習成果 | 区分 | 対応状況 |
|---:|---|---|
| 1 | KA Core | 故障時の容量、キャッシュの再利用、判定に使える情報を比べる。自由な説明は未評価。[確認記録](endgame-programmable-relay-audit.md) |
| 2 | KA Core | 到達と仮想ネットワークの分離を目標とし、規則の更新順と検証方法を選ぶ。自由な説明は未評価。[確認記録](endgame-programmable-relay-audit.md) |
| 3 | KA Core | もつれの分配と量子状態の転送、鍵配送で必要な操作と制約を選ぶ。自由な説明は未評価。[確認記録](endgame-quantum-link-audit.md) |

依頼319では１つの宛先、出発・A・B・村の４地点、既知のリンク状態と単一の指揮塔を仮定する。壊れた道で出発の次の塔を変更する例と、B の規則不足を補うか、通れる A へ切り替える例を操作する。転送は設定済みの規則で行う。実際の SDN には複数の制御器、異なる制御・転送方式、配布順や障害の問題があり、この模型はそれらや実装を保証しない。参考：[ONF: SDN Architecture](https://opennetworking.org/wp-content/uploads/2013/02/TR_SDN_ARCH_1.0_06062014.pdf)。

依頼320は２つの内側アドレスが一つの外側アドレスを共有する固定例で、送信元ポートの割当てと返事の対応付けを操作する。実際の接続管理、相手による制限、期限やセキュリティは未対応。参考：[RFC 7857: Updates to NAT Behavioral Requirements](https://www.rfc-editor.org/rfc/rfc7857.html)。

依頼321は２つの処理先に４件を交互に送る固定模型で、故障と状態確認前後の記録の差を比較する。実際の検査間隔、再試行、全処理先の故障や性能は未対応。参考：[AWS: How Elastic Load Balancing Works](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)。

依頼322は本庫と１中継拠点で、期限内の写し、期限切れと明示的な削除の固定例を操作する。再検証、無効化の伝播、障害時の応答や実際の速度は未対応。参考：[RFC 9111: HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html)。
