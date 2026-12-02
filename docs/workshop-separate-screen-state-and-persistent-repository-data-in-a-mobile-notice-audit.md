# 閉じた案内札を開き直し、控えから続けよう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 即時表示と、選択・送信・受付の返事を別の状態として記録する。画面を閉じて再開しても、台帳への送信回数は一回で、返事の前に受付済みと表示しない。
- 一つの構成だけに控えがある状態を比較し、実装を追加すると他方も控えを読めることを確認する。実OS、権限や保存機能すべては扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Developers App Architecture](https://developer.android.com/topic/architecture)
- [Android Developers Build an offline-first app](https://developer.android.com/topic/architecture/data-layer/offline-first)
