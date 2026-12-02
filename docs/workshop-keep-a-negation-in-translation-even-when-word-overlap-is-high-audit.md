# 門番への知らせを別の土地の言い方に直そう

CS2023 の AI-NLP を扱う。日本語から英語への候補を意味と一致率の両方で評価し、検索・翻訳・分類の各手法を選ぶ。

## 検証の根拠

- 参照訳は小文字かつ句読点を除いた do not open the gate even if you see the lamp wait until dawn。一語と二語の一致数は参照内の頻度で切った。指示を保つ13語の候補は9/13と5/12、指示を逆にした13語の候補は13/13と11/12。

固定の手作り訳を使う。一語と二語の割合のみで、BLEU 全体や一般の翻訳品質、翻訳器の訓練と自由な翻訳は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [BLEU 原論文](https://aclanthology.org/P02-1040/)
- [WMT19 翻訳課題](https://statmt.org/wmt19/translation-task.html)

## ???????

門番に訳を渡して行動と時刻を比較し、参照との単語・隣接二語の一致を計算する。否定を落とした訳の一致率が高くなる例と、仕事によって出力が変わる例を扱う。
