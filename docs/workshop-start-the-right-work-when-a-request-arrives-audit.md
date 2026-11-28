# 依頼ごとの仕事を始めて返事ができました

CS2023 の PDC-Programs を扱う。手続きと到着に合わせて活動を作り、枠を守って始め、対応する依頼へ結果を返した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 活動枠と返信 | 代替 | 別々のローカル HTTP クライアント三つに対して、Node のワーカーを要求ごとに作り、活動最大2で、それぞれへの HTML 応答を確認した。数字と完了順 C/A/B はゲーム独自の固定条件。 |

任意の Web サービスやコードの作成、資源回収、失敗時の通知、任意の入力や順番は評価しない。活動を要求ごとに生成する方式と、既存の活動を使い回す方式の性能比較も扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html#class-worker)
