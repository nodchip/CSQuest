# 鐘の節を聞き、拍に合う伴奏を作ろう

CS2023 の SPD-Interactive を扱う。工房の鐘を聞き取れる強さで、低い伴奏が二度入りました。

## 検証の根拠

- ４拍の合図。１／0秒。鐘が鳴る、２／0.5秒。鐘が鳴る、３／1.0秒。鐘が鳴る、４／1.5秒。鐘は休み。
- 二つの音が重なるとき。元の鐘／音の高さ、鳴り始めと休みを保つ、伴奏／低い音を短く鳴らし、強さを小さくする、重なる音／出力の最大値、拍の位置、休みを合わせて確認する。

固定の節の拍・休み・強さを組み立てる代替体験です。任意の曲の作曲、演奏とのリアルタイム同期、聴感による評価は行いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
