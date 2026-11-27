# 案内の道具を試作する

旅人の案内所の依頼 `guide-platform-workbench` は「旅に合う案内道具を選ぶ」「案内道具の反応を確かめる」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| SPD-Common CS Core トピック2（印字302頁） | 同じ区間の合計と端末から得る位置を分ける。地区情報を取り寄せる例で、位置の許可、手動選択、圏外、窓口の503を試す。 |
| SPD-Common CS Core トピック3（印字302頁） | 指定された二つの案件に Kotlin と Android Studio、Swift と Xcode を対応させる。CSV を集計する Python と、遊びの側から呼ばれる Lua の役割も比べる。 |
| SPD-Common CS Core トピック4（印字302頁） | 支給された環境でビルド・起動・確認に進む条件を選び、位置利用への許可と代替入力を扱う。模擬端末で境目９・10・12を試し、実物で追加確認する計画を選ぶ。 |
| SPD-Common CS Core トピック5（印字302頁） | 公式資料で値と失敗の条件を知る、動作例をそのまま試す、一か所を変更して予想する、普通と境目の入力を試す、対象端末の差を確認する、の順に進める。 |
| SPD-Common CS Core 学習成果2（印字302頁） | 自動化、既存処理の組合せ、ホストからの呼出しを使い分け、同じ処理を３種類の入力に適用する。自由な列挙は評価外。 |
| FPL-Scripting CS Core トピック9、学習成果1の一部（印字134頁） | 読み込む、赤い印を選ぶ、数える、記録する処理を組み立てて、通常３件・空０件・読込み失敗の結果を確認する。別のシステム作業の自動化は追加の評価が必要。 |

端末の測定、位置 API や窓口の応答、言語と開発環境の組合せは固定シナリオ。実際の Kotlin・Swift・Lua・Python の記述・実行や、実機の性能・権限全般を評価しない。巻物の連結はゲーム内の既存の処理を呼び出す。シェルの並行実行や実際のファイル更新は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Android の位置利用許可](https://developer.android.com/develop/sensors-and-location/location/permissions) と[開発時の試験・デバッグ](https://developer.android.com/studio/debug)、[Apple の SwiftUI 教材](https://developer.apple.com/tutorials/swiftui)、[Python の CSV ライブラリ](https://docs.python.org/3/library/csv.html)、[Lua のマニュアル](https://www.lua.org/manual/5.4/manual.html)。
- `tests/guide-platform-workbench.test.js` は、合計の再利用、到達と失敗の区別、各開発環境を進める条件、境目の結果、作業順・集計順を検査した。従来の位置・開発環境・巻物のテストも実行した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。失敗を同じ結果にする案、元の動作確認を飛ばす順、先に件数を数える順を差し戻し、全８段階を進めた。キーボードでの試行、学習手順の途中保存、達成ダイアログと結末絵、達成後の再開を検査した。 `scripts/guide-platform-workbench.playwright.js`
