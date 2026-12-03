# 知らせと絵と鐘の音を箱に詰めよう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 文字 | TextEncoderとTextDecoderでA、灯、A灯を実際に変換し、1、3、4バイトを確認する。 |
| 絵 | 4画素を12バイトにして色の順を替える。描画と色名を確認する。 |
| 音 | DataViewで符号付き16ビット・8ビットへの記録を試し、幅で振幅が変わり、標本化周波数で再生の長さが変わることを確認する。 |
| 読む道具 | 箱の形式に合う読み方と、異なるデータをUTF-8として読んだ場合を比べる。 |

既存のPythonによるUTF-8、PPM、WAVの確認に対応する模型。色管理・圧縮、実際の音の再現品質や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 3629 UTF-8](https://www.rfc-editor.org/rfc/rfc3629)
- [Netpbm PPM Format](https://netpbm.sourceforge.net/doc/ppm.html)
- [Microsoft PCM Data Packing](https://learn.microsoft.com/en-us/windows/win32/multimedia/devices-and-data-types)
