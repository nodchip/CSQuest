# NC-SingleHop：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.200。[既存の調査](nc-single-hop.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 変調、帯域、通信媒体 | 検証済み | 中継塔で銅線・光・無線を比較し、振幅と周波数でビットを読み、周波数帯域・記号速度・ビット速度を区別する。[確認記録](endgame-direct-link-audit.md) |
| 2 | KA Core | 符号化とフレーミング | 検証済み | NRZ とマンチェスターを比較し、フレーム用のエスケープを読み、区切り方式と長さ方式を比べる。[確認記録](endgame-direct-link-audit.md) |
| 3 | KA Core | 媒体アクセス制御 | 検証済み | スロット付き ALOHA の空き・成功・衝突と、固定時分割の割り当て・空き枠を比較する。[確認記録](endgame-shared-channel-audit.md) |
| 4 | KA Core | Ethernet と Wi-Fi | 検証済み | Ethernet のフレームと全二重、Wi-Fi の送信待機・確認・再試行と接続先切り替えを扱う。[確認記録](endgame-wired-wireless-audit.md) |
| 5 | KA Core | スイッチング、全域木、VLAN | 検証済み | 送信元の学習、VLAN 内の転送とタグ付き区間、全域木によるループ回避と切り替えを扱う。[確認記録](endgame-campus-lan-audit.md) |
| 6 | KA Core | データセンター・キャンパス等の LAN トポロジー | 検証済み | キャンパス LAN の３層をたどり、集約装置と上り線の故障の影響、容量の制約を比べる。[確認記録](endgame-campus-lan-audit.md) |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 変調・帯域・媒体の基本を説明 | 検証済み | 自由な説明に代えて、条件に合う媒体、２種の変調で読んだビット、帯域とビット速度を選ぶ。[確認記録](endgame-direct-link-audit.md) |
| 2 | KA Core | 媒体アクセス制御プロトコルを詳しく説明 | 検証済み | 自由な説明に代えて ALOHA の送信と再試行を順に並べ、端末数と送信確率の違いによる成功率を比べる。[確認記録](endgame-shared-channel-audit.md) |
| 3 | KA Core | 符号化とフレーミングの兼ね合いを理解 | 検証済み | 符号化の同期しやすさ、境界を表すバイト数、境界を見失ったときの再同期を比較する。実回線での測定は未評価。[確認記録](endgame-direct-link-audit.md) |
| 4 | KA Core | Ethernet の実装を詳しく説明 | 検証済み | 自由な説明に代えてフレームの欄を組み立て、最短フレーム長、FCS の不一致、全二重での送受信を判断する。[確認記録](endgame-wired-wireless-audit.md) |
| 5 | KA Core | スイッチングを説明 | 検証済み | 自由な説明に代えて、学習するアドレスと転送先、タグ処理、転送を止める口を選ぶ。[確認記録](endgame-campus-lan-audit.md) |
| 6 | KA Core | LAN トポロジーの一種を説明 | 検証済み | 自由な説明に代えて、端末から通る層を並べ、故障と負荷による影響を予測する。[確認記録](endgame-campus-lan-audit.md) |
