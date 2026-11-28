# 伝言口から読み終わりまで確かめられました

CS2023 の PDC-Communication を扱う。パイプから読み取れた数と読み手が待てる状態、入力の終わりを区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Python パイプ | 直接 | Windows の Python 3.15.2 で os.pipe、非ブロッキングの読み口に os.read、開いた空でBlockingIOError（errno 11）、書いた後にABC、書き口を閉じ空になった後に長さ0を確認した。 |

固定パイプの一例。ノンブロッキングや終端の扱いはAPIや装置の種類に依存する。複数の書き手、実ネットワーク、入力バッファのサイズや処理速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python os.read と os.set_blocking](https://docs.python.org/3/library/os.html#os.set_blocking)
