# 古くなった鍵の要求から、今の帳面を守れました

CS2023 の PDC-Coordination を扱う。期限が過ぎた貸出と現在の貸出を区別し、更新を受ける場所で番号を比較した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ローカル etcd の期限と改訂番号 | 直接 | 一時的な1メンバーのetcdで、旧 lease の期限後に保持キーが消え、新しい保持キーの mod_revision が増えることを確認。更新をそのキーの現在の改訂に条件づけ、旧番号を拒否・新番号で値9を記録した。 |

一つのローカルetcdプロセスと固定の条件付き更新。外部装置の障害、複数拠点の信頼性、任意のロック実装や実行時間は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [etcd leases and transactional comparisons](https://etcd.io/docs/v3.6/learning/api/)
- [etcd concurrency API](https://etcd.io/docs/v3.6/dev-guide/api_concurrency_reference_v3/)
