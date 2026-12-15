# Offline globe outlines

`world-land.json` contains exterior land rings derived from Natural Earth's 1:110m land data, rounded to two decimal places. Source: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson

Natural Earth publishes its vector and raster data in the public domain: https://www.naturalearthdata.com/about/terms-of-use/

The app bundles this geometry for an illustrative globe. The geometry makes no tile requests and supplies no resolved saved-place coordinates or directions. Map can separately request an explicit foreground device fix under its independent permission flow. Map provider decisions remain separate.
