const account = '3dStatisticalLearning';
const portfolioRepository = '3dstatisticallearning.github.io';
const featuredOrder = [
  'predictive_maintenance_medical_device',
  'signal-mode-detection',
  'segmentation-algorithms-in-a-car-insurance-context',
  'Revenue-Forecasting-for-Supermarket-Chains-Across-Multiple-Locations',
  'Bayesianische-Strukturgleichungsmodelle-f-r-kleine-klinische-Stichproben',
  'Customer_Sensitivity_to_Interest_Rate_Prediction',
];
const caseStudies = new Set(featuredOrder);
const projectTitles = {
  predictive_maintenance_medical_device: 'Predictive Maintenance for Medical Devices',
  'signal-mode-detection': 'Detecting Operating Modes in Sensor Signals',
  'segmentation-algorithms-in-a-car-insurance-context': 'Customer Segmentation for Car Insurance',
  'Revenue-Forecasting-for-Supermarket-Chains-Across-Multiple-Locations': 'Revenue Forecasting Across Retail Locations',
  'Bayesianische-Strukturgleichungsmodelle-f-r-kleine-klinische-Stichproben': 'Bayesian Structural Models for Small Clinical Samples',
  Customer_Sensitivity_to_Interest_Rate_Prediction: 'Customer Sensitivity to Interest Rates',
  nextnumberprediction: 'Next-Number Prediction',
  nextnumber_deep_learning: 'Deep Learning for Next-Number Prediction',
  nextnumbergeneration2: 'Next-Number Generation II',
  nextnumbergeneration3: 'Next-Number Generation III',
  '3dStatisticalLearning.github.io': '3dStatisticalLearning Portfolio',
};
const descriptions = {
  nextnumberprediction: 'An exploration of next-number prediction through statistical learning and sequential data.',
  nextnumber_deep_learning: 'A deep-learning exploration of sequential data and next-number prediction.',
  nextnumbergeneration2: 'Experiments in next-number generation, with code and project materials published openly.',
  nextnumbergeneration3: 'A Python project exploring next-number generation and sequential patterns.',
};
const grid = document.querySelector('#projects-grid');
const count = document.querySelector('#project-count');
const filterButtons = [...document.querySelectorAll('.filter-button')];
let projects = [];
let currentFilter = 'all';

function titleFromSlug(slug) {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function cleanDescription(description) {
  return (description || '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeProjectCard(repository) {
  const card = document.createElement('article');
  card.className = 'project-card';

  const top = document.createElement('div');
  top.className = 'card-top';
  const type = document.createElement('span');
  type.className = 'project-type';
  type.textContent = repository.category === 'case-study' ? 'Case study' : 'Experiment';
  top.append(type);

  if (repository.language) {
    const language = document.createElement('span');
    language.className = 'project-language';
    language.textContent = repository.language;
    top.append(language);
  }

  const heading = document.createElement('h3');
  heading.textContent = projectTitles[repository.name] || titleFromSlug(repository.name);
  const description = document.createElement('p');
  description.textContent = cleanDescription(repository.description)
    || descriptions[repository.name]
    || 'Explore the project code, approach, and documentation on GitHub.';

  const bottom = document.createElement('div');
  bottom.className = 'card-bottom';
  const updated = document.createElement('span');
  updated.className = 'card-updated';
  updated.textContent = `Updated ${new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(repository.updated_at))}`;
  const link = document.createElement('a');
  link.className = 'card-link';
  link.href = repository.html_url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `View ${projectTitles[repository.name] || titleFromSlug(repository.name)} on GitHub`);
  link.append(document.createTextNode('Explore project '));
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  link.append(arrow);
  bottom.append(updated, link);
  card.append(top, heading, description, bottom);
  return card;
}

function renderProjects() {
  const visible = projects.filter((project) => currentFilter === 'all' || project.category === currentFilter);
  grid.replaceChildren();
  count.textContent = `${visible.length} ${visible.length === 1 ? 'project' : 'projects'}`;

  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-card';
    empty.textContent = 'No projects in this category yet. Check back as the portfolio grows.';
    grid.append(empty);
  } else {
    visible.forEach((project) => grid.append(makeProjectCard(project)));
  }
  grid.setAttribute('aria-busy', 'false');
}

async function loadProjects() {
  try {
    const repositories = [];
    for (let page = 1; ; page += 1) {
      const response = await fetch(`https://api.github.com/users/${account}/repos?type=owner&per_page=100&page=${page}&sort=updated`);
      if (!response.ok) {
        throw new Error(`GitHub returned ${response.status}`);
      }
      const batch = await response.json();
      repositories.push(...batch);
      if (batch.length < 100) break;
    }

    const featuredRanks = new Map(featuredOrder.map((name, index) => [name, index]));
    projects = repositories
      .filter((repository) => !repository.fork
        && repository.name.toLowerCase() !== portfolioRepository)
      .map((repository) => ({
        ...repository,
        category: caseStudies.has(repository.name) ? 'case-study' : 'experiment',
      }))
      .sort((left, right) => {
        const leftRank = featuredRanks.get(left.name);
        const rightRank = featuredRanks.get(right.name);
        if (leftRank !== undefined || rightRank !== undefined) {
          return (leftRank ?? Number.MAX_SAFE_INTEGER) - (rightRank ?? Number.MAX_SAFE_INTEGER);
        }
        return new Date(right.updated_at) - new Date(left.updated_at);
      });

    renderProjects();
  } catch (error) {
    console.error('Unable to load public GitHub projects.', error);
    count.textContent = 'Projects unavailable';
    grid.setAttribute('aria-busy', 'false');
    const message = document.createElement('p');
    message.className = 'error-card';
    message.append(document.createTextNode('The live project list could not be loaded. '));
    const link = document.createElement('a');
    link.href = `https://github.com/${account}?tab=repositories`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Browse our repositories on GitHub';
    message.append(link);
    grid.replaceChildren(message);
  }
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle('active', selected);
      filterButton.setAttribute('aria-pressed', String(selected));
    });
    renderProjects();
  });
});

document.querySelector('#current-year').textContent = String(new Date().getFullYear());
loadProjects();
