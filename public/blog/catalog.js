/** @fileoverview 文献目录的本地筛选、展开、深链接与打印状态管理。 */
const papers = Array.from(document.querySelectorAll('details.paper'));
const search = document.getElementById('paper-search');
const expand = document.getElementById('expand-papers');
const count = document.getElementById('paper-count');
const empty = document.createElement('p');
empty.className = 'catalog-empty';
empty.textContent = '没有匹配的文献，请尝试其他关键词。';
empty.hidden = true;
empty.setAttribute('role', 'status');
document.querySelector('.catalog-controls').after(empty);

/** 让数量、空状态和操作按钮与当前可见文献保持一致。 */
function updateControls() {
  const visible = papers.filter((paper) => !paper.hidden);
  count.textContent = `${visible.length} / ${papers.length}`;
  empty.hidden = visible.length > 0;
  expand.disabled = visible.length === 0;
  expand.textContent =
    visible.length && visible.every((paper) => paper.open)
      ? '收起全部论文'
      : '展开全部论文';
}

search.addEventListener('input', () => {
  const query = search.value.toLocaleLowerCase().trim();
  for (const paper of papers) {
    paper.hidden = !paper.dataset.search.toLocaleLowerCase().includes(query);
  }
  updateControls();
});
expand.addEventListener('click', () => {
  const visible = papers.filter((paper) => !paper.hidden);
  const open = !visible.every((paper) => paper.open);
  visible.forEach((paper) => {
    paper.open = open;
  });
  updateControls();
});
papers.forEach((paper) => paper.addEventListener('toggle', updateControls));

/** 深链接优先于搜索筛选，滚动由共享阅读脚本处理。 */
function revealLinkedPaper() {
  let id;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }
  const paper = document.getElementById(id)?.closest('details.paper');
  if (!paper) return;
  if (paper.hidden) {
    search.value = '';
    papers.forEach((item) => {
      item.hidden = false;
    });
  }
  paper.open = true;
  updateControls();
}
window.addEventListener('hashchange', revealLinkedPaper);
let printState;
window.addEventListener('beforeprint', () => {
  printState = papers.map((paper) => ({
    open: paper.open,
    hidden: paper.hidden,
  }));
  papers.forEach((paper) => {
    paper.hidden = false;
    paper.open = true;
  });
});
window.addEventListener('afterprint', () => {
  if (!printState) return;
  papers.forEach((paper, index) => Object.assign(paper, printState[index]));
  printState = undefined;
  updateControls();
});
revealLinkedPaper();
updateControls();
