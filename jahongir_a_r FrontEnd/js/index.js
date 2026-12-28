document.addEventListener('DOMContentLoaded', loadAbout);

async function loadAbout() {
  const status = document.getElementById('page-status');
  Site.showLoading(status, 'Biografiya ma’lumotlari yuklanmoqda…');
  try {
    const about = await Site.get('/about');
    const title = document.getElementById('page-title');
    const [firstName, ...remainingName] = String(about.name || 'TODO').trim().split(/\s+/);
    title.replaceChildren();
    const highlightedName = document.createElement('span');
    highlightedName.className = 'highlight';
    highlightedName.textContent = firstName || 'TODO';
    title.append(highlightedName);
    if (remainingName.length) {
      title.append(document.createElement('br'), document.createTextNode(remainingName.join(' ')));
    }
    document.getElementById('about-summary').textContent = about.summary || 'TODO';
    document.getElementById('about-city').textContent = about.city || 'TODO';
    const contacts = document.getElementById('contact-list');
    contacts.replaceChildren();
    (Array.isArray(about.contacts) ? about.contacts : []).forEach((contact) => {
      const url = Site.safeUrl(contact.url);
      const link = document.createElement(url ? 'a' : 'span');
      link.className = 'contact-link';
      link.innerHTML = `${Site.icon('link')}<span>${Site.escapeHtml(contact.label || 'TODO')}</span>`;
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
    document.getElementById('about-summary').textContent = 'TODO';
    document.getElementById('about-city').textContent = 'TODO';
    Site.showError(status, loadAbout);
  }
}