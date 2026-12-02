# 港と山の帳面で言葉の印を数えよう

CS2023 の AI-NLP を扱う。標準コーパスを三目的に割り当て、実際の試験分の集計を比較し、注釈欄の欠測を読む。

## 検証の根拠

- UD 2.18 の両試験ファイルを実際に走査。sent_id と整数 ID を採り、英語 2077 文・25094 語、日本語 543 文・13034 語。英語動詞2605、日本語動詞1536・助動詞1484。英語の FEATS 記載17362、日本語101。日本語動詞1536の FEATS はすべて未記入。

既集計表を読んで判断する。未加工の文章への手作業による品詞付け、資料取得・整形、タグ付け器の訓練、一般の品詞精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UD English EWT 2.18 試験分](https://github.com/UniversalDependencies/UD_English-EWT/blob/r2.18/en_ewt-ud-test.conllu)
- [UD Japanese GSD 2.18 試験分](https://github.com/UniversalDependencies/UD_Japanese-GSD/blob/r2.18/ja_gsd-ud-test.conllu)
- [WMT19 翻訳課題](https://statmt.org/wmt19/translation-task.html)
- [Stanford IMDb](https://ai.stanford.edu/~amaas/data/sentiment/index.html)

## ???????

帳面と評価目的を照合し、小数の補助行を除いて印の割合を計算する。空欄のある帳面で形を読み直す例を試す。

- [Universal Dependencies](https://universaldependencies.org/)
- [WMT19 の翻訳課題](https://www.statmt.org/wmt19/translation-task.html)
- [Stanford のレビュー分類用資料](https://ai.stanford.edu/~amaas/data/sentiment/)
