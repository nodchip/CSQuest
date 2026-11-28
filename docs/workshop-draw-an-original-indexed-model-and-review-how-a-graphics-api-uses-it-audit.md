# 立体を描くために、形と色と見る向きをそろえよう

CS2023 の SPD-Game を扱う。工房は同じ立体を向きを変えて描き、形と描き方の役割の違いを確かめました。

## 検証の根拠

- 描画の入力と状態。頂点の値／立体の形と、必要なら色などの値、三角形の索引／どの頂点をつなぐかを指定、描き方／見る向き、色を計算する処理、重なりの深さの条件。
- 使える機能と環境。WebGL、OpenGL、Direct3D、Metal、Vulkan／描画のAPI。使える機器やデータ、準備する状態や仕組みが違う、SDLのような道具／入力や窓など、描画の外の働きも扱う選択がある、移植するとき／描画の機能と、素材、入力、表示できない場合も確かめる。
- 既存の原作立方体は24頂点、12三角形・36索引を使う。WebGLで毎回同じバッファ情報を指定し、0度と45度、深さテストのオンとオフを比較できる。

実WebGLの既存の原作模型を使います。自由な描画コード、他のAPIの実装、実機すべてでの描画は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos WebGL API Registry](https://registry.khronos.org/webgl/)
- [SDL Official Documentation](https://wiki.libsdl.org/SDL3/FrontPage)
