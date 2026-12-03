# 棚と場所の控えで、同じ札を探そう

CS2023 の SE-Validation を扱う。

## 検証の根拠

128枚の実配列と索引から同じ16件・32件を探索し、見つかった枚数とデータを読んだ回数を求める。準備128件の扱いを変え、検索範囲と準備を区別する。比較の最後に別の8192件・2048問を使って実際のブラウザーで8回ずつ測ることができる。全8回と中央値を共通の尺度で示す。端末の違いや実運用での性能は保証しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: High Resolution Time](https://www.w3.org/TR/hr-time/)
