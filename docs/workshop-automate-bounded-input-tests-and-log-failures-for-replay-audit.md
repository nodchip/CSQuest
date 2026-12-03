# 同じ印から札を作り、合わなかった札をもう一度試そう

CS2023 の SE-Validation を扱う。

## 検証の根拠

JavaScriptの固定の擬似乱数生成を使い、シード113では8件、114では15件を受理する。24件の架空の整数を上限4の予約モデルで検査する。攻撃入力や実対象は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SE-Validation 対応表](coverage-se-validation.md)
