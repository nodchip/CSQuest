# 項目別評価：DM-Unstructured の半構造化データ概要

2026-11-05 に [CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.122–123 と依頼189の実装・試験・公開版を照合した。原典の２は半構造化データベースの見出しであり、保存・索引・問い合わせの子項目とは別に概要を追跡する。

依頼189では、同じ２つの配達を表・名前付き項目の札・文章で表し、分類と読み方を選ぶ。札は片方にだけ追加項目がある。別の７札で、村・束数の必須、束数の範囲と型、任意の備考の型を検査する規則を選ぶ。さらに別の固定品目で、鍵の取得と文書の札を使う検索、更新時の索引変更を比較する。

[JSON Schema のオブジェクト](https://json-schema.org/understanding-json-schema/reference/object)では名前付き項目の検証と必須指定を分けられる。[PostgreSQL の JSON 型](https://www.postgresql.org/docs/current/datatype-json.html)は JSON に対する処理と索引を提供する。依頼はこれらの全機能を再現せず、文書形式だけで索引の有無が決まるとも主張しない。

`tests/data-formats.test.js`、`tests/document-schema.test.js`、`tests/nosql-models.test.js` の７件が成功。390px 幅の公開版で文書形式の誤答と修正、任意の備考がない札の受理、途中再開、備考が不正な型の札の拒否を確認した。

以上は固定された文書・規則と検索の例であり、概要の一部として部分対応とする。実際の半構造化 DB、一般のスキーマ設計、問い合わせ、運用や性能は評価していない。


2026-11-27 に依頼 `valley-document-model` を再評価した。入れ子の配列を検証して取得・集計し、固定の表と自由な文章との違いを比較できるため、概要を検証済みとした。保存、索引、特定製品や一般の運用は子項目で扱う。原典、検証器との照合、操作は[村の配達の控えをしまう場所を決める](valley-document-model-audit.md)を参照。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。

2026-12-04 に、谷の控えを選ぶ言葉と、試行で表示する名前をそろえた。控えの決まりを試す画面では、各控えを受け付けたか、どの欄で止まったかを示す。規則が必要な14例の検査結果と、正答判定の一致を再確認した。
