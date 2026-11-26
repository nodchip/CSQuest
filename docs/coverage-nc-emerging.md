# NC-Emerging：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.201。[既存の調査](nc-emerging.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | ミドルボックス | 検証済み | 負荷分散、共有キャッシュ、NAT、フィルタ、学習モデルの警告と運用目標を扱う。[確認記録](endgame-programmable-relay-audit.md) |
| 2 | KA Core | ネットワーク仮想化、SDN、データセンターネットワーク | 検証済み | 制御と転送を区別し、規則の配布順と、共通の物理網で仮想ネットワークを分離する条件を選ぶ。[確認記録](endgame-programmable-relay-audit.md) |
| 3 | KA Core | 量子ネットワーク | 検証済み | もつれ交換、損失と保持、古典通信を伴うテレポーテーション、量子鍵配送の前提を扱う。[確認記録](endgame-quantum-link-audit.md) |
| 4 | KA Core | 衛星、ミリ波、可視光 | 検証済み | 衛星の往復時間の下限と低軌道の切り替え、ミリ波・可視光の遮蔽と反射を比較する。[確認記録](endgame-propagation-paths-audit.md) |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | ミドルボックスの進歩の価値を説明 | 検証済み | 自由な説明に代えて、処理量、遅延、判定に使えるデータを比べ、運用での判断を選ぶ。[確認記録](endgame-programmable-relay-audit.md) |
| 2 | KA Core | SDN の重要性を説明 | 検証済み | 自由な説明に代えて、既存規則が使える条件と、制御側から規則を調整・検証する順を選ぶ。[確認記録](endgame-programmable-relay-audit.md) |
| 3 | KA Core | 量子ネットワークの付加価値を説明 | 検証済み | 自由な説明に代えて、離れた地点でのもつれ利用、量子状態転送、鍵配送に必要な手順と制約を選ぶ。[確認記録](endgame-quantum-link-audit.md) |

依頼1161は [NASA の軌道解説](https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits/)、[NIST の遮蔽測定](https://www.nist.gov/ctl/wireless-networks-division/millimeter-wave-channel-sounding-and-modeling)、[IEEE 802.11 の光通信資料](https://mentor.ieee.org/802.11/dcn/17/11-17-1048-02-00lc-lc-for-802-11-pdf.pdf)を参考にした比較用模型。衛星は高度の２倍を伝搬距離の下限とし、ミリ波・光の経路強度は架空の仮定。反射や遮蔽の普遍的な効果、実機の速度や接続は評価しない。`tests/emerging-links.test.js` は８条件の計算・復元・達成を検査する。
