// Paypadi website: entrances, the how-it-works slider, the fare calculator, the FAQ cards and the WhatsApp forms.
const FEE = 5; // ₦ per fare or transfer a rider sends (fee_rules in the app)
const SMS_FEE = 6; // ₦ per SMS alert, drivers only, opt-in
const WHATSAPP = '2348135975351';

const naira = (n) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const smsNaira = (n) => 'N' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Reveal once on entering the viewport; never leaves content hidden.
(() => {
  const hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
    setTimeout(() => hero.classList.add('is-in'), 600); // in case frames are paused
  }
  // A clipped element never counts as intersecting, so the shutter is triggered by its section.
  const targets = document.querySelectorAll('[data-reveal], .band, .p-photo');
  if (!('IntersectionObserver' in window)) { document.querySelectorAll('[data-reveal], .shutter, .p-photo').forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      e.target.classList.add('is-in');
      const shutter = e.target.querySelector(':scope > .shutter');
      if (shutter) { shutter.classList.add('is-in'); setTimeout(() => shutter.classList.add('drifting'), 1600); }
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  targets.forEach((el) => io.observe(el));
  addEventListener('load', () => setTimeout(() => targets.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) { el.classList.add('is-in'); el.querySelector(':scope > .shutter')?.classList.add('is-in'); }
  }), 2500));
})();

// How it works: one range input drives the clause and the screen.
(() => {
  const range = document.getElementById('how-range');
  if (!range) return;
  const stages = [
    ['First, top up<br>from any bank.', 'Every wallet comes with its own bank account number. Send money to it from any bank app and it lands in seconds.', 'Top up'],
    ['Then, find<br>your driver.', 'Type the cab number painted on the bus, or scan the QR code on the driver’s phone. Their name shows before you pay.', 'Find the driver'],
    ['Next, pay<br>in one tap.', 'You see the fare plus the ₦5 fee, confirm, and the driver has it at once. No change to look for.', 'Pay'],
    ['Last, keep<br>the receipt.', 'Every payment gets a receipt with the fare, the fee and your balance after. Save it as a PDF or share it as an image.', 'Keep the receipt'],
  ];
  const clause = document.querySelector('.how-clause');
  const h = clause.querySelector('h2');
  const detail = clause.querySelector('.detail');
  const imgs = document.querySelectorAll('.how-ui img');
  const stops = document.querySelectorAll('.stops button');
  const fill = document.querySelector('.track .fill');
  let current = 0;
  let timer;
  function show(i) {
    i = Math.max(0, Math.min(3, Number(i)));
    range.value = i;
    range.setAttribute('aria-valuetext', stages[i][2]);
    fill.style.transform = `scaleX(${i / 3})`;
    stops.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    imgs.forEach((im, j) => im.classList.toggle('on', j === i));
    if (i === current) return;
    current = i;
    clause.classList.add('is-swapping');
    clearTimeout(timer);
    timer = setTimeout(() => {
      h.innerHTML = stages[i][0];
      detail.textContent = stages[i][1];
      clause.classList.remove('is-swapping');
    }, 200);
  }
  range.addEventListener('input', () => show(range.value));
  stops.forEach((b) => b.addEventListener('click', () => show(b.dataset.step)));
  imgs.forEach((im) => { im.loading = 'eager'; });
  show(0);
})();

// Fares: the rider/driver switch and the fare.
(() => {
  const section = document.getElementById('fares');
  if (!section) return;
  const input = document.getElementById('fare-input');
  const chips = section.querySelectorAll('[data-fare]');
  const radios = section.querySelectorAll('.switch button');
  const swap = section.querySelector('.swap');
  const out = (id) => document.getElementById(id);
  const label = (cls) => section.querySelector(cls);
  let fare = 200;

  function render() {
    const driver = section.dataset.mode === 'driver';
    swap.textContent = driver ? 'drivers' : 'riders';
    label('.r1').textContent = driver ? 'Fare from the rider' : 'Fare';
    label('.r2').textContent = driver ? 'Fee to receive' : 'Paypadi fee';
    label('.r3').textContent = driver ? 'You get' : 'You pay';
    out('o-fare').textContent = naira(fare);
    out('o-fee').textContent = naira(driver ? 0 : FEE);
    out('o-total').textContent = naira(driver ? fare : fare + FEE);
    out('o-sms').textContent = `Paypadi: Tolu Adeyemi sent you ${smsNaira(fare)}. Balance: ${smsNaira(4000 + fare - SMS_FEE)}`;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.fare) === fare)));
  }
  function setMode(mode) {
    section.dataset.mode = mode;
    radios.forEach((r) => r.setAttribute('aria-checked', String(r.dataset.mode === mode)));
    render();
  }
  radios.forEach((r) => {
    r.addEventListener('click', () => setMode(r.dataset.mode));
    r.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const next = section.dataset.mode === 'rider' ? 'driver' : 'rider';
      setMode(next);
      section.querySelector(`.switch [data-mode="${next}"]`).focus();
    });
  });
  chips.forEach((c) => c.addEventListener('click', () => { fare = Number(c.dataset.fare); input.value = fare; render(); }));
  input.addEventListener('input', () => {
    const v = Math.round(Number(input.value));
    if (v >= 1 && v <= 1000000) { fare = v; render(); }
  });
  render();
})();

// FAQ: one card open at a time.
(() => {
  const cards = document.querySelectorAll('.card');
  cards.forEach((card) => card.querySelector('button').addEventListener('click', () => {
    const open = !card.classList.contains('open');
    cards.forEach((c) => { c.classList.remove('open'); c.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if (open) { card.classList.add('open'); card.querySelector('button').setAttribute('aria-expanded', 'true'); }
  }));
})();

// Forms: build a WhatsApp message; nothing is sent from this site.
function whatsapp(form, msgEl, build) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const missing = [...form.querySelectorAll('[required]')].find((el) => !el.value.trim());
    if (missing) { msgEl.textContent = `Please add ${missing.placeholder.toLowerCase()}.`; missing.focus(); return; }
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(build(new FormData(form)))}`;
    msgEl.textContent = 'Opening WhatsApp…';
    window.open(url, '_blank', 'noopener');
  });
}
(() => {
  const t = document.getElementById('ticket-form');
  if (t) whatsapp(t, document.getElementById('t-msg'), (d) =>
    `Hello Paypadi, I'd like early access.\nName: ${d.get('name')}\nPhone: ${d.get('phone')}\nI want to ${d.get('role')}.` + (d.get('route') ? `\nCampus or route: ${d.get('route')}` : ''));
  const del = document.getElementById('delete-form');
  if (del) whatsapp(del, document.getElementById('d-msg'), (d) =>
    `Hello Paypadi, please delete my account.\nName: ${d.get('name')}\nPhone number on the account: ${d.get('phone')}` + (d.get('reason') ? `\nReason: ${d.get('reason')}` : ''));

  // Phone: put the ticket's notches where the stub meets the form.
  const ticket = document.querySelector('.ticket');
  const stub = ticket && ticket.querySelector('.stub');
  if (stub) {
    const place = () => ticket.style.setProperty('--cut', stub.offsetHeight + 'px');
    place();
    addEventListener('resize', place);
  }
})();
