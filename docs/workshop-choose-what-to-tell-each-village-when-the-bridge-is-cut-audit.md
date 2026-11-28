# 橋が使えない間の記録の答え方を決められました

CS2023 の PDC-Communication を扱う。分断時に古い写しを扱う方法と、確定した記録を待つ方法を用途に分けて決めた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の二拠点履歴 | 直接 | 東が認識する履歴は、西で更新があった場合もない場合も同じ。東で古い値を返す、更新が届くまで完了しない、どちらも用途との関係を検査。 |

二地点・一つの確定書込み・一つの読取りの固定例。一般の不可能性証明、処理時間の評価、CAP の異なる定義、実ネットワークでの運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gilbert and Lynch CAP proof](https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf)
