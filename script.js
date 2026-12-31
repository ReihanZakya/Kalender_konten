const form = document.getElementById('content-form');
const topicInput = document.getElementById('topic');
const platformContainer = document.getElementById('platforms');
const results = document.getElementById('results');
const contentList = document.getElementById('content-list');
const summary = document.getElementById('results-summary');
const validation = document.getElementById('validation');
const toast = document.getElementById('toast');
let currentPlan = [];
let toastTimer;

const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const templates = [
  { type: 'Edukasi', format: ['Carousel', 'Video pendek', 'Postingan'], title: t => `3 hal yang perlu kamu tahu tentang ${t}`, hook: t => `Kalau kamu sedang belajar tentang ${t}, tiga hal ini wajib kamu pahami dulu.` },
  { type: 'Tips & trik', format: ['Reels', 'Video pendek', 'Carousel'], title: t => `5 tips ${t} untuk pemula`, hook: t => `Baru mulai mendalami ${t}? Coba terapkan lima tips sederhana ini.` },
  { type: 'Kesalahan umum', format: ['Reels', 'Video pendek', 'Thread'], title: t => `Kesalahan yang sering dilakukan saat ${t}`, hook: t => `Tanpa sadar, banyak orang melakukan kesalahan ini ketika membahas ${t}.` },
  { type: 'Mitos & fakta', format: ['Carousel', 'Video pendek', 'Postingan'], title: t => `Mitos vs fakta seputar ${t}`, hook: t => `Tidak semua yang kamu dengar tentang ${t} itu benar. Yuk, bedakan mitos dan faktanya.` },
  { type: 'Checklist', format: ['Carousel', 'Infografis', 'Postingan'], title: t => `Checklist sebelum memulai ${t}`, hook: t => `Simpan checklist ini supaya kamu tidak melewatkan hal penting saat memulai ${t}.` },
  { type: 'Cerita & opini', format: ['Story', 'Video pendek', 'Postingan'], title: t => `Pelajaran yang bisa diambil dari ${t}`, hook: t => `Ada satu pelajaran penting tentang ${t} yang sering terlupakan.` },
  { type: 'Interaksi', format: ['Story', 'Polling', 'Postingan'], title: `Tanya jawab: apa tantangan terbesarmu?`, hook: t => `Kalau bicara soal ${t}, bagian mana yang paling bikin kamu kesulitan? Ceritakan di komentar.` },
  { type: 'Studi kasus', format: ['Carousel', 'Video pendek', 'Postingan'], title: t => `Contoh penerapan ${t} dalam kehidupan sehari-hari`, hook: t => `Biar lebih mudah dipahami, mari lihat bagaimana ${t} bisa diterapkan dalam situasi nyata.` },
  { type: 'Rekomendasi', format: ['Carousel', 'Video pendek', 'Postingan'], title: t => `Tools atau sumber belajar untuk ${t}`, hook: t => `Mau mendalami ${t} lebih jauh? Ini beberapa hal yang bisa kamu coba.` },
  { type: 'Rangkuman', format: ['Carousel', 'Infografis', 'Video pendek'], title: t => `Rangkuman mingguan tentang ${t}`, hook: t => `Belum sempat mengikuti semuanya? Ini rangkuman singkat yang perlu kamu ingat tentang ${t}.` },
  { type: 'Behind the scenes', format: ['Story', 'Video pendek', 'Vlog'], title: t => `Di balik proses belajar atau mengerjakan ${t}`, hook: t => `Penasaran seperti apa proses di balik ${t}? Aku tunjukkan sedikit prosesnya.` },
  { type: 'Pendapat audiens', format: ['Story', 'Polling', 'Postingan'], title: t => `Setuju atau tidak: pendapat tentang ${t}`, hook: t => `Aku punya pendapat tentang ${t}. Kamu setuju atau justru punya pandangan berbeda?` }
];

function getPlatforms() {
  return [...platformContainer.querySelectorAll('input:checked')].map(input => input.value);
}
function chooseFormat(template, platform) {
  const options = template.format;
  if (platform === 'TikTok') return options.includes('Video pendek') ? 'Video pendek' : 'Video';
  if (platform === 'YouTube') return options.includes('Video pendek') ? 'YouTube Shorts' : 'Video';
  if (platform === 'Instagram') return options.includes('Reels') ? 'Reels' : options[0];
  if (platform === 'LinkedIn') return ['Postingan', 'Carousel', 'Dokumen'].includes(options[0]) ? options[0] : 'Postingan';
  return options[0];
}
function shuffleTemplates() {
  const copy = [...templates];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 7);
}
function generatePlan() {
  const topic = topicInput.value.trim();
  const platforms = getPlatforms();
  const selected = shuffleTemplates();
  currentPlan = selected.map((template, index) => {
    const platform = platforms[index % platforms.length];
    return {
      day: days[index],
      platform,
      type: template.type,
      format: chooseFormat(template, platform),
      title: typeof template.title === 'function' ? template.title(topic) : template.title,
      hook: template.hook(topic)
    };
  });
  renderPlan(topic, platforms);
}
function renderPlan(topic, platforms) {
  summary.textContent = `Topik: ${topic} · ${platforms.join(', ')} · 7 ide siap dikembangkan`;
  contentList.innerHTML = currentPlan.map((item, index) => `
    <article class="content-card">
      <div class="day-block"><small>Hari ${index + 1}</small><strong>${item.day}</strong></div>
      <div class="card-main">
        <div class="card-meta"><span class="tag">${item.platform}</span><span class="tag">${item.format}</span><span class="tag">${item.type}</span></div>
        <h3>${escapeHTML(item.title)}</h3>
        <span class="hook-label">KALIMAT PEMBUKA / HOOK</span>
        <p class="hook-text">“${escapeHTML(item.hook)}”</p>
      </div>
      <button class="copy-button" type="button" data-copy="${index}" aria-label="Salin ide hari ${index + 1}">▣ Salin</button>
    </article>`).join('');
  results.classList.remove('hidden');
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]);
}
function planText(items) {
  return items.map((item, index) => `${index + 1}. ${item.day}\nPlatform: ${item.platform}\nFormat: ${item.format}\nIde: ${item.title}\nHook: ${item.hook}`).join('\n\n');
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Berhasil disalin!');
  } catch {
    const area = document.createElement('textarea');
    area.value = text; document.body.appendChild(area); area.select();
    document.execCommand('copy'); area.remove(); showToast('Berhasil disalin!');
  }
}
function showToast(message) {
  toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

platformContainer.addEventListener('change', event => {
  if (event.target.matches('input[type="checkbox"]')) {
    event.target.closest('.platform-option').classList.toggle('selected', event.target.checked);
  }
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!topicInput.value.trim()) { validation.textContent = 'Topik konten belum diisi.'; topicInput.focus(); return; }
  if (!getPlatforms().length) { validation.textContent = 'Pilih minimal satu platform terlebih dahulu.'; return; }
  validation.textContent = ''; generatePlan();
});
document.getElementById('regenerate').addEventListener('click', generatePlan);
contentList.addEventListener('click', event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const item = currentPlan[Number(button.dataset.copy)];
  copyText(`${item.day}\nPlatform: ${item.platform}\nFormat: ${item.format}\nIde: ${item.title}\nHook: ${item.hook}`);
});
document.getElementById('copy-all').addEventListener('click', () => copyText(planText(currentPlan)));
