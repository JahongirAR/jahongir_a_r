document.addEventListener('DOMContentLoaded', loadEducation);

async function loadEducation() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('education-list');
  Site.showLoading(status);
  try {
    const records = await Site.get('/education');
    list.replaceChildren();
    (Array.isArray(records) ? records : []).forEach((record) => {
      const card = document.createElement('article');
      card.className = 'card education-card';
      card.innerHTML = `<p class="section-label">Ta’lim muassasasi</p><h2 class="education-place">${Site.escapeHtml(record.place || 'TODO')}</h2><p>${Site.escapeHtml(record.major || 'TODO')}</p><div class="education-meta"><span>${Site.escapeHtml(record.group || 'TODO')}</span><span>${Site.escapeHtml(record.year || 'TODO')}</span></div>`;
      list.append(card);
    });
    if (!list.children.length) {
      const card = document.createElement('article');
      card.className = 'card education-card';
      card.innerHTML = '<p class="section-label">Ta’lim muassasasi</p><h2 class="education-place">TODO</h2><p>TODO</p><div class="education-meta"><span>TODO</span><span>TODO</span></div>';
      list.append(card);
    }
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadEducation);
  }
}