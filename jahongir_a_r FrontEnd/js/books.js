document.addEventListener('DOMContentLoaded', loadBooks);

async function loadBooks() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('books-list');
  Site.showLoading(status);
  try {
    const books = await Site.get('/books');
    list.replaceChildren();
    (Array.isArray(books) && books.length ? books : [{ title: 'TODO', author: 'TODO', note: 'TODO' }]).forEach((book) => {
      const card = document.createElement('article');
      card.className = 'card book-card';
      card.innerHTML = `<span class="book-cover" aria-hidden="true">Aa</span><div class="book-copy"><h2>${Site.escapeHtml(book.title || 'TODO')}</h2><p class="book-author">${Site.escapeHtml(book.author || 'TODO')}</p><p class="book-note">${Site.escapeHtml(book.note || 'TODO')}</p></div>`;
      list.append(card);
    });
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadBooks);
  }
}