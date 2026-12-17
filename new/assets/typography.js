/* Keep short Russian words with the next word, including dynamically rendered cards. */
(() => {
  const skip = 'script,style,svg,pre,code,textarea,select,button[data-code],[contenteditable],[aria-hidden=true],#pk-nav';
  const short = /(^|[\s(«])([авикосуя]) +(?=[а-яёa-z0-9«])/giu;
  function fix(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const value = node.data.replace(short, '$1$2\u00a0');
    if (value !== node.data) node.data = value;
  }
  function scan(root) {
    if (root.nodeType === 3) return fix(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) fix(walker.currentNode);
  }
  scan(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') fix(record.target);
      else record.addedNodes.forEach(scan);
    }
  }).observe(document.body, {subtree:true, childList:true, characterData:true});
})();
