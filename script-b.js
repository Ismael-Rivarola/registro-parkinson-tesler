'use strict';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

document.addEventListener('DOMContentLoaded', () => {
  const form = $('#formB');
  const nombre = $('#nombre');
  const apellido = $('#apellido');
  const usuario = $('#usuario');
  const email = $('#emailB');
  const cp = $('#cp');
  const pw = $('#passwordB');
  const cf = $('#confirmB');
  const submitBtn = $('#submitB');
  const success = $('#successB');

  // Toggle ojo
  $$('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁️' : '🙈';
      input.focus();
    });
  });

  // ===== Validación al enviar (errores debajo de cada campo) =====
  const rules = {
    len: v => v.length >= 8,
    num: v => /\d/.test(v),
    up:  v => /[A-ZÁÉÍÓÚÑ]/.test(v),
    low: v => /[a-záéíóúñ]/.test(v)
  };

// --- Mapeo de contenedores de error (coincide con tu HTML) ---
const ERR = {
  nombre: 'nombre-errB',
  apellido: 'apellido-errB',
  usuario: 'usuario-errB', // <-- tu HTML usa -err (sin B al final)
  emailB: 'emailB-err',   // <-- tu HTML usa -err (sin B al final)
  cp: 'cp-errB',
  passwordB: 'passwordB-err',
  confirm: 'confirm-errB',
};

function clearErrors(){
  Object.values(ERR).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

function setErr(key, msg){
  const el = document.getElementById(ERR[key]);
  if (el) el.textContent = msg;
}

  function validateAndShowErrors(){
    clearErrors();
    let ok = true;

    if (!nombre.value.trim()){ setErr('nombre','Ingresá tu nombre.'); ok=false; }
    if (!usuario.value.trim()){ setErr('usuario','Ingresá un nombre de usuario.'); ok=false; }
    if (!apellido.value.trim()){ setErr('apellido','Ingresá tu apellido.'); ok=false; }

    // Email requerido + formato básico
    const emailV = email.value.trim();
    if (!emailV){ setErr('emailB','Ingresá tu email.'); ok=false; }
    else if (!/.+@.+\..+/.test(emailV)){ setErr('emailB','Ingresá un email válido (ej.: nombre@dominio.com).'); ok=false; }

    // Código postal requerido + patrón simple (4–10 alfanum/espacio/guion)
    const cpV = cp.value.trim();
    if (!cpV){ setErr('cp','Ingresá tu código postal.'); ok=false; }
    else if (!/^[A-Za-z0-9 -]{4,10}$/.test(cpV)){ setErr('cp','Formato inválido (4–10 caracteres alfanuméricos).'); ok=false; }

    // Contraseña
    const miss = [];
    if (!rules.len(pw.value)) miss.push('8+ caracteres');
    if (!rules.num(pw.value)) miss.push('1 número');
    if (!rules.up(pw.value))  miss.push('1 mayúscula');
    if (!rules.low(pw.value)) miss.push('1 minúscula');
    if (miss.length){ setErr('passwordB','La contraseña debe tener: ' + miss.join(', ') + '.'); ok=false; }

    // Confirmación
    if (pw.value !== cf.value){ setErr('confirm','Las contraseñas no coinciden.'); ok=false; }

    return ok;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const ok = validateAndShowErrors();
    if (!ok){ success.style.display='none'; return; }

    // Simulación de envío con feedback visible
    submitBtn.textContent = 'Enviando…';
    submitBtn.disabled = true;

    setTimeout(() => {
      success.textContent = '¡Datos enviados! Te enviamos un correo de confirmación.';
      success.style.display = 'block';
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });

      submitBtn.textContent = 'Enviar';
      submitBtn.disabled = false;

      form.reset();
      clearErrors();
    }, 700);
  });

  // ========= Guided Tour con soporte para objetivo oculto =========
  (function(){
    const steps = [
      { intro:true, title:'Vamos con la Versión B',
        html:'Acá vas a ver <b>anti-patrones</b> que <u>rompen</u> Parkinson y Tesler para comparar con la A.' },
      { target:'.extra', title:'Rompe Parkinson',
        html:'Pedimos <b>campos extra</b> no esenciales → <b>más tiempo</b> de registro.', placement:'bottom' },
      { target:'#emailB', title:'Rompe Parkinson',
        html:'Email sin <code>type="email"</code> ni <code>autocomplete</code> → más errores y reintentos.', placement:'right' },
      { target:'#pw-hint', title:'Rompe Tesler', ensureVisible:true,
        html:'Reglas de contraseña <b>opacas</b> y ocultas hasta el error. La complejidad la sufre el usuario.', placement:'top' },
      { target:'#submitB', title:'Rompe Parkinson (y UX)',
        html:'CTA <b>ambiguo</b> y validación tardía. Aumenta iteraciones y tiempo.', placement:'top' }
    ];

    const mask = document.createElement('div');
    mask.className = 'coachmask'; mask.id = 'coachmask';
    mask.setAttribute('aria-hidden','true'); mask.setAttribute('role','dialog'); mask.setAttribute('aria-modal','true');

    const highlight = document.createElement('div'); highlight.className = 'coachmark-highlight';
    const tip = document.createElement('div'); tip.className = 'coachmark-tooltip';
    tip.innerHTML = `
      <h3></h3><p></p>
      <div class="coachmark-actions">
        <button class="btn secondary" type="button" data-skip>Omitir</button>
        <button class="btn" type="button" data-next>Siguiente</button>
      </div>
      <span class="sr-only" aria-live="polite"></span>`;
    mask.appendChild(highlight); mask.appendChild(tip); document.body.appendChild(mask);

    let idx = 0, tempShownEl = null;

    const calcPos = el => { const r = el.getBoundingClientRect(); return { top:r.top+scrollY, left:r.left+scrollX, width:r.width, height:r.height }; };

    function restoreTempShown(){
      if (!tempShownEl) return;
      if (tempShownEl.dataset._tourWasHidden === '1') tempShownEl.classList.add('hidden');
      if (tempShownEl.dataset._tourInlineDisplay) tempShownEl.style.display = tempShownEl.dataset._tourInlineDisplay;
      else tempShownEl.style.removeProperty('display');
      delete tempShownEl.dataset._tourWasHidden;
      delete tempShownEl.dataset._tourInlineDisplay;
      tempShownEl = null;
    }

    function place(step){
      const isIntro = !!step.intro;
      mask.classList.toggle('coachmask--intro', isIntro);
      highlight.style.display = isIntro ? 'none' : 'block';

      tip.querySelector('h3').innerHTML = step.title || '';
      tip.querySelector('p').innerHTML = step.html || '';
      tip.querySelector('[data-next]').textContent = (idx === steps.length - 1) ? 'Entendido' : (isIntro ? 'Empezar' : 'Siguiente');
      tip.querySelector('.sr-only').textContent = `Paso ${idx+1} de ${steps.length}`;

      if (isIntro){ tip.classList.add('centered'); restoreTempShown(); return true; }
      tip.classList.remove('centered'); restoreTempShown();

      const el = document.querySelector(step.target); if (!el) return false;

      if (step.ensureVisible){
        const comp = getComputedStyle(el);
        if (comp.display === 'none' || el.classList.contains('hidden')){
          el.dataset._tourWasHidden = el.classList.contains('hidden') ? '1' : '0';
          el.classList.remove('hidden');
          if (getComputedStyle(el).display === 'none'){
            el.dataset._tourInlineDisplay = el.style.display || '';
            el.style.display = 'block';
          }
          tempShownEl = el;
        }
      }

      const { top, left, width, height } = calcPos(el);
      highlight.style.top = `${top - 6}px`;  highlight.style.left = `${left - 6}px`;
      highlight.style.width = `${width + 12}px`; highlight.style.height = `${height + 12}px`;

      const pad = 10, tipW = Math.min(360, document.documentElement.clientWidth - 32);
      tip.style.width = tipW + 'px';
      let tTop = top, tLeft = left;

      switch(step.placement){
        case 'right':  tTop = top; tLeft = left + width + pad; break;
        case 'left':   tTop = top; tLeft = left - tipW - pad;  break;
        case 'bottom': tTop = top + height + pad; tLeft = left; break;
        default:       tTop = top - tip.offsetHeight - pad; tLeft = left;
      }

      const maxLeft = scrollX + document.documentElement.clientWidth - tipW - 16;
      if (tLeft > maxLeft) tLeft = maxLeft; if (tLeft < 16) tLeft = 16;

      tip.style.top = `${tTop}px`; tip.style.left = `${tLeft}px`;

      const viewportTop = scrollY, viewportBottom = viewportTop + innerHeight, targetBottom = top + height, scrollPad = 80;
      if (top < viewportTop + scrollPad || targetBottom > viewportBottom - scrollPad){
        scrollTo({ top: Math.max(top - 100, 0), behavior: 'smooth' });
      }
      return true;
    }

    function open(){ idx=0; $('#coachmask').setAttribute('aria-hidden','false'); place(steps[idx]); tip.querySelector('[data-next]').focus();
      document.addEventListener('keydown', onKeys); addEventListener('resize', onReposition); addEventListener('scroll', onReposition, { passive:true }); }
    function close(){ $('#coachmask').setAttribute('aria-hidden','true'); restoreTempShown();
      document.removeEventListener('keydown', onKeys); removeEventListener('resize', onReposition); removeEventListener('scroll', onReposition); }
    function next(){ if (idx < steps.length - 1){ idx++; place(steps[idx]); tip.querySelector('[data-next]').focus(); } else { close(); } }
    function onKeys(e){ if (e.key==='Escape'){ e.preventDefault(); close(); }
      if ((e.key==='Enter'||e.key===' ') && tip.contains(document.activeElement)){ e.preventDefault(); next(); }
      if (e.key==='Tab'){ const f=tip.querySelectorAll('button'); const first=f[0], last=f[f.length-1];
        if (e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); } } }
    function onReposition(){ place(steps[idx]); }

    tip.addEventListener('click', e => { if (e.target.matches('[data-next]')) next(); if (e.target.matches('[data-skip]')) close(); });

    open();
  })();

  // Switch A/B: marcar página actual
  (function(){
    const nav = document.querySelector('.ab-switch'); if (!nav) return;
    const hereB = location.pathname.endsWith('version-b-registro.html');
    nav.querySelectorAll('a').forEach(a => {
      const isCurrent = hereB ? a.dataset.page === 'B' : a.dataset.page === 'A';
      if (isCurrent) a.setAttribute('aria-current','page');
    });
  })();
});
