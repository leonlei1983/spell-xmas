/* 題庫清單：新的一批排最前面（第一個就是預設題庫）。
   加新的一批單字：寫一份純文字單字表，跑 node tools/new_bank.js 單字表.txt --add
   （會產生 banks/<id>.js、檢查格式、加到下面這一行最前面）。格式見 README。
   index.html 不用改。 */
window.SP_BANK_LIST = ["xmas150"];

/* 下面是載入程式，不用改 */
(function () {
  var list = window.SP_BANK_LIST.slice();
  /* 測試用題庫：只有網址帶 ?testbank=1 才載入，不在正式清單裡 */
  if (/[?&]testbank=1(&|$)/.test(location.search)) list.push("_test");
  window.SP_BANK_LOAD = list;
  for (var i = 0; i < list.length; i++) {
    if (/^[a-z0-9_-]+$/.test(list[i]) && list[i] !== "all") document.write('<script src="banks/' + list[i] + '.js"><\/script>');
  }
})();
