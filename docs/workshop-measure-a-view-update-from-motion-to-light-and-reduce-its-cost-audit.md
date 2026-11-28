# 頭を動かしてから景色が出るまでの時間を測ろう

CS2023 の GIT-Immersion を扱う。工房は近い展示品を細かく描き、頭の動きに合わせて表示を更新する時間を見直しました。

## 検証の根拠

- 19ms=3+5+4+7。フレーム周期約11.11ms。描画が4→1で他が一定なら合計16ms。実機の遅延は測らない。

重ならない時間の固定値を比較します。装置の表示発光時刻、再投影、フレーム落ちや快適性を実測しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Frame Submission](https://github.com/KhronosGroup/OpenXR-Guide/blob/main/chapters/frame_submission.md)
