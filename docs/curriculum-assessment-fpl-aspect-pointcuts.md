# FPL-Aspect：ポイントカットの教材評価

評価日：2026-11-05。[CS2023 印字 p.136](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の Non-core トピック４・４a と [AspectJ Programming Guide](https://eclipse.dev/aspectj/doc/latest/progguide/progguide.html)を参照し、依頼323を確認した。両項目の判定は「部分」。

依頼では操作の実行を節目とし、預入と引出、または全操作を選ぶ条件を切り替えて共通記録の対象を比較する。記録の前・正常終了後・例外後・終了後を別に選ぶ。２種類の固定条件に限られ、一般のポイントカットや実言語の指定子・構文・実装能力は評価しない。

`tests/aspect-ledger.test.js` の３テストは、対象条件と記録時機、成功・例外・対象外、達成条件と途中記録を検査する。ローカル版の390・1280px幅で例外後の予測、途中復元、キーボードと元の依頼の達成を確認した。選択肢を操作できることは、一般的なアスペクトの設計や AspectJ のコードを記述できる能力の証明ではない。

## 2026-11-28 の再評価

工房の依頼で該当する台帳行を再評価した。操作、判定、評価の範囲は[今回の検証記録](workshop-woven-records-audit.md)を参照。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。

## 2026-12-03 の再評価

工房の依頼で、名前・引数・戻り値の条件をそれぞれ適用し、対象の道具を確認する操作を追加した。呼出し側と呼び出された側の控えや、指示書に手順を入れる時点も比べる。一般のポイントカット記述は評価しない。 [操作と検証の記録](workshop-woven-records-audit.md)
