# 二つの地図板で、札の送り方を確かめよう

CS2023 の GIT-Interaction を扱う。旅人は端末の戻る操作を残しながら、地図を同じ方法でも別のボタンでもめくれるようになりました。

## 検証の根拠

- 試作の閾値40と80に、同じ60 CSS画素を入力。例示の値を端末の既定と混同しない。

試作値と公開された端末設計を照合します。物理的なiOS・Androidの全機種で測った結果は含みません。

## 操作型での確認

地図板の縁からの距離、指の移動量、地図板ごとの閾値に基づき、表紙に戻るか、次の札が出るかを求める。同じ動きを二つの模擬機器で試し、押し札でも同じ札を開く。ここでは実機の戻る操作、拡大や感度、表示倍率による物理距離の違いを測定していない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Apple Human Interface Guidelines: Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)
- [Android: Ensure compatibility with gesture navigation](https://developer.android.com/develop/ui/views/touch-and-input/gestures/gesturenav)
