document.addEventListener('DOMContentLoaded', function(){
  const form = document.getElementById('orderForm');
  const modal = document.getElementById('modal');
  const close = document.getElementById('close');
  const mBody = document.getElementById('mBody');
  const mTitle = document.getElementById('mTitle');

  form.addEventListener('submit', async function(e){
    e.preventDefault();
    const game = document.getElementById('game').value;
    const userid = document.getElementById('userid').value.trim();
    const pack = document.getElementById('package').value;
    const method = document.querySelector('input[name="method"]:checked').value;

    if(!game || !userid || !pack){ alert('Lengkapi form terlebih dahulu.'); return; }

    const prices = { '10': 5000, '20':15000, '50':50000, '100':100000 };
    const price = prices[pack] || 0;

    // show loading modal
    mTitle.innerText = 'Mengirim Order...';
    mBody.innerHTML = '<p>Mohon tunggu, sistem sedang mengirim order ke Telegram.</p>';
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden','false');

    try {
      const resp = await fetch('/.netlify/functions/sendOrder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game, userid, pack, method, price })
      });
      const json = await resp.json();
      if(resp.ok && json.ok){
        mTitle.innerText = 'Order Terkirim ✓';
        mBody.innerHTML = `<p>Order berhasil dikirim ke Telegram.</p><p>Silakan transfer sesuai instruksi yang muncul, lalu kirim bukti pembayaran ke Telegram.</p><div style="margin-top:10px"><a class="action-btn tg-link" href="https://t.me/LeviOfficiall" target="_blank" rel="noopener">Buka Telegram</a></div>`;
      } else {
        mTitle.innerText = 'Gagal Mengirim';
        mBody.innerHTML = `<p>Terjadi masalah: ${escapeHtml(JSON.stringify(json))}</p><p>Silakan coba lagi atau hubungi admin.</p>`;
      }
    } catch(err){
      mTitle.innerText = 'Error';
      mBody.innerHTML = `<p>Gagal menghubungi server: ${escapeHtml(err.message)}</p><p>Pastikan kamu sudah deploy ke Netlify dengan function aktif.</p>`;
    }
  });

  close.addEventListener('click', ()=> { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); });

  modal.addEventListener('click', (e)=>{ if(e.target === modal){ modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); } });

  function escapeHtml(text){ return String(text).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }
});