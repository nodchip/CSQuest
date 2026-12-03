# 推薦方法を過去と将来の感想に分けて比べる

GroupLens Research Group の [MovieLens latest-small](https://files.grouplens.org/datasets/movielens/ml-latest-small-README.html) を用いた教材用の集計。再生成するときは配布元のZIPを取得し、`python scripts/verify-workshop-recommendations.py <zip>` を実行する。入力は [TensorFlow Datasets に掲載の SHA-256](https://raw.githubusercontent.com/tensorflow/datasets/master/tensorflow_datasets/url_checksums/movielens.txt) で固定する。

2017年1月1日0時（UTC）より前の86,220件で候補を選び、以後の14,616件と照らし合わせた。4以上を高評価とし、以前に少なくとも5件を高評価し、後から高評価した未評価の候補がある26人、886組を比較した。人気順は過去に高評価した人数、個人向けは直近の高評価5件との評価者集合のJaccard類似度の最大値で並べた。同点は人気順、作品IDの順。以前に評価した作品は両方式の候補から外した。

| 上位の件数 | 人気順で合った件数 | 人気順で1件以上合った人数 | 個人向けで合った件数 | 個人向けで1件以上合った人数 |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 16 | 8 | 11 | 6 |
| 10 | 29 | 10 | 22 | 7 |
| 20 | 53 | 12 | 47 | 10 |

これは一つの標本・期間と、この二つの方式でのオフライン比較。生成される値は集計のみ。作品名、利用者ID、個々の評価はゲームへ含めない。配布元の利用条件には出典の明記、配布時に同一条件を付けること、収益目的での利用には事前の承諾が必要であることが含まれる。
