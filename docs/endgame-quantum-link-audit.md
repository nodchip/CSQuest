# 離れた塔に水晶の状態を届ける

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=201) 印字201頁、NC-Emerging の KA Core トピック3と学習成果3に対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 光が失われる | 未知の量子状態を途中で完全に複製できない。もつれを作る別の操作が要る。 |
| もつれ交換 | Ａ–ＢとＢ–Ｃの共有ペアを作り、Ｂで手元の２量子ビットを共同測定し、結果を古典通信で伝える。 |
| 成功確率 | 独立で成功確率が1/2の２区間が同じ試行で成功する確率は1/4。交換自体は成功すると仮定する。 |
| 量子メモリー | 保持した組が利用できれば別の試行で作った組と交換できる。状態が崩れたら作り直す。 |
| テレポーテーション | 共有したペアを用意し、送り手が入力と片方の量子ビットを測り、２ビットを送り、受け手が補正する。 |
| 補正 | 左のビットを位相、右をビット反転の指定とし、10でＺだけを選ぶ。 |
| 古典通信の遅れ | 測定結果が届くまで、受け手は必要な補正を判断できない。もつれだけでメッセージは送れない。 |
| 鍵配送 | 認証済みの古典通信を使い、誤りを評価し、安全性の前提が成り立つ場合に鍵を作る。 |

交換と補正は理想的な量子ゲートで扱い、光の損失は確率の固定例とする。鍵配送の安全性は認証・装置・誤りの仮定に依存する。安全性の証明、装置の脆弱性、実機での誤りと保持時間の測定、量子ネットワークの実装は未評価。学習成果3の自由な説明に代えて、もつれの分配、量子状態の転送、鍵配送のそれぞれで必要な条件を選ぶ。 [Bennett ほかの原論文](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.70.1895) · [RFC 9340](https://www.rfc-editor.org/rfc/rfc9340.html) · [Shor と Preskill の BB84 論文](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.85.441)

`tests/new-entrances.test.js` で８場面の判定と保存形式を検証し、Ｚ補正を既存のテレポーテーション・もつれ交換のモデルで照合した。`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-quantum-link.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択順の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-quantum-link.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original widescreen ending illustration for Japanese fantasy educational adventure CSQuest. Use project-owned reference only for Alto's dark hair, blue tunic, ochre scarf and fine textured watercolor storybook style. New night scene on a stone relay tower balcony overlooking a ravine. Alto and a scholar inspect two small aquamarine crystals placed apart on an old wood instrument, while lamps illuminate a distant opposite tower and a messenger stands poised to carry a folded note. Starlit violet and warm amber lighting, recognizable gestures and natural materials. No beam between the crystals, no symbols suggesting faster-than-light signal, no text, numbers, labels, logos, graphic overlay or watermark. Wide 16:9 art.

</details>
