# 言語資料の注釈を比べた

CS2023 の AI-NLP を扱う。標準コーパスを三目的に割り当て、実際の試験分の集計を比較し、注釈欄の欠測を読む。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| U | D |   | 2 | . | 1 | 8 |   | の | 両 | 試 | 験 | フ | ァ | イ | ル | を | 実 | 際 | に | 走 | 査 | 。 | s | e | n | t | _ | i | d |   | と | 整 | 数 |   | I | D |   | を | 採 | り | 、 | 英 | 語 |   | 2 | 0 | 7 | 7 |   | 文 | ・ | 2 | 5 | 0 | 9 | 4 |   | 語 | 、 | 日 | 本 | 語 |   | 5 | 4 | 3 |   | 文 | ・ | 1 | 3 | 0 | 3 | 4 |   | 語 | 。 | 英 | 語 | 動 | 詞 | 2 | 6 | 0 | 5 | 、 | 日 | 本 | 語 | 動 | 詞 | 1 | 5 | 3 | 6 | ・ | 助 | 動 | 詞 | 1 | 4 | 8 | 4 | 。 | 英 | 語 | の |   | F | E | A | T | S |   | 記 | 載 | 1 | 7 | 3 | 6 | 2 | 、 | 日 | 本 | 語 | 1 | 0 | 1 | 。 | 日 | 本 | 語 | 動 | 詞 | 1 | 5 | 3 | 6 | の |   | F | E | A | T | S |   | は | す | べ | て | 未 | 記 | 入 | 。 |

既集計表を読んで判断する。未加工の文章への手作業による品詞付け、資料取得・整形、タグ付け器の訓練、一般の品詞精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UD English EWT 2.18 試験分](https://github.com/UniversalDependencies/UD_English-EWT/blob/r2.18/en_ewt-ud-test.conllu)
- [UD Japanese GSD 2.18 試験分](https://github.com/UniversalDependencies/UD_Japanese-GSD/blob/r2.18/ja_gsd-ud-test.conllu)
- [WMT19 翻訳課題](https://statmt.org/wmt19/translation-task.html)
- [Stanford IMDb](https://ai.stanford.edu/~amaas/data/sentiment/index.html)
