// Còpia de portals/comu/portal.js (única diferència: desa() diu si ha pogut desar). El build l'incrusta abans del joc.
// Tot el que depèn del portal passa per aquí. El joc només coneix: init, llegeix, desa, carregat, comenca, atura, anunci, premi, festa.
// munta.mjs hi escriu PORTAL ('crazygames' | 'poki' | 'cap') i ANUNCIS (true | false).
const Portal = (() => {
  const TIPUS = typeof PORTAL === 'undefined' ? 'cap' : PORTAL, AMB = typeof ANUNCIS !== 'undefined' && ANUNCIS;
  const cg = () => window.CrazyGames && window.CrazyGames.SDK, pk = () => window.PokiSDK;
  let viu = false, jugant = false, enAnunci = false, mut = false; const escolta = [];
  const prova = f => { try { return f(); } catch (e) { return undefined; } };
  const avisa = () => escolta.forEach(f => f(P.mut));
  const espera = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, 'temps'))]);
  const P = {
    tipus: TIPUS, idioma: '', aparell: '',
    get mut() { return mut || enAnunci; }, get enAnunci() { return enAnunci; },
    enSilenciar(f) { escolta.push(f); },
    async init() {
      if (TIPUS === 'crazygames' && cg()) {
        try {
          await espera(cg().init(), 8000); viu = ['local', 'crazygames'].includes(cg().environment);
          if (viu) {
            const i = prova(() => cg().user.systemInfo) || {}; P.idioma = i.locale || ''; P.aparell = (i.device && i.device.type) || '';
            mut = !!prova(() => cg().game.settings.muteAudio);
            prova(() => cg().game.addSettingsChangeListener(s => { mut = !!s.muteAudio; avisa(); }));
          }
        } catch (e) { viu = false; }
      }
      if (TIPUS === 'poki' && pk()) { try { viu = await espera(pk().init(), 5000) !== 'temps'; } catch (e) { viu = false; } }
      P.idioma = (P.idioma || navigator.language || 'en').slice(0, 2).toLowerCase();
    },
    llegeix(k) { let v; if (viu && TIPUS === 'crazygames') v = prova(() => cg().data.getItem(k)); if (v == null) v = prova(() => localStorage.getItem(k)); return v == null ? null : prova(() => JSON.parse(v)) || null; },
    desa(k, o) { const v = JSON.stringify(o); if (viu && TIPUS === 'crazygames') prova(() => cg().data.setItem(k, v)); else return prova(() => { localStorage.setItem(k, v); return true; }) === true; return true; },
    carregat() { if (viu && TIPUS === 'poki') prova(() => pk().gameLoadingFinished()); },
    // Mai dos «start» ni dos «stop» seguits: Poki ho rebutja.
    comenca() { if (jugant || enAnunci) return; jugant = true; if (viu) prova(() => TIPUS === 'poki' ? pk().gameplayStart() : cg().game.gameplayStart()); },
    atura() { if (!jugant || enAnunci) return; jugant = false; if (viu) prova(() => TIPUS === 'poki' ? pk().gameplayStop() : cg().game.gameplayStop()); },
    // Anunci entre nivells. «torna» = tornar al joc des d'una pausa: Poki el vol, CrazyGames no.
    anunci(torna) {
      if (!AMB || !viu || enAnunci || (torna && TIPUS !== 'poki')) return Promise.resolve();
      return mostra('midgame');
    },
    get hiHaPremi() { return AMB && viu; },
    premi() { return AMB && viu && !enAnunci ? mostra('rewarded') : Promise.resolve(false); },
    festa(p) { if (!viu || TIPUS !== 'crazygames') return; prova(() => cg().game.happytime()); if (p) prova(() => cg().game.reportGameCompletedPercentage(p)); },
  };
  // Mentre es demana i es veu l'anunci, el joc queda tapat i sense entrada; el so només es talla quan l'anunci comença.
  function mostra(quin) {
    P.atura(); const t = document.createElement('div'); t.id = 'tapa'; document.body.append(t);
    let demanant = true; const talla = () => { enAnunci = true; avisa(); };
    const bloca = e => { if (demanant) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } };
    const EV = ['keydown', 'keyup', 'pointerdown', 'pointerup', 'click']; EV.forEach(x => addEventListener(x, bloca, true));
    return new Promise(ok => {
      let fet = false; const fi = b => { if (fet) return; fet = true; demanant = false; enAnunci = false; avisa(); t.remove(); EV.forEach(x => removeEventListener(x, bloca, true)); ok(b); };
      try {
        if (TIPUS === 'poki') (quin === 'rewarded' ? pk().rewardedBreak(talla) : pk().commercialBreak(talla)).then(b => fi(quin === 'rewarded' ? !!b : true), () => fi(false));
        else cg().ad.requestAd(quin, { adStarted: talla, adFinished: () => fi(true), adError: () => fi(false) });
      } catch (e) { fi(false); }
    });
  }
  // La pàgina del portal no s'ha de moure quan jugues.
  addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', ' '].includes(e.key) && !(e.target.closest && e.target.closest('button'))) e.preventDefault(); });
  addEventListener('wheel', e => { if (!e.target.closest || !e.target.closest('.corre')) e.preventDefault(); }, { passive: false });
  return P;
})();
