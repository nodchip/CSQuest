# 振り向くと遅れて光る窓を調べよう

CS2023 の GIT-Immersion を扱う。工房は近い展示品を細かく描き、頭の動きに合わせて表示を更新する時間を見直しました。

## 検証の根拠

- 19ms=3+5+4+7。フレーム周期約11.11ms。描画が4→1で他が一定なら合計16ms。実機の遅延は測らない。

重ならない時間の固定値を比較します。装置の表示発光時刻、再投影、フレーム落ちや快適性を実測しません。

## 操作型での確認

19 msの教材用逐次計測と更新間隔を区別する。次に90 Hzの固定周期で描画の完了後に来る更新まで待つモデルとし、描画を４ msから１ msに短縮したときの待ちと全体の差を同じ動作位相で比較する。描画詳細の切り替えは模型の描き分けで扱う。ハードウェアの実測や追跡予測は含まない。[動作から表示までの計測例](https://pubmed.ncbi.nlm.nih.gov/26780797/)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Frame Submission](https://github.com/KhronosGroup/OpenXR-Guide/blob/main/chapters/frame_submission.md)
