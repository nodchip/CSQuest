# 同じ色の計算をまとめて任せる時、移す時間まで比べよう

CS2023 の SPD-Embedded を扱う。工房は規模に合う方を選び、処理が終わった色だけを表示しました。

## 検証の根拠

- この模型の処理時間。少ない色／0.10ms／合計2.0ms、多い色／4.0ms／渡す1.2ms＋計算0.4ms＋受取0.8ms、依存／後の表示は、処理完了を確認してから結果を使う／転送・待ちが必要。
- 処理の入出力。入力と出力／決めたデータの構造、使う領域、種類を登録、実行／どのデータの組に同じ処理を行うか、必要な依存を指定、完了／実行が終わり、読み出せると確認する。

固定の時間と処理の比較です。GPUの実機測定、特定APIの自由なプログラム、実際の性能や並行実行の保証は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos Vulkan Specification Compute Shaders](https://docs.vulkan.org/spec/latest/chapters/pipelines.html#pipelines-compute)
