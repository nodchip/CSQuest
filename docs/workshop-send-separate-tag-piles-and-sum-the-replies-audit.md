# 七枚の荷札を三人で調べる

CS2023 の PDC-Communication を扱う。

## 検証の根拠

三つの係に札の範囲を割り当て、重なる札を含む場合と漏れなく一度ずつ割り当てた場合で合計を計算する。宛先を替えて、担当の荷札と全員向けの知らせが各係に届くか調べる。小計を一通ずつ取り込み、何がそろうまで合計を確定できないか確認する。実ネットワーク、経路表、配置の最適化、任意コードは対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分担と集約 | 代替 | Node Worker を三つ使い、入力を [4,1,7]、[2,8]、[3,5] に分け、小計 12、10、8 と合計30を確認した。 |

固定の入力と配送先。マルチキャストの実ネットワーク、経路表、再送、配置の最適化、任意の集計コードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html#class-worker)
- [RFC 1112 IP Multicasting §1](https://www.rfc-editor.org/rfc/rfc1112.html)
