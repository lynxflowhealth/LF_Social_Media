// W12 "Medicare telehealth isn't ending" — Swiss Motion Graphics (vertical). Sun 13 Dec 2026, 7 PM ET. Voice: Mark.
// Frame 1: "Medicare telehealth ending?" set. The knife cuts "ending?" on "isn't" and the signal colour takes the correction.
// Then a ruled checklist of what the law keeps, a timeline bar running to 31 Dec 2027, audio-only, the question to ask, end card.
(function () {
  const { c, W, PAGE, INK, G1, G2, SIG, seg, bez, snap, F, M, colX, rise, fit, rule, block, strike, check, logo, header, captions, word } = SW;
  const T = { isnt: word('isnt'), a: word('a'), keeps: word('keeps'), video: word('video'), own: word('own'), no: word('no'), rural: word('rural'), through: word('through'), dec: word('december'),
    y27: word('2027'), audio: word('audio'), still: word('still'), ask: word('ask'), office: word('office'), next: word('next'), follow: word('follow'), home: word('home'),
    med3: word('medicare', 3), isnt2: word('isnt', 2), not: word('not'), end: window.WORDS[window.WORDS.length - 1][2] };
  const DUR = +(T.end + 2.1).toFixed(2);
  const S1 = T.keeps - 0.25, S2 = T.audio - 0.25, S3 = T.ask - 0.25, S4 = T.med3 - 0.25;
  function scene(t) {
    c.fillStyle = PAGE; c.fillRect(0, 0, W, 1920);
    header(t, 'Medicare', 'Telehealth · 2026–27');
    c.save(); c.translate(0, 170);
    // 1 · hook
    if (t < S1 + 0.2) {
      const out = [S1 - 0.05];
      rise('EVERYONE SAID', M, 330, F(700, 30), -1, t, G2, 0.3, out);
      rise('Medicare', M - 6, 520, F(900, 190), -1, t, INK, 0.3, out);
      rise('telehealth', M - 6, 710, F(900, fit('telehealth', 900, 190, 960)), -1, t, INK, 0.3, out);
      rise('is ending?', M - 4, 880, F(800, 130), -1, t, G2, 0.3, [T.isnt - 0.05]);
      rise("isn't ending.", M - 4, 880, F(900, 130), T.isnt + 0.05, t, SIG, 0.2, out);
      rule(M, 960, 1080 - 2 * M, -1, t);
      rise('What the law actually says', M, 1020, F(500, 40), -1, t, INK, 0.3, [T.a - 0.1]);
      rise('A law signed this year:', M, 1030, F(800, 56), T.a, t, INK, 0.25, out);
    }
    // 2 · what the law keeps, and until when
    if (t >= S1 && t < S2 + 0.25) {
      const out = [S2 - 0.1];
      rise('The law', M - 4, 320, F(800, 104), S1 + 0.05, t, INK, 0.3, out);
      rise('keeps:', M - 4, 430, F(800, 104), S1 + 0.15, t, SIG, 0.3, out);
      const rows = [['Video visits', 'Medicare covers them', T.video], ['From your own home', 'not only a clinic', T.own], ['No rural rule', 'city or country', T.no]];
      rows.forEach(([a, b, tA], i) => {
        const y = 520 + i * 130;
        rule(M, y, 1080 - 2 * M, tA - 0.25, t, 0.25);
        if (t < S2 - 0.1) { check(M + 8, y + 72, 44, tA, t, SIG); rise(a, colX(1), y + 70, F(800, 56), tA, t, INK, 0.25, out); rise(b, colX(1), y + 112, F(500, 30), tA + 0.05, t, G2, 0.25, out); }
      });
      // timeline: 2026 · today → 31 Dec 2027
      const y = 1040, x0 = M, x1 = 1080 - M;
      rule(x0, y + 120, x1 - x0, T.through - 0.3, t, 0.3, G1, 4);
      if (t < S2 - 0.1) {
        rise('THROUGH', M, y, F(700, 28), T.through, t, G2, 0.25, out);
        const u = bez(seg(t, T.through, T.y27 + 0.1)); if (u > 0) { c.fillStyle = INK; c.fillRect(x0, y + 108, (x1 - x0) * u, 24); }
        rise('now', x0, y + 180, F(600, 32), T.through, t, INK, 0.25, out);
        rise('Dec 31,', x1 - 340, y + 76, F(800, 52), T.dec, t, INK, 0.25, out);
        rise('2027', x1 - 340, y + 240, F(900, 120), T.y27 - 0.05, t, SIG, 0.3, out);
        if (t >= T.y27) { c.fillStyle = SIG; c.fillRect(x1 - 12, y + 92, 12, 56); }
      }
    }
    // 3 · audio-only
    if (t >= S2 && t < S3 + 0.25) {
      const out = [S3 - 0.1];
      rise('Audio-only', M - 6, 520, F(900, fit('Audio-only', 900, 180, 940)), S2 + 0.05, t, INK, 0.3, out);
      rise('visits', M - 6, 690, F(900, 180), S2 + 0.15, t, INK, 0.3, out);
      rule(M, 760, 1080 - 2 * M, T.still - 0.2, t);
      if (t < S3 - 0.1) check(M + 6, 880, 70, T.still, t, SIG);
      rise('still allowed, too.', colX(1) + 30, 890, F(800, 64), T.still, t, INK, 0.25, out);
      rise('a phone call can count', colX(1) + 30, 950, F(500, 36), T.still + 0.2, t, G2, 0.25, out);
    }
    // 4 · ask
    if (t >= S3 && t < S4 + 0.25) {
      const out = [S4 - 0.1];
      rise('ASK YOUR DOCTOR’S OFFICE', M, 360, F(700, 34), S3 + 0.05, t, G2, 0.25, out);
      block(M, 400, 10, 520, T.office, t, SIG, 0.4);
      rise('“Can my next', M + 40, 520, F(800, 96), T.office + 0.1, t, INK, 0.3, out);
      rise('follow-up', M + 40, 640, F(800, 96), T.follow - 0.05, t, INK, 0.3, out);
      rise('happen from', M + 40, 760, F(800, 96), T.follow + 0.3, t, INK, 0.3, out);
      rise('home?”', M + 40, 880, F(900, 96), T.home - 0.05, t, SIG, 0.3, out);
    }
    // 5 · end
    if (t >= S4) {
      rise('Medicare', M - 6, 470, F(900, 170), S4 + 0.05, t, INK);
      rise('telehealth', M - 6, 640, F(900, fit('telehealth', 900, 170, 960)), S4 + 0.12, t, INK);
      rise("isn't ending.", M - 4, 800, F(900, 120), T.isnt2 - 0.05, t, INK);
      rise('Not yet.', M - 4, 960, F(900, 120), T.not - 0.05, t, SIG);
      rule(M, 1020, 1080 - 2 * M, T.not + 0.2, t);
      rise('Sources: HHS telehealth.hhs.gov · AARP', M, 1080, F(500, 30), T.not + 0.3, t, G2);
      logo(M, 1160, 520, T.not + 0.4, t);
    }
    c.restore();
    captions(t);
  }
  window.render = scene; window.DUR = DUR;
  const EV = [];
  [S1, S2, S3, S4].forEach((t) => EV.push({ t, type: 'cut' }));
  EV.push({ t: T.isnt - 0.05, type: 'knife' }, { t: T.isnt + 0.1, type: 'hit' }, { t: T.video, type: 'tick' }, { t: T.own, type: 'tick' }, { t: T.no, type: 'tick' },
    { t: T.through, type: 'whoosh' }, { t: T.y27, type: 'hit' }, { t: T.still, type: 'tick' }, { t: T.home - 0.05, type: 'hit' }, { t: T.not - 0.05, type: 'hit' }, { t: T.not + 0.4, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t);
  SW.setCaps(makeCaps(window.WORDS, { fix: { 'sign': 'signed', 'Audio': '', '-only': 'Audio-only', 'follow': '', '-up': 'follow-up' }, max: 26 }));
  window.TEXTS = (t) => [];
})();
