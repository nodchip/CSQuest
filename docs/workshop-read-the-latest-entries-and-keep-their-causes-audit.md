# 二つの書庫で知らせの控えをそろえる

CS2023 の PDC-Communication を扱う。

## 検証の根拠

更新完了後で同期前の読み取りと、反映後の読み取りを比較する。依存する橋の知らせと返信の配送順を操作し、独立した知らせは先に出せる一方で、返信は元の通知まで保留する。競合した二つの控えを配送し、共通の版選択規則によって収束するところを観察する。複数キーの合成、分離レベル、他の競合解決規則や一般の証明は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定履歴の解釈 | 直接 | 更新の完了後に古い値を読んだ履歴は別の書込みが無ければ線形化できない。返信の依存は A→B、二つの写しの収束は到達と同じ解決規則が条件。既存の取引と台帳方式の依頼でも関連性質を確認。 |

固定履歴と競合規則。複数キーの合成、取引の分離レベル、同時書込みの別の解決方法、ブロックチェーンの方式や一般の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Herlihy and Wing Linearizability](https://cs.brown.edu/~mph/HerlihyW90/p463-herlihy.pdf)
- [etcd API guarantees](https://etcd.io/docs/v3.6/learning/api_guarantees/)
