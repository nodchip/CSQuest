# 互いの準備を待つ二人に、先に知らせる順番を決めよう

CS2023 の SE-Formal を扱う。

## 検証の根拠

最初の待ち合わせと、北・南の二段階を操作で区別する。以前のTLCでは循環時に1状態、循環を除いた場合に3状態を確認した。実際の通信停止の誘発や運用は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
