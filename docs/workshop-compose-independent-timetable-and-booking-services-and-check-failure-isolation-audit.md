# 予約が休みでも船の時刻を知らせよう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 予約の係を休ませた状態で、同じ依存先を待つ構成と独立して時刻を返す構成を切り替える。共通の入口を閉じれば、分割していても両方に届かない。
- 時刻09:10を読んだあと、予約の停止中は未受付を伝え、再開してから一件だけ記録する。ゲーム内の状態遷移の検証で、本番の可用性は評価しない。
- Node v26.13.1、127.0.0.1のみ。独立した時刻・予約サーバーと共通の入口を開いた。通常は両方200、予約のサーバーだけ停止後、時刻は200で09:10、予約は503。（変更前のループバック試験）

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
