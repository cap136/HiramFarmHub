/* Land planning tab: the crop list.
   name | family | inches between rows | inches between plants | days to first harvest | plant from | plant until | weeks of harvest | tender (1 = frost kills it) | color
   Row and plant spacing: University of Missouri Extension G6201 where it lists the crop. Planting windows are starter dates for
   Zone 6a (OSU Extension: last frost about May 5 to 15, first frost about Oct 5 to 15). Days of 0 = stays in the ground for years.
   Spacing of 0 = scattered, not counted. Check the seed packet. Everything can be changed on each bed. */
window.HF_CROPS=(function(){const G={
"Cool season":`Beets|Beet family|18|3|60|04-15|07-15|3|0|#a8325e
Broccoli|Cabbage family|30|24|75|04-15|05-10|3|0|#4f8a3c
Cabbage|Cabbage family|24|12|75|04-15|05-15|3|0|#8fbf6a
Carrots|Carrot family|18|3|75|04-15|07-10|4|0|#ef8a2c
Cauliflower|Cabbage family|24|24|70|04-20|05-10|2|0|#d9d3b0
Collards|Cabbage family|24|12|75|04-15|07-15|8|0|#3f7d4e
Garlic|Onion family|18|6|270|10-01|10-31|2|0|#cbb9d6
Kale|Cabbage family|24|8|55|04-10|08-01|10|0|#2f6b4f
Head lettuce|Lettuce family|18|6|65|04-10|05-10|2|0|#a5cf5f
Leaf lettuce|Lettuce family|18|3|45|04-10|08-15|4|0|#b8dc72
Onions|Onion family|18|3|110|04-05|05-05|3|0|#c98f4e
Peas|Bean family|24|2|65|04-01|05-01|3|0|#7fc04a
Potatoes|Tomato family|30|12|105|04-15|05-31|4|0|#b98a5a
Radishes|Cabbage family|18|1|28|04-05|09-01|2|0|#d8456b
Spinach|Beet family|18|3|45|04-01|05-01|3|0|#3d8b46
Swiss chard|Beet family|18|3|60|04-20|07-15|10|0|#c2413a
Turnips|Cabbage family|18|6|55|04-10|08-10|3|0|#a77fc0`,
"Warm season":`Bush beans|Bean family|24|3|55|05-15|07-10|4|1|#5fa04a
Pole beans|Bean family|30|36|65|05-15|06-15|6|1|#4b8f58
Cantaloupe|Squash family|48|60|85|05-25|06-10|3|1|#eeae62
Cucumbers|Squash family|36|48|65|05-20|06-25|5|1|#6fae5b
Eggplant|Tomato family|24|24|85|05-25|06-10|6|1|#6a4a8c
Okra|Mallow family|30|12|58|05-25|06-15|7|1|#84a94c
Peppers|Tomato family|30|18|75|05-20|06-10|7|1|#d8402f
Pumpkins|Squash family|48|60|110|05-20|06-15|4|1|#e8792a
Summer squash|Squash family|48|48|55|05-20|07-01|7|1|#eccb3c
Winter squash|Squash family|48|60|100|05-20|06-15|4|1|#d79a3a
Sweet corn|Grass family|36|10|80|05-05|06-20|2|1|#e9d04f
Sweet potatoes|Morning glory family|30|12|110|05-25|06-10|3|1|#c96b3d
Tomatoes|Tomato family|42|18|72|05-20|06-10|8|1|#dd3b30`,
"Herbs and flowers":`Basil|Mint family|18|12|55|05-20|07-01|10|1|#4f9e57
Dill|Carrot family|18|6|45|04-25|07-15|4|0|#9ab84f
Parsley|Carrot family|18|8|75|04-20|06-15|12|0|#4d9450
Sunflowers|Lettuce family|30|12|65|05-15|07-01|3|1|#f2b920
Zinnias|Lettuce family|18|10|65|05-20|07-01|9|1|#e0559a`,
"Fruit and other crops that stay":`Apple trees|Rose family|180|144|0|04-01|05-10|0|0|#b5433c
Asparagus|Asparagus family|48|18|0|04-15|05-15|0|0|#7aa65a
Blueberries|Heath family|96|48|0|04-01|05-10|0|0|#5570b8
Pasture or hay|Grass family|0|0|0|04-01|05-15|0|0|#a9c97a
Raspberries|Rose family|96|24|0|04-01|05-10|0|0|#c23a68
Rhubarb|Buckwheat family|48|36|0|04-01|05-10|0|0|#cf5a5a
Strawberries|Rose family|42|18|0|04-10|05-15|0|0|#e2475a`,
"Cover crops":`Buckwheat|Buckwheat family|0|0|0|05-25|08-01|0|1|#d9c7a0
Clover|Bean family|0|0|0|04-01|08-15|0|0|#86b56b
Oats|Grass family|0|0|0|04-01|09-10|0|0|#cdbf7c
Winter rye|Grass family|0|0|0|09-01|10-15|0|0|#9fb06a`};
return Object.entries(G).map(([g,s])=>[g,s.split("\n").map(l=>{const a=l.split("|");return {n:a[0],f:a[1],rw:+a[2],ps:+a[3],d:+a[4],a:a[5],b:a[6],hw:+a[7],t:+a[8],c:a[9]}})])})();
