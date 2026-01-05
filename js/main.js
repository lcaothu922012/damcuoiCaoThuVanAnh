
const WEDDING_DATE = new Date('2026-01-18T17:30:00+07:00');
const CAL_MONTH = 0; const CAL_YEAR = 2026;

function updateCountdown(){
  const t = WEDDING_DATE.getTime(), now = Date.now();
  let diff = Math.max(0, t - now);
  const d = Math.floor(diff / 86400000); diff -= d * 86400000;
  const h = Math.floor(diff / 3600000);  diff -= h * 3600000;
  const m = Math.floor(diff / 60000);    diff -= m * 60000;
  const s = Math.floor(diff / 1000);
  document.getElementById('cd-day').textContent = d;
  document.getElementById('cd-hour').textContent = h;
  document.getElementById('cd-min').textContent  = m;
  document.getElementById('cd-sec').textContent  = s;
}
setInterval(updateCountdown, 1000); updateCountdown();

function buildCalendar(id,y,m,hd){
  const c = document.getElementById(id); c.innerHTML = '';
  const first = new Date(y,m,1).getDay(), days = new Date(y,m+1,0).getDate();
  const blanks = (first + 6) % 7;
  for(let i=0;i<blanks;i++){
    const e = document.createElement('div');
    e.className='day'; e.style.visibility='hidden'; c.appendChild(e);
  }
  for(let d=1; d<=days; d++){
    const cell = document.createElement('div');
    cell.className='day' + (d===hd ? ' is-event' : '');
    cell.textContent = d;
    c.appendChild(cell);
  }
}

const io = new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); }
  });
},{threshold:0.15});
Array.from(document.querySelectorAll('.reveal')).forEach(el=>io.observe(el));

const overlay = document.getElementById('page-transition');
Array.from(document.querySelectorAll('a[href^="#"]')).forEach(a=>{
  a.addEventListener('click', e=>{
    const id = a.getAttribute('href').slice(1), t = document.getElementById(id);
    if(t){
      e.preventDefault();
      overlay.classList.add('show');
      setTimeout(()=>{
        t.scrollIntoView({behavior:'smooth'});
        setTimeout(()=> overlay.classList.remove('show'), 600);
      }, 120);
    }
  });
});

const audio = document.getElementById('bg-audio');
const btn   = document.getElementById('audio-toggle');

function setBtn(){
  btn.innerHTML = (audio.paused ? ICONS.play : ICONS.pause);
  btn.classList.toggle('playing', !audio.paused);
}

async function tryAutoplay(){
  try{
    await audio.play();
  }catch(err){
    // Bị chặn autoplay: phát ngay khi có thao tác đầu tiên
    const unlock = ()=>{
      audio.play().catch(()=>{});
      setBtn();
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
  }finally{
    setBtn();
  }
}

btn?.addEventListener('click', ()=>{
  if(audio.paused){ audio.play().catch(()=>{}); }
  else { audio.pause(); }
});
audio?.addEventListener('play', setBtn);
audio?.addEventListener('pause', setBtn);

window.addEventListener('DOMContentLoaded', ()=>{
  buildCalendar('calendar', CAL_YEAR, CAL_MONTH, WEDDING_DATE.getDate());
  tryAutoplay();
});

// ===== Icon: đổi Play thành "nốt nhạc" =====
const ICONS = {
  // Nốt nhạc (play)
  play: `
    <svg viewBox="0 0 24 24" fill="currentColor" aria-label="Phát nhạc - nốt nhạc">
      <!-- Hình nốt nhạc cách điệu: cần gọn, dễ nhìn ở 22px -->
      <path d="M9 3v11.5a3.5 3.5 0 1 1-2-3.2V6h8v6.5a3.5 3.5 0 1 1-2-3.2V5H9z"/>
    </svg>
  `,
  // Tạm dừng (pause) giữ nguyên hai gạch
  pause: `
    <svg viewBox="0 0 24 24" fill="currentColor" aria-label="Tạm dừng">
      <path d="M6 5h4v14H6zM14 5h4v14h-4z"/>
    </svg>
  `
};
