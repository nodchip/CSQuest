# 二つの集計案を、重なった札と空欄で比べよう

CS2023 の SPD-Interactive を扱う。係は重複を扱う規則を確かめられる札を、次の受け入れ試験にも加えました。

## 検証の根拠

- 同じ入力を渡す。A、B／２、２、A、A、空欄、B／３、２、空欄だけ／０、０。
- 採用前に残る確認。正確さ／同じ境界・異常入力と期待値を使う、性能／同じデータ量と環境で、差が安定するか測る、保守／説明・修正箇所・依存関係を確認する。

選んだ二つの短い模擬実装を対象にします。AIが作るコード全体の品質や自由なプログラムの評価は行いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
