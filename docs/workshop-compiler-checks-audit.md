# 灯りを翻訳する道具の約束を守る

CS2023 の FPL-Translation を扱う。形と数の範囲を検査し、境界と拒否の前後で生成コードの動きを仕様と比べ、ビルドの由来と再現性を分けて確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 構文と境界 | 指示全体を読み、符号なし一桁の文かと0〜8かを別々に確かめ、失敗時は状態を保つ | 固定の仕様と命令の模型 |
| 変更の検証 | 正しい入力、境界、拒否される入力を直接解釈と翻訳した命令で比較。仕様との関係を証明する別の方法も説明 | LLVM Testing Guide、CompCertの仕様と証明 |
| 提供元とビルド | 由来・分離・最小権限・再現性を区別する。Clangの固定オブジェクトを二つの別ディレクトリで作り、同じSHA-256を得た | SLSA Build Track、Reproducible Builds、固定オブジェクト2件 |

教材の命令一種と6入力を扱う。別ディレクトリで得た一致は同じローカルの処理系での試行。コンパイラ全体の形式証明、署名基盤の運用、任意のソースの安全性は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CompCert formal specifications and proofs](https://compcert.org/doc/)
- [LLVM Testing Infrastructure Guide](https://llvm.org/docs/TestingGuide.html)
- [SLSA Build Track](https://slsa.dev/spec/v1.2/build-track-basics)
- [Reproducible Builds Definition](https://reproducible-builds.org/docs/definition/)
