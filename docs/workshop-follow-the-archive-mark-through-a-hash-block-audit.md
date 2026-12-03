# 文庫の小さな札から照合の印を作ろう

CS2023 の AL-Foundational を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 埋める | UTF-8のバイト、0x80、元のビット長を実際に格納する。 |
| 語を増やす | 32ビットの回転・移動と加算から64語のスケジュールを計算。 |
| ダイジェスト | 固定例の64ラウンドを計算し、最終出力をPythonのhashlibで独立に照合した。 |

固定の一ブロック教材。汎用製品に組み込むライブラリ、ハッシュの安全性実験や鍵の管理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Secure Hash Standard FIPS 180-4](https://csrc.nist.gov/pubs/fips/180-4/upd1/final)
- [Python hashlib](https://docs.python.org/3/library/hashlib.html)
