# 遠くの村へ祭りの競技を届けよう

CS2023 の SPD-Game を扱う。

## 検証の根拠

- 区切りごとの転送時間と、手元に残っている再生可能時間から絵が止まる時間を計算する。品質を切り替えたときにゴールの絵と実況の時点を照合する。
- 四つの村で同じ区切りの写しを再利用し、全観客への送信量と、会場から出る枚数を比較する。一つの村で二つの品質が必要な条件も試す。

架空の配信模型。実配信、実際の伝送やキャッシュの運用、広域の遅れや競技運営は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 8216 HTTP Live Streaming](https://www.rfc-editor.org/rfc/rfc8216.html)
