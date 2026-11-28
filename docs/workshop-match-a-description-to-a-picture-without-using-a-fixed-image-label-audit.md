# 絵と文章の似た特徴を組み合わせた

CS2023 の AI-NLP を扱う。絵文の方向を比べ、対照用の組を選ぶ。答えの候補がなければ確認に回す。

## 検証の根拠

- 内積は両方4、ノルムからコサインは1と1/√2。絵と対応文の得点を高くする処理を CLIP 原論文で照合。

二次元の固定値を使う。実モデルの学習・認識、他資料の精度や画像の偏りは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CLIP 原論文](https://proceedings.mlr.press/v139/radford21a.html)
