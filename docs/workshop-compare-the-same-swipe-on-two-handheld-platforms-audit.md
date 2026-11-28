# 二つの端末で、同じ身ぶりが同じ結果になるか調べよう

CS2023 の GIT-Interaction を扱う。旅人は端末の戻る操作を残しながら、地図を同じ方法でも別のボタンでもめくれるようになりました。

## 検証の根拠

- 試作の閾値40と80に、同じ60 CSS画素を入力。例示の値を端末の既定と混同しない。

試作値と公開された端末設計を照合します。物理的なiOS・Androidの全機種で測った結果は含みません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Apple Human Interface Guidelines: Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)
- [Android: Ensure compatibility with gesture navigation](https://developer.android.com/develop/ui/views/touch-and-input/gestures/gesturenav)
