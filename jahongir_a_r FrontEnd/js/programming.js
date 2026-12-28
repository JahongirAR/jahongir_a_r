document.addEventListener('DOMContentLoaded', loadProgramming);

async function loadProgramming() {
  const status = document.getElementById('programming-status');
  Site.showLoading(status, 'Dasturlash ma’lumotlari yuklanmoqda…');
  try {
    const data = await Site.get('/programming');
    Site.renderTags(document.getElementById('languages-list'), data.languages);
    Site.renderTags(document.getElementById('technologies-list'), data.technologies);
    Site.renderTags(document.getElementById('tools-list'), data.tools);
    renderProjects(data.projects);
    renderCtf(data.ctf);
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadProgramming);
    ['languages-list', 'technologies-list', 'tools-list'].forEach((id) => Site.renderTags(document.getElementById(id), []));
    renderProjects([]);
    renderCtf(null);
  }
  loadRepos();
}

function renderProjects(projects) {
  const list = document.getElementById('projects-list');
  list.replaceChildren();
  (Array.isArray(projects) && projects.length ? projects : [{ name: 'TODO', description: 'TODO' }]).forEach((project) => {
    const item = document.createElement('div');
    item.className = 'project-item';
    const url = Site.safeUrl(project.url);
    const details = document.createElement('div');
    details.innerHTML = `<div class="project-name">${Site.escapeHtml(project.name || 'TODO')}</div><div class="project-description">${Site.escapeHtml(project.description || 'TODO')}</div>`;
    item.append(details);
    if (url) {
      const anchor = document.createElement('a');
      anchor.className = 'project-link';
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = 'Ko‘rish ↗';
      item.append(anchor);
    }
    list.append(item);
  });
}

function renderCtf(ctf) {
  document.getElementById('ctf-team').textContent = ctf?.team || 'TODO';
  const details = document.getElementById('ctf-details');
  details.replaceChildren();
  if (!ctf) {
    details.innerHTML = '<p>TODO</p>';
    return;
  }
  const events = Array.isArray(ctf.events) && ctf.events.length ? ctf.events : ['TODO'];
  const areas = Array.isArray(ctf.areas) && ctf.areas.length ? ctf.areas : ['TODO'];
  details.innerHTML = `<div class="ctf-meta"><div><strong>Musobaqalar</strong><ul class="tag-list">${events.map((item) => `<li class="tag">${Site.escapeHtml(item)}</li>`).join('')}</ul></div><div><strong>Yo‘nalishlar</strong><ul class="tag-list">${areas.map((item) => `<li class="tag">${Site.escapeHtml(item)}</li>`).join('')}</ul></div></div>`;
}

async function loadRepos() {
  const status = document.getElementById('repos-status');
  const list = document.getElementById('repos-list');
  Site.showLoading(status, 'GitHub repozitoriylari yuklanmoqda…');
  try {
    const repos = await Site.get('/repos');
    list.replaceChildren();
    if (Array.isArray(repos)) repos.forEach((repo) => {
      const url = Site.safeUrl(repo.url);
      const card = document.createElement(url ? 'a' : 'article');
      card.className = 'repo-card';
      if (url) {
        card.href = url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
      }
      const updated = repo.updatedAt ? new Date(repo.updatedAt).toLocaleDateString('uz-UZ') : 'TODO';
      card.innerHTML = `<span class="repo-name">${Site.icon('repo')}${Site.escapeHtml(repo.name || 'TODO')}</span><span class="repo-description">${Site.escapeHtml(repo.description || 'TODO')}</span><span class="repo-meta"><span class="repo-language">${Site.escapeHtml(repo.language || 'TODO')}</span><span>★ ${Site.escapeHtml(repo.stars ?? 'TODO')}</span><span>${Site.escapeHtml(updated)}</span></span>`;
      list.append(card);
    });
    if (!list.children.length) {
      const empty = document.createElement('p');
      empty.className = 'programming-footer-note';
      empty.textContent = 'Repozitoriylar: TODO';
      list.append(empty);
    }
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadRepos, 'Repozitoriylarni yuklab bo‘lmadi. API manzilini tekshirib, qayta urinib ko‘ring.');
  }
}