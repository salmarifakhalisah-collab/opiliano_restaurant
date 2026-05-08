/* ============================================================
   FILE: script.js — Opiliano Restaurant
   Semua JS digabung dari: router, login.js, reservasi.js,
   tracking.js, toran.js, menu.js
============================================================ */


/* ============================================================
   1. APP ROUTER — Sistem Navigasi Halaman Tunggal
============================================================ */

var ROUTE_MAP = {
  'login.html'        : { page: 'app-auth',        mode: 'mode-auth'        },
  'retauranAwal.html' : { page: 'app-home',         mode: 'mode-home'        },
  'reservation.html'  : { page: 'app-reservation',  mode: 'mode-reservation' },
  'menu.html'         : { page: 'app-menu',          mode: 'mode-menu'        },
  'Tracking'          : { page: 'app-tracking',      mode: 'mode-tracking'    },
  'tracking.html'     : { page: 'app-tracking',      mode: 'mode-tracking'    },
};

function navigateTo(pageId, bodyMode) {
  document.querySelectorAll('.app-page').forEach(function(el) {
    el.classList.remove('active');
  });
  document.body.classList.remove(
    'mode-home', 'mode-auth', 'mode-reservation', 'mode-tracking', 'mode-menu'
  );
  var target = document.getElementById(pageId);
  if (target) target.classList.add('active');
  document.body.classList.add(bodyMode);
  window.scrollTo(0, 0);
}

/* Simpan data reservasi ke localStorage sebelum alert */
var formReservasiEl = document.getElementById('formReservasi');
if (formReservasiEl) {
  formReservasiEl.addEventListener('submit', function() {
    var reservasiData = {
      nama    : (document.getElementById('nama')    || {}).value || '',
      tanggal : (document.getElementById('tanggal') || {}).value || '',
      jam     : (document.getElementById('jam')     || {}).value || '',
      orang   : (document.getElementById('orang')   || {}).value || '',
      request : (document.getElementById('request') || {}).value || '',
      kode    : 'OPI-' + Date.now().toString(36).toUpperCase(),
      waktu   : new Date().toISOString()
    };
    localStorage.setItem('reservasi_booking', JSON.stringify(reservasiData));
  }, true);
}

/* Intersep semua klik <a href> */
document.addEventListener('click', function(e) {
  var anchor = e.target.closest('a[href]');
  if (!anchor) return;

  var href = anchor.getAttribute('href');

  if (href && href.startsWith('#')) return;

  if (href && ROUTE_MAP[href]) {
    e.preventDefault();
    var route = ROUTE_MAP[href];
    navigateTo(route.page, route.mode);
    if (route.page === 'app-tracking') renderTrackingData();
    return;
  }

  if (href === 'retauranAwal.html') {
    e.preventDefault();
    navigateTo('app-home', 'mode-home');
    return;
  }
});

/* Tombol tracking */
document.addEventListener('DOMContentLoaded', function() {

  var btnHome = document.getElementById('trk-btn-home');
  if (btnHome) {
    btnHome.addEventListener('click', function() {
      navigateTo('app-home', 'mode-home');
    });
  }

  var btnReserve = document.getElementById('trk-btn-reserve');
  if (btnReserve) {
    btnReserve.addEventListener('click', function() {
      navigateTo('app-reservation', 'mode-reservation');
    });
  }

  document.querySelectorAll('.btn-back').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      navigateTo('app-home', 'mode-home');
    });
  });

  var logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      doLogout();
    });
  }

  /* Update tampilan navbar sesuai status login */
  updateAuthArea();
});


/* ============================================================
   FUNGSI UPDATE AUTH AREA NAVBAR
============================================================ */
function updateAuthArea() {
  var isLogin = localStorage.getItem('isLogin');
  var user    = localStorage.getItem('user');

  var loginLink       = document.getElementById('auth-login-link');
  var dropdownWrap    = document.getElementById('user-dropdown-wrap');
  var userDisplayName = document.getElementById('user-display-name');
  var userAvatarMini  = document.getElementById('user-avatar-mini');
  var dropdownAvatar  = document.getElementById('dropdown-avatar');
  var dropdownName    = document.getElementById('dropdown-name');
  var dropdownEmail   = document.getElementById('dropdown-email');

  if (isLogin === 'true' && user) {
    /* Sudah login — tampilkan dropdown */
    if (loginLink)    loginLink.style.display    = 'none';
    if (dropdownWrap) dropdownWrap.style.display = 'block';

    var initial = user.charAt(0).toUpperCase();
    var shortName = user.split('@')[0];

    if (userDisplayName) userDisplayName.textContent = shortName;
    if (userAvatarMini)  userAvatarMini.textContent  = initial;
    if (dropdownAvatar)  dropdownAvatar.textContent   = initial;
    if (dropdownName)    dropdownName.textContent     = shortName;
    if (dropdownEmail)   dropdownEmail.textContent    = user;

  } else {
    /* Belum login — tampilkan tombol login */
    if (loginLink)    loginLink.style.display    = 'flex';
    if (dropdownWrap) dropdownWrap.style.display = 'none';
  }
}

/* ============================================================
   DROPDOWN TOGGLE
============================================================ */
document.addEventListener('DOMContentLoaded', function () {

  var dropBtn  = document.getElementById('user-dropdown-btn');
  var dropWrap = document.getElementById('user-dropdown-wrap');

  if (dropBtn && dropWrap) {
    dropBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      dropWrap.classList.toggle('open');
    });
  }

  /* Klik di luar → tutup dropdown */
  document.addEventListener('click', function () {
    if (dropWrap) dropWrap.classList.remove('open');
  });

  /* -------- Tombol Keluar Akun -------- */
  var btnLogoutNav = document.getElementById('btn-logout-nav');
  var modalLogout  = document.getElementById('modal-logout');
  var modalLogoutCancel  = document.getElementById('modal-logout-cancel');
  var modalLogoutConfirm = document.getElementById('modal-logout-confirm');

  if (btnLogoutNav && modalLogout) {
    btnLogoutNav.addEventListener('click', function (e) {
      e.stopPropagation();
      if (dropWrap) dropWrap.classList.remove('open');
      modalLogout.classList.add('show');
    });

    modalLogoutCancel.addEventListener('click', function () {
      modalLogout.classList.remove('show');
    });

    modalLogoutConfirm.addEventListener('click', function () {
      modalLogout.classList.remove('show');
      doLogout();
    });

    /* Klik overlay → tutup modal */
    modalLogout.addEventListener('click', function (e) {
      if (e.target === modalLogout) modalLogout.classList.remove('show');
    });
  }

  /* -------- Tombol Ganti Akun -------- */
  var btnSwitch       = document.getElementById('btn-switch-account');
  var modalSwitch     = document.getElementById('modal-switch');
  var modalSwitchCancel  = document.getElementById('modal-switch-cancel');
  var modalSwitchConfirm = document.getElementById('modal-switch-confirm');

  if (btnSwitch && modalSwitch) {
    btnSwitch.addEventListener('click', function (e) {
      e.stopPropagation();
      if (dropWrap) dropWrap.classList.remove('open');
      modalSwitch.classList.add('show');
    });

    modalSwitchCancel.addEventListener('click', function () {
      modalSwitch.classList.remove('show');
    });

    modalSwitchConfirm.addEventListener('click', function () {
      modalSwitch.classList.remove('show');
      doSwitchAccount();
    });

    modalSwitch.addEventListener('click', function (e) {
      if (e.target === modalSwitch) modalSwitch.classList.remove('show');
    });
  }

});

/* ============================================================
   FUNGSI LOGOUT & GANTI AKUN
============================================================ */
function doLogout() {
  localStorage.removeItem('isLogin');
  localStorage.removeItem('user');
  updateAuthArea();
  /* Kembali ke halaman utama dan reset dashboard */
  navigateTo('app-home', 'mode-home');
  /* Reset halaman login agar siap dipakai lagi */
  document.querySelectorAll('.page').forEach(function (p) {
    p.classList.remove('active');
  });
  var loginPage = document.getElementById('page-login');
  if (loginPage) loginPage.classList.add('active');
}

function doSwitchAccount() {
  localStorage.removeItem('isLogin');
  localStorage.removeItem('user');
  updateAuthArea();
  /* Reset form login */
  var loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.reset();
  /* Reset semua page auth ke login */
  document.querySelectorAll('.page').forEach(function (p) {
    p.classList.remove('active');
  });
  var loginPage = document.getElementById('page-login');
  if (loginPage) loginPage.classList.add('active');
  /* Buka halaman login */
  navigateTo('app-auth', 'mode-auth');
}


/* ============================================================
   2. AUTH — Login & Register (login.js)
============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* --- Switch halaman login ↔ register --- */
  document.querySelectorAll('[data-goto]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var target = link.getAttribute('data-goto');
      document.querySelectorAll('.page').forEach(function (p) {
        p.classList.remove('active');
      });
      var targetPage = document.getElementById('page-' + target);
      if (targetPage) targetPage.classList.add('active');
    });
  });

  /* --- Toggle Show/Hide Password --- */
  document.querySelectorAll('.toggle-pw').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-target');
      var input    = document.getElementById(targetId);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
    });
  });

  /* --- Password Strength (Register) --- */
  var regPw      = document.getElementById('reg-password');
  var fillEl     = document.getElementById('strength-fill');
  var labelEl    = document.getElementById('strength-label');

  function calcStrength(pw) {
    var score = 0;
    if (pw.length >= 8)          score++;
    if (/[A-Z]/.test(pw))        score++;
    if (/[0-9]/.test(pw))        score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  }

  if (regPw && fillEl && labelEl) {
    regPw.addEventListener('input', function () {
      var pw    = regPw.value;
      var score = calcStrength(pw);
      var pct   = pw.length === 0 ? 0 : (score / 4) * 100;
      var colors = ['', '#c0392b', '#e67e22', '#f1c40f', '#27ae60'];
      var texts  = ['', 'Lemah', 'Cukup', 'Kuat', 'Sangat Kuat'];
      fillEl.style.width      = pct + '%';
      fillEl.style.background = colors[score] || '#ccc';
      labelEl.textContent     = pw.length ? texts[score] : '';
      labelEl.style.color     = colors[score] || '#ccc';
    });
  }

  /* --- Toast Helper --- */
  function showToast(toastEl, msg, type) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.className   = 'toast ' + (type || '');
    toastEl.classList.add('show');
    setTimeout(function () { toastEl.classList.remove('show'); }, 3000);
  }

  /* --- Validasi & Submit LOGIN --- */
  var loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var emailEl    = document.getElementById('login-email');
      var passwordEl = document.getElementById('login-password');
      var emailErr   = document.getElementById('login-email-error');
      var passErr    = document.getElementById('login-password-error');
      var toast      = document.getElementById('login-toast');
      var loginBtn   = document.getElementById('login-btn');

      var valid = true;
      emailErr.textContent = '';
      passErr.textContent  = '';
      emailEl.classList.remove('input-error', 'input-ok');
      passwordEl.classList.remove('input-error', 'input-ok');

      if (!emailEl.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
        emailErr.textContent = 'Masukkan email yang valid.';
        emailEl.classList.add('input-error');
        valid = false;
      } else {
        emailEl.classList.add('input-ok');
      }

      if (!passwordEl.value || passwordEl.value.length < 6) {
        passErr.textContent = 'Kata sandi minimal 6 karakter.';
        passwordEl.classList.add('input-error');
        valid = false;
      } else {
        passwordEl.classList.add('input-ok');
      }

      if (!valid) return;

      /* Simulasi loading */
      loginBtn.disabled = true;
      loginBtn.querySelector('.btn-text').hidden  = true;
      loginBtn.querySelector('.btn-loader').hidden = false;

      setTimeout(function () {
        loginBtn.disabled = false;
        loginBtn.querySelector('.btn-text').hidden  = false;
        loginBtn.querySelector('.btn-loader').hidden = true;

        /* Simpan status login */
        localStorage.setItem('isLogin', 'true');
        localStorage.setItem('user', emailEl.value);

        /* Tampilkan dashboard */
        var greetEl   = document.getElementById('dash-greeting');
        var emailDisp = document.getElementById('dash-email-display');
        var dashEmail = document.getElementById('dash-email');
        var dashName  = document.getElementById('dash-name');
        var dashAvt   = document.getElementById('dash-avatar');

        if (greetEl)   greetEl.textContent   = 'Selamat datang!';
        if (emailDisp) emailDisp.textContent  = emailEl.value;
        if (dashEmail) dashEmail.textContent  = emailEl.value;
        if (dashName)  dashName.textContent   = emailEl.value.split('@')[0];
        if (dashAvt)   dashAvt.textContent    = emailEl.value[0].toUpperCase();

        /* Update navbar dropdown */
        updateAuthArea();

        showToast(toast, 'Login berhasil!', 'success');

        setTimeout(function () {
          document.querySelectorAll('.page').forEach(function (p) {
            p.classList.remove('active');
          });
          var dashPage = document.getElementById('page-dashboard');
          if (dashPage) dashPage.classList.add('active');
        }, 800);

      }, 1200);
    });
  }

  /* --- Validasi & Submit REGISTER --- */
  var registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var fn      = document.getElementById('reg-firstname');
      var ln      = document.getElementById('reg-lastname');
      var em      = document.getElementById('reg-email');
      var pw      = document.getElementById('reg-password');
      var cf      = document.getElementById('reg-confirm');
      var terms   = document.getElementById('agree-terms');
      var toast   = document.getElementById('register-toast');
      var regBtn  = document.getElementById('register-btn');

      var errors = {
        'reg-firstname-error' : '',
        'reg-lastname-error'  : '',
        'reg-email-error'     : '',
        'reg-password-error'  : '',
        'reg-confirm-error'   : '',
        'reg-terms-error'     : '',
      };

      [fn, ln, em, pw, cf].forEach(function (el) {
        if (el) el.classList.remove('input-error', 'input-ok');
      });

      var valid = true;

      if (!fn || !fn.value.trim()) {
        errors['reg-firstname-error'] = 'Nama depan wajib diisi.';
        if (fn) fn.classList.add('input-error');
        valid = false;
      } else if (fn) { fn.classList.add('input-ok'); }

      if (!ln || !ln.value.trim()) {
        errors['reg-lastname-error'] = 'Nama belakang wajib diisi.';
        if (ln) ln.classList.add('input-error');
        valid = false;
      } else if (ln) { ln.classList.add('input-ok'); }

      if (!em || !em.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) {
        errors['reg-email-error'] = 'Masukkan email yang valid.';
        if (em) em.classList.add('input-error');
        valid = false;
      } else if (em) { em.classList.add('input-ok'); }

      if (!pw || pw.value.length < 8) {
        errors['reg-password-error'] = 'Kata sandi minimal 8 karakter.';
        if (pw) pw.classList.add('input-error');
        valid = false;
      } else if (pw) { pw.classList.add('input-ok'); }

      if (!cf || cf.value !== (pw ? pw.value : '')) {
        errors['reg-confirm-error'] = 'Konfirmasi kata sandi tidak cocok.';
        if (cf) cf.classList.add('input-error');
        valid = false;
      } else if (cf) { cf.classList.add('input-ok'); }

      if (!terms || !terms.checked) {
        errors['reg-terms-error'] = 'Anda harus menyetujui syarat & ketentuan.';
        valid = false;
      }

      Object.keys(errors).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = errors[id];
      });

      if (!valid) return;

      regBtn.disabled = true;
      regBtn.querySelector('.btn-text').hidden  = true;
      regBtn.querySelector('.btn-loader').hidden = false;

      setTimeout(function () {
        regBtn.disabled = false;
        regBtn.querySelector('.btn-text').hidden  = false;
        regBtn.querySelector('.btn-loader').hidden = true;

        showToast(toast, 'Akun berhasil dibuat! Silakan masuk.', 'success');

        setTimeout(function () {
          document.querySelectorAll('.page').forEach(function (p) {
            p.classList.remove('active');
          });
          var loginPage = document.getElementById('page-login');
          if (loginPage) loginPage.classList.add('active');
        }, 1200);
      }, 1200);
    });
  }

  /* --- Logout (tombol di dashboard) --- */
  var logoutBtn2 = document.getElementById('logout-btn');
  if (logoutBtn2) {
    logoutBtn2.addEventListener('click', function () {
      doLogout();
    });
  }

});


/* ============================================================
   3. RESERVASI — Form Submit (reservasi.js)
============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  var formReservasi = document.getElementById('formReservasi');
  if (formReservasi) {
    formReservasi.addEventListener('submit', function (e) {
      e.preventDefault();

      var nama    = document.getElementById('nama').value;
      var tanggal = document.getElementById('tanggal').value;
      var jam     = document.getElementById('jam').value;
      var orang   = document.getElementById('orang').value;
      var request = document.getElementById('request').value;

      if (nama === '' || tanggal === '' || jam === '' || orang === '') {
        alert('Harap isi semua data!');
        return;
      }

      alert(
        'Reservasi berhasil!\n\n' +
        'Nama: '          + nama    + '\n' +
        'Tanggal: '       + tanggal + '\n' +
        'Jam: '           + jam     + '\n' +
        'Jumlah Orang: '  + orang   +
        (request ? '\nRequest: ' + request : '')
      );

      formReservasi.reset();

      /* Navigasi ke tracking setelah reservasi */
      navigateTo('app-tracking', 'mode-tracking');
      renderTrackingData();
    });
  }

});


/* ============================================================
   4. TRACKING — Render Data dari localStorage
============================================================ */

function renderTrackingData() {
  var raw        = localStorage.getItem('reservasi_booking');
  var noBookingEl = document.getElementById('no-booking');
  var detailEl   = document.getElementById('tracking-detail');
  var idBarEl    = document.querySelector('.tracking-id-bar');
  var stepsEl    = document.querySelector('.tracking-steps');

  if (!raw) {
    if (noBookingEl) noBookingEl.style.display = 'block';
    if (detailEl)    detailEl.style.display    = 'none';
    if (idBarEl)     idBarEl.style.display     = 'none';
    if (stepsEl)     stepsEl.style.display     = 'none';
    return;
  }

  if (noBookingEl) noBookingEl.style.display = 'none';
  if (detailEl)    detailEl.style.display    = 'block';
  if (idBarEl)     idBarEl.style.display     = 'flex';
  if (stepsEl)     stepsEl.style.display     = 'block';

  var data = JSON.parse(raw);

  var trkCode = document.getElementById('trk-code');
  if (trkCode) trkCode.textContent = data.kode || 'OPI-' + Math.random().toString(36).substring(2, 8).toUpperCase();

  var tanggalFormatted = data.tanggal;
  if (data.tanggal) {
    var d     = new Date(data.tanggal);
    var bulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    tanggalFormatted = d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
  }

  var grid = document.getElementById('detail-grid');
  if (grid) {
    grid.innerHTML =
      '<div class="detail-item">' +
        '<div class="d-label">Nama</div>' +
        '<div class="d-value">' + (data.nama || '—') + '</div>' +
      '</div>' +
      '<div class="detail-item">' +
        '<div class="d-label">Jumlah Tamu</div>' +
        '<div class="d-value">' + (data.orang || '—') + ' orang</div>' +
      '</div>' +
      '<div class="detail-item">' +
        '<div class="d-label">Tanggal</div>' +
        '<div class="d-value">' + (tanggalFormatted || '—') + '</div>' +
      '</div>' +
      '<div class="detail-item">' +
        '<div class="d-label">Jam</div>' +
        '<div class="d-value">' + (data.jam || '—') + ' WIB</div>' +
      '</div>' +
      (data.request
        ? '<div class="detail-item full">' +
            '<div class="d-label">Special Request</div>' +
            '<div class="d-value" style="font-family:\'DM Sans\',sans-serif;font-size:0.88rem;">' + data.request + '</div>' +
          '</div>'
        : ''
      );
  }

  var now     = new Date();
  var booked  = data.waktu ? new Date(data.waktu) : now;
  var diffMin = Math.floor((now - booked) / 60000);

  var activeStep = 2;
  if (diffMin >= 1) activeStep = 2;
  if (diffMin >= 3) activeStep = 3;
  if (diffMin >= 7) activeStep = 4;

  var statusLabels = ['', 'Reservasi Diterima', 'Sedang Dikonfirmasi', 'Meja Disiapkan', 'Siap Menyambut Anda'];
  var statusEl = document.getElementById('trk-status-text');
  if (statusEl) statusEl.textContent = statusLabels[activeStep] || 'Dikonfirmasi';

  for (var i = 1; i <= 4; i++) {
    var circle  = document.getElementById('step-' + i);
    var line    = document.getElementById('line-' + i);
    if (!circle) continue;

    circle.classList.remove('done', 'active');

    if (i < activeStep) {
      circle.classList.add('done');
      circle.textContent = '✓';
      if (line) line.classList.add('done');
      var h4 = circle.closest('.step-row') ? circle.closest('.step-row').querySelector('h4') : null;
      if (h4) h4.classList.remove('faded');
    } else if (i === activeStep) {
      circle.classList.add('active');
      circle.textContent = i;
      var h4b = circle.closest('.step-row') ? circle.closest('.step-row').querySelector('h4') : null;
      if (h4b) h4b.classList.remove('faded');
    } else {
      circle.textContent = i;
      var h4c = circle.closest('.step-row') ? circle.closest('.step-row').querySelector('h4') : null;
      if (h4c) h4c.classList.add('faded');
    }
  }
}

document.addEventListener('DOMContentLoaded', function () {
  var trackingPage = document.getElementById('app-tracking');
  if (trackingPage && trackingPage.classList.contains('active')) {
    renderTrackingData();
  }
});


/* ============================================================
   5. MENU — Tab Filter & Order
============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* Tab filter: Semua / Makanan / Minuman */
  var tabs = document.querySelectorAll('.menu-tab');
  var categories = document.querySelectorAll('.menu-category');
  var dividers   = document.querySelectorAll('.menu-divider');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      /* Update tab aktif */
      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');

      var filter = tab.getAttribute('data-filter');

      categories.forEach(function (cat) {
        if (filter === 'all' || cat.getAttribute('data-category') === filter) {
          cat.style.display = 'block';
        } else {
          cat.style.display = 'none';
        }
      });

      /* Tampilkan/sembunyikan divider */
      dividers.forEach(function (div) {
        div.style.display = filter === 'all' ? 'block' : 'none';
      });
    });
  });

});

/* Fungsi pesan menu — bisa dipanggil dari onclick */
function orderMenu(namaMenu) {
  alert('✅ "' + namaMenu + '" telah ditambahkan ke pesanan!\n\nUntuk melanjutkan, silakan buat reservasi terlebih dahulu.');
}
