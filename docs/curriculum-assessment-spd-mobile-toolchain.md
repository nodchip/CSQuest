# SPD-Mobile の言語・開発環境教材の個別評価

[原典の範囲照合](curriculum-audit-spd-mobile.md)を踏まえ、2026-11-05 に [SPD-Mobile 台帳](coverage-spd-mobile.md)の 1a・1b を依頼1325の画面、実装、テストと公式資料に照らして評価した。両項目とも **部分** とする。

- **1a モバイルの言語**：Android に Kotlin、iOS に Swift を指定する２つの依頼で言語と開発環境を区別して選ぶ。[Android Studio](https://developer.android.com/studio/) と [Apple の iOS 開発](https://developer.apple.com/ios/get-started/)を参考にした例であり、他の言語・方法を排除しない。言語の構文、設計、実際のコード作成や言語間の十分な比較は評価しない。
- **1b 開発環境**：指定された Android Studio・Xcode を選び、ビルド、仮想端末での確認、実機確認の計画を順に進める。開発環境は起動せず、実際のビルドや端末での試験・デバッグ技能は評価しない。

`tests/mobile-toolchain.test.js` は２依頼×２言語×２環境の選択、手順と従来記録の復元を検査する。`tests/mobile-virtual-sensor.test.js` は仮想値０・９・10・12における閾値の判定、境界の振り返りと記録復元を検査する。仮想値は架空で、実際のセンサーを読まない。画面、途中記録と元の依頼を達成した後の記録保持は [評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js) と `src/mobile-platform-choice.js` を確認し、[進捗記録](progress.md)のローカル・公開版の操作結果を参照する。９・10の境界は公開版でも操作と途中再開を確認した。

これらは元の依頼の達成条件には含まれず、その達成だけでは追加課題の完了を示さない。固定例やテストは、実端末・実開発環境を使った能力、すべての環境の対応や技能の網羅を保証しない。

工房の依頼で再評価した。操作と評価の範囲は[検証記録](workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app-audit.md)を参照。

## 2026-12-03 の操作型教材による再評価

同じ時刻計算を、便がある時点と全便後、古い版の表示機能が使える場合と使えない場合で実行した。次の便が正しく求まっても、使っているOSの版に表示に必要な機能がなければそのまま表示できないことを確認した。小さい画面の再現と、センサーや電池を実機で測る項目を区別した。以前の Kotlin コンパイル試験とは別に、今回は幅390pxと1280pxのローカルブラウザーで操作型教材を検証した。言語でコードを書く技能や実機での測定技能は今回の評価範囲に含めない。
