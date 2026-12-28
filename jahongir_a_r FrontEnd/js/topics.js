document.addEventListener('DOMContentLoaded', loadTopics);

async function loadTopics() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('topics-list');
  Site.showLoading(status);
  try {
    const topics = await Site.get('/topics');
    list.replaceChildren();
    (Array.isArray(topics) && topics.length ? topics : [{ title: 'TODO', description: 'TODO' }]).forEach((topic, index) => {
      const card = document.createElement('article');
      card.className = 'card topic-card';
      card.innerHTML = `<span class="topic-index">MAVZU / ${String(index + 1).padStart(2, '0')}</span><h2>${Site.escapeHtml(topic.title || 'TODO')}</h2><p>${Site.escapeHtml(topic.description || 'TODO')}</p>`;
      list.append(card);
    });
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadTopics);
  }
}