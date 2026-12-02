# 伝言口に残った札を受け取る

CS2023 の PDC-Communication を扱う。

## 検証の根拠

開いていて空、データ取得、全書き口閉鎖後の終端を区別する。読み取り上限2枚と16枚でバッファから取り出した枚数を比較し、残りが次の読み取りに回ることを確かめる。二つの書き口の片方を閉じても送信でき、最後を閉じたあとも残りを読んでから終端になる。複数書き手の割り込みや性能は扱わない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Python パイプ | 直接 | Windows の Python 3.15.2 で os.pipe、非ブロッキングの読み口に os.read、開いた空でBlockingIOError（errno 11）、書いた後にABC、書き口を閉じ空になった後に長さ0を確認した。 |

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python os.read と os.set_blocking](https://docs.python.org/3/library/os.html#os.set_blocking)
