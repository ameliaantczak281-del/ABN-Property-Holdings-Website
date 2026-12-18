const find = selector => document.querySelector(selector);
const main = find('main');
const dialog = find('dialog');
let building;
let photoIndex;

const pages = {
  about: ['ABN Property', 'ABN Property Holding, LP is a family owned and operated business, serving the community of San Diego for over 40 years with housing including senior, veteran, affordable and market rate buildings.<br><br>Questions? Email <a href="mailto:info@abnproperty.com?subject=ABN%20Property%20website%20inquiry">info@abnproperty.com</a> or use the <a href="https://www.abnproperty.com/contact">contact form</a>.', 'Our buildings', '#buildings'],
  apply: ['Application', 'Interested in one of our units? Download an application and apply today!', 'Download application (PDF)', 'https://www.abnproperty.com/s/ABNproperty_Application.pdf']
};

function age(b) {
  return b.facts.match(/^\d+\+/)?.[0];
}

function photosFor(b) {
  return b.photos.includes(b.cover) ? b.photos : [b.cover, ...b.photos];
}

function drawList() {
  find('#list').innerHTML = buildings.map(b => {
    const rent = Number(b.facts.split('$')[1]).toLocaleString('en-US');
    return `<article>
      <a class="building-image-link" href="#${b.id}"><img src="images/${b.cover}.webp" alt="${b.name}"></a>
      <div>
        <span class="label">${b.city}${age(b) ? ' · Senior living ' + age(b) : ''}</span>
        <h3><a href="#${b.id}">${b.name}</a></h3>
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
  drawList();
}

function changePhoto(step) {
  const photos = photosFor(building);
  photoIndex = (photoIndex + step + photos.length) % photos.length;
  find('#large').src = 'images/' + photos[photoIndex] + '.webp';
  find('#large').alt = building.name + ', photo ' + (photoIndex + 1);
  find('#count').textContent = 'Photo ' + (photoIndex + 1) + ' of ' + photos.length;
}
find('#close').onclick = () => dialog.close();
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') changePhoto(-1);
  if (event.key === 'ArrowRight') changePhoto(1);
};

function openPhoto(index) {
  photoIndex = index;
  changePhoto(0);
  dialog.setAttribute('aria-label', building.name + ' photos');
  dialog.showModal();
}

let swipeStart;
find('#large').addEventListener('pointerdown', event => {
  swipeStart = { x: event.clientX, y: event.clientY };
  event.currentTarget.setPointerCapture(event.pointerId);
});
find('#large').addEventListener('pointerup', event => {
  if (!swipeStart) return;
  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
    changePhoto(deltaX < 0 ? 1 : -1);
  }
});
find('#large').addEventListener('pointercancel', () => {
  swipeStart = null;
});

let wheelDeltaX = 0;
let wheelTimeout;
find('#large').addEventListener('wheel', event => {
  if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  event.preventDefault();
  wheelDeltaX += event.deltaX;
  clearTimeout(wheelTimeout);
  wheelTimeout = setTimeout(() => {
    if (Math.abs(wheelDeltaX) > 40) changePhoto(wheelDeltaX > 0 ? 1 : -1);
    wheelDeltaX = 0;
  }, 120);
}, { passive: false });

function details(b) {
  const i = buildings.indexOf(b);
  const previous = buildings[i - 1];
  const next = buildings[i + 1];
  const photos = photosFor(b);
  const galleryPhotos = photos
    .map((photo, index) => ({ photo, index }))
    .filter(({ photo }) => photo !== b.cover);
  main.innerHTML = `<section class="wrap">
    <a href="#buildings">Back to building list</a>
    <h1>${b.name}</h1>
    <div class="pair details">
      <div>
        <button class="main-photo" type="button" aria-label="View main photo of ${b.name}">
          <img class="cover" src="images/${b.cover}.webp" alt="">
        </button>
      </div>
      <div class="building-info">
        <strong class="label">${age(b) ? 'Senior living community · ' + age(b) : b.city}</strong>
        <p>${b.id === 'parkview-robinson' ? 'The Parkview<br>' : ''}${b.address}</p>
        <p class="facts">${b.facts.replace(/^\d+\+ /,'').replace('Rents','<br><strong>Rents')}</strong></p>
        <p>${b.desc}</p>
        <div class="actions">
          <a class="button" href="#apply">Application</a>
          <a href="#about">Contact us</a>
        </div>
      </div>
    </div>
    <section class="building-gallery" aria-label="${b.name} photos">
      <h2>Photos</h2>
      <div class="photo-grid">
        ${galleryPhotos.map(({ photo, index }, galleryIndex) => `
          <button class="photo-thumb" type="button" data-photo-index="${index}" aria-label="View photo ${galleryIndex + 1} of ${b.name}">
            <img src="images/${photo}.webp" alt="" loading="lazy">
          </button>`).join('')}
      </div>
    </section>
    <div class="actions neighbors">
      ${previous ? '<a href="#' + previous.id + '">Previous · ' + previous.name + '</a>' : ''}
      ${next ? '<a href="#' + next.id + '">Next · ' + next.name + '</a>' : ''}
    </div>
  </section>`;
  main.querySelector('.main-photo').onclick = () => openPhoto(photos.indexOf(b.cover));
  main.querySelectorAll('.photo-thumb').forEach((button, index) => {
    button.onclick = () => openPhoto(Number(button.dataset.photoIndex));
  });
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
