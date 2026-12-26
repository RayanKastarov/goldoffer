'use strict';
// Words of the ready-websites pages. Groups and designs are in the order in which they are shown.
const GROUPS = [
  ['food', 'Food and drink', 'Храна и напитки', ['restaurant', 'pizza', 'burger', 'cafe', 'bakery', 'cakes', 'sushi', 'icecream', 'farm', 'honey']],
  ['body', 'Beauty and health', 'Красота и здраве', ['barber', 'beauty', 'nails', 'gym', 'yoga', 'clinic']],
  ['shops', 'Shops and gifts', 'Магазини и подаръци', ['shop', 'clothing', 'jewel', 'florist', 'handmade', 'furniture']],
  ['work', 'Repairs and building', 'Ремонти и строеж', ['carservice', 'repair', 'construction', 'cleaning', 'garden', 'cars', 'bikes']],
  ['stay', 'Homes and travel', 'Домове и пътуване', ['hotel', 'house', 'travel']],
  ['fun', 'Lessons, parties, pets', 'Уроци, празници, любимци', ['education', 'party', 'wedding', 'photo', 'music', 'games', 'pets']],
  ['office', 'Offices and everyone else', 'Офиси и всички други', ['law', 'agency', 'tech', 'any']]
];
// design: [name, English line, Bulgarian line, the business it is shown with]
const DESIGNS = {
  coast: ['Coast', 'A slow wave and wooden shutters that open', 'Бавна вълна и дървени капаци, които се отварят', 'hotel'],
  poster: ['Poster', 'A concert poster with a running line', 'Концертен плакат с ред, който тече', 'burger'],
  storybook: ['Storybook', 'Balloons and a pop-up book', 'Балони и книга с изправящи се картинки', 'party'],
  velvet: ['Velvet', 'Wine red, photos in ovals', 'Винено червено и снимки в овали', 'wedding'],
  blueprint: ['Blueprint', 'Squared paper, a photo built from pieces', 'Карирана хартия и снимка, сглобена от части', 'construction'],
  orchard: ['Orchard', 'Leaves that open like a flower', 'Листа, които се отварят като цвят', 'farm'],
  scrapbook: ['Scrapbook', 'Printed photos on a string', 'Снимки, закачени на връв', 'handmade'],
  vitrine: ['Vitrine', 'A shelf and a turning display', 'Рафт и въртяща се витрина', 'shop'],
  signature: ['Signature', 'One photo in an arch, calm and light', 'Снимка в арка, спокойно и светло', 'beauty'],
  atelier: ['Atelier', 'Doors that open on your best photo', 'Врати, зад които е най-хубавата ти снимка', 'pizza'],
  editorial: ['Editorial', 'Set like a fashion magazine', 'Подреден като модно списание', 'clothing'],
  market: ['Market', 'Big letters and big prices', 'Големи букви и големи цени', 'repair'],
  neon: ['Neon', 'Dark, fast and slanted', 'Тъмен, бърз и наклонен', 'cars'],
  mono: ['Mono', 'Grey paper and very large type', 'Сива хартия и много голям шрифт', 'law'],
  aurora: ['Aurora', 'Soft colours and floating photos', 'Меки цветове и плаващи снимки', 'clinic'],
  arcade: ['Arcade', 'Cards that turn over, loud colours', 'Карти, които се обръщат, и силни цветове', 'games']
};
const COLORS = { gold: ['As designed', 'Както е'], 'neon-blue': ['Blue', 'Синьо'], emerald: ['Green', 'Зелено'], ruby: ['Red', 'Червено'], 'purple-haze': ['Purple', 'Лилаво'], 'sunset-orange': ['Orange', 'Оранжево'], 'cyber-pink': ['Pink', 'Розово'], 'midnight-silver': ['Grey', 'Сиво'] };

const EN = {
  lang: 'en', other: 'Български', otherLang: 'bg', nav: ['Ready websites', 'Scroll tours', 'Prices'], login: 'Log in', panel: 'Dashboard', start: 'Start free', skip: 'Skip to the content',
  hubTitle: (n, k) => `${n} ready websites for ${k} kinds of business`,
  hubH: 'Choose a website.<br>Put your name on it.',
  hubP: (n, k) => `${n} finished websites for ${k} kinds of business. Change the name, the prices and the photos, then publish. It uses no AI points and needs no card.`,
  find: 'What do you do?', findPh: 'Bakery, barber, hotel…', all: 'All', none: 'We have no ready website for this yet. The AI can make one from your words.', noneB: 'Write it to the AI',
  more: (n) => `All about ${n}`, allB: (k) => `Show all ${k} kinds of business`, use: 'Use this website', live: 'Open it live',
  looksH: 'Sixteen designs', looksP: 'Every business can use every design. You can change it later and your texts stay.',
  howH: 'From here to your own address', how: [['Choose', 'Open a website you like and scroll through it. It moves the way it will move for your visitors.'], ['Fill in', 'Write your name, city and prices. The page changes while you type.'], ['Publish', 'You get your own link. Send it to people, or print its QR code from your dashboard.']],
  faqH: 'Questions', faq: [
    ['Is it really free?', 'Yes. The free plan has one website with up to three offers, messages and bookings, without a card. Pro costs 19.99 euro a month and has up to 15 websites and 500 offers.'],
    ['Does it use AI points?', 'No. These websites are already made. AI points are only for things the AI writes or draws for you.'],
    ['Are the businesses real?', 'No. The names are invented and the prices are examples. The websites themselves are real and work.'],
    ['Whose photos are these?', 'They are example photos from Unsplash that may be used by businesses. Change them for your own when you can. People trust real pictures more.'],
    ['Can I change the design later?', 'Yes, at any time and for free. Your texts, photos and offers stay the same.']],
  endH: 'Want something nobody else has?', endP: 'Describe your business and the AI writes and designs a page only for you. A new account starts with 30 AI points and one website takes 20.', endB: 'Try it with your words',
  kindH: (n) => `Ready websites for ${n}`, kindTitle: (label, n) => `${label} website: 4 ready designs for ${n}`, crumb: 'Ready websites',
  four: 'Four to choose from', fourP: 'Same texts, four different characters. Open one and write your own name in it.',
  wantH: 'What visitors look for', slipH: 'A common mistake', getH: 'What is inside', get: [['Offers with prices', 'Each has its own page and a form for a request.'], ['Messages and calls', 'Chat on the page, and buttons for phone, WhatsApp and Viber.'], ['Bookings', 'Visitors choose from the times you have open.'], ['Map and hours', 'Your address, directions and when you are open.']],
  near: 'Similar businesses', foot: 'All kinds of business', footP: 'Names and prices in the examples are invented. Example photos: Unsplash.', privacy: 'Privacy', terms: 'Terms', about: 'About us',
  ed: { title: (n) => `Make this website yours: ${n}`, back: 'All websites', desk: 'Computer', phone: 'Phone', name: 'Name of your business', city: 'City', phoneN: 'Phone', offers: 'What you offer', offersP: 'The prices and photos are examples. Tap a photo to put your own.', photo: 'Your photo', photoAdd: 'Add yours', photoNew: 'Change', photoOff: 'Bring back the example photo', photoBad: 'This photo could not be opened. Choose a JPG or PNG.', photoUp: 'Uploading your photos…', oName: 'Name', oPrice: 'Price in euro', oText: 'Description', plan4: 'The free plan has three offers. With Pro you can add up to 500.',
    look: 'Design', color: 'Colour', more: 'Text, hours and bookings', story: 'A few words about you', hours: 'Opening hours', book: 'Visitors can ask for a free hour', bookP: 'Monday to Friday, 9:00 to 18:00. You can change this in the calendar.', lang: 'Language of the website', make: 'Create my website', put: (s) => `Put this design on ${s}`, putT: 'Change only the design', note: 'Free. No AI points, no card.', noteNew: 'This will be a new website in your account. No AI points.', notePut: 'Your free plan has one website and it is already in use. Only its design and colour will change. Texts, photos and offers stay.', noteFull: 'Your plan has no room for one more website. Delete one you do not use, or see the other plans.',
    needName: 'Write the name of your business first.', wait: 'Creating…', doneH: 'Your website is ready', doneP: 'Only you can see it for now. Look through the list and publish it when everything is true.', check: ['The name and the city', 'Your phone number', 'The prices are yours', 'Your own photos'], checkNo: ['', 'No number yet. You can add it in the dashboard.', (x) => `Still an example: ${x}.`, 'These are examples. Go on editing and tap a photo to put your own.', (a, b) => `${a} of ${b} are yours.`],
    publish: 'Publish it', anyway: 'The example prices are right. Publish it', edit: 'Go on editing', liveH: 'It is online', liveP: 'This is your address. Send it to the first person who should see it.', copy: 'Copy the link', copied: 'Copied', prn: 'Print a poster with its QR code', open: 'Open it', dash: 'To the dashboard', putH: 'The design is changed', undo: 'Bring back the old one', undone: 'The old design is back.', fail: 'It did not work. Try again in a moment.', off: 'There is no connection. Your text is saved in this browser.', full: 'See the plans', tapped: 'Here you can only look. On your own website this works.' }
};
const BG = {
  lang: 'bg', other: 'English', otherLang: 'en', nav: ['Готови сайтове', 'Разходки', 'Цени'], login: 'Вход', panel: 'Табло', start: 'Започни безплатно', skip: 'Към съдържанието',
  hubTitle: (n, k) => `${n} готови сайта за ${k} вида бизнес`,
  hubH: 'Избери сайт.<br>Сложи му твоето име.',
  hubP: (n, k) => `${n} готови сайта за ${k} вида бизнес. Сменяш името, цените и снимките и го публикуваш. Не харчи AI точки и не иска карта.`,
  find: 'С какво се занимаваш?', findPh: 'Пекарна, бръснар, хотел…', all: 'Всички', none: 'Още нямаме готов сайт за това. AI може да направи по твоите думи.', noneB: 'Опиши го на AI',
  more: (n) => `Всичко за ${n}`, allB: (k) => `Покажи всички ${k} вида бизнес`, use: 'Избери този сайт', live: 'Отвори го на живо',
  looksH: 'Шестнайсет дизайна', looksP: 'Всеки бизнес може да ползва всеки дизайн. После можеш да го смениш, а текстовете ти остават.',
  howH: 'Оттук до собствен адрес', how: [['Избери', 'Отвори сайт, който ти харесва, и го разгледай. Движи се така, както ще се движи за твоите клиенти.'], ['Попълни', 'Напиши името, града и цените си. Страницата се сменя, докато пишеш.'], ['Публикувай', 'Получаваш собствен линк. Изпрати го на хората или си отпечатай QR кода от таблото.']],
  faqH: 'Въпроси', faq: [
    ['Наистина ли е безплатно?', 'Да. Безплатният план има един сайт с до три оферти, съобщения и записване на час, без карта. Pro струва 19,99 евро на месец и има до 15 сайта и 500 оферти.'],
    ['Харчи ли AI точки?', 'Не. Тези сайтове вече са направени. AI точките са само за неща, които изкуственият интелект пише или рисува за теб.'],
    ['Истински ли са фирмите?', 'Не. Имената са измислени, а цените са примерни. Самите сайтове са истински и работят.'],
    ['Чии са снимките?', 'Примерни са, от Unsplash, и могат да се ползват от бизнеси. Смени ги със свои, когато можеш. Хората вярват повече на истинските.'],
    ['Мога ли после да сменя дизайна?', 'Да, по всяко време и безплатно. Текстовете, снимките и офертите остават същите.']],
  endH: 'Искаш нещо, което никой друг няма?', endP: 'Опиши бизнеса си и AI ще напише и подреди страница само за теб. Новият профил започва с 30 AI точки, а един сайт струва 20.', endB: 'Пробвай с твоите думи',
  kindH: (n) => `Готов сайт за ${n}`, kindTitle: (label, n) => `Сайт за ${n}: 4 готови дизайна`, crumb: 'Готови сайтове',
  four: 'Четири за избор', fourP: 'Едни и същи текстове, четири различни характера. Отвори един и напиши в него своето име.',
  wantH: 'Какво търсят хората', slipH: 'Честа грешка', getH: 'Какво има вътре', get: [['Оферти с цени', 'Всяка има своя страница и форма за заявка.'], ['Съобщения и обаждания', 'Чат в страницата и бутони за телефон, WhatsApp и Viber.'], ['Свободни часове', 'Хората избират от часовете, които си оставил отворени.'], ['Карта и работно време', 'Адресът ти, упътване и кога работиш.']],
  near: 'Подобни бизнеси', foot: 'Всички видове бизнес', footP: 'Имената и цените в примерите са измислени. Примерни снимки: Unsplash.', privacy: 'Поверителност', terms: 'Условия', about: 'За нас',
  ed: { title: (n) => `Направи този сайт свой: ${n}`, back: 'Всички сайтове', desk: 'Компютър', phone: 'Телефон', name: 'Име на бизнеса ти', city: 'Град', phoneN: 'Телефон', offers: 'Какво предлагаш', offersP: 'Цените и снимките са примерни. Докосни снимка, за да сложиш своя.', photo: 'Твоя снимка', photoAdd: 'Сложи своя', photoNew: 'Смени', photoOff: 'Върни примерната снимка', photoBad: 'Тази снимка не се отваря. Избери JPG или PNG.', photoUp: 'Качвам снимките ти…', oName: 'Име', oPrice: 'Цена в евро', oText: 'Описание', plan4: 'Безплатният план има три оферти. С Pro можеш да добавиш до 500.',
    look: 'Дизайн', color: 'Цвят', more: 'Текст, работно време и записване', story: 'Няколко думи за теб', hours: 'Работно време', book: 'Хората могат да искат свободен час', bookP: 'От понеделник до петък, 9:00 до 18:00. Сменя се в календара.', lang: 'Език на сайта', make: 'Създай моя сайт', put: (s) => `Сложи този дизайн на ${s}`, putT: 'Смени само дизайна', note: 'Безплатно. Без AI точки и без карта.', noteNew: 'Това ще е нов сайт в профила ти. Без AI точки.', notePut: 'Безплатният план има един сайт и той вече е зает. Ще се сменят само дизайнът и цветът му. Текстовете, снимките и офертите остават.', noteFull: 'В плана ти няма място за още един сайт. Изтрий някой, който не ползваш, или виж другите планове.',
    needName: 'Първо напиши името на бизнеса си.', wait: 'Създава се…', doneH: 'Сайтът ти е готов', doneP: 'Засега го виждаш само ти. Прегледай списъка и го публикувай, когато всичко в него е вярно.', check: ['Името и градът', 'Телефонът ти', 'Цените са твоите', 'Твои снимки'], checkNo: ['', 'Още няма номер. Можеш да го добавиш от таблото.', (x) => `Още е примерна цената на: ${x}.`, 'Тези са примерни. Продължи с промените и докосни снимка, за да сложиш своя.', (a, b) => `${a} от ${b} са твои.`],
    publish: 'Публикувай го', anyway: 'Примерните цени са верни. Публикувай го', edit: 'Продължи с промените', liveH: 'Сайтът е онлайн', liveP: 'Това е твоят адрес. Изпрати го на първия човек, който трябва да го види.', copy: 'Копирай линка', copied: 'Копирано', prn: 'Отпечатай плакат с QR код', open: 'Отвори го', dash: 'Към таблото', putH: 'Дизайнът е сменен', undo: 'Върни стария', undone: 'Старият дизайн е върнат.', fail: 'Не стана. Опитай пак след малко.', off: 'Няма връзка. Текстът ти е запазен в този браузър.', full: 'Виж плановете', tapped: 'Тук само се гледа. В твоя сайт това работи.' }
};
module.exports = { GROUPS, DESIGNS, COLORS, EN, BG };
