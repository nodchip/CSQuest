# 配達台帳を元に戻せる形に分ける

谷の依頼 `valley-ledger-normalization` は「配達札を一枚に絞れる列を探す」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Core CS Core トピック 6、学習成果 7（印字116頁） | 講座名と登録者が一枚の台帳にあるときの更新・追加・削除の異常を選ぶ。講座と登録を分けると、講座名が食い違わず、登録者がいない講座を残せる。同じ村の複数の薬草を１欄の一覧にする場合と、行を分ける場合も比べる。 |
| DM-Relational KA Core トピック 6a（印字117頁）、学習成果 7（印字118頁） | ５列の台帳の３通りの分け方を試す。共通列の閉包から無損失性を判定し、分割表に射影した規則から元の従属性が導けるかを別に確かめる。３行から結合で５行に増える例、３行は戻るが元の規則を１つ確認できない例、両条件を満たす例がある。 |
| DM-Relational KA Core トピック 6b（印字117頁）、学習成果 8（印字118頁） | 1NF、2NF、3NF の例を判定する。3NF だが BCNF でない例の候補キーと従属性をたどり、２つの表が BCNF で無損失になる分け方を選ぶ。その場合でも各表の制約だけでは元の規則を守れない例を示す。 |

選択した分け方、関数従属性、固定の行を使う代替評価。任意のスキーマ設計、多値従属性を使う正規形、自由な説明と証明は評価外。無損失の判定は、固定例がたまたま元に戻るかに加えて、共通列から片方の表をすべて決められるかを確認する。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字116〜118頁、[Database System Concepts 第７版の著者による資料](https://www.db-book.com/slides-dir/PDF-dir/ch7.pdf)、[RPI の正規化講義](https://cs.rpi.edu/~sibel/csci4380/fall2026/course_notes/normalization.html)。
- `tests/valley-ledger-normalization.test.js` は５列の３つの分解を独立した２行の等値パターンの列挙と照合した。結合後の行、正規形、保存されない従属性と達成も検査した。 `tests/fd-closure.test.js` と `tests/ledger-anomalies.test.js` は再利用した正規形・分解・異常の模型を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。３つの異常の誤答、行が増える分解、無損失でも依存性を保存しない分解、修正、途中再開、全７段階、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-ledger-normalization.playwright.js`
