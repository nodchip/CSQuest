# 端末を閉じて開き直しても、確認した時刻と途中の操作を区別しよう

CS2023 の SPD-Mobile を扱う。旅人は端末を戻して、確認した時刻とまだ受理を確認できない予約を区別できました。

## 検証の根拠

- 責任を分ける。画面／確認した時刻、読込み中、失敗を状態に応じて表示、状態を整理する部品／選んだ便とどの表示が必要かを持つ、データを扱う部品／端末の写しと遠隔の台帳を扱い、保存時点や更新の結果も渡す。
- 配布方法と実際の体験。案内の目的／同じ時刻と、古い写しの表示を使えるようにできる、利用の環境／通知、端末の機能、オフライン保管はOSやブラウザー、選んだ実装で変わる、再開／保存した状態と、予約の受付が終わったかを別に確認。

固定の２構成で状態を選ぶ代替体験です。AndroidやiOS、すべてのブラウザーでの永続化や実機の操作は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Developers App Architecture](https://developer.android.com/topic/architecture)
- [Android Developers Build an offline-first app](https://developer.android.com/topic/architecture/data-layer/offline-first)
