# 知らせと絵と音を、同じ箱で運ぶ

CS2023 の AR-Representation を扱う。文字・画像・音をビット列で伝えるため、文字の符号化、画素の配置、標本ごとの振幅と時刻を形式に合わせる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 文字・画像・音の符号化 | 直接 | PythonでUTF-8 41 E7 81 AF、P6 2×2 RGB画素部12バイトの構造、8000 Hz・16ビットのWAVを書いて4標本・ペイロード8バイトを読み直して確認。 |
| 形式を選ぶ | 代替 | 同じバイト列を扱う形式でも、色の並び、チャンネルと時間、符号化の規則が異なることを選択する。 |

小さな三例の符号化だけを検査。多数の文字や文字列の正規化、画像の色管理・圧縮、オーディオ機器の測定や再現品質、自由な形式設計は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 3629 UTF-8](https://www.rfc-editor.org/rfc/rfc3629)
- [Netpbm PPM Format](https://netpbm.sourceforge.net/doc/ppm.html)
- [Microsoft PCM Data Packing](https://learn.microsoft.com/en-us/windows/win32/multimedia/devices-and-data-types)
