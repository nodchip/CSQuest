# 薬師と商人と村の約束を、分けた帳面からたどる

二種類の草と二つの届け先などを実際に分け、共通する欄で結んだ行を数える。同じ照合手順でも、どの規則と記録を選んだかによって余分な行が0・1・2になる。候補キーや業務の制約が成り立つことを一つの見本から証明する課題ではない。

CS2023 の DM-Relational を扱う。四つの札と三者の組の既存模型を使い、多値従属性と結合従属性の制約、元にない行の反例を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立する二種類 | 4組から4組、2組から余分に2組になる結果を比べ、左辺がキーかを選ぶ | Fagin の多値従属性、既存 multiJoin |
| 三つの射影 | 二つの二者関係で増えた行と、三つ残した結果を比較 | Fagin の PJ/NF、既存 joinProjection |
| キーと結合 | 全三列で一意でも、七組が八組に増える場合を確認 | 結合従属性とキーの区別 |

選択と固定模型から判断する代替評価。仮定した依存性以外の一般の判定、完全な公理体系、自由な証明・分解、実DB の設計や運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Fagin 多値従属性と第4正規形](https://www.comp.nus.edu.sg/~lingtw/papers/fagin.pdf)
- [Fagin 投影・結合正規形](https://research.ibm.com/publications/normal-forms-and-relational-database-operators)
- [Maier 射影・結合](https://web.cecs.pdx.edu/~maier/TheoryBook/MAIER/C08.pdf)
