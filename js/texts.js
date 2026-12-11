/* ================================================
   TEXT SIGN-UP PAGE (www.staffproinc.com/texts)
   ------------------------------------------------
   The only way an employee agrees to training texts. Posts to two public endpoints on the training Worker
   (no cookies, no credentials). The consent wording lives in texts.html (one block per language) and must
   equal the server's copy; the server stores ITS copy, never text sent from here.
   Spanish and Russian words are Claude-written and need a human read before go-live.
   ================================================ */
(function () {
  'use strict';

  /* ---- Token gate: Turnstile tokens are single-use. Kept free of page code so node can test it. ---- */
  function makeTokenGate(waitMs, setT, clearT) {
    var token = null, waiters = [];
    return {
      // A token now if one is held, else wait up to waitMs. A timed-out waiter is removed, so it can never swallow a later token.
      take: function () {
        if (token) { var t0 = token; token = null; return Promise.resolve(t0); }
        return new Promise(function (resolve) {
          var w = { resolve: resolve, timer: null };
          w.timer = setT(function () {
            var i = waiters.indexOf(w); if (i >= 0) waiters.splice(i, 1);
            resolve(null);
          }, waitMs);
          waiters.push(w);
        });
      },
      give: function (tok) {
        var w = waiters.shift();
        if (w) { clearT(w.timer); w.resolve(tok); } else token = tok;
      },
      drop: function () { token = null; },
      failAll: function () {
        token = null;
        var ws = waiters; waiters = [];
        for (var i = 0; i < ws.length; i++) { clearT(ws[i].timer); ws[i].resolve(null); }
      },
      waiting: function () { return waiters.length; },
      holding: function () { return token !== null; }
    };
  }
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) module.exports = { makeTokenGate: makeTokenGate };
    return;
  }

  /* ---- Settings: the two lines to change later ---- */
  var LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  // Where the sign-up endpoints live. Re-point to training.staffproinc.com when that exists.
  var API_BASE = LOCAL ? 'http://127.0.0.1:8801' : 'https://staffpro-training.elly-78b.workers.dev';
  // Cloudflare Turnstile site key. REPLACE before go-live (Elly creates the widget in Cloudflare).
  // Local pages use Cloudflare's always-pass TEST key.
  var TURNSTILE_SITE_KEY = LOCAL ? '1x00000000000000000000AA' : 'REPLACE_WITH_TURNSTILE_SITE_KEY';

  var HELP_PHONE = '718-471-1122';
  var RESEND_AFTER_S = 60;

  /* ---- Words ---- */
  var T = {
    en: {
      eyebrow: 'Text Messages',
      title: 'Sign up for training texts',
      lead: 'Get your required workplace training sign-in and reminders by text. It takes about a minute.',
      lang: 'Language',
      firstName: 'First name', lastName: 'Last name',
      mobile: 'Mobile number', mobileHint: 'A U.S. cell phone number',
      employer: 'The business where you work',
      terms: 'Text Message Terms', privacy: 'Privacy Policy',
      agree: 'I agree, text me a code', sending: 'Sending\u2026',
      codeTitle: 'Enter your code',
      codeIntro: 'Enter the 6-digit code we texted to {n}.',
      code: '6-digit code', confirm: 'Confirm', confirming: 'Checking\u2026',
      resend: 'Send a new code', resendWait: 'You can ask for a new code in {s} seconds.',
      different: 'Use a different number',
      doneTitle: 'You are signed up.',
      doneText: 'You will get a confirmation text now. To stop at any time, reply STOP.',
      doneStart: 'One more step: reply START to any earlier text from StaffPro so our messages can reach you.',
      errFill: 'Please fill in every box.',
      errNumber: 'Please enter a 10-digit U.S. mobile phone number.',
      errNotMobile: 'This number can\u2019t get texts. Please use a cell phone number, or call ' + HELP_PHONE + '.',
      errRefused: 'We can\u2019t send a code right now. Please try again later, or call ' + HELP_PHONE + '.',
      errPaused: 'Sign-up is paused right now. Please try again later or call ' + HELP_PHONE + '.',
      errDown: 'Something went wrong on our end. Please try again later or call ' + HELP_PHONE + '.',
      errWidget: 'The security check didn\u2019t load. Please reload this page and try again, or call ' + HELP_PHONE + '.',
      errCheck: 'The security check did not finish. Please wait a moment and tap the button again, or call ' + HELP_PHONE + '.',
      errCode: 'Please enter the 6-digit code.',
      errWrong: 'That code is not right. Please try again. Tries left: {n}.',
      errExpired: 'That code has expired. Please start over.'
    },
    es: {
      eyebrow: 'Mensajes de texto',
      title: 'Reg\u00edstrese para los textos de capacitaci\u00f3n',
      lead: 'Reciba por texto su acceso y los recordatorios de su capacitaci\u00f3n laboral obligatoria. Toma como un minuto.',
      lang: 'Idioma',
      firstName: 'Nombre', lastName: 'Apellido',
      mobile: 'N\u00famero de celular', mobileHint: 'Un n\u00famero de celular de EE. UU.',
      employer: 'La empresa donde trabaja',
      terms: 'T\u00e9rminos de los mensajes de texto', privacy: 'Pol\u00edtica de privacidad',
      agree: 'Acepto, env\u00edenme un c\u00f3digo', sending: 'Enviando\u2026',
      codeTitle: 'Escriba su c\u00f3digo',
      codeIntro: 'Escriba el c\u00f3digo de 6 d\u00edgitos que enviamos por texto al {n}.',
      code: 'C\u00f3digo de 6 d\u00edgitos', confirm: 'Confirmar', confirming: 'Verificando\u2026',
      resend: 'Enviar un c\u00f3digo nuevo', resendWait: 'Puede pedir un c\u00f3digo nuevo en {s} segundos.',
      different: 'Usar otro n\u00famero',
      doneTitle: 'Ya est\u00e1 registrado.',
      doneText: 'Ahora recibir\u00e1 un texto de confirmaci\u00f3n. Para dejar de recibir mensajes en cualquier momento, responda STOP.',
      doneStart: 'Un paso m\u00e1s: responda START a cualquier texto anterior de StaffPro para que nuestros mensajes le lleguen.',
      errFill: 'Por favor, llene todos los campos.',
      errNumber: 'Por favor, escriba un n\u00famero de celular de EE. UU. de 10 d\u00edgitos.',
      errNotMobile: 'Este n\u00famero no puede recibir textos. Use un n\u00famero de celular, o llame al ' + HELP_PHONE + '.',
      errRefused: 'No podemos enviar un c\u00f3digo ahora. Intente m\u00e1s tarde, o llame al ' + HELP_PHONE + '.',
      errPaused: 'El registro est\u00e1 en pausa por ahora. Intente m\u00e1s tarde o llame al ' + HELP_PHONE + '.',
      errDown: 'Algo sali\u00f3 mal de nuestra parte. Intente m\u00e1s tarde o llame al ' + HELP_PHONE + '.',
      errWidget: 'La verificaci\u00f3n de seguridad no carg\u00f3. Recargue esta p\u00e1gina e intente otra vez, o llame al ' + HELP_PHONE + '.',
      errCheck: 'La verificaci\u00f3n de seguridad no termin\u00f3. Espere un momento y toque el bot\u00f3n otra vez, o llame al ' + HELP_PHONE + '.',
      errCode: 'Por favor, escriba el c\xf3digo de 6 d\xedgitos.',
      errWrong: 'Ese c\u00f3digo no es correcto. Intente otra vez. Intentos restantes: {n}.',
      errExpired: 'Ese c\u00f3digo venci\u00f3. Por favor, empiece de nuevo.'
    },
    ru: {
      eyebrow: '\u0422\u0435\u043a\u0441\u0442\u043e\u0432\u044b\u0435 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u044f',
      title: '\u041f\u043e\u0434\u043f\u0438\u0441\u043a\u0430 \u043d\u0430 \u0442\u0435\u043a\u0441\u0442\u044b \u043e\u0431 \u043e\u0431\u0443\u0447\u0435\u043d\u0438\u0438',
      lead: '\u041f\u043e\u043b\u0443\u0447\u0430\u0439\u0442\u0435 \u0434\u0430\u043d\u043d\u044b\u0435 \u0434\u043b\u044f \u0432\u0445\u043e\u0434\u0430 \u0438 \u043d\u0430\u043f\u043e\u043c\u0438\u043d\u0430\u043d\u0438\u044f \u043e\u0431 \u043e\u0431\u044f\u0437\u0430\u0442\u0435\u043b\u044c\u043d\u043e\u043c \u043e\u0431\u0443\u0447\u0435\u043d\u0438\u0438 \u0432 \u0442\u0435\u043a\u0441\u0442\u043e\u0432\u044b\u0445 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u044f\u0445. \u042d\u0442\u043e \u0437\u0430\u0439\u043c\u0451\u0442 \u043e\u043a\u043e\u043b\u043e \u043c\u0438\u043d\u0443\u0442\u044b.',
      lang: '\u042f\u0437\u044b\u043a',
      firstName: '\u0418\u043c\u044f', lastName: '\u0424\u0430\u043c\u0438\u043b\u0438\u044f',
      mobile: '\u041d\u043e\u043c\u0435\u0440 \u043c\u043e\u0431\u0438\u043b\u044c\u043d\u043e\u0433\u043e', mobileHint: '\u041d\u043e\u043c\u0435\u0440 \u043c\u043e\u0431\u0438\u043b\u044c\u043d\u043e\u0433\u043e \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0430 \u0432 \u0421\u0428\u0410',
      employer: '\u041a\u043e\u043c\u043f\u0430\u043d\u0438\u044f, \u0433\u0434\u0435 \u0432\u044b \u0440\u0430\u0431\u043e\u0442\u0430\u0435\u0442\u0435',
      terms: '\u0423\u0441\u043b\u043e\u0432\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u043e\u0432\u044b\u0445 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0439', privacy: '\u041f\u043e\u043b\u0438\u0442\u0438\u043a\u0430 \u043a\u043e\u043d\u0444\u0438\u0434\u0435\u043d\u0446\u0438\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u0438',
      agree: '\u0421\u043e\u0433\u043b\u0430\u0441\u0435\u043d(\u043d\u0430), \u043f\u0440\u0438\u0448\u043b\u0438\u0442\u0435 \u043a\u043e\u0434', sending: '\u041e\u0442\u043f\u0440\u0430\u0432\u043b\u044f\u0435\u043c\u2026',
      codeTitle: '\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043a\u043e\u0434',
      codeIntro: '\u0412\u0432\u0435\u0434\u0438\u0442\u0435 6-\u0437\u043d\u0430\u0447\u043d\u044b\u0439 \u043a\u043e\u0434, \u043a\u043e\u0442\u043e\u0440\u044b\u0439 \u043c\u044b \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u043b\u0438 \u043d\u0430 {n}.',
      code: '\u041a\u043e\u0434 \u0438\u0437 6 \u0446\u0438\u0444\u0440', confirm: '\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044c', confirming: '\u041f\u0440\u043e\u0432\u0435\u0440\u044f\u0435\u043c\u2026',
      resend: '\u041e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u043d\u043e\u0432\u044b\u0439 \u043a\u043e\u0434', resendWait: '\u041d\u043e\u0432\u044b\u0439 \u043a\u043e\u0434 \u043c\u043e\u0436\u043d\u043e \u0437\u0430\u043f\u0440\u043e\u0441\u0438\u0442\u044c \u0447\u0435\u0440\u0435\u0437 {s} \u0441.',
      different: '\u0423\u043a\u0430\u0437\u0430\u0442\u044c \u0434\u0440\u0443\u0433\u043e\u0439 \u043d\u043e\u043c\u0435\u0440',
      doneTitle: '\u0412\u044b \u043f\u043e\u0434\u043f\u0438\u0441\u0430\u043d\u044b.',
      doneText: '\u0421\u0435\u0439\u0447\u0430\u0441 \u0432\u0430\u043c \u043f\u0440\u0438\u0434\u0451\u0442 \u0442\u0435\u043a\u0441\u0442 \u0441 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u0435\u043c. \u0427\u0442\u043e\u0431\u044b \u043e\u0442\u043a\u0430\u0437\u0430\u0442\u044c\u0441\u044f \u0432 \u043b\u044e\u0431\u043e\u0435 \u0432\u0440\u0435\u043c\u044f, \u043e\u0442\u043f\u0440\u0430\u0432\u044c\u0442\u0435 STOP.',
      doneStart: '\u0415\u0449\u0451 \u043e\u0434\u0438\u043d \u0448\u0430\u0433: \u043e\u0442\u043f\u0440\u0430\u0432\u044c\u0442\u0435 START \u0432 \u043e\u0442\u0432\u0435\u0442 \u043d\u0430 \u043b\u044e\u0431\u043e\u0435 \u043f\u0440\u0435\u0436\u043d\u0435\u0435 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0435 \u043e\u0442 StaffPro, \u0447\u0442\u043e\u0431\u044b \u043d\u0430\u0448\u0438 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u044f \u0434\u043e\u0445\u043e\u0434\u0438\u043b\u0438 \u0434\u043e \u0432\u0430\u0441.',
      errFill: '\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430, \u0437\u0430\u043f\u043e\u043b\u043d\u0438\u0442\u0435 \u0432\u0441\u0435 \u043f\u043e\u043b\u044f.',
      errNumber: '\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430, \u0432\u0432\u0435\u0434\u0438\u0442\u0435 10-\u0437\u043d\u0430\u0447\u043d\u044b\u0439 \u043d\u043e\u043c\u0435\u0440 \u043c\u043e\u0431\u0438\u043b\u044c\u043d\u043e\u0433\u043e \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0430 \u0432 \u0421\u0428\u0410.',
      errNotMobile: '\u041d\u0430 \u044d\u0442\u043e\u0442 \u043d\u043e\u043c\u0435\u0440 \u043d\u0435\u043b\u044c\u0437\u044f \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u044f\u0442\u044c \u0442\u0435\u043a\u0441\u0442\u044b. \u0423\u043a\u0430\u0436\u0438\u0442\u0435 \u043d\u043e\u043c\u0435\u0440 \u043c\u043e\u0431\u0438\u043b\u044c\u043d\u043e\u0433\u043e \u0438\u043b\u0438 \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 \u043f\u043e \u043d\u043e\u043c\u0435\u0440\u0443 ' + HELP_PHONE + '.',
      errRefused: '\u0421\u0435\u0439\u0447\u0430\u0441 \u043c\u044b \u043d\u0435 \u043c\u043e\u0436\u0435\u043c \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u043a\u043e\u0434. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u043f\u043e\u0437\u0436\u0435 \u0438\u043b\u0438 \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 \u043f\u043e \u043d\u043e\u043c\u0435\u0440\u0443 ' + HELP_PHONE + '.',
      errPaused: '\u041f\u043e\u0434\u043f\u0438\u0441\u043a\u0430 \u0441\u0435\u0439\u0447\u0430\u0441 \u043f\u0440\u0438\u043e\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0430. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u043f\u043e\u0437\u0436\u0435 \u0438\u043b\u0438 \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 \u043f\u043e \u043d\u043e\u043c\u0435\u0440\u0443 ' + HELP_PHONE + '.',
      errDown: '\u0423 \u043d\u0430\u0441 \u0447\u0442\u043e-\u0442\u043e \u043f\u043e\u0448\u043b\u043e \u043d\u0435 \u0442\u0430\u043a. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u043f\u043e\u0437\u0436\u0435 \u0438\u043b\u0438 \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 \u043f\u043e \u043d\u043e\u043c\u0435\u0440\u0443 ' + HELP_PHONE + '.',
      errWidget: '\u041f\u0440\u043e\u0432\u0435\u0440\u043a\u0430 \u0431\u0435\u0437\u043e\u043f\u0430\u0441\u043d\u043e\u0441\u0442\u0438 \u043d\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u043b\u0430\u0441\u044c. \u041f\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0443 \u0438 \u043f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437 \u0438\u043b\u0438 \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 \u043f\u043e \u043d\u043e\u043c\u0435\u0440\u0443 ' + HELP_PHONE + '.',
      errCheck: '\u041f\u0440\u043e\u0432\u0435\u0440\u043a\u0430 \u0431\u0435\u0437\u043e\u043f\u0430\u0441\u043d\u043e\u0441\u0442\u0438 \u043d\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043b\u0430\u0441\u044c. \u041f\u043e\u0434\u043e\u0436\u0434\u0438\u0442\u0435 \u043c\u0438\u043d\u0443\u0442\u0443 \u0438 \u043d\u0430\u0436\u043c\u0438\u0442\u0435 \u043a\u043d\u043e\u043f\u043a\u0443 \u0435\u0449\u0451 \u0440\u0430\u0437 \u0438\u043b\u0438 \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 \u043f\u043e \u043d\u043e\u043c\u0435\u0440\u0443 ' + HELP_PHONE + '.',
      errCode: '\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430, \u0432\u0432\u0435\u0434\u0438\u0442\u0435 6-\u0437\u043d\u0430\u0447\u043d\u044b\u0439 \u043a\u043e\u0434.',
      errWrong: '\u041a\u043e\u0434 \u043d\u0435\u0432\u0435\u0440\u043d\u044b\u0439. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437. \u041e\u0441\u0442\u0430\u043b\u043e\u0441\u044c \u043f\u043e\u043f\u044b\u0442\u043e\u043a: {n}.',
      errExpired: '\u0421\u0440\u043e\u043a \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044f \u043a\u043e\u0434\u0430 \u0438\u0441\u0442\u0451\u043a. \u041d\u0430\u0447\u043d\u0438\u0442\u0435 \u0437\u0430\u043d\u043e\u0432\u043e.'
    }
  };

  /* ---- Page bits ---- */
  var $ = function (id) { return document.getElementById(id); };
  var form1 = $('tx-form'), form2 = $('tx-code-form'), done = $('tx-done');
  var errBox = $('tx-error'), errBox2 = $('tx-error2');
  var lang = 'en';
  var shownAt = Date.now();          // when the form was shown (for elapsedMs)
  var signupId = null, masked = '';
  var lastError = null, lastErrorVars = null, lastErrorBox = null;
  var resendTimer = null, resendLeft = 0;
  var busy = false;

  function t(key, vars) {
    var s = (T[lang] && T[lang][key]) || T.en[key] || '';
    if (vars) for (var k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  }

  /* ---- Language ---- */
  function setLang(l) {
    if (!T[l]) l = 'en';
    lang = l;
    document.documentElement.lang = l;
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute('data-busy') || nodes[i].getAttribute('data-i18n'));   // a busy button keeps its busy label
    var consent = document.querySelectorAll('[data-consent]');
    for (var j = 0; j < consent.length; j++) consent[j].hidden = consent[j].getAttribute('data-consent') !== l;
    var btns = document.querySelectorAll('.tx-lang-btn');
    for (var b = 0; b < btns.length; b++) btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-lang') === l ? 'true' : 'false');
    $('tx-lang-group').setAttribute('aria-label', t('lang'));
    $('tx-mobile').setAttribute('placeholder', '(555) 555-5555');
    $('tx-intro').textContent = masked ? t('codeIntro', { n: masked }) : '';
    updateResend();
    if (lastError) showError(lastError, lastErrorVars, lastErrorBox);   // keep a showing message in the new language
  }

  function detectLang() {
    var n = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    return n.indexOf('es') === 0 ? 'es' : n.indexOf('ru') === 0 ? 'ru' : 'en';
  }

  /* ---- Errors ---- */
  // The alert regions are always in the page; clearing then setting the text on the next tick makes a repeated message announce again.
  var errTimer = null;
  var FIELD_FOR = { errNumber: 'tx-mobile', errNotMobile: 'tx-mobile', errCode: 'tx-code', errWrong: 'tx-code' };
  function clearFieldMarks() {
    var m = $('tx-mobile'), c = $('tx-code');
    m.removeAttribute('aria-invalid'); m.setAttribute('aria-describedby', 'tx-mobile-hint');
    c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby');
  }
  function showError(key, vars, box) {
    box = box || errBox;
    lastError = key; lastErrorVars = vars || null; lastErrorBox = box;
    if (errTimer) clearTimeout(errTimer);
    errBox.textContent = ''; errBox2.textContent = '';
    clearFieldMarks();
    var fid = FIELD_FOR[key];
    if (fid) {
      var f = $(fid);
      f.setAttribute('aria-invalid', 'true');
      f.setAttribute('aria-describedby', (fid === 'tx-mobile' ? 'tx-mobile-hint ' : '') + box.id);
    }
    var msg = t(key, vars);
    errTimer = setTimeout(function () { errTimer = null; box.textContent = msg; }, 50);
  }
  function clearError() {
    lastError = null;
    if (errTimer) { clearTimeout(errTimer); errTimer = null; }
    errBox.textContent = ''; errBox2.textContent = '';
    clearFieldMarks();
  }
  // Every refusal (try-later, anything we do not know) shows the same plain message.
  function errorKeyFor(code) {
    if (code === 'not-mobile') return 'errNotMobile';
    if (code === 'bad-number') return 'errNumber';
    if (code === 'paused') return 'errPaused';
    if (code === 'unavailable') return 'errDown';
    return 'errRefused';
  }

  /* ---- Turnstile (explicit render, action texts_signup) ---- */
  var gate = makeTokenGate(12000, function (f, ms) { return setTimeout(f, ms); }, function (id) { clearTimeout(id); });
  var widgetId = null, broken = false, permanent = false, widgetErrors = 0, loadTimer = null;
  // The check cannot work (placeholder key, blocked script, widget error): say so with the phone number and stop offering the button.
  function failWidget() {
    if (broken) return;
    broken = true;
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    gate.failAll();
    if (!busy) { $('tx-submit').disabled = true; $('tx-resend').disabled = true; }
    showError('errWidget', null, form1.hidden ? errBox2 : errBox);
  }
  // The script arrived after the 10 s timer (slow connection): undo the failure and carry on.
  function recoverWidget() {
    if (!broken || permanent) return;
    broken = false;
    if (lastError === 'errWidget') clearError();
    if (!busy) { $('tx-submit').disabled = false; updateResend(); }
  }
  function renderWidget() {
    if (widgetId !== null || broken || !window.turnstile) return;
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    try {
      widgetId = window.turnstile.render('#tx-turnstile', {
        sitekey: TURNSTILE_SITE_KEY,
        action: 'texts_signup',
        appearance: 'interaction-only',
        callback: function (tok) { widgetErrors = 0; gate.give(tok); },
        'expired-callback': function () { gate.drop(); },
        'error-callback': function () {
          gate.drop();
          // One error gets one reset; a second one in a row means the check really cannot run.
          if (widgetErrors++ === 0) { try { window.turnstile.reset(widgetId); return; } catch (e) { /* fall through */ } }
          failWidget();
        }
      });
    } catch (e) { failWidget(); }
  }
  window.__txTurnstileReady = function () { recoverWidget(); renderWidget(); };
  function loadTurnstile() {
    if (String(TURNSTILE_SITE_KEY).indexOf('REPLACE_') === 0) { permanent = true; failWidget(); return; }
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__txTurnstileReady';
    s.async = true; s.defer = true;
    s.onerror = failWidget;
    document.head.appendChild(s);
    loadTimer = setTimeout(function () { loadTimer = null; if (!window.turnstile) failWidget(); }, 10000);
  }
  // Only after a request has used the token (or the widget failed) is the widget reset. A wait that timed out leaves it alone,
  // so a challenge the person is still solving is not thrown away.
  function freshenToken() {
    gate.drop();
    if (window.turnstile && widgetId !== null) { try { window.turnstile.reset(widgetId); } catch (e) { /* the next try will say so */ } }
  }

  /* ---- Talking to the Worker ---- */
  function post(path, body) {
    return fetch(API_BASE + path, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) { return { status: res.status, data: data }; });
    });
  }

  function digits(v) { return String(v || '').replace(/\D/g, ''); }

  function values() {
    return {
      firstName: $('tx-first').value.trim(), lastName: $('tx-last').value.trim(),
      mobile: $('tx-mobile').value.trim(), employer: $('tx-employer').value.trim()
    };
  }

  // The version of the consent block on this page, the one the person read. Read from the page (never a copy in this
  // file), so a cached script can't send a version for wording the person didn't see.
  function consentVersion() {
    var box = document.querySelector('[data-consent-version]');
    return box ? String(box.getAttribute('data-consent-version') || '') : '';
  }

  function setBusy(on, btn, idleKey, busyKey) {
    busy = on;
    btn.disabled = on || (broken && btn !== $('tx-verify'));
    if (on) btn.setAttribute('data-busy', busyKey); else btn.removeAttribute('data-busy');
    btn.textContent = t(on ? busyKey : idleKey);
  }

  /* Step 1 -> ask for a code. Used by the form and by "Send a new code". */
  function requestCode(isResend) {
    if (busy) return;
    clearError();
    var v = values();
    var box = isResend ? errBox2 : errBox;
    if (!v.firstName || !v.lastName || !v.employer || !v.mobile) { showError('errFill', null, errBox); showStep(1); return; }
    var d = digits(v.mobile);
    if (!(d.length === 10 || (d.length === 11 && d[0] === '1'))) { showError('errNumber', null, errBox); showStep(1); return; }
    var btn = isResend ? $('tx-resend') : $('tx-submit');
    setBusy(true, btn, isResend ? 'resend' : 'agree', 'sending');
    gate.take().then(function (tok) {
      if (!tok) { setBusy(false, btn, isResend ? 'resend' : 'agree'); showError(broken ? 'errWidget' : 'errCheck', null, box); return null; }
      var req = {
        firstName: v.firstName, lastName: v.lastName, mobile: v.mobile, employer: v.employer,
        language: lang, consentVersion: consentVersion(),
        turnstileToken: tok, trap: $('tx-trap').value, elapsedMs: Date.now() - shownAt
      };
      // "Send a new code" names the sign-up it belongs to, so the server keeps that one (no new sign-up).
      if (isResend && signupId) req.signupId = signupId;
      return post('/api/texts/start', req).then(function (r) {
        freshenToken();
        setBusy(false, btn, isResend ? 'resend' : 'agree');
        var d2 = r.data;
        if (r.status === 503) { showError('errDown', null, box); return; }
        if (d2 && d2.ok === true && d2.signupId) {
          signupId = d2.signupId; masked = String(d2.masked || '');
          $('tx-code').value = '';
          showStep(2);
          startResendTimer();
          $('tx-code').focus();
          return;
        }
        showError(errorKeyFor(d2 && d2.error), null, box);
      });
    }).catch(function () {
      freshenToken();
      setBusy(false, btn, isResend ? 'resend' : 'agree');
      showError('errDown', null, box);
    });
  }

  function confirmCode() {
    if (busy) return;
    clearError();
    var code = digits($('tx-code').value);
    if (code.length !== 6) { showError('errCode', null, errBox2); return; }
    var btn = $('tx-verify');
    setBusy(true, btn, 'confirm', 'confirming');
    post('/api/texts/confirm', { signupId: signupId, code: code }).then(function (r) {
      setBusy(false, btn, 'confirm');
      var d = r.data;
      if (r.status === 503) { showError('errDown', null, errBox2); return; }
      if (d && d.ok === true) { showDone(d.startNeeded === true); return; }
      if (d && d.error === 'wrong-code') { showError('errWrong', { n: String(d.triesLeft != null ? d.triesLeft : '') }, errBox2); $('tx-code').select(); return; }
      if (d && d.error === 'expired') { showStep(1); showError('errExpired', null, errBox); return; }
      showError('errRefused', null, errBox2);
    }).catch(function () {
      setBusy(false, btn, 'confirm');
      showError('errDown', null, errBox2);
    });
  }

  /* ---- Steps ---- */
  function showStep(n) {
    form1.hidden = n !== 1;
    form2.hidden = n !== 2;
    done.hidden = true;
    $('tx-lang-group').hidden = n !== 1;   // the language is locked once a code is sent, so the stored wording is the one the person saw
    if (n === 1) stopResendTimer();
    $('tx-intro').textContent = masked ? t('codeIntro', { n: masked }) : '';
    if (broken && !lastError) showError('errWidget', null, n === 2 ? errBox2 : errBox);
  }

  function showDone(startNeeded) {
    clearError();
    stopResendTimer();
    form1.hidden = true; form2.hidden = true; done.hidden = false;
    $('tx-lang-group').hidden = true;
    $('tx-done-start').hidden = !startNeeded;
    done.focus();
  }

  /* ---- Resend: allowed only after 60 seconds ---- */
  function stopResendTimer() { if (resendTimer) { clearInterval(resendTimer); resendTimer = null; } resendLeft = 0; }
  function startResendTimer() {
    stopResendTimer();
    resendLeft = RESEND_AFTER_S;
    updateResend();
    resendTimer = setInterval(function () {
      resendLeft -= 1;
      if (resendLeft <= 0) stopResendTimer();
      updateResend();
    }, 1000);
  }
  function updateResend() {
    var btn = $('tx-resend'), wait = $('tx-resend-wait');
    if (resendLeft > 0) {
      btn.disabled = true; btn.textContent = t('resend');
      wait.hidden = false; wait.textContent = t('resendWait', { s: resendLeft });
    } else {
      if (!busy) { btn.disabled = broken; btn.textContent = t('resend'); }
      wait.hidden = true;
    }
  }

  /* ---- Wire up ---- */
  function init() {
    var btns = document.querySelectorAll('.tx-lang-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () { setLang(this.getAttribute('data-lang')); });
    }
    form1.addEventListener('submit', function (e) { e.preventDefault(); requestCode(false); });
    form2.addEventListener('submit', function (e) { e.preventDefault(); confirmCode(); });
    $('tx-resend').addEventListener('click', function () { if (resendLeft <= 0) requestCode(true); });
    $('tx-different').addEventListener('click', function () {
      signupId = null; masked = ''; clearError(); showStep(1); $('tx-mobile').focus();
    });
    $('tx-code').addEventListener('input', function () { this.value = digits(this.value).slice(0, 6); });
    shownAt = Date.now();
    setLang(detectLang());
    showStep(1);
    $('tx-submit').disabled = false; $('tx-verify').disabled = false;   // shipped disabled so a tap before this script runs cannot send a native GET
    loadTurnstile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
