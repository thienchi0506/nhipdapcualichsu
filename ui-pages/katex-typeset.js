/* Render LaTeX from the local SGK bundle and newly inserted exam/modal content. */
(function (window, document) {
  'use strict';

  if (!window || !document || window.DclsMathTypeset) return;

  var originalAutoRender = window.renderMathInElement;
  var escapedDollarToken = '__DCLS_LITERAL_DOLLAR_4C7A__';
  if (typeof originalAutoRender === 'function' && !originalAutoRender.__dclsEscapedDollarSafe) {
    var safeAutoRender = function (root, options) {
      if (!root || !document.createTreeWalker) return originalAutoRender.call(this, root, options);
      var walker = document.createTreeWalker(root, 4);
      var node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.indexOf('\\$') !== -1) {
          node.nodeValue = node.nodeValue.replace(/\\\$/g, escapedDollarToken);
        }
      }
      try {
        return originalAutoRender.call(this, root, options);
      } finally {
        var restoreWalker = document.createTreeWalker(root, 4);
        var restoreNode;
        while ((restoreNode = restoreWalker.nextNode())) {
          if (restoreNode.nodeValue && restoreNode.nodeValue.indexOf(escapedDollarToken) !== -1) {
            restoreNode.nodeValue = restoreNode.nodeValue.split(escapedDollarToken).join('$');
          }
        }
      }
    };
    safeAutoRender.__dclsEscapedDollarSafe = true;
    window.renderMathInElement = safeAutoRender;
  }

  var selectors = '#summary, #reflection, #hub-pane-sgk-content, #hub-pane-sgk-expansion, .dcls-sgk-md-body, .dcls-sgk-trap-item, .ttc-subject-lesson, .dcls-sgk-figure-card figcaption, .dcls-sgk-figure-description, .lesson-content, .question-stem, .opt-text, .statement-text, .stmt-body, .explanation_general, .option-explanations';
  function render(root) {
    if (!root || !window.renderMathInElement) return;
    var targets = [];
    if (root.matches && root.matches(selectors)) targets.push(root);
    if (root.querySelectorAll) targets = targets.concat(Array.prototype.slice.call(root.querySelectorAll(selectors)));
    targets.forEach(function (target) {
      var source = target.textContent || '';
      if (target.dataset.mathRenderedText === source) return;
      try {
        window.renderMathInElement(target, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false,
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre']
        });
        target.dataset.mathRenderedText = target.textContent || '';
      } catch (error) {
        if (window.console && console.warn) console.warn('[KaTeX] Không thể hiển thị công thức:', error);
      }
    });
  }

  window.DclsMathTypeset = { render: render };
  function start() {
    render(document);
    if (!window.MutationObserver || !document.body) return;
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        Array.prototype.forEach.call(record.addedNodes, function (node) {
          if (node.nodeType === 1) render(node);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})(window, document);
