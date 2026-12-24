// Example businesses for the "Made with GoldOffer" section.
// They live only in this file, never in the database, and are always labelled as examples.
const pic = n => `/media/d-${n}.webp`;
const site = (slug, siteName, category, city, look, sellerBio, hours, offers) => ({
  user: { _id: '0'.repeat(24), slug: 'demo-' + slug, siteName, category, city, sellerBio, hours, firstName: siteName, lastName: '', published: true, plan: 'agency', subscriptionStatus: 'active', ...look },
  offers: offers.map(([title, price, image, description], i) => ({ _id: String(i + 1).padStart(24, '0'), demo: true, title, price, description, longDescription: '', imageUrl: pic(image), images: [pic(image)], variants: [], createdAt: new Date(2026, 0, 1) }))
});

const DEMO_SITES = {
  restaurant: site('restaurant', 'Brass Table', 'Restaurant', 'Burgas', { layout: 'atelier', theme: 'gold', font: 'sans' }, 'A long table, an open kitchen and a menu that changes with the market.', 'Tue-Sun 12:00-23:00', [
    ['Dinner for two', 84, 'food1', 'Four courses chosen by the kitchen.'], ['Sharing plates', 36, 'food2', 'Three warm plates for the middle of the table.'], ['Private dining room', 320, 'room', 'The whole room for up to fourteen guests.'], ['Cooking class', 65, 'food3', 'Two hours in the kitchen with the chef.']]),
  clothing: site('clothing', 'Norde', 'Clothing store', 'Sofia', { layout: 'editorial', theme: 'gold', font: 'sans' }, 'Quiet clothes in good fabrics, made to be worn for years.', 'Mon-Sat 10:00-20:00', [
    ['Linen capsule', 190, 'wear3', 'Five light pieces that work together.'], ['Raw denim', 95, 'wear4', 'Heavy cotton that ages with you.'], ['Personal styling', 60, 'wear2', 'One hour with a stylist in the store.'], ['Winter coats', 240, 'wear1', 'Wool coats in five sizes.']]),
  automotive: site('automotive', 'Apex Garage', 'Car dealership', 'Plovdiv', { layout: 'neon', theme: 'gold', font: 'sans' }, 'Sports cars, checked twice and ready to drive.', 'Mon-Fri 09:00-18:00', [
    ['Silver track coupe', 58900, 'auto2', 'Manual gearbox, full service history.'], ['Blue V8 coupe', 46500, 'auto4', 'One owner, new tyres.'], ['Red collector car', 189000, 'auto3', 'Viewing by appointment.'], ['Black grand tourer', 72400, 'auto1', 'Four doors, long distances.']]),
  beauty: site('beauty', 'Salon Vela', 'Hairdresser', 'Varna', { layout: 'signature', theme: 'gold', font: 'sans' }, 'Hair, skin and make-up in one calm room.', 'Tue-Sat 09:00-19:00', [
    ['Cut and colour', 75, 'beauty2', 'Consultation, colour, cut and finish.'], ['Clay facial', 48, 'beauty4', 'Fifty minutes for tired skin.'], ['Event make-up', 55, 'beauty3', 'For weddings and photo days.'], ['Morning in the salon', 120, 'beauty1', 'Hair, facial and coffee.']]),
  agency: site('agency', 'Studio Halden', 'Marketing agency', 'Sofia', { layout: 'mono', theme: 'gold', font: 'sans' }, 'A small team for brands, websites and launches.', 'Mon-Fri 09:00-18:00', [
    ['Brand sprint', 2400, 'ag2', 'Name, logo and voice in ten days.'], ['Website launch', 3800, 'ag3', 'From first sketch to a live site.'], ['Workshop day', 900, 'ag1', 'Your team and ours in one room.']]),
  services: site('services', 'Volta Repairs', 'Electrician', 'Ruse', { layout: 'market', theme: 'gold', font: 'sans' }, 'Electricity, plumbing and metalwork. One number to call.', 'Every day 08:00-20:00', [
    ['Electrical check', 40, 'loc3', 'Fuse box, sockets and a written report.'], ['Bathroom repair', 55, 'loc4', 'Taps, leaks and seals.'], ['Pipe replacement', 120, 'loc5', 'Old pipes out, new pipes in.'], ['Metalwork', 90, 'loc2', 'Gates, railings and frames.']]),
  parties: site('parties', 'Little Comets', 'Kids party studio', 'Stara Zagora', { layout: 'aurora', theme: 'gold', font: 'sans' }, 'Birthday parties with cake, crafts and a lot of balloons.', 'Wed-Sun 10:00-19:00', [
    ['Balloon party', 180, 'party1', 'Two hours for up to twelve children.'], ['Rainbow cake', 45, 'party2', 'Five layers, baked the same morning.'], ['Craft table', 60, 'party3', 'Paint, paper and stones to take home.'], ['Confetti finale', 25, 'party4', 'One big countdown and a colourful ending.']]),
  games: site('games', 'Pixel Club', 'Game club', 'Pleven', { layout: 'arcade', theme: 'gold', font: 'sans' }, 'Consoles, board games and old machines that still work.', 'Every day 12:00-23:00', [
    ['Arcade night', 15, 'game4', 'All machines, three hours, no coins.'], ['Console hour', 6, 'game1', 'Two controllers and a big screen.'], ['Board game table', 10, 'game3', 'Choose from the shelf and stay all evening.'], ['Retro corner', 8, 'game2', 'Computers and handhelds from the eighties.']])
};

// The bar on top and a short explanation wherever a real site would take an order or a message.
const DEMO_NOTE = `<style>#goDemoBar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:14px;max-width:calc(100vw - 24px);padding:9px 9px 9px 18px;border-radius:999px;background:#0b0b0d;border:1px solid rgba(220,185,108,.5);box-shadow:0 20px 50px rgba(0,0,0,.45);font:500 14px/1.35 Inter,Arial,sans-serif}@media(max-width:600px){#goDemoBar{font-size:13px;gap:10px;bottom:10px;padding:6px 6px 6px 14px;white-space:nowrap}#goDemoBar a{padding:9px 14px}}#goDemoBar span{color:#f4f1ea!important;-webkit-text-fill-color:#f4f1ea!important}#goDemoBar a{flex:none;padding:11px 18px;border-radius:999px;background:#dcb96c;color:#17110a!important;-webkit-text-fill-color:#17110a!important;font-weight:600;text-decoration:none}</style>
<div id="goDemoBar" role="status"><span>Example site, not a real business.</span><a href="/signup">Make yours</a></div>
<script>(function(){var bar=document.querySelector('#goDemoBar span'),first=bar.textContent,t;function tell(e){e.preventDefault();e.stopImmediatePropagation();bar.textContent='On your own site this part works. Here it is only an example.';clearTimeout(t);t=setTimeout(function(){bar.textContent=first},4200)}
document.addEventListener('click',function(e){var a=e.target.closest('a,button,[role=button]');if(!a||a.closest('#goDemoBar'))return;var h=a.getAttribute('href')||'';if(h.charAt(0)==='#'||h.indexOf('/demo/')===0||a.closest('.main,.thumbs'))return;tell(e)},true);document.addEventListener('submit',tell,true)})();</script>`;

function demoHtml(key, html) {
  const slug = DEMO_SITES[key].user.slug;
  return html
    .replace(new RegExp(`/site/${slug}/offer/`, 'g'), `/demo/${key}/offer/`)
    .replace(new RegExp(`(href=")/site/${slug}(["#])`, 'g'), `$1/demo/${key}$2`)
    .replace(/<\/body>/i, () => DEMO_NOTE + '</body>');
}

module.exports = { DEMO_SITES, demoHtml };
