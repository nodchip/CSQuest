# 自然な言葉の用件と、式で決めた予約の規則を比べよう

CS2023 の SE-Formal を扱う。工房は規則と、道具で確かめた範囲を記録しました。

## 検証の根拠

- 自然な文／席があれば予約できる／利用する目的や意図を話し合える、TLA+のモデル／残りと予約があり、許す条件と次の値を式にする／どんな状態変化があり得るかを曖昧にせず表す、調べる結果／合計２、残り・予約の範囲等／一定の容量で状態を探索する。
- 利点／条件を確認でき、実行可能な状態や反例を調べられる、費用／表す範囲の選択、学ぶ時間、状態数が増えること、実際の動き／保存や通信は省いた。別の試験も必要。
- TLC2 Version 2026.11.28.004411 (rev: 40a7882)。容量2の予約・取消。5 states generated, 3 distinct states found, 0 states left on queue.

固定のTLA+の予約モデルです。形式言語の自由な記述、実装との形式的な対応や任意の状態空間は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
