# ガラス飾りで反射する光と通る光を追おう

CS2023 の GIT-Shading を扱う。工房のガラス飾りに、面で反射する光と奥へ通る光が描かれました。

## 検証の根拠

- Phong の角度係数 0.5² = 0.25。Snell では sin(透過角) = 0.5、透過角は30°。

面のつやと一つの平らな境界を扱う。任意形状の交点探索、自己交差回避、複数波長、完全なレンダラーの実装は評価範囲外。

## 操作型での確認

余弦を使う角度係数を指数2と8で比べる。反射方向から60度離れた明るさは0.25と約0.004になる。簡略化した微小面の向きの分布を変えると、左右の方向へ返る光が増える。空気からガラスへ入る光はこの設定で30度に屈折し、傾きを保って逆向きに当てると100%反射する。内側からの入射角を30度に変えると約48.59度で抜ける。境界では偏光を平均した Fresnel 反射率を計算する。粗さの例は微小面同士の遮りを省略する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PBRT: Roughness Using Microfacet Theory](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory)
- [PBRT: Specular Reflection and Transmission](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission)
