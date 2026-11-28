# 値を置いてから合図を出し、受け取ったら返事をする

CS2023 の AR-Performance-Energy を扱う。送り手の書込みと受け手の読取りを、対応する通知で順序づける。共有場所を再利用する場合は、読取りが済んだことも確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの作業の引渡し | 直接 | WindowsのネイティブCでRelease/Acquireの番号と受け取りの返事を使用。10,000回、値の不一致0、最終値30,007。Clang AArch64向け出力にstlr/ldar。 |
| 順序の条件 | 代替 | 対応する通知を観測した場合・まだ前の番号の時、共有欄を再使用する条件を選択。 |

二人の短いネイティブ例とAArch64命令生成。一般の弱い順序で起きる全挙動、実ARMの実行、待ち時間、自由な同期設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ISO C Working Draft N2310](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2310.pdf)
- [Rust Atomic Ordering](https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html)
