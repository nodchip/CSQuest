# 機関の命令と、橋を結ぶ通信の状態を追う

CS2023 の SF-Foundations を扱う。命令番号と状態は既存のinstruction-cards.jsで実行する。接続の表は、RFCの典型的な能動開設・片側ずつ閉じる経過から一部を抜き出した。実際のループバックはNode.jsのallowHalfOpenを双方で設定して、Windowsで三時点を観察した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令を解釈する模型 | 代替 | 既存の命令モデルを入力0と3で実行し、制御の順序と結果を入出力条件の説明から選ぶ。 |
| TCPと同じ時刻の状態 | 代替 | RFCの経過に出来事を当てはめる。Node.jsのループバック接続を片側ずつ閉じ、netstatでESTABLISHED両端、FIN_WAIT_2/CLOSE_WAIT、TIME_WAIT/接続なしを観察した。 |

接続のシナリオは一例。実測で短いSYN状態などのすべてを捕捉したわけではない。TCPの実装や障害時遷移の網羅、任意の計算機の説明や自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 9293 TCPの状態機械](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.3.2)
