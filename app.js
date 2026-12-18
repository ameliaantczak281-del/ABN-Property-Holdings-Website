const find = selector => document.querySelector(selector);
const main = find('main');
const dialog = find('dialog');
const filters = ['All buildings', 'San Diego', 'Fallbrook', 'Senior living'];
let selected = 0;
let building;
let photoIndex;

const pages = {
  about: ['ABN Property', 'ABN Property Holding, LP is a family owned and operated business, serving the community of San Diego for over 40 years with housing including senior, veteran, affordable and market rate buildings.', 'Our buildings', '#buildings'],
  apply: ['Application', 'Interested in one of our units? Download an application and apply today!', 'Download application (PDF)', 'https://www.abnproperty.com/s/ABNproperty_Application.pdf'],
  contact: ['Contact us', 'Email <a href="mailto:info@abnproperty.com?subject=ABN%20Property%20website%20inquiry">info@abnproperty.com</a> or send us a message using the contact form on the ABN website.', 'Open contact form', 'https://www.abnproperty.com/contact']
};

function age(b) {
  return b.facts.match(/^\d+\+/)?.[0];
}

function drawList() {
  const results = buildings.filter(b => selected === 0 ||
    (selected === 3 ? age(b) : b.city === filters[selected]));
  find('#status').textContent = 'Showing ' + results.length + ' of 6 buildings';
  find('#list').innerHTML = results.map(b => {
    const rent = Number(b.facts.split('$')[1]).toLocaleString('en-US');
    return `<article>
      <img src="images/${b.cover}.webp" alt="${b.name}">
      <div>
        <span class="label">${b.city}${age(b) ? ' · Senior living ' + age(b) : ''}</span>
        <h3>${b.name}</h3>
        <p>${b.address}</p>
        <p>${b.facts.includes('1 &') ? '1 & 2 bedrooms' : '1 bedroom'}</p>
      </div>
      <div>
        <p class="price">From $${rent}</p>
        <a class="button" href="#${b.id}" aria-label="View details for ${b.name}">View details</a>
      </div>
    </article>`;
  }).join('');
}

function directory() {
  main.replaceChildren(find('#home').content.cloneNode(true));
  filters.forEach((name, i) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.setAttribute('aria-pressed', selected === i);
    button.onclick = () => {
      find('#filters [aria-pressed=true]').setAttribute('aria-pressed', false);
      selected = i;
      button.setAttribute('aria-pressed', true);
      drawList();
    };
    find('#filters').append(button);
  });
  drawList();
}

function changePhoto(step) {
  const photos = building.photos;
  photoIndex = (photoIndex + step + photos.length) % photos.length;
  find('#large').src = 'images/' + photos[photoIndex] + '.webp';
  find('#large').alt = building.name + ', photo ' + (photoIndex + 1);
  find('#count').textContent = 'Photo ' + (photoIndex + 1) + ' of ' + photos.length;
}
find('#close').onclick = () => dialog.close();
find('#prev').onclick = () => changePhoto(-1);
find('#next').onclick = () => changePhoto(1);
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') changePhoto(-1);
  if (event.key === 'ArrowRight') changePhoto(1);
};

function details(b) {
  const i = buildings.indexOf(b);
  const previous = buildings[i - 1];
  const next = buildings[i + 1];
  main.innerHTML = `<section class="wrap">
    <a href="#buildings">Back to building list</a>
    <h1>${b.name}</h1>
    <div class="pair details">
      <div>
        <img class="cover" src="images/${b.cover}.webp" alt="${b.name}">
        <button id="photos">View all ${b.photos.length} photos</button>
      </div>
      <div>
        <strong class="label">${age(b) ? 'Senior living community · ' + age(b) : b.city}</strong>
        <p>${b.id === 'parkview-robinson' ? 'The Parkview<br>' : ''}${b.address}</p>
        <p class="facts">${b.facts.replace(/^\d+\+ /,'').replace('Rents','<br><strong>Rents')}</strong></p>
        <p>${b.desc}</p>
        <div class="actions">
          <a class="button" href="#apply">Application</a>
          ${b.tour ? '<a href="' + b.tour + '">Virtual tour</a>' : ''}
          <a href="#contact">Contact us</a>
        </div>
      </div>
    </div>
    <div class="actions neighbors">
      ${previous ? '<a href="#' + previous.id + '">Previous · ' + previous.name + '</a>' : ''}
      ${next ? '<a href="#' + next.id + '">Next · ' + next.name + '</a>' : ''}
    </div>
  </section>`;
  find('#photos').onclick = () => {
    photoIndex = 0;
    changePhoto(0);
    dialog.showModal();
  };
}

function render() {
  dialog.close();
  const key = location.hash.slice(1);

  building = buildings.find(b => b.id === key);
  const page = Object.hasOwn(pages, key) && pages[key];
  if (building) details(building);
  else if (page) {
    const [title, copy, label, href] = page;
    main.innerHTML = `<section class="wrap pair">
      <div><h1>${title}</h1><p>${copy}</p><a class="button" href="${href}">${label}</a></div>
      <img class="arch" src="images/10.webp" alt="Palm trees in San Diego">
    </section>`;
  } else directory();
  document.title = (building?.name || page?.[0] || 'San Diego housing') + ' | ABN Property';
  if (key === 'buildings') {
    find('#buildings').focus();
    find('#buildings').scrollIntoView();
  } else {
    if (key) main.focus();
    scrollTo(0, 0);
  }
}
window.onhashchange = render;
render();
