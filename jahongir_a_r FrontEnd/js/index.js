document.addEventListener('DOMContentLoaded', loadAbout);

async function loadAbout() {
  const status = document.getElementById('page-status');
  Site.showLoading(status, 'Biografiya ma’lumotlari yuklanmoqda…');
  try {
    const about = await Site.get('/about');
    const title = document.getElementById('page-title');
    const [firstName, ...remainingName] = String(about.name || 'Jahongir Abduvahobov').trim().split(/\s+/);
    title.replaceChildren();
    const highlightedName = document.createElement('span');
    highlightedName.className = 'highlight';
    highlightedName.textContent = firstName || 'Jahongir';
    title.append(highlightedName);
    if (remainingName.length) {
      title.append(document.createElement('br'), document.createTextNode(remainingName.join(' ')));
    }
    document.getElementById('about-summary').textContent = about.summary || 'Talaba, dasturchi va CTF ishtirokchisi.';
    document.getElementById('about-city').textContent = about.city || 'Toshkent';
    Site.renderTags(document.getElementById('about-focus-areas'), about.focusAreas);
    renderHighlights(about.highlights);
    const contacts = document.getElementById('contact-list');
    contacts.replaceChildren();
    (Array.isArray(about.contacts) ? about.contacts : []).forEach((contact) => {
      const url = Site.safeUrl(contact.url);
      const link = document.createElement(url ? 'a' : 'span');
      link.className = 'contact-link';
      link.innerHTML = `${Site.icon('link')}<span>${Site.escapeHtml(contact.label || 'GitHub')}</span>`;
      if (url) {
        link.href = url;
        if (new URL(url).origin !== window.location.origin) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
      } else {
        link.setAttribute('aria-disabled', 'true');
      }
      contacts.append(link);
    });
    Site.hideStatus(status);
  } catch {
    document.getElementById('page-title').innerHTML = '<span class="highlight">Jahongir</span><br>Abduvahobov';
    document.getElementById('about-summary').textContent = 'Talaba, dasturchi va CTF ishtirokchisi.';
    document.getElementById('about-city').textContent = 'Toshkent';
    Site.renderTags(document.getElementById('about-focus-areas'), [
      'Java va Spring Boot', 'Python va Telegram botlar', 'Axborot xavfsizligi', 'Kotlin va Android',
    ]);
    renderHighlights([
      'Axborot xavfsizligi yo‘nalishida tahsil oladi',
      'NetForce jamoasi bilan CTF musobaqalarida qatnashadi',
      'Ochiq kodli loyihalar ishlab chiqadi',
    ]);
    Site.showError(status, loadAbout);
  }
}

function renderHighlights(highlights) {
  const list = document.getElementById('about-highlights');
  list.replaceChildren();
  (Array.isArray(highlights) ? highlights : []).forEach((highlight) => {
    const item = document.createElement('li');
    item.textContent = highlight;
    list.append(item);
  });
}