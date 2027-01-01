document.addEventListener('DOMContentLoaded', loadProgramming);

let featuredProjects = [];

async function loadProgramming() {
  const status = document.getElementById('programming-status');
  Site.showLoading(status, 'Dasturlash ma’lumotlari yuklanmoqda…');
  try {
    const data = await Site.get('/programming');
    featuredProjects = Array.isArray(data.projects) ? data.projects : [];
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
  const search = document.getElementById('project-search');
  const categorySelect = document.getElementById('project-category');
  const count = document.getElementById('project-count');
  const items = Array.isArray(projects) && projects.length ? projects : [{
    name: 'Toshkent avtobus boti',
    description: 'GTFS ma’lumotlari va Telegram mini app asosidagi loyiha.',
    category: 'Telegram bot',
    technologies: ['Python', 'GTFS', 'Telegram'],
  }];
  const categories = [...new Set(items.map((project) => project.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uz'));
  categorySelect.replaceChildren(new Option('Barcha yo‘nalishlar', ''));
  categories.forEach((category) => categorySelect.add(new Option(category, category)));

  const render = () => {
    const query = search.value.trim().toLocaleLowerCase('uz');
    const selectedCategory = categorySelect.value;
    const filtered = items.filter((project) => {
      const technologies = Array.isArray(project.technologies) ? project.technologies : [];
      const searchable = [project.name, project.description, project.category, ...technologies]
        .filter(Boolean).join(' ').toLocaleLowerCase('uz');
      return (!query || searchable.includes(query)) && (!selectedCategory || project.category === selectedCategory);
    });
    list.replaceChildren();
    count.textContent = `${filtered.length} / ${items.length} loyiha`;
    filtered.forEach((project) => {
      const item = document.createElement('article');
      item.className = 'project-item';
      const url = Site.safeUrl(project.url);
      const details = document.createElement('div');
      details.innerHTML = `<div class="project-heading"><span class="project-name">${Site.escapeHtml(project.name || 'Nomsiz loyiha')}</span><span class="project-category">${Site.escapeHtml(project.category || 'Loyiha')}</span></div><div class="project-description">${Site.escapeHtml(project.description || 'Tavsif ko‘rsatilmagan')}</div>`;
      const technologies = document.createElement('ul');
      technologies.className = 'project-technologies tag-list';
      (Array.isArray(project.technologies) ? project.technologies : []).forEach((technology) => {
        const tag = document.createElement('li');
        tag.className = 'tag';
        tag.textContent = technology;
        technologies.append(tag);
      });
      details.append(technologies);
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
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'programming-footer-note';
      empty.textContent = 'Qidiruvga mos loyiha topilmadi.';
      list.append(empty);
    }
  };
  search.addEventListener('input', render);
  categorySelect.addEventListener('change', render);
  render();
}

function renderCtf(ctf) {
  document.getElementById('ctf-team').textContent = ctf?.team || 'NetForce';
  const details = document.getElementById('ctf-details');
  details.replaceChildren();
  if (!ctf) {
    details.innerHTML = '<div class="ctf-meta"><div><strong>Musobaqalar</strong><ul class="tag-list"><li class="tag">Cyberkent CTF</li></ul></div><div><strong>Yo‘nalishlar</strong><ul class="tag-list"><li class="tag">Veb</li><li class="tag">Forensics</li><li class="tag">Steganografiya</li></ul></div></div>';
    return;
  }
  const events = Array.isArray(ctf.events) && ctf.events.length ? ctf.events : ['Cyberkent CTF'];
  const areas = Array.isArray(ctf.areas) && ctf.areas.length ? ctf.areas : ['Veb', 'Forensics', 'Steganografiya'];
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
      const featured = featuredProjects.find((project) => project.url?.replace(/\/$/, '').split('/').pop().toLowerCase() === repo.name?.toLowerCase());
      const updated = repo.updatedAt ? new Date(repo.updatedAt).toLocaleDateString('uz-UZ') : 'Yangilanish sanasi yo‘q';
      card.innerHTML = `<span class="repo-name">${Site.icon('repo')}${Site.escapeHtml(repo.name || 'Nomsiz repozitoriy')}</span><span class="repo-description">${Site.escapeHtml(repo.description || featured?.description || 'Tavsif GitHub’da berilmagan')}</span><span class="repo-meta"><span class="repo-language">${Site.escapeHtml(repo.language || 'Til ko‘rsatilmagan')}</span><span>★ ${Site.escapeHtml(repo.stars ?? 0)}</span><span>${Site.escapeHtml(updated)}</span></span>`;
      list.append(card);
    });
    if (!list.children.length) {
      const empty = document.createElement('p');
      empty.className = 'programming-footer-note';
      empty.textContent = 'Ochiq repozitoriyalar hozircha topilmadi.';
      list.append(empty);
    }
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadRepos, 'Repozitoriylarni yuklab bo‘lmadi. API manzilini tekshirib, qayta urinib ko‘ring.');
  }
}