# NC-SingleHop：単一区間の通信

出典：[CS2023 NC-SingleHop](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p. 200。すべて KA Core。以下は原典の要約と教材の対応であり、固定例をクリアしても実ネットワークの設計・運用能力を保証しない。

## トピック

| 番号 | 内容 | 現状と限界 |
|---:|---|---|
| 1 | 変調、帯域、通信媒体の導入 | 中継塔で媒体を選び、２種の変調と周波数帯域、記号速度・ビット速度を扱う。[確認記録](endgame-direct-link-audit.md) |
| 2 | 符号化とフレーミング | 中継塔で NRZ とマンチェスター、エスケープ付き区切り方式と長さ方式を比べる。[確認記録](endgame-direct-link-audit.md) |
| 3 | 媒体アクセス制御、ランダムアクセスと予定されたアクセス | 中継塔でスロット付き ALOHA の成功率と、固定時分割の枠の利用を比較する。[確認記録](endgame-shared-channel-audit.md) |
| 4 | Ethernet と Wi-Fi | 中継塔で Ethernet のフレームと全二重、Wi-Fi の送信待機と接続先の切り替えを扱う。[確認記録](endgame-wired-wireless-audit.md) |
| 5 | スイッチング、全域木、VLAN | 中継塔で MAC 学習、タグ付き区間、全域木の転送と故障後の切り替えを扱う。[確認記録](endgame-campus-lan-audit.md) |
| 6 | データセンターやキャンパスなどの LAN トポロジー | 中継塔でキャンパス LAN の３層をたどり、冗長化と容量の限界を判断する。[確認記録](endgame-campus-lan-audit.md) |

## 例示学習成果

| 番号 | 内容 | 現状と限界 |
|---:|---|---|
| 1 | 変調、帯域、媒体の基本を説明 | 媒体と変調ごとのビットを選び、帯域と速度を見分ける。自由な説明は未評価。[確認記録](endgame-direct-link-audit.md) |
| 2 | 媒体アクセス制御プロトコルを詳しく説明 | 送信と再試行を規則に従って並べ、送信待ちの端末と送信確率ごとに成功率を比べる。自由な説明と実回線での動作は未評価。[確認記録](endgame-shared-channel-audit.md) |
| 3 | 符号化とフレーミングの兼ね合いを理解 | タイミングの回復、フレーム化で増える量、境界に合わせ直す手がかりを比較する。実機での測定は未評価。[確認記録](endgame-direct-link-audit.md) |
| 4 | Ethernet の実装を詳しく説明 | フレームを組み立て、破損した場合と全二重での送受信を判断する。自由な説明・機器の実装は未評価。[確認記録](endgame-wired-wireless-audit.md) |
| 5 | スイッチングを説明 | 学習するアドレスと転送先、タグの扱いと転送を止める口を選ぶ。自由な説明は未評価。[確認記録](endgame-campus-lan-audit.md) |
| 6 | LAN トポロジーの一種を説明 | キャンパス LAN の各層の役割と、故障や負荷が与える影響を判断する。自由な説明は未評価。[確認記録](endgame-campus-lan-audit.md) |

依頼273は単一ネットワーク、３口、Ａ・Ｂ２端末の模型。送信元を入力口に対応づけ、宛先が未登録なら入力以外に転送する。端末が移動しても次の送信元フレームまで古い表が残る例で、タイマー、VLAN、ループ防止、実フレームやアドレスの認証は扱わない。参考：[Cisco、アドレス学習と転送](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/configure-mac.html)。

依頼274は３口の各ポートを青または赤の VLAN に割り当て、未登録宛先への転送を同じ VLAN の入力以外に限定する模型。設定変更時はＣの記録を消すと仮定し、VLAN 間ルーティング、タグ、複数スイッチや設定不備は扱わない。参考：[Cisco、VLAN と転送](https://www.cisco.com/en/US/docs/internetworking/troubleshooting/guide/tr1923.html)。

依頼275は同期した刻で２人がそれぞれ１通を送る固定模型。両者が同時に送れば両方失敗し、一人だけなら成功する。送信や再送は人が選び、実際の ALOHA のランダム待機、誤り訂正、実ネットワークの媒体検知は扱わない。参考：[MIT、Slotted ALOHA](https://www.ocw.mit.edu/courses/6-263j-data-communication-networks-fall-2002/04ca100a8b247ecf18d328b752f1b929_Lectures13_14.pdf)。

依頼276は衝突後に各端末が０・１刻の待ち時間を独立・等確率で選ぶ場合の全４通りを手動で試す模型。２通りで別々に届き、２通りで再衝突する。乱数による実選択、繰返し衝突、待機範囲の拡大や実装は扱わない。参考：[MIT、媒体アクセス](https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/a352bb61a321060b1a821e145f394196_MIT6_02F12_lec18.pdf)。

依頼277は区切り 7E、エスケープ 7D、後続バイトの 0x20 反転を使う固定の４バイトの模型。全16通りの選択で受信結果を検証。FCS、制御文字の追加変換や実際のリンクは扱わない。参考：[RFC 1662 §4](https://www.rfc-editor.org/rfc/rfc1662)。

依頼278は１刻あたりの振幅 0.5・1 または周期数１・２で０と１を表す固定波形。雑音、同期、帯域、誤り率と具体的な無線規格は扱わない。参考：[MIT、振幅と周波数の変調](https://ocw.mit.edu/courses/6-011-introduction-to-communication-control-and-signal-processing-spring-2010/d2df3fc906190f978ad666c9c63cdc5d_MIT6_011S10_chap12.pdf)。

依頼570は三角形に接続した３台の中継器と、各中継器の受信端末、A に別の送信端末がある模型。入力した口以外にブロードキャストを転送し、輪では同じフレームが巡り、３本中１本を待機させれば各端末に１回届く。A–C 故障時は A–B と B–C を使う。全８通りの道の集合と、保存再生を検査。道の待機はプレイヤーが手動で決め、STP の BPDU、ルート・ポート選出、収束時間、VLAN、実機の全動作は扱わない。参考：[Cisco、STP](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/stp/stp-configuration-guide/m-stp.html)。

依頼571は識別番号が異なる３塔と費用１の各区間で、番号最小の根、最短経路の根ポート、根までの費用と識別番号で指定ポートを選ぶ固定模型。番号を入れ替えた三角形２例と A–C 故障後を比較し、全６番号順と４通りの連結な道で根ポートと２本の転送経路を検査。番号はブリッジ ID の比較順の簡略化で、BPDU の交換・ポート ID による同値処理・収束時間・VLAN・実機の全動作は未対応。参考：[Cisco、STP の選出](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/stp/stp-configuration-guide/m-stp.html)。

依頼827は A・B が共通の集約塔に接続し、書庫へ１本または２本の上り道を持つ固定模型。故障なし、A の道、１本目の上り道、集約塔の故障を比較する。道の冗長化は１本の上り道の故障を補うが、共通の集約塔の故障は補わない。８場面の到達性と途中記録を検査した。切替えは即時と仮定し、同時故障、ループ防止、実プロトコル・容量・復旧時間は扱わない。参考：[Cisco、キャンパス LAN 設計](https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-campus-lan-wlan-design-guide.html)。
