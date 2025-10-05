/* ---------------------------------------
   STARFIELD (canvas) - twinkle + parallax
   --------------------------------------- */
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let W = canvas.width = window.innerWidth;
let H = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
});

const NUM_STARS = Math.floor((W*H)/25000) + 80; // scale with screen
const stars = [];

// create stars with random sizes & twinkle phase
for (let i = 0; i < NUM_STARS; i++) {
  stars.push({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.8 + 0.6,
    baseAlpha: Math.random() * 0.6 + 0.15,
    twinkleSpeed: Math.random() * 0.02 + 0.005,
    twinklePhase: Math.random() * Math.PI * 2,
    hue: 230 + (Math.random()*40 - 20) // bluish-purplish spread
  });
}

let mouseX = 0, mouseY = 0;
window.addEventListener('mousemove', e => { mouseX = (e.clientX - W/2) / 40; mouseY = (e.clientY - H/2) / 40; });
window.addEventListener('scroll', () => { /* optional parallax on scroll */ });

function draw() {
  ctx.clearRect(0,0,W,H);
  // faint gradient nebula
  const g = ctx.createRadialGradient(W*0.2, H*0.1, 0, W*0.2, H*0.1, Math.max(W,H));
  g.addColorStop(0, 'rgba(110,80,200,0.06)');
  g.addColorStop(0.6, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  const t = Date.now();
  for (let i=0;i<stars.length;i++){
    const s = stars[i];
    // twinkle alpha through sine
    const alpha = s.baseAlpha + 0.6 * Math.sin(s.twinklePhase + t * s.twinkleSpeed);
    // parallax offset
    const px = s.x + mouseX * (s.r * 0.6);
    const py = s.y + mouseY * (s.r * 0.6);

    // draw soft star (radial gradient)
    const rad = s.r;
    const gradient = ctx.createRadialGradient(px,py,0, px,py, rad*6);
    gradient.addColorStop(0, `rgba(255,255,255,${Math.max(0,alpha)})`);
    gradient.addColorStop(0.3, `rgba(${s.hue}, ${s.hue}, 255, ${Math.max(0,alpha*0.25)})`);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.fillStyle = gradient;
    ctx.arc(px,py, rad*6, 0, Math.PI*2);
    ctx.fill();
  }

  requestAnimationFrame(draw);
}
draw();

/* occasional shooting star */
function shootingStar() {
  const sx = Math.random() * W * 0.8 + W*0.1;
  const sy = Math.random() * H * 0.5;
  const len = Math.random() * 200 + 120;
  const speed = Math.random() * 8 + 6;
  let progress = 0;

  function frame() {
    progress += speed;
    const x = sx - progress;
    const y = sy + progress * 0.15;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x, y, x + len, y + len*0.18);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(180,160,255,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + len*0.18);
    ctx.stroke();
    ctx.restore();

    if (progress < sx + len) requestAnimationFrame(frame);
  }
  frame();
}
setInterval(() => { if (Math.random() < 0.45) shootingStar(); }, 2500);

/* ---------------------------------------
   ScrollReveal + manual reveal fallback
   --------------------------------------- */
if (window.ScrollReveal) {
  ScrollReveal().reveal('.reveal', {
    distance: '40px', origin: 'bottom', duration: 900, easing: 'ease-in-out', interval: 80, reset: false
  });
}
// simple JS fallback for initial visibility (ensures active class eventually)
const reveals = document.querySelectorAll('.reveal');
function revealOnScroll() {
  const vh = window.innerHeight;
  reveals.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < vh - 80) el.classList.add('active');
  });
}
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

/* ---------------------------------------
   MUSIC CONTROLS (try autoplay, fallback)
   --------------------------------------- */
const audio = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-toggle');

let isPlaying = false;
function updateMusicBtn() {
  musicBtn.textContent = isPlaying ? '⏸' : '▶️';
}
musicBtn.addEventListener('click', toggleMusic);

function toggleMusic(){
  if (audio.paused) {
    audio.volume = 0.35;
    audio.play().then(()=>{ isPlaying = true; updateMusicBtn(); })
    .catch(()=>{ /* blocked - show user to click again */ isPlaying = false; updateMusicBtn(); });
  } else {
    audio.pause(); isPlaying = false; updateMusicBtn();
  }
}

// try autoplay once (may be blocked by browser)
audio.volume = 0.35;
audio.play().then(()=>{ isPlaying = true; updateMusicBtn(); })
.catch(()=>{ isPlaying = false; updateMusicBtn(); /* user must click to start */ });

/* ---------------------------------------
   CONTACT FORM (Anon -> lexieyh123@gmail.com)
   NOTE: frontend-only cannot send email directly
   without a service (EmailJS, Formspree, server).
   Below:
   - If you set up EmailJS, uncomment script in HTML and replace IDs.
   - Otherwise fallback opens mailto: (opens user's mail client).
   --------------------------------------- */

const form = document.getElementById('anon-form');
const statusTxt = document.getElementById('status');
const FALLBACK_EMAIL = 'lexieyh123@gmail.com';

// Optional: EmailJS parameters (replace with your own if you set up EmailJS)
// const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
// const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
// const EMAILJS_USER_ID = 'YOUR_USER_ID'; // user ID or public key

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusTxt.textContent = 'Mengirim...';

  const formData = new FormData(form);
  const subject = formData.get('subject') || 'Pesan anonim untuk Lexie';
  const message = formData.get('message');

  // OPTION A: EmailJS (recommended for anonymous delivery).
  // To enable: 1) sign up at https://www.emailjs.com
  // 2) create service (Gmail/SMTP), create template with variables (subject,message,to_email)
  // 3) uncomment EmailJS <script> tag in HTML and uncomment code below, replace IDs above.
  // Example (uncomment if configured):
  /*
  if (window.emailjs) {
    emailjs.init(EMAILJS_USER_ID);
    try {
      const resp = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        subject,
        message,
        to_email: FALLBACK_EMAIL,
        from_name: 'Anonymous'
      });
      statusTxt.textContent = 'Terkirim! Terima kasih :)';
      form.reset();
      return;
    } catch (err) {
      console.error(err);
      // fall through to mailto fallback
    }
  }
  */

  // OPTION B: mailto fallback (opens user's email client — NOT fully anonymous)
  const mailto = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message + '\n\n-- dikirim via form website')}`;
  // open mail client
  window.location.href = mailto;
  statusTxt.textContent = 'Jika email client tidak terbuka, coba tombol "Buka Email (fallback)".';
});

// tombol fallback manual
document.getElementById('mailto-fallback').addEventListener('click', () => {
  const subject = encodeURIComponent('Pesan anonim untuk Lexie');
  const body = encodeURIComponent('Halo Lexie,\n\n(ketik pesanmu di sini)\n\n-- dikirim via website');
  window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
});