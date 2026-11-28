# 頂点とシェーダーをつないで立方体を描いた

CS2023 の GIT-Rendering を扱う。実WebGLの見本を操作し、描画のデータ、順序、更新する状態と再利用を確かめる。

## 検証の根拠

- リポジトリの `webgl-cube-render.js` を使い、24頂点・36索引・２シェーダーの立方体を描く。角度０／45と深さの比較オン／オフをボタンで再描画し、描画情報は表と状態の文でも読める。

固定の立方体で表示プログラムの構成を選ぶ代替。自由な GLSL、任意の幾何、連続アニメーションと実機の速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos WebGL 仕様](https://registry.khronos.org/webgl/specs/latest/1.0/)
