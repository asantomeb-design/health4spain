/* COASEMED · reto contra robots de los formularios (servidor: api/_lib/antibot.js).
   Sin cookies ni terceros. ANTIBOT.resolver(correo) → Promise {reto, solucion}. */
(function () {
  var K = [], H0 = [];
  (function () {
    var n = 2, i = 0;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    while (i < 64) {
      for (var p = true, d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; }
      if (p) { if (i < 8) H0[i] = frac(Math.pow(n, 1 / 2)); K[i++] = frac(Math.pow(n, 1 / 3)); }
      n++;
    }
  })();
  var W = new Int32Array(64);
  /* Primeros 32 bits del SHA-256 de un texto ASCII de menos de 56 caracteres */
  function sha32(s) {
    var i, L = s.length;
    for (i = 0; i < 16; i++) W[i] = 0;
    for (i = 0; i < L; i++) W[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
    W[L >> 2] |= 0x80 << (24 - (L % 4) * 8);
    W[15] = L * 8;
    for (i = 16; i < 64; i++) {
      var x = W[i - 15], y = W[i - 2];
      W[i] = (W[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + W[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0;
    }
    var a = H0[0], b = H0[1], c = H0[2], d = H0[3], e = H0[4], f = H0[5], g = H0[6], h = H0[7];
    for (i = 0; i < 64; i++) {
      var t1 = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      var t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    return (a + H0[0]) >>> 0;
  }
  var URL_RETO = (document.currentScript && document.currentScript.getAttribute('data-reto')) || '/api/colaboradores/reto';
  var pedido = null;
  function pedir() {
    pedido = fetch(URL_RETO, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('reto');
      return r.json();
    }).then(function (j) { j.desde = Date.now(); return j; });
    pedido.catch(function () { pedido = null; });
    return pedido;
  }
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function resolver(correo) {
    var p = pedido || pedir();
    return p.then(function (j) {
      if (Date.now() - j.desde > 6000000) return pedir().then(function () { return resolver(correo); });
      var datos = new TextEncoder().encode(j.reto + '|' + String(correo).trim().toLowerCase());
      return crypto.subtle.digest('SHA-256', datos).then(function (buf) {
        var base = Array.from(new Uint8Array(buf)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 32) + ':';
        var n = 0, corte = 32 - j.bits;
        function tanda() {
          for (var fin = n + 8000; n < fin; n++) if (sha32(base + n) >>> corte === 0) return n;
          return espera(0).then(tanda);
        }
        return Promise.resolve(tanda()).then(function (s) {
          var falta = j.espera + 500 - (Date.now() - j.desde);
          return (falta > 0 ? espera(falta) : Promise.resolve()).then(function () { return { reto: j.reto, solucion: s }; });
        });
      });
    });
  }
  window.ANTIBOT = { resolver: resolver, renovar: pedir };
  pedir().catch(function () {});
})();
