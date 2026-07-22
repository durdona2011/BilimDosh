document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();
  await chizish();
});

async function chizish() {
  const blok = document.getElementById('reyting-jadval-blok');
  blok.innerHTML = `<p style="text-align:center;padding:20px;color:var(--rang-matn-yumshoq)">Yuklanmoqda…</p>`;

  const f = await joriyFoydalanuvchi();
  const royxat = (await foydalanuvchilarRoyxati())
    .slice()
    .sort((a, b) => (b.ball || 0) - (a.ball || 0));

  if (royxat.length === 0) {
    blok.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🏆</span>Hali hech kim ball to'plamagan.</div>`;
    return;
  }

  blok.innerHTML = `<table class="reyting-jadval">` + royxat.map((u, i) => `
    <tr style="${f && u.id === f.id ? 'background:rgba(47,72,88,0.06)' : ''}">
      <td class="jadval-orin ${i < 3 ? 'top3' : ''}">${i + 1}</td>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar avatar--kichik">${avatarBelgisi(u.ism)}</div>
          <div>
            <div style="font-weight:600">${escapeHtml(u.ism)}${f && u.id === f.id ? ' (siz)' : ''}</div>
            <div style="font-size:11.5px;color:var(--rang-matn-yumshoq)">${escapeHtml(u.sinf)}</div>
          </div>
        </div>
      </td>
      <td class="jadval-ball">${u.ball || 0}</td>
    </tr>`).join('') + `</table>`;
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}
