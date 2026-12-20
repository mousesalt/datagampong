(function () {
  'use strict';

  const DPT_STORAGE_KEY = 'datagampong.dpt.electionDate.v1';
  const MINIMUM_AGE = 17;
  const $dpt = (id) => document.getElementById(id);

  const nav = document.getElementById('dgTabNav');
  const main = document.querySelector('main');
  if (!nav || !main) return;
  if (document.getElementById('pane-dpt')) return;

  // Tambahkan tab tanpa mengubah tab-tab yang sudah ada.
  const tabButton = document.createElement('button');
  tabButton.type = 'button';
  tabButton.className = 'dg-tab-btn';
  tabButton.id = 'tab-dpt';
  tabButton.setAttribute('role', 'tab');
  tabButton.setAttribute('aria-controls', 'pane-dpt');
  tabButton.setAttribute('aria-selected', 'false');
  tabButton.dataset.tab = 'dpt';
  tabButton.textContent = '🗳️ DPT Pemilihan Keuchik';
  nav.appendChild(tabButton);

  const pane = document.createElement('section');
  pane.className = 'dg-tab-panel';
  pane.id = 'pane-dpt';
  pane.setAttribute('role', 'tabpanel');
  pane.setAttribute('aria-labelledby', 'tab-dpt');
  pane.dataset.pane = 'dpt';
  pane.hidden = true;
  pane.innerHTML = `
    <section class="panel dg-dpt-panel">
      <div class="sectionTitle">
        <h2>DAFTAR PEMILIH TETAP (DPT)</h2>
        <span id="dptSourceCount">Menunggu data penduduk</span>
      </div>
      <p class="dg-dpt-intro">
        Tentukan tanggal pemilihan Keuchik. Umur dihitung dari <b>TANGGAL LAHIR</b>
        pada Excel tepat pada tanggal tersebut, bukan berdasarkan umur saat ini.
        Warga yang sudah berumur <b>17 tahun atau lebih</b> akan dimasukkan ke DPT.
      </p>
      <div class="dg-dpt-controls">
        <label for="dptElectionDate">Tanggal pemilihan Keuchik</label>
        <input id="dptElectionDate" type="date" autocomplete="off">
        <button id="dptExportButton" type="button" disabled>⬇ Ekspor DPT ke Excel</button>
      </div>
      <p class="dg-dpt-help">
        Gunakan tanggal resmi yang ditetapkan panitia. Untuk simulasi, tanggal perkiraan boleh digunakan,
        tetapi pastikan diperbarui sebelum ekspor final.
      </p>
      <div id="dptStatus" class="dg-dpt-status" aria-live="polite">
        Pilih tanggal pemilihan untuk mulai menghitung usia.
      </div>
      <div id="dptSummary" class="dg-dpt-summary">
        <article><span>Memenuhi batas usia</span><strong>—</strong><small>Usia ≥17 tahun</small></article>
        <article><span>Belum 17 tahun</span><strong>—</strong><small>Tidak masuk DPT usia</small></article>
        <article><span>Tanggal lahir perlu dicek</span><strong>—</strong><small>Kosong atau tidak valid</small></article>
      </div>
      <div class="dg-dpt-notice">
        <b>Catatan:</b> Hasil ini merupakan penyaringan berdasarkan umur dari data penduduk.
        Panitia tetap perlu memeriksa identitas, domisili, data ganda, dan ketentuan pemilih yang berlaku
        sebelum menetapkan DPT resmi.
      </div>
      <div class="sectionTitle dg-dpt-table-title">
        <h3>Pratinjau calon pemilih</h3>
        <span id="dptPreviewCount">Belum dihitung</span>
      </div>
      <div class="table dg-dpt-table-wrap">
        <table id="dptPreviewTable">
          <thead><tr><th>NO</th><th>NIK</th><th>NAMA</th><th>JK</th><th>TANGGAL LAHIR</th><th>UMUR</th><th>DUSUN/LORONG</th></tr></thead>
          <tbody><tr><td colspan="7" class="empty">Pilih tanggal pemilihan setelah memuat Excel.</td></tr></tbody>
        </table>
      </div>
      <p class="dg-dpt-help">Pratinjau menampilkan maksimal 100 nama pertama. Berkas Excel memuat seluruh calon pemilih yang memenuhi batas usia.</p>
    </section>`;

  const lastPane = main.querySelector('[data-pane="heads"]');
  if (lastPane) lastPane.insertAdjacentElement('afterend', pane);
  else main.appendChild(pane);

  // Gaya khusus fitur DPT; tidak mengubah style fitur lain.
  const style = document.createElement('style');
  style.textContent = `
    .dg-dpt-panel{min-width:0}
    .dg-dpt-intro{color:#475569;line-height:1.6;margin:4px 0 16px}
    .dg-dpt-controls{display:flex;align-items:end;gap:10px;flex-wrap:wrap;padding:14px;border:1px solid #dbe5ef;border-radius:12px;background:#f8fafc}
    .dg-dpt-controls label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#334155}
    .dg-dpt-controls input{min-width:190px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font:inherit;color:#0f172a}
    .dg-dpt-controls button{border:0;border-radius:8px;background:#155e75;color:#fff;padding:11px 15px;font:inherit;font-weight:700;cursor:pointer}
    .dg-dpt-controls button:disabled{opacity:.45;cursor:not-allowed}
    .dg-dpt-help{font-size:12px;line-height:1.55;color:#64748b;margin:9px 0 14px}
    .dg-dpt-status{padding:11px 13px;margin:12px 0;border-radius:9px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-size:13px;line-height:1.5}
    .dg-dpt-status.error{background:#fff1f2;border-color:#fecdd3;color:#9f1239}
    .dg-dpt-status.success{background:#ecfdf5;border-color:#a7f3d0;color:#065f46}
    .dg-dpt-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}
    .dg-dpt-summary article{display:flex;flex-direction:column;gap:5px;padding:13px;border:1px solid #dbe5ef;border-radius:11px;background:#fff;min-width:0}
    .dg-dpt-summary article span{font-size:12px;color:#475569}
    .dg-dpt-summary article strong{font-size:25px;line-height:1.15;color:#0f172a}
    .dg-dpt-summary article small{font-size:11px;color:#64748b}
    .dg-dpt-notice{margin:14px 0;padding:12px 14px;border-left:4px solid #d97706;background:#fffbeb;color:#78350f;font-size:12px;line-height:1.6}
    .dg-dpt-table-title{margin-top:18px}
    .dg-dpt-table-wrap{max-height:620px;overflow:auto}
    #dptPreviewTable{min-width:850px}
    #dptPreviewTable th{position:sticky;top:0;z-index:1}
    @media(max-width:650px){
      .dg-dpt-summary{grid-template-columns:1fr}
      .dg-dpt-controls{align-items:stretch}
      .dg-dpt-controls label,.dg-dpt-controls input,.dg-dpt-controls button{width:100%;box-sizing:border-box}
    }
  `;
  document.head.appendChild(style);

  // Handler capture menyelaraskan semua panel, termasuk tab yang ditambahkan dinamis.
  nav.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (!button || !nav.contains(button)) return;
    const selected = button.dataset.tab;
    nav.querySelectorAll('[data-tab]').forEach((item) => {
      const active = item.dataset.tab === selected;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll('[data-pane]').forEach((item) => {
      item.hidden = item.dataset.pane !== selected;
    });
    try { localStorage.setItem('datagampong.activeTab.v1', selected); } catch (_) {}
  }, true);

  nav.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = Array.from(nav.querySelectorAll('[data-tab]'));
    const current = buttons.indexOf(event.target.closest('[data-tab]'));
    if (current < 0) return;
    let next = current;
    if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
    if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = buttons.length - 1;
    event.preventDefault();
    event.stopImmediatePropagation();
    buttons[next].focus();
    buttons[next].click();
  }, true);

  function dateParts(year, month, day) {
    const y = Number(year), m = Number(month), d = Number(day);
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
    if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    const check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
    return { year: y, month: m, day: d };
  }

  function parseBirthDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return dateParts(value.getFullYear(), value.getMonth() + 1, value.getDate());
    }
    if (typeof value === 'number' && Number.isFinite(value) && value >= 20000 && value <= 90000 &&
        typeof XLSX !== 'undefined' && XLSX.SSF && XLSX.SSF.parse_date_code) {
      const parsed = XLSX.SSF.parse_date_code(value);
      return parsed ? dateParts(parsed.y, parsed.m, parsed.d) : null;
    }

    let text = String(value == null ? '' : value).trim();
    if (!text) return null;
    text = text.replace(/\s+00:00(?::00)?$/, '').trim();

    // Beberapa file Excel menyimpan tanggal sebagai angka serial dalam format teks.
    if (/^\d{5}(?:\.\d+)?$/.test(text) && Number(text) >= 20000 && Number(text) <= 90000 &&
        typeof XLSX !== 'undefined' && XLSX.SSF && XLSX.SSF.parse_date_code) {
      const parsedSerial = XLSX.SSF.parse_date_code(Number(text));
      return parsedSerial ? dateParts(parsedSerial.y, parsedSerial.m, parsedSerial.d) : null;
    }

    // Format ringkas YYYYMMDD atau DDMMYYYY.
    if (/^\d{8}$/.test(text)) {
      const firstFour = Number(text.slice(0, 4));
      if (firstFour >= 1900 && firstFour <= 2200) return dateParts(firstFour, text.slice(4, 6), text.slice(6, 8));
      return dateParts(text.slice(4, 8), text.slice(2, 4), text.slice(0, 2));
    }

    // ISO: YYYY-MM-DD (termasuk YYYY-MM-DDTHH:mm:ss).
    let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|T|\s)/);
    if (match) return dateParts(match[1], match[2], match[3]);

    // Format angka umum Indonesia: DD/MM/YYYY. Jika bagian kedua >12,
    // format MM/DD/YYYY dapat dikenali secara otomatis.
    match = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
    if (match) {
      let first = Number(match[1]);
      let second = Number(match[2]);
      let year = Number(match[3]);
      if (year < 100) year += year <= 29 ? 2000 : 1900;
      let day = first, month = second;
      if (second > 12 && first <= 12) { month = first; day = second; }
      return dateParts(year, month, day);
    }

    // Nama bulan Indonesia/Inggris, misalnya "17 Februari 2000".
    match = text.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\s+(\d{4})$/i);
    if (match) {
      const months = {
        januari: 1, jan: 1, january: 1,
        februari: 2, feb: 2, february: 2,
        maret: 3, mar: 3, march: 3,
        april: 4, apr: 4,
        mei: 5, may: 5,
        juni: 6, jun: 6, june: 6,
        juli: 7, jul: 7, july: 7,
        agustus: 8, agu: 8, aug: 8, august: 8,
        september: 9, sep: 9,
        oktober: 10, okt: 10, oct: 10, october: 10,
        november: 11, nov: 11,
        desember: 12, des: 12, dec: 12, december: 12
      };
      const month = months[match[2].toLocaleLowerCase('id-ID')];
      return month ? dateParts(match[3], month, match[1]) : null;
    }

    // Coba format tanggal standar browser hanya untuk format lain yang tidak ambigu.
    const parsed = new Date(text);
    if (!Number.isNaN(parsed.getTime())) {
      return dateParts(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
    }
    return null;
  }

  function ageOnDate(birth, election) {
    let age = election.year - birth.year;
    if (election.month < birth.month ||
        (election.month === birth.month && election.day < birth.day)) age--;
    return age;
  }

  function isResident(row) {
    return Boolean(clean(val(row, 'nama')) || clean(val(row, 'nik')) || clean(val(row, 'no_kk')));
  }

  function formatDate(parts) {
    if (!parts) return '';
    return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }

  function calculateDpt(election) {
    const eligible = [];
    const underage = [];
    const invalidBirth = [];
    const residents = rows.filter(isResident);

    residents.forEach((row) => {
      const rawBirth = val(row, 'tgl_lhr');
      const birth = parseBirthDate(rawBirth);
      if (!birth) {
        invalidBirth.push({ row, reason: clean(rawBirth) ? 'Format tanggal lahir tidak dikenali' : 'Tanggal lahir kosong' });
        return;
      }
      const isAfterElection = birth.year > election.year ||
        (birth.year === election.year && birth.month > election.month) ||
        (birth.year === election.year && birth.month === election.month && birth.day > election.day);
      if (isAfterElection) {
        invalidBirth.push({ row, reason: 'Tanggal lahir setelah tanggal pemilihan' });
        return;
      }
      const age = ageOnDate(birth, election);
      const item = { row, birth, age };
      if (age >= MINIMUM_AGE) eligible.push(item);
      else underage.push(item);
    });

    const sortByDusunThenName = (a, b) => {
      const dusunCompare = clean(val(a.row, 'lorong')).localeCompare(clean(val(b.row, 'lorong')), 'id');
      return dusunCompare || clean(val(a.row, 'nama')).localeCompare(clean(val(b.row, 'nama')), 'id');
    };
    eligible.sort(sortByDusunThenName);
    underage.sort(sortByDusunThenName);
    invalidBirth.sort((a, b) => clean(val(a.row, 'nama')).localeCompare(clean(val(b.row, 'nama')), 'id'));
    return { residents, eligible, underage, invalidBirth };
  }

  function setDptStatus(message, type) {
    const status = $dpt('dptStatus');
    status.className = `dg-dpt-status${type ? ` ${type}` : ''}`;
    status.textContent = message;
  }

  function renderDpt() {
    if (!$dpt('dptElectionDate')) return;
    const residents = Array.isArray(rows) ? rows.filter(isResident) : [];
    $dpt('dptSourceCount').textContent = `${residents.length.toLocaleString('id-ID')} data penduduk`;

    const dateValue = $dpt('dptElectionDate').value;
    if (!dateValue) {
      $dpt('dptSummary').innerHTML = `
        <article><span>Memenuhi batas usia</span><strong>—</strong><small>Usia ≥17 tahun</small></article>
        <article><span>Belum 17 tahun</span><strong>—</strong><small>Tidak masuk DPT usia</small></article>
        <article><span>Tanggal lahir perlu dicek</span><strong>—</strong><small>Kosong atau tidak valid</small></article>`;
      $dpt('dptPreviewCount').textContent = 'Belum dihitung';
      $dpt('dptPreviewTable').innerHTML = '<thead><tr><th>NO</th><th>NIK</th><th>NAMA</th><th>JK</th><th>TANGGAL LAHIR</th><th>UMUR</th><th>DUSUN/LORONG</th></tr></thead><tbody><tr><td colspan="7" class="empty">Pilih tanggal pemilihan untuk menampilkan calon pemilih.</td></tr></tbody>';
      $dpt('dptExportButton').disabled = true;
      setDptStatus('Pilih tanggal pemilihan yang ditetapkan panitia untuk menghitung umur calon pemilih.');
      return;
    }

    const election = parseBirthDate(dateValue);
    if (!election) {
      $dpt('dptExportButton').disabled = true;
      setDptStatus('Tanggal pemilihan tidak valid. Periksa kembali tanggal yang dipilih.', 'error');
      return;
    }
    if (!residents.length) {
      $dpt('dptExportButton').disabled = true;
      $dpt('dptPreviewCount').textContent = 'Belum ada data';
      $dpt('dptSummary').innerHTML = `
        <article><span>Memenuhi batas usia</span><strong>0</strong><small>Usia ≥17 tahun</small></article>
        <article><span>Belum 17 tahun</span><strong>0</strong><small>Tidak masuk DPT usia</small></article>
        <article><span>Tanggal lahir perlu dicek</span><strong>0</strong><small>Kosong atau tidak valid</small></article>`;
      $dpt('dptPreviewTable').innerHTML = '<thead><tr><th>NO</th><th>NIK</th><th>NAMA</th><th>JK</th><th>TANGGAL LAHIR</th><th>UMUR</th><th>DUSUN/LORONG</th></tr></thead><tbody><tr><td colspan="7" class="empty">Belum ada data penduduk pada sheet DATAPENDUDUK.</td></tr></tbody>';
      setDptStatus('Muat file Excel dengan sheet DATAPENDUDUK terlebih dahulu.', 'error');
      return;
    }

    const result = calculateDpt(election);
    $dpt('dptSummary').innerHTML = `
      <article><span>Memenuhi batas usia</span><strong>${result.eligible.length.toLocaleString('id-ID')}</strong><small>Usia ≥17 tahun pada ${formatDate(election)}</small></article>
      <article><span>Belum 17 tahun</span><strong>${result.underage.length.toLocaleString('id-ID')}</strong><small>Tidak dimasukkan dalam DPT usia</small></article>
      <article><span>Tanggal lahir perlu dicek</span><strong>${result.invalidBirth.length.toLocaleString('id-ID')}</strong><small>Kosong atau tidak terbaca</small></article>`;

    const preview = result.eligible.slice(0, 100);
    $dpt('dptPreviewCount').textContent = `${result.eligible.length.toLocaleString('id-ID')} calon pemilih · menampilkan ${preview.length.toLocaleString('id-ID')}`;
    $dpt('dptPreviewTable').innerHTML = `
      <thead><tr><th>NO</th><th>NIK</th><th>NAMA</th><th>JK</th><th>TANGGAL LAHIR</th><th>UMUR</th><th>DUSUN/LORONG</th></tr></thead>
      <tbody>${preview.map((item, index) => `<tr>
        <td>${index + 1}</td>
        <td>${escapeHtml(val(item.row, 'nik'))}</td>
        <td>${escapeHtml(val(item.row, 'nama'))}</td>
        <td>${escapeHtml(val(item.row, 'jk'))}</td>
        <td>${formatDate(item.birth)}</td>
        <td><b>${item.age}</b></td>
        <td>${escapeHtml(val(item.row, 'lorong'))}</td>
      </tr>`).join('') || '<tr><td colspan="7" class="empty">Tidak ada penduduk yang memenuhi batas usia pada tanggal tersebut.</td></tr>'}</tbody>`;

    $dpt('dptExportButton').disabled = result.eligible.length === 0 && result.invalidBirth.length === 0;
    if (result.eligible.length) {
      setDptStatus(`Ditemukan ${result.eligible.length.toLocaleString('id-ID')} calon pemilih berusia minimal 17 tahun. ${result.invalidBirth.length.toLocaleString('id-ID')} data tanggal lahir perlu diverifikasi dan tidak dimasukkan ke DPT.`, 'success');
    } else {
      setDptStatus(`Belum ada calon pemilih yang memenuhi batas usia. ${result.invalidBirth.length.toLocaleString('id-ID')} data tanggal lahir perlu diverifikasi.`, 'error');
    }
  }

  function markTextColumns(sheet, rowStart, rowEnd, columns) {
    for (let row = rowStart; row <= rowEnd; row++) {
      columns.forEach((column) => {
        const address = XLSX.utils.encode_cell({ r: row, c: column });
        if (sheet[address]) {
          sheet[address].t = 's';
          sheet[address].z = '@';
          sheet[address].v = String(sheet[address].v == null ? '' : sheet[address].v);
        }
      });
    }
  }

  function exportDpt() {
    if (typeof XLSX === 'undefined') {
      alert('Komponen Excel belum tersedia. Periksa koneksi/library SheetJS.');
      return;
    }
    const dateValue = $dpt('dptElectionDate').value;
    const election = parseBirthDate(dateValue);
    if (!election) {
      alert('Pilih tanggal pemilihan yang valid terlebih dahulu.');
      return;
    }
    if (!Array.isArray(rows) || !rows.length) {
      alert('Muat file Excel penduduk terlebih dahulu.');
      return;
    }

    const result = calculateDpt(election);
    if (!result.eligible.length && !result.invalidBirth.length) {
      alert('Tidak ada penduduk yang memenuhi batas usia 17 tahun pada tanggal pemilihan tersebut.');
      return;
    }

    const voterRows = result.eligible.map((item, index) => [
      index + 1,
      String(val(item.row, 'nik') || ''),
      String(val(item.row, 'no_kk') || ''),
      clean(val(item.row, 'nama')),
      clean(val(item.row, 'jk')),
      clean(val(item.row, 'tmpt_lhr')),
      formatDate(item.birth),
      item.age,
      clean(val(item.row, 'lorong')),
      clean(val(item.row, 'pekerjaan')),
      ''
    ]);

    const dptData = [
      ['DAFTAR PEMILIH TETAP PEMILIHAN KEUCHIK'],
      ['TANGGAL PEMILIHAN', formatDate(election), 'BATAS USIA', '17 TAHUN KE ATAS', 'JUMLAH DPT', result.eligible.length],
      [],
      ['NO', 'NIK', 'NO. KK', 'NAMA LENGKAP', 'JENIS KELAMIN', 'TEMPAT LAHIR', 'TANGGAL LAHIR', 'UMUR SAAT PEMILIHAN', 'DUSUN/LORONG', 'PEKERJAAN', 'TANDA TANGAN'],
      ...voterRows
    ];
    const dptSheet = XLSX.utils.aoa_to_sheet(dptData);
    dptSheet['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }];
    dptSheet['!cols'] = [
      { wch: 6 }, { wch: 21 }, { wch: 21 }, { wch: 30 }, { wch: 14 },
      { wch: 20 }, { wch: 16 }, { wch: 20 }, { wch: 22 }, { wch: 25 }, { wch: 28 }
    ];
    dptSheet['!rows'] = [];
    dptSheet['!rows'][0] = { hpt: 26 };
    dptSheet['!rows'][1] = { hpt: 22 };
    dptSheet['!rows'][3] = { hpt: 32 };
    for (let index = 4; index < dptData.length; index++) dptSheet['!rows'][index] = { hpt: 24 };
    if (result.eligible.length) dptSheet['!autofilter'] = { ref: `A4:K${dptData.length}` };
    ['A1', 'A2', 'C2', 'E2'].forEach((address) => {
      if (dptSheet[address]) dptSheet[address].s = { font: { bold: true }, alignment: { vertical: 'center' } };
    });
    for (let column = 0; column <= 10; column++) {
      const address = XLSX.utils.encode_cell({ r: 3, c: column });
      if (dptSheet[address]) dptSheet[address].s = { font: { bold: true }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } };
    }
    // NIK dan No. KK harus tetap berupa teks agar nol di depan tidak hilang.
    if (result.eligible.length) markTextColumns(dptSheet, 4, dptData.length - 1, [1, 2]);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, dptSheet, 'DAFTAR PEMILIH TETAP');

    // Data tanpa tanggal lahir valid dipisahkan agar mudah diverifikasi.
    const reviewData = [
      ['DATA PENDUDUK PERLU VERIFIKASI TANGGAL LAHIR'],
      ['CATATAN', 'Data berikut tidak dimasukkan ke DPT karena umur pada tanggal pemilihan belum dapat dihitung.'],
      [],
      ['NO', 'NIK', 'NO. KK', 'NAMA LENGKAP', 'TANGGAL LAHIR DARI EXCEL', 'KETERANGAN', 'DUSUN/LORONG']
    ];
    result.invalidBirth.forEach((item, index) => {
      reviewData.push([
        index + 1,
        String(val(item.row, 'nik') || ''),
        String(val(item.row, 'no_kk') || ''),
        clean(val(item.row, 'nama')),
        clean(val(item.row, 'tgl_lhr')),
        item.reason,
        clean(val(item.row, 'lorong'))
      ]);
    });
    const reviewSheet = XLSX.utils.aoa_to_sheet(reviewData);
    reviewSheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
      { s: { r: 1, c: 1 }, e: { r: 1, c: 6 } }
    ];
    reviewSheet['!cols'] = [{ wch: 6 }, { wch: 21 }, { wch: 21 }, { wch: 30 }, { wch: 23 }, { wch: 34 }, { wch: 22 }];
    reviewSheet['!rows'] = [];
    reviewSheet['!rows'][0] = { hpt: 26 };
    reviewSheet['!rows'][1] = { hpt: 30 };
    reviewSheet['!rows'][3] = { hpt: 32 };
    for (let index = 4; index < reviewData.length; index++) reviewSheet['!rows'][index] = { hpt: 24 };
    for (let column = 0; column <= 6; column++) {
      const address = XLSX.utils.encode_cell({ r: 3, c: column });
      if (reviewSheet[address]) reviewSheet[address].s = { font: { bold: true }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } };
    }
    if (result.invalidBirth.length) markTextColumns(reviewSheet, 4, reviewData.length - 1, [1, 2]);
    XLSX.utils.book_append_sheet(workbook, reviewSheet, 'PERLU VERIFIKASI');

    const fileName = `DPT-Pemilihan-Keuchik-${election.year}-${String(election.month).padStart(2, '0')}-${String(election.day).padStart(2, '0')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }

  // Simpan hanya tanggal pemilihan pada browser agar tidak perlu diisi ulang.
  try {
    const savedDate = localStorage.getItem(DPT_STORAGE_KEY);
    if (savedDate && /^\d{4}-\d{2}-\d{2}$/.test(savedDate)) $dpt('dptElectionDate').value = savedDate;
  } catch (_) {}

  $dpt('dptElectionDate').addEventListener('change', () => {
    try { localStorage.setItem(DPT_STORAGE_KEY, $dpt('dptElectionDate').value); } catch (_) {}
    renderDpt();
  });
  $dpt('dptExportButton').addEventListener('click', exportDpt);

  // Data penduduk dimuat ulang melalui render() bawaan app.js; bungkus agar
  // pratinjau dan jumlah DPT ikut diperbarui setelah file Excel diganti.
  const originalRender = render;
  render = function () {
    originalRender();
    renderDpt();
  };

  renderDpt();
})();
