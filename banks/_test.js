/* 測試用的小題庫（不在 banks/index.js 正式清單裡；網址加 ?testbank=1 才會載入）。
   "advice" 故意跟 xmas150 重複，用來測兩批有同一個字的情況。 */
(window.SP_BANKS=window.SP_BANKS||{})._test={id:"_test",title:"測試小題庫",short:"測試",
groups:{
 P:["動物","Animals","動物島"],
 Q:["顏色","Colours"],
 R:["天氣","Weather","天氣島"],
 S:["教室","Classroom"]
},
words:[
 {"w":"rabbit","zh":"兔子","pos":"n.","g":"P","star":1},
 {"w":"turtle","zh":"烏龜","pos":"n.","g":"P"},
 {"w":"elephant","zh":"大象","pos":"n.","g":"P"},
 {"w":"kangaroo","zh":"袋鼠","pos":"n.","g":"P"},
 {"w":"purple","zh":"紫色","pos":"adj.","g":"Q","star":1},
 {"w":"orange","zh":"橘色","pos":"adj.","g":"Q"},
 {"w":"silver","zh":"銀色","pos":"adj.","g":"Q"},
 {"w":"turquoise","zh":"藍綠色","pos":"adj.","g":"Q"},
 {"w":"thunder","zh":"雷","pos":"n.","g":"R"},
 {"w":"rainbow","zh":"彩虹","pos":"n.","g":"R","star":1},
 {"w":"foggy","zh":"有霧的","pos":"adj.","g":"R"},
 {"w":"snowstorm","zh":"暴風雪","pos":"n.","g":"R"},
 {"w":"eraser","zh":"橡皮擦","pos":"n.","g":"S"},
 {"w":"notebook","zh":"筆記本","pos":"n.","g":"S"},
 {"w":"advice","zh":"建議","pos":"n.","g":"S"},
 {"w":"blackboard","zh":"黑板","pos":"n.","g":"S"}
]};
