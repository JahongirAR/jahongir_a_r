document.addEventListener('DOMContentLoaded', loadBooks);

async function loadBooks() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('books-list');
  const search = document.getElementById('book-search');
  const genreSelect = document.getElementById('book-genre');
  const shelfSelect = document.getElementById('book-shelf');
  const count = document.getElementById('book-count');
  const savedTitles = loadSavedBooks();
  Site.showLoading(status);
  try {
    const books = await Site.get('/books');
    const items = Array.isArray(books) ? books : [];
    const genres = [...new Set(items.map((book) => book.genre).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'uz'));
    genreSelect.replaceChildren(new Option('Barcha janrlar', ''));
    genres.forEach((genre) => genreSelect.add(new Option(genre, genre)));

    const render = () => {
      const query = search.value.trim().toLocaleLowerCase('uz');
      const genre = genreSelect.value;
      const shelf = shelfSelect.value;
      const matches = items.filter((book) => {
        const searchable = [book.title, book.author, book.genre, book.summary, ...(book.themes || [])]
          .filter(Boolean).join(' ').toLocaleLowerCase('uz');
        return (!query || searchable.includes(query))
          && (!genre || book.genre === genre)
          && (shelf !== 'saved' || savedTitles.has(book.title));
      });
      list.replaceChildren();
      const savedCount = items.filter((book) => savedTitles.has(book.title)).length;
      count.textContent = `${matches.length} ko‘rsatilmoqda · ${savedCount} ta saqlangan`;
      matches.forEach((book) => {
        const card = document.createElement('article');
        card.className = 'card book-card';
        const cover = document.createElement('span');
        cover.className = 'book-cover';
        cover.setAttribute('aria-hidden', 'true');
        cover.textContent = (book.title || 'K').trim().slice(0, 1).toLocaleUpperCase('uz');
        const copy = document.createElement('div');
        copy.className = 'book-copy';
        copy.innerHTML = `<div class="book-heading"><h2>${Site.escapeHtml(book.title || 'Nomsiz kitob')}</h2><span class="book-genre">${Site.escapeHtml(book.genre || 'Janr ko‘rsatilmagan')}</span></div><p class="book-author">${Site.escapeHtml(book.author || 'Muallif ko‘rsatilmagan')}</p><p class="book-summary">${Site.escapeHtml(book.summary || 'Asar haqida qisqacha ma’lumot kiritilmagan.')}</p>`;
        const themes = document.createElement('ul');
        themes.className = 'tag-list book-themes';
        (Array.isArray(book.themes) ? book.themes : []).forEach((theme) => {
          const tag = document.createElement('li');
          tag.className = 'tag';
          tag.textContent = theme;
          themes.append(tag);
        });
        copy.append(themes);
        const footer = document.createElement('div');
        footer.className = 'book-card-footer';
        const note = document.createElement('p');
        note.className = 'book-note';
        note.textContent = book.audio ? (book.note || 'Audio kitob') : 'Audio format ekani ko‘rsatilmagan.';
        const saveButton = document.createElement('button');
        saveButton.className = 'book-save';
        saveButton.type = 'button';
        saveButton.setAttribute('aria-pressed', String(savedTitles.has(book.title)));
        saveButton.setAttribute('aria-label', `${savedTitles.has(book.title) ? 'Saqlanganlardan olib tashlash' : 'Saqlanganlarga qo‘shish'}: ${book.title}`);
        saveButton.textContent = savedTitles.has(book.title) ? '★ Saqlangan' : '☆ Saqlash';
        saveButton.addEventListener('click', () => {
          if (savedTitles.has(book.title)) savedTitles.delete(book.title);
          else savedTitles.add(book.title);
          persistSavedBooks(savedTitles);
          render();
        });
        footer.append(note, saveButton);
        copy.append(footer);
        card.append(cover, copy);
        list.append(card);
      });
      if (!matches.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Qidiruvga mos kitob topilmadi.';
        list.append(empty);
      }
    };
    search.addEventListener('input', render);
    genreSelect.addEventListener('change', render);
    shelfSelect.addEventListener('change', render);
    render();
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadBooks);
  }
}

function loadSavedBooks() {
  try {
    const saved = JSON.parse(localStorage.getItem('jahongir-saved-books') || '[]');
    return new Set(Array.isArray(saved) ? saved.filter((title) => typeof title === 'string') : []);
  } catch {
    return new Set();
  }
}

function persistSavedBooks(savedTitles) {
  try {
    localStorage.setItem('jahongir-saved-books', JSON.stringify([...savedTitles]));
  } catch {
    // Saqlash imkoni bo‘lmasa, ro‘yxat joriy sahifa ochiq turguncha ishlaydi.
  }
}