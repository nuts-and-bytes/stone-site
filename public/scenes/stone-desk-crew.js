// stone-desk-crew: stone pins a rough idea on the desk easel, terracotta AI helper thinks and ships it.
// Load after stick.js. Use as <stick-scene scene="stone-desk-crew" play="view"></stick-scene>.
(function () {
  const SC = (window.SCENES = window.SCENES || {});
  const R = window.RIG;
  const {
    C, E, P, mix, legs, walkSeg, fig, inkFill, rr, ln, text, seg,
    breathe, pulse, lp, sparks, tickBadge, bubble, words, plane
  } = R;

  // World layout: ground y = 0, up is negative, centre x = 0, width 460
  const BOARD = { x: -64, y: -146, w: 128, h: 98 };
  const HUMAN_HOME = -164, HUMAN_AT = -102;
  const BOT_HOME = 160, BOT_AT = 98;

  const REST = P({ hF: [12, -56], hB: [-4, -52] });
  const THINK = P({ hF: [10, -96], head: [7, -116], hB: [-4, -52] });
  const CHEER = P({ hF: [16, -130], hB: [-10, -126], head: [3, -118] });

  function drawEasel(g, pinK, buildK, doneK, leverK) {
    // Easel wooden legs
    ln(g, BOARD.x + 22, BOARD.y + BOARD.h, BOARD.x + 12, 0, 2.2, C.ink);
    ln(g, BOARD.x + BOARD.w - 22, BOARD.y + BOARD.h, BOARD.x + BOARD.w - 12, 0, 2.2, C.ink);
    ln(g, BOARD.x + 16, -24, BOARD.x + BOARD.w - 16, -24, 1.5, C.faint);

    // Side build lever on right edge of board
    const lx = BOARD.x + BOARD.w;
    const ly = BOARD.y + 52;
    const ang = -0.65 + leverK * 1.25;
    const tipX = lx + Math.cos(ang) * 20;
    const tipY = ly + Math.sin(ang) * 20;
    ln(g, lx, ly, tipX, tipY, 2.4, C.ink);
    g.beginPath();
    g.arc(tipX, tipY, 4.2, 0, Math.PI * 2);
    inkFill(g, '#C2410C', 1.6, C.ink);

    // Board frame (warm paper)
    rr(g, BOARD.x, BOARD.y, BOARD.w, BOARD.h, 6);
    inkFill(g, '#FAF7F2', 1.8, C.ink);

    // Top bar
    ln(g, BOARD.x + 10, BOARD.y + 22, BOARD.x + BOARD.w - 10, BOARD.y + 22, 1.1, C.faint);
    text(g, 'stone · desk', BOARD.x + BOARD.w / 2, BOARD.y + 14, 8.5, '#78716C');

    // Rough idea sticky note pinned by stone
    if (pinK > 0.01) {
      const s = E.back(pinK);
      const nw = 44 * s, nh = 34 * s;
      const nx = BOARD.x + 16 + (44 - nw) / 2;
      const ny = BOARD.y + 34 + (34 - nh) / 2;
      rr(g, nx, ny, nw, nh, 3);
      inkFill(g, '#FDE8D8', 1.4, C.ink);
      if (s > 0.7) {
        text(g, 'idea', nx + nw / 2, ny + 19, 8.5, '#9A3412');
      }
    }

    // Finished shipped mini-page built by AI helper
    if (buildK > 0.01) {
      const s = E.back(buildK);
      const pw = 50 * s, ph = 54 * s;
      const px = BOARD.x + 68 + (50 - pw) / 2;
      const py = BOARD.y + 32 + (54 - ph) / 2;
      rr(g, px, py, pw, ph, 4);
      inkFill(g, '#FFFFFF', 1.5, C.ink);
      if (s > 0.75) {
        words(g, px + 8, py + 14, pw - 16, 4, '#A8A29E', 1.4);
      }
    }

    // Completion badge
    if (doneK > 0.01) {
      tickBadge(g, BOARD.x + BOARD.w - 10, BOARD.y + 10, doneK, 9.5, '#C2410C', '#FAF7F2');
    }
  }

  SC['stone-desk-crew'] = {
    dur: 6.8,
    width: 460,
    label: '石头在书桌画板上贴出一张灵感便签，陶土色 AI 小助手思考片刻后拉动拉杆，把它打磨成完整作品页并一起庆祝。',
    draw(g, S) {
      const T = S.on ? S.u * this.dur : -1;
      const t = S.t;

      // Human (stone) state
      let hx = HUMAN_HOME;
      let hGait = { ph: 0, amp: 0, stride: 1 };
      let hPose = breathe(REST, t);

      // AI bot helper state
      let bx = BOT_HOME;
      let bGait = { ph: 0, amp: 0, stride: 1 };
      let bPose = breathe(REST, t + 1.1);
      let botGlow = 0.15;
      let botHappy = false;
      const botBlink = pulse(t, 4.4, 1.3, 0.14) > 0.5;

      let pinK = 0, buildK = 0, doneK = 0, leverK = 0;
      let thinkBub = 0, shipBub = 0, sparkK = 0, planeK = 0;

      if (T < 0) {
        // Gentle idle life
        hPose = mix(hPose, THINK, pulse(t, 6.2, 2.2, 2.0));
        bPose = mix(bPose, THINK, pulse(t, 7.1, 4.0, 1.8));
      } else {
        const fade = 1 - seg(T, this.dur - 0.55, this.dur);

        // 1) Human walks to easel (0.0-0.7s), pins note (0.7-1.4s), steps back (1.4-2.1s)
        if (T < 1.4) {
          const ws = walkSeg(T, 0.0, 0.7, HUMAN_HOME, HUMAN_AT);
          hx = ws.x;
          hGait = ws;
        } else if (T < 2.2) {
          const ws = walkSeg(T, 1.4, 2.1, HUMAN_AT, HUMAN_HOME);
          hx = ws.x;
          hGait = { ph: -ws.ph, amp: ws.amp, stride: ws.stride };
        }
        const hReach = E.soft(seg(T, 0.65, 1.0)) * (1 - E.soft(seg(T, 1.25, 1.5)));
        hPose = mix(hPose, P({ hF: lp([BOARD.x + 28, BOARD.y + 52], hx, 0, 1), hB: [-4, -52], head: [9, -114], chest: [3, -90] }), hReach);

        pinK = seg(T, 0.95, 1.35) * fade;

        // 2) Bot notices & holds a thoughtful beat (1.5-2.3s), walks to lever (2.2-2.9s), pulls lever (2.9-3.9s), steps back (4.9-5.6s)
        const bThink = E.soft(seg(T, 1.4, 1.75)) * (1 - E.soft(seg(T, 2.15, 2.4)));
        bPose = mix(bPose, THINK, bThink);
        thinkBub = seg(T, 1.5, 1.75) * (1 - seg(T, 2.25, 2.45));
        botGlow = 0.15 + 0.85 * E.soft(seg(T, 1.5, 2.0)) * (1 - E.soft(seg(T, 4.9, 5.4)));

        if (T >= 2.2 && T < 4.9) {
          const ws = walkSeg(T, 2.2, 2.9, BOT_HOME, BOT_AT);
          bx = ws.x;
          bGait = ws;
        } else if (T >= 4.9) {
          const ws = walkSeg(T, 4.9, 5.65, BOT_AT, BOT_HOME);
          bx = ws.x;
          bGait = { ph: -ws.ph, amp: ws.amp, stride: ws.stride };
        }

        const bPull = E.soft(seg(T, 2.9, 3.25)) * (1 - E.soft(seg(T, 3.85, 4.2)));
        leverK = E.soft(seg(T, 3.2, 3.65)) * (1 - E.soft(seg(T, 5.4, 5.9)));
        const leverTipY = BOARD.y + 52 + Math.sin(-0.65 + leverK * 1.25) * 20;
        const leverTipX = BOARD.x + BOARD.w + Math.cos(-0.65 + leverK * 1.25) * 20;
        bPose = mix(bPose, P({ hF: lp([leverTipX, leverTipY], bx, 0, -1), hB: [-4, -52], head: [8, -114], chest: [3, -90] }), bPull);

        // 3) Result materializes & paper plane ships!
        buildK = seg(T, 3.45, 4.0) * fade;
        doneK = seg(T, 4.0, 4.45) * fade;
        sparkK = seg(T, 4.05, 4.7);
        planeK = seg(T, 4.2, 5.5);

        // 4) Both celebrate briefly (4.2-5.4s)
        const cheer = E.back(seg(T, 4.25, 4.6)) * (1 - E.soft(seg(T, 5.25, 5.65)));
        hPose = mix(hPose, CHEER, cheer);
        botHappy = T >= 4.1 && T <= 5.8;
        shipBub = seg(T, 4.35, 4.6) * (1 - seg(T, 5.5, 5.8));
      }

      hPose = legs(hPose, hGait.ph, hGait.amp, { arms: false, stride: hGait.stride || 1 });
      bPose = legs(bPose, bGait.ph, bGait.amp, { arms: false, stride: bGait.stride || 1 });

      // Draw order: props -> figures -> flying plane & bubbles -> sparks
      drawEasel(g, pinK, buildK, doneK, leverK);

      fig(g, hPose, hx, 0, { sx: 1, ink: '#1C1917', wave: S.wave, wt: S.wt });
      text(g, 'stone', hx, 16, 8.5, '#78716C');

      fig(g, bPose, bx, 0, {
        sx: -1,
        ink: '#C2410C',
        far: '#E5B299',
        bot: { col: '#C2410C', dark: '#9A3412', glow: botGlow, blink: botBlink, happy: botHappy },
      });
      text(g, 'ai', bx, 16, 8.5, '#9A3412');

      if (planeK > 0.01 && planeK < 0.99) {
        plane(g, [BOARD.x + BOARD.w - 14, BOARD.y + 34], [HUMAN_HOME + 16, -138], planeK, 38, 1);
      }
      if (thinkBub > 0.01) {
        bubble(g, bx - 16, -134, 'hmm…', thinkBub, { tail: 12, fill: '#FAF7F2' });
      }
      if (shipBub > 0.01) {
        bubble(g, hx + 16, -142, 'shipped!', shipBub, { tail: -12, fill: '#FAF7F2' });
      }
      if (sparkK > 0.01 && sparkK < 0.99) {
        sparks(g, BOARD.x + BOARD.w / 2, BOARD.y - 8, sparkK, 16, 6, '#C2410C');
      }
    },
  };
})();
