'use strict';

// Utilidades
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

document.addEventListener('DOMContentLoaded', () => {
  const form = $('#form');
  const nameI = $('#name');
  const emailI = $('#email');
  const pwI = $('#password');
  const cfI = $('#confirm');
  const submitBtn = $('#submit');
  const successBox = $('#success');

  // Foco inicial
  nameI?.focus();

  // Reglas (solo para evaluar al enviar, no en vivo)
  const rules = {
    len: v => v.length >= 8,
    num: v => /\d/.test(v),
    up:  v => /[A-ZÁÉÍÓÚÑ]/.test(v),
    low: v => /[a-záéíóúñ]/.test(v)
  };

  // Mostrar/ocultar contraseña
  $$('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁️' : '🙈';
      input.focus();
    });
  });

  // Limpia todos los errores
  function clearErrors(){
    ['name','email','password','confirm'].forEach(id => {
      const box = $(`#${id}-err`);
      if (box) box.textContent = '';
    });
  }

  // Valida y pinta errores debajo de cada campo
  function validateAndShowErrors(){
    clearErrors();
    let ok = true;

    // Nombre
    if (!nameI.value.trim()){
      $('#name-err').textContent = 'Ingresá tu nombre.';
      ok = false;
    }

    // Email (usamos HTML5 + fallback)
    const emailValid = emailI.validity.valid && /@/.test(emailI.value);
    if (!emailValid){
      $('#email-err').textContent = 'Ingresá un email válido (ej.: nombre@dominio.com).';
      ok = false;
    }

    // Contraseña
    const miss = [];
    if (!rules.len(pwI.value)) miss.push('8+ caracteres');
    if (!rules.num(pwI.value)) miss.push('1 número');
    if (!rules.up(pwI.value))  miss.push('1 mayúscula');
    if (!rules.low(pwI.value)) miss.push('1 minúscula');

    if (miss.length){
      $('#password-err').textContent = 'La contraseña debe tener: ' + miss.join(', ') + '.';
      ok = false;
    }

    // Confirmación
    if (pwI.value !== cfI.value){
      $('#confirm-err').textContent = 'Las contraseñas no coinciden.';
      ok = false;
    }

    return ok;
  }

  // Envío (validación al click)
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const ok = validateAndShowErrors();
    if (!ok) return; // mostramos errores y no seguimos

    // Simula creación rápida
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creando…';

    setTimeout(() => {
      successBox.style.display = 'block';
      submitBtn.textContent = 'Crear cuenta';
      submitBtn.disabled = false;
      form.reset();
      clearErrors();
      nameI.focus();

      // Tour “Vamos a la Versión B” (si lo querés mantener)
      setTimeout(() => {
        Tour.run([
          {
            intro: true,
            title: 'Siguiente paso',
            html: '¡Cuenta creada con éxito! Ahora <b>vamos con la Versión B</b> para ver <i>cómo se rompen</i> deliberadamente las leyes de <b>Parkinson</b> y <b>Tesler</b>.',
            nextLabel: 'Ir a Versión B'
          }
        ], {
          onComplete: () => { window.location.href = 'version-b-registro.html'; }
        });
      }, 3500);

    }, 600);
  });

  // ---------- Gestor de Tours reutilizable ----------
  const Tour = (() => {
    const mask = document.createElement('div');
    mask.className = 'coachmask';
    mask.id = 'coachmask';
    mask.setAttribute('aria-hidden', 'true');
    mask.setAttribute('role', 'dialog');
    mask.setAttribute('aria-modal', 'true');

    const highlight = document.createElement('div');
    highlight.className = 'coachmark-highlight';

    const tip = document.createElement('div');
    tip.className = 'coachmark-tooltip';
    tip.innerHTML = `
      <h3></h3>
      <p></p>
      <div class="coachmark-actions">
        <button class="btn secondary" type="button" data-skip>Omitir</button>
        <button class="btn" type="button" data-next>Siguiente</button>
      </div>
      <span class="sr-only" aria-live="polite"></span>
    `;
    mask.appendChild(highlight); mask.appendChild(tip); document.body.appendChild(mask);

    let steps = []; let idx = 0; let onComplete = null;

    const calcPos = (el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, left: r.left + window.scrollX, width:r.width, height:r.height };
    };

    function place(step){
      const isIntro = !!step.intro;
      mask.classList.toggle('coachmask--intro', isIntro);
      highlight.style.display = isIntro ? 'none' : 'block';

      tip.querySelector('h3').innerHTML = step.title || '';
      tip.querySelector('p').innerHTML  = step.html || '';
      tip.querySelector('[data-next]').textContent =
        (idx === steps.length - 1 && step.nextLabel) ? step.nextLabel :
        (idx === steps.length - 1) ? 'Entendido' :
        (isIntro ? 'Empezar' : 'Siguiente');
      tip.querySelector('.sr-only').textContent = `Paso ${idx+1} de ${steps.length}`;

      if (isIntro){ tip.classList.add('centered'); return true; }
      tip.classList.remove('centered');

      const el = document.querySelector(step.target);
      if(!el) return false;

      const { top, left, width, height } = calcPos(el);
      highlight.style.top = `${top - 6}px`;
      highlight.style.left = `${left - 6}px`;
      highlight.style.width = `${width + 12}px`;
      highlight.style.height = `${height + 12}px`;

      const pad = 10;
      const tipW = Math.min(360, document.documentElement.clientWidth - 32);
      tip.style.width = tipW + 'px';

      let tTop = top, tLeft = left;
      const placement = step.placement || 'top';
      switch(placement){
        case 'right':  tTop = top; tLeft = left + width + pad; break;
        case 'left':   tTop = top; tLeft = left - tipW - pad;  break;
        case 'bottom': tTop = top + height + pad; tLeft = left; break;
        default:       tTop = top - tip.offsetHeight - pad; tLeft = left;
      }

      const maxLeft = window.scrollX + document.documentElement.clientWidth - tipW - 16;
      if (tLeft > maxLeft) tLeft = maxLeft;
      if (tLeft < 16) tLeft = 16;

      tip.style.top = `${tTop}px`;
      tip.style.left = `${tLeft}px`;

      const viewportTop = window.scrollY;
      const viewportBottom = viewportTop + window.innerHeight;
      const targetBottom = top + height;
      const scrollPad = 80;
      if (top < viewportTop + scrollPad || targetBottom > viewportBottom - scrollPad){
        window.scrollTo({ top: Math.max(top - 100, 0), behavior: 'smooth' });
      }
      return true;
    }

    function open(){
      idx = 0;
      mask.setAttribute('aria-hidden','false');
      place(steps[idx]);
      tip.querySelector('[data-next]').focus();
      document.addEventListener('keydown', onKeys);
      window.addEventListener('resize', onReposition);
      window.addEventListener('scroll', onReposition, { passive:true });
    }
    function close(){
      mask.setAttribute('aria-hidden','true');
      document.removeEventListener('keydown', onKeys);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition);
    }
    function next(){
      if (idx < steps.length - 1){ idx++; place(steps[idx]); tip.querySelector('[data-next]').focus(); }
      else { close(); if (typeof onComplete === 'function') onComplete(); }
    }
    function onKeys(e){
      if (e.key === 'Escape'){ e.preventDefault(); close(); }
      if ((e.key === 'Enter' || e.key === ' ') && tip.contains(document.activeElement)){ e.preventDefault(); next(); }
      if (e.key === 'Tab'){
        const f = tip.querySelectorAll('button'); const first = f[0], last = f[f.length-1];
        if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    }
    function onReposition(){ place(steps[idx]); }

    tip.addEventListener('click', (e) => {
      if (e.target.matches('[data-next]')) next();
      if (e.target.matches('[data-skip]')) { close(); onComplete = null; }
    });

    return {
      run(newSteps, opts = {}){
        steps = Array.isArray(newSteps) ? newSteps : [];
        onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;
        open();
      }
    };
  })();

  // ---------- Tour A (sin “reglas en vivo”) ----------
  const stepsA = [
    {
      intro: true,
      title: 'Guía rápida',
      html: 'Te muestro <b>dónde</b> aplicamos Parkinson y Tesler. Ahora validamos <b>al enviar</b> y mostramos <b>errores por campo</b>.'
    },
    {
      target: '#email',
      title: 'Parkinson',
      html: '<b>type="email"</b> + <b>autocomplete</b> reducen errores y tiempo de tipeo.',
      placement: 'right'
    },
    {
      target: '#confirm',
      title: 'Parkinson + Tesler',
      html: 'Podés <b>ver/ocultar</b> y al enviar te damos <b>mensajes específicos</b> para corregir rápido (el sistema asume la complejidad).',
      placement: 'right'
    },
    {
      target: '#submit',
      title: 'Parkinson',
      html: 'CTA habilitado siempre: al tocar validamos y <b>mostramos errores justo debajo</b> para evitar reintentos largos.',
      placement: 'top'
    }
  ];

  // Abrimos el tour automáticamente
  Tour.run(stepsA);

  // (Opcional) si usás el switch A/B:
  (function(){
    const nav = document.querySelector('.ab-switch');
    if (!nav) return;
    const hereB = location.pathname.endsWith('version-b-registro.html');
    nav.querySelectorAll('a').forEach(a => {
      const isCurrent = hereB ? a.dataset.page === 'B' : a.dataset.page === 'A';
      if (isCurrent) a.setAttribute('aria-current','page');
    });
  })();
});
