# 予約数が在庫を超えるときの動きを確かめ、修正を提案しよう

CS2023 の SE-Teamwork を扱う。工房は担当と確認することを共有し、次に進めました。

## 検証の根拠

- 1枚／承認、残り2／承認、残り2、3枚／承認、残り0／承認、残り0、5枚／断り、残り3／承認、残り−2。
- １枚と３枚／承認して、残り２枚と０枚、５枚／断り、残り３枚、レビューの返信／問題の条件と直した意図を確認し、結果を共有。
- Node.js で在庫3、希望1・3・5を修正前後に照合。修正前に不一致なのは5だけで、修正後は3経路すべて期待どおり。ブラウザーの操作でも条件と修正前後を切り替える。

３種類の固定入力です。自由にコードを読む、修正を書く、実際のプロジェクトで合意する力は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google Engineering Practices: What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)
