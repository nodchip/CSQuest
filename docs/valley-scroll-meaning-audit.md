# 巻物の言葉を数と座標で表す

CS2023 の DM-Unstructured を扱う。隣接する語の組を数える TF-IDF と、周囲の語を予測する Skip-gram・負例サンプリングを、巻物から作るベクトルの保存と検索に関連づけて扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 語の組の重み | 底2の対数、四冊のうち二冊が含む二語の DF。A2、B1。三語はAに一回だけ | IR Book、既存 bigramScore |
| 手本からの学習 | 中心語に対し実際に出た語を予測。負例サンプリングでは選んだ組を用いる | Mikolov ら、既存 skipgramState と negativeState |
| 保存と比較 | 巻物番号と頻度ベクトル。距離の同点とコサイン、ゼロベクトル | pgvector、既存 vectorSimilarity |

四冊の分割済みトークンと固定の二次元モデルによる評価。日本語の分かち書き、学習とモデルの実装、実コーパス、近似索引の再現率、ベクトル DB の構築や実検索の品質は評価対象外。原典の親項目1の関連内容は扱うが、集計は子項目のみ。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/information-retrieval-book.html)
- [Mikolov ら Word2Vec と負例サンプリング](https://arxiv.org/abs/1310.4546)
- [pgvector の距離検索](https://github.com/pgvector/pgvector)
