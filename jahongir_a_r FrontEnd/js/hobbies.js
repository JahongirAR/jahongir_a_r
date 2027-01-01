document.addEventListener('DOMContentLoaded', loadHobbies);

async function loadHobbies() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('hobbies-list');
  const search = document.getElementById('hobby-search');
  const categorySelect = document.getElementById('hobby-category');
  const count = document.getElementById('hobby-count');
  Site.showLoading(status);
  try {
    const hobbies = await Site.get('/hobbies');
    const items = Array.isArray(hobbies) ? hobbies : [];
    const categories = [...new Set(items.map((hobby) => hobby.category).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'uz'));
    categorySelect.replaceChildren(new Option('Barcha qiziqishlar', ''));
    categories.forEach((category) => categorySelect.add(new Option(category, category)));

    const render = () => {
      const query = search.value.trim().toLocaleLowerCase('uz');
      const category = categorySelect.value;
      const matches = items.filter((hobby) => {
        const searchable = [hobby.title, hobby.description, hobby.category, ...(hobby.relatedTopics || []), ...(hobby.highlights || [])]
          .filter(Boolean).join(' ').toLocaleLowerCase('uz');
        return (!query || searchable.includes(query)) && (!category || hobby.category === category);
      });
      list.replaceChildren();
      count.textContent = `${matches.length} / ${items.length} qiziqish`;
      matches.forEach((hobby) => {
        const card = document.createElement('article');
        card.className = 'card hobby-card';
        const number = items.indexOf(hobby) + 1;
        card.innerHTML = `<div class="hobby-card-heading"><span class="hobby-number">HOBBI / ${String(number).padStart(2, '0')}</span><span class="hobby-category">${Site.escapeHtml(hobby.category || 'Qiziqish')}</span></div><h2>${Site.escapeHtml(hobby.title || 'Nomlanmagan qiziqish')}</h2><p>${Site.escapeHtml(hobby.description || 'Tavsif ko‘rsatilmagan')}</p>`;
        const related = document.createElement('ul');
        related.className = 'tag-list hobby-tags';
        (Array.isArray(hobby.relatedTopics) ? hobby.relatedTopics : []).forEach((topic) => {
          const tag = document.createElement('li');
          tag.className = 'tag';
          tag.textContent = topic;
          related.append(tag);
        });
        card.append(related);
        if (Array.isArray(hobby.highlights) && hobby.highlights.length) {
          const details = document.createElement('details');
          details.className = 'hobby-details';
          details.innerHTML = '<summary>Qisqacha ma’lumot</summary>';
          const listItems = document.createElement('ul');
          hobby.highlights.forEach((highlight) => {
            const item = document.createElement('li');
            item.textContent = highlight;
            listItems.append(item);
          });
          details.append(listItems);
          card.append(details);
        }
        list.append(card);
      });
      if (!matches.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Qidiruvga mos qiziqish topilmadi.';
        list.append(empty);
      }
    };
    search.addEventListener('input', render);
    categorySelect.addEventListener('change', render);
    render();
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadHobbies);
  }
}