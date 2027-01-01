document.addEventListener('DOMContentLoaded', loadTopics);

async function loadTopics() {
  const status = document.getElementById('page-status');
  const list = document.getElementById('topics-list');
  const search = document.getElementById('topic-search');
  const categorySelect = document.getElementById('topic-category');
  const count = document.getElementById('topic-count');
  const progress = loadTopicProgress();
  Site.showLoading(status);
  try {
    const topics = await Site.get('/topics');
    const items = Array.isArray(topics) ? topics : [];
    const categories = [...new Set(items.map((topic) => topic.category).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'uz'));
    categorySelect.replaceChildren(new Option('Barcha yo‘nalishlar', ''));
    categories.forEach((category) => categorySelect.add(new Option(category, category)));

    const render = () => {
      const query = search.value.trim().toLocaleLowerCase('uz');
      const category = categorySelect.value;
      const matches = items.filter((topic) => {
        const searchable = [
          topic.title, topic.description, topic.category,
          ...(topic.concepts || []), ...(topic.learningPath || []), ...(topic.practiceIdeas || []),
        ].filter(Boolean).join(' ').toLocaleLowerCase('uz');
        return (!query || searchable.includes(query)) && (!category || topic.category === category);
      });
      list.replaceChildren();
      count.textContent = `${matches.length} / ${items.length} mavzu`;
      matches.forEach((topic) => {
        const card = document.createElement('article');
        card.className = 'card topic-card';
        const number = items.indexOf(topic) + 1;
        card.innerHTML = `<div class="topic-card-heading"><span class="topic-index">MAVZU / ${String(number).padStart(2, '0')}</span><span class="topic-category">${Site.escapeHtml(topic.category || 'Mavzu')}</span></div><h2>${Site.escapeHtml(topic.title || 'Nomsiz mavzu')}</h2><p>${Site.escapeHtml(topic.description || 'Tavsif ko‘rsatilmagan')}</p>`;

        const concepts = document.createElement('ul');
        concepts.className = 'tag-list topic-concepts';
        (Array.isArray(topic.concepts) ? topic.concepts : []).forEach((concept) => {
          const tag = document.createElement('li');
          tag.className = 'tag';
          tag.textContent = concept;
          concepts.append(tag);
        });
        card.append(concepts);

        const learningPath = Array.isArray(topic.learningPath) ? topic.learningPath : [];
        if (learningPath.length) {
          const details = document.createElement('details');
          details.className = 'topic-details';
          const topicProgress = new Set(
            (Array.isArray(progress[topic.title]) ? progress[topic.title] : [])
              .filter((stepIndex) => Number.isInteger(stepIndex) && stepIndex >= 0 && stepIndex < learningPath.length),
          );
          const summary = document.createElement('summary');
          const progressBar = document.createElement('div');
          progressBar.className = 'topic-progress';
          progressBar.setAttribute('role', 'progressbar');
          progressBar.setAttribute('aria-label', `${topic.title} o‘rganish bosqichlari`);
          progressBar.setAttribute('aria-valuemin', '0');
          progressBar.setAttribute('aria-valuemax', String(learningPath.length));
          const progressFill = document.createElement('span');
          progressBar.append(progressFill);
          const steps = document.createElement('div');
          steps.className = 'topic-step-list';
          const updateProgress = () => {
            const completed = topicProgress.size;
            summary.textContent = `O‘rganish yo‘li · ${completed}/${learningPath.length} bajarildi`;
            progressBar.setAttribute('aria-valuenow', String(completed));
            progressFill.style.width = `${(completed / learningPath.length) * 100}%`;
          };
          learningPath.forEach((step, stepIndex) => {
            const label = document.createElement('label');
            label.className = 'topic-step';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = topicProgress.has(stepIndex);
            checkbox.addEventListener('change', () => {
              if (checkbox.checked) topicProgress.add(stepIndex);
              else topicProgress.delete(stepIndex);
              progress[topic.title] = [...topicProgress];
              saveTopicProgress(progress);
              updateProgress();
            });
            const text = document.createElement('span');
            text.textContent = step;
            label.append(checkbox, text);
            steps.append(label);
          });
          updateProgress();
          details.append(summary, progressBar, steps);
          card.append(details);
        }

        const practiceIdeas = Array.isArray(topic.practiceIdeas) ? topic.practiceIdeas : [];
        if (practiceIdeas.length) {
          const practice = document.createElement('div');
          practice.className = 'topic-practice';
          const label = document.createElement('h3');
          label.textContent = 'Amaliy mashq';
          const ideas = document.createElement('ul');
          practiceIdeas.forEach((idea) => {
            const item = document.createElement('li');
            item.textContent = idea;
            ideas.append(item);
          });
          practice.append(label, ideas);
          card.append(practice);
        }
        list.append(card);
      });
      if (!matches.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Qidiruvga mos mavzu topilmadi.';
        list.append(empty);
      }
    };
    search.addEventListener('input', render);
    categorySelect.addEventListener('change', render);
    render();
    Site.hideStatus(status);
  } catch {
    Site.showError(status, loadTopics);
  }
}

function loadTopicProgress() {
  try {
    const progress = JSON.parse(localStorage.getItem('jahongir-topic-progress') || '{}');
    return progress && typeof progress === 'object' && !Array.isArray(progress) ? progress : {};
  } catch {
    return {};
  }
}

function saveTopicProgress(progress) {
  try {
    localStorage.setItem('jahongir-topic-progress', JSON.stringify(progress));
  } catch {
    // Belgilashlar sahifa ochiq turguncha xotirada saqlanadi.
  }
}