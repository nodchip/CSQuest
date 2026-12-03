# 返事のない注文を送り直そう

CS2023 の SF-Reliability を扱う。

## 検証の根拠

注文の紛失と返事の紛失、同じ番号での再送、点灯と加算の違いを操作して調べる。最後は二回とも応答しない模型で、再送の上限と未確認の案内を確かめる。実際の通信や分散環境での永続化は試さない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
