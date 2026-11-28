# 二人が互いの返事を待って止まる模型を、進めるように直そう

CS2023 の SE-Formal を扱う。工房は規則と、道具で確かめた範囲を記録しました。

## 検証の根拠

- 両方が相手の準備を待つ／どちらも始められない／初めの一状態でデッドロック、一人目はまず準備を伝えられる／一人目、次に二人目／異なる３状態、デッドロックなし、両方が準備済み／終わった状態を保てる／終了と、途中の停止を区別。
- 知らせが届くこと／この模型は遅れ、紛失や再起動を加えていない、進むこと／どの条件で相手へ伝わるか。待ち続ける場合も検査、試験とモデル／モデルに入れた動きと実際の仕組みを対応させる。
- TLC2 Version 2026.11.28.004411 (rev: 40a7882)。循環する設定は終了11、初期だけの１状態で Deadlock reached。循環を除いた設定は終了0、4 states generated, 3 distinct states found, 0 states left on queue.

架空の二人と有限モデルです。実際のプロトコルの停止を狙う方法、通信操作、出荷・故障や無限状態の検証は扱いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
