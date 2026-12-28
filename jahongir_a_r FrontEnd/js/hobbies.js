document.addEventListener('DOMContentLoaded', loadHobbies);

async function loadHobbies() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('hobbies-list');
  Site.showLoading(status);
  try {
    const hobbies = await Site.get('/hobbies');
    list.replaceChildren();
    (Array.isArray(hobbies) ? hobbies : []).forEach((hobby, index) => {
      const card = document.createElement('article');
      card.className = 'card hobby-card';
      card.innerHTML = `<span class="hobby-number">HOBBI / ${String(index + 1).padStart(2, '0')}</span><h2>${Site.escapeHtml(hobby.title || 'TODO')}</h2><p>${Site.escapeHtml(hobby.description || 'TODO')}</p>`;
      list.append(card);
    });
    if (!list.children.length) {
      const card = document.createElement('article');
      card.className = 'card hobby-card';
      card.innerHTML = '<span class="hobby-number">HOBBI / 01</span><h2>TODO</h2><p>TODO</p>';
      list.append(card);
    }
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadHobbies);
  }
}