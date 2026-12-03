# 一世帯の電力測定から、依頼用の記録を作る

Georges Hebrail と Alice Berard が公開した [Individual Household Electric Power Consumption](https://doi.org/10.24432/C58K54) を [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) に従って加工した。フランスの一世帯で測った有効電力の記録を使う。住所などとの照合や、他世帯への適用は扱わない。

UCIの配布ページからZIPを取得し、`python scripts/extract-workshop-household-power.py <zip>` で `src/workshop-household-power-data.js` を再生成する。配布ZIPのSHA-256は `9f84b46ade8a2d8e1286ec4b2b6c2987a45a755c59f263be3b3b3d10dfbda3ff`。

- 2010年5月25日から7月31日まで、1時間ごとに60件の分平均をワット単位の整数で合計した。60,000で割ると1時間平均のkWになる。1件でも値がない時間は空欄とした。
- 7月1日0時、7月15日14時、8月17日21時の分単位の値を残した。それぞれ欠けた測定は0件、1件、58件。欠けた理由は公開記録から確定できない。
- 全期間、2010年7月・8月に測る予定だった分と観測できなかった分を数えた。六月・七月の予測比較は、当日の値と前日・前週の同時刻がそろった時間を使う。
