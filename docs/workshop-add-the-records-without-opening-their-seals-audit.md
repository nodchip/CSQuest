# 封を開けずに集めた答えが届きました

CS2023 の AR-Security を扱う。元の記録を読む権限と計算を頼む権限を分け、暗号文で足した結果を許された係だけが復号した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実ライブラリで暗号文の計算 | 直接 | node-seal 7.0.0のMicrosoft SEAL WebAssembly版、BFVで四つの位置を処理した。暗号文の足し算を復号して[13,8,8,9]、掛け算で[36,12,7,0]。同一入力の再暗号化は別の暗号文となり、復号で同じ値。いずれも照合した。 |
| 費用と公開範囲を選ぶ | 代替 | 未圧縮の保存サイズは入力と加算131,185バイト、乗算196,721バイト。復号者が測った余裕は一試行の順に45・44・14ビット。結果を誰にどこまで開示するか、正しさを何で確かめるか選ぶ。 |

公開の固定値とローカルのBFVライブラリによる正しさの確認。実運用のパラメーター選定、長い演算列、処理時間、秘密の構成や安全性、復号鍵の保管と結果の開示全体は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft SEAL homomorphic encryption library](https://github.com/microsoft/SEAL)
- [node-seal 7 wrapper](https://github.com/s0l0ist/node-seal)
