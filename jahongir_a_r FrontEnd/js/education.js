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
      card.innerHTML = `<p class="section-label">Ta’lim muassasasi</p><h2 class="education-place">${Site.escapeHtml(record.place || 'Ma’lumot mavjud emas')}</h2><p>${Site.escapeHtml(record.major || 'Yo‘nalish ko‘rsatilmagan')}</p><div class="education-meta"><span>${Site.escapeHtml(record.group || 'Guruh ko‘rsatilmagan')}</span><span>${Site.escapeHtml(record.year || 'Bosqich ko‘rsatilmagan')}</span></div>`;
      if (record.overview) {
        const overview = document.createElement('p');
        overview.className = 'education-overview';
        overview.textContent = record.overview;
        card.append(overview);
      }
      appendEducationTags(card, 'Yo‘nalishlar', record.focusAreas, 'education-focus');
      appendEducationTags(card, 'Rivojlantirilayotgan ko‘nikmalar', record.skills, 'education-skills');
      list.append(card);
    });
    if (!list.children.length) {
      const card = document.createElement('article');
      card.className = 'card education-card';
      card.innerHTML = '<p class="section-label">Ta’lim muassasasi</p><h2 class="education-place">Xalqaro Islom akademiyasi</h2><p>Axborot xavfsizligi</p><div class="education-meta"><span>AX-2024/2028</span><span>2-bosqich</span></div>';
      list.append(card);
    }

    function appendEducationTags(container, title, values, className) {
      if (!Array.isArray(values) || !values.length) return;
      const section = document.createElement('section');
      section.className = className;
      const heading = document.createElement('h3');
      heading.textContent = title;
      const tags = document.createElement('ul');
      tags.className = 'tag-list';
      values.forEach((value) => {
        const item = document.createElement('li');
        item.className = 'tag';
        item.textContent = value;
        tags.append(item);
      });
      section.append(heading, tags);
      container.append(section);
    }
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadEducation);
  }
}