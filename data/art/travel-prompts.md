# 旅先地図の画像素材

試作の地形画像と工房・風車の背景透過画像を元にした。元画像と指示は以下にも記録している。公開用の画像は WebP（品質85、透過情報は品質100）に変換している。

残りの10地点は、横長の地形 `storybook-map.png` を参考として、それぞれ次の指示の `{description}` を入れ、背景透過で生成した。

> One isolated {description} for a warm Japanese storybook watercolor fantasy map, viewed from an elevated oblique angle matching the reference terrain. Compact clearly recognizable silhouette, natural soft shadow immediately beneath. Match reference color, lighting and painterly line work; image will be composited onto that map. Full building visible. Transparent background, no square, no border, no terrain or scenery, no text, no UI, no people.

| ファイル | description |
|---|---|
| travel-sky.webp | a magical blue-white tower floating in small white clouds |
| travel-mountain.webp | a humble mountain relay lodge with a signal flag and small wooden tower |
| travel-valley.webp | a small valley records office with shelves visible through warm windows |
| travel-mist.webp | a stone traveler's gate with a little lantern and a trace of soft mist |
| travel-archive.webp | a cozy library built among broad leafy trees |
| travel-forge.webp | a compact star-iron blacksmith forge with glowing hearth and chimney |
| travel-station.webp | a small wind-waiting station with a wind vane and sheltered platform |
| travel-harbor.webp | a tiny harbor with lighthouse, wooden pier and one sailboat |
| travel-city.webp | a compact festive walled town with colorful lanterns and a central plaza |
| travel-river.webp | a tiny riverside village of welcoming cottages |
# 建物画像の生成指示

両画像とも `map-prototype/storybook-map.png` を画風の参考として、背景透過を指定して生成した。

## workshop.png

One isolated small fantasy spirit workshop building for a warm Japanese storybook watercolor game map, viewed from an elevated oblique angle as in the reference terrain. Charming green roof, warm windows, small attached glass greenhouse, natural soft shadow immediately beneath. Full building visible, compact silhouette. Match the terrain reference's light, color, painterly line work and scale; the asset will be composited over the reference map. Transparent background, no square, no border, no scenery, no text, no people.

## windmill.png

One isolated small fantasy wooden windmill for a warm Japanese storybook watercolor game map, viewed from an elevated oblique angle as in the reference terrain. Cream stone body, brown roof, four visible blades and small attached cottage, natural soft shadow immediately beneath. Full windmill visible, compact silhouette. Match the terrain reference's light, color, painterly line work and scale; the asset will be composited over the reference map. Transparent background, no square, no border, no scenery, no text, no people.

# 試作地図の画像

参照：`data/art/world-map.webp`。

指示：Create a wide illustrated fantasy world map background for an interactive Japanese adventure game. Use the reference for its inviting storybook watercolor style, an angled overhead view, soft warm daylight, crisp readable terrain. Composition: a coastline and sea at bottom left; rolling green lowlands across bottom; a river running roughly vertically through the right-center lowlands; a broad forest at upper left; a narrow bridge across a stream beside a meadow in the upper middle; a mountain range in the upper middle rising toward a valley at upper right; mist at the far upper right; clouds above the mountains. Leave spacious readable terrain throughout for twelve separately overlaid interactive place icons. No labels, no text, no map pins, no roads connecting unrelated places, no compass, no UI, no large structures or villages. Map extends to all edges; no parchment border.

縦画面用 `storybook-map-mobile.png` の参照：`storybook-map.png`。

指示：Create a tall portrait-oriented illustrated fantasy world map background for a Japanese adventure game on a narrow phone screen. Match the warm painterly storybook style of the reference but use a tall portrait composition. Show snowy mountains and clouds near the top, forest on the upper left, a small stone bridge in the upper center, an inviting misty valley in the upper right, green rolling lowlands in the middle, a coastline and sea along the lower left, and a winding river down the lower right. Keep terrain spacious for 12 independently overlaid landmarks arranged in 3 columns by 4 rows. No large buildings, no text, no labels, no pins, no user interface, no border. Landscape fills the whole image.
