(() => {
  "use strict";

  /* =========================================================
     1. إعداد Firebase Realtime Database
  ========================================================= */
  const firebaseConfig = {
    apiKey: "AIzaSyBz20MLbmsCYPJRBRMDImTZVohtomTLHe8",
    authDomain: "anime-card-legends.firebaseapp.com",
    databaseURL: "https://anime-card-legends-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "anime-card-legends",
    storageBucket: "anime-card-legends.firebasestorage.app",
    messagingSenderId: "77329236652",
    appId: "1:77329236652:web:d7ec1e25db344c08995509",
    measurementId: "G-9YFENM7S4Y"
  };

  let db = null;
  try {
    if (window.firebase && !firebase.apps.length) firebase.initializeApp(firebaseConfig);
    if (window.firebase) db = firebase.database();
  } catch (err) {
    console.warn("Firebase offline fallback:", err);
  }
  let serverTimeOffset = 0;
  const getServerNow = () => Date.now() + serverTimeOffset;
  const getServerTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || getServerNow());
  if (db) {
    db.ref(".info/serverTimeOffset").on("value", (s) => {
      serverTimeOffset = Number(s.val() || 0);
    });
  }

  /* =========================================================
     2. تنسيقات الواجهة الموحّدة والخفيفة
  ========================================================= */
  (function injectUnifiedLiteStyles() {
    if (document.getElementById("monarchUnifiedCss")) return;
    const st = document.createElement("style");
    st.id = "monarchUnifiedCss";
    st.textContent = `
      * { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
      .panel-card { overflow: hidden; max-width: 100%; }
      .inv-card, .codex-card, .pack-card, .mythic-pack-card { contain: layout style; }
      .inv-card img, .codex-card-img, .pop-card img, #triviaMediaBox img, .shadow-img, .mpro-img { background-color: #0f172a; }

      .cards-board-6 { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; overflow: hidden; padding: 2px; }
      .duel-slot { width: 100% !important; min-width: 0 !important; max-width: 100% !important; aspect-ratio: 3 / 4.1 !important; will-change: transform; position: relative; z-index: 1; }
      .duel-slot.moving-card { z-index: 10; filter: drop-shadow(0 0 8px rgba(245,197,66,0.5)); }
      .duel-card-inner { width: 100% !important; height: 100% !important; }

      .pop-bet-panel { background: rgba(7,9,18,0.65); border: 1px solid var(--border-soft); border-radius: 14px; padding: 12px; margin-bottom: 12px; text-align: center; }
      .pop-bets-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px; }
      .pop-bet-btn { background: linear-gradient(145deg, #1b2444, #10162c); border: 1.5px solid rgba(245,197,66,0.4); color: #fff; padding: 10px 6px; border-radius: 12px; font-weight: 800; font-size: 0.84rem; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 3px; }
      .pop-bet-btn small { font-size: 0.68rem; color: var(--text-muted); font-weight: 600; }
      .pop-hud-bar { display: flex; justify-content: space-between; align-items: center; gap: 6px; background: var(--bg-card-2); padding: 8px 11px; border-radius: 11px; margin-bottom: 8px; font-size: 0.8rem; border: 1px solid rgba(245,197,66,0.28); }
      .pop-timer-wrap { grid-column: 1 / -1; margin-bottom: 10px; }
      .pop-timer-head { display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; margin-bottom: 4px; color: var(--gold); }
      .pop-timer-head.danger { color: #fb7185; }
      .pop-timer-track { width: 100%; height: 8px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; }
      .pop-timer-fill { height: 100%; width: 100%; background: linear-gradient(90deg, #22c55e, #f5c542); transition: width 0.1s linear; }
      .pop-timer-fill.danger { background: linear-gradient(90deg, #f43f5e, #ef4444); }
      .pop-card { position: relative; transition: transform 0.2s ease, border-color 0.2s ease; }
      .pop-card.win-hl { border-color: #22c55e; box-shadow: 0 0 16px rgba(34,197,94,0.35); }
      .pop-card.lose-hl { border-color: #ef4444; box-shadow: 0 0 16px rgba(239,68,68,0.35); }
      .pop-fav-badge { position: absolute; top: 8px; inset-inline: 8px; background: rgba(7,9,18,0.92); border: 1px solid var(--gold); color: var(--gold); padding: 5px 8px; border-radius: 999px; font-weight: 900; font-size: 0.84rem; }
      .pop-decision-box { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
      .btn-cashout { background: linear-gradient(135deg, #22c55e, #15803d); color: #fff; border: none; border-radius: 12px; padding: 11px 10px; font-weight: 800; font-size: 0.82rem; cursor: pointer; }
      .btn-double { background: linear-gradient(135deg, #f43f5e, #f59e0b); color: #fff; border: none; border-radius: 12px; padding: 11px 10px; font-weight: 800; font-size: 0.82rem; cursor: pointer; }

      .clue-card-box { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 10px; text-align: center; }
      .clue-emblem { width: 64px; height: 64px; border-radius: 18px; background: rgba(245,197,66,0.14); border: 2px solid var(--gold); display: flex; align-items: center; justify-content: center; font-size: 2rem; }
      .clue-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 4px; }
      .clue-tag { background: rgba(255,255,255,0.07); border: 1px solid rgba(245,197,66,0.35); color: var(--gold); padding: 4px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 700; }
      .shadow-stage { position: relative; width: 210px; height: 240px; margin: 8px auto 12px; border-radius: 18px; overflow: hidden; border: 2px solid rgba(168,85,247,0.65); background: radial-gradient(circle at center, #334155 0%, #0f172a 78%); box-shadow: inset 0 0 24px rgba(2,6,23,0.45), 0 8px 24px rgba(15,23,42,0.55); display: flex; align-items: center; justify-content: center; }
      .shadow-img { width: 100%; height: 100%; object-fit: cover; object-position: top center; transition: filter 0.35s ease, transform 0.3s ease, opacity 0.2s ease; }
      .shadow-img.masked { background: transparent; animation: none !important; object-fit: cover !important; object-position: top center !important; filter: grayscale(1) contrast(1.35) brightness(0.075) !important; -webkit-filter: grayscale(1) contrast(1.35) brightness(0.075) !important; pointer-events: none; user-select: none; }
      .shadow-img.zoomed { background-color: #0f172a; transform: scale(2.35); object-position: 50% 25%; }

      #outgoingChallengeBanner {
        position: fixed; top: 64px; left: 50%; transform: translateX(-50%);
        z-index: 9992; max-width: calc(100vw - 24px); width: max-content; min-width: 250px;
        background: linear-gradient(135deg, rgba(15,23,42,0.97), rgba(30,41,59,0.97));
        border: 1.5px solid rgba(245,197,66,0.75); border-radius: 14px;
        padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px;
        color: #f8fafc; font-size: 0.78rem; font-weight: 800; box-shadow: 0 10px 26px rgba(0,0,0,0.55);
      }
      #outgoingChallengeBanner.hidden { display: none !important; }
      #outgoingChallengeBanner .och-cancel-btn {
        border: none; border-radius: 8px; padding: 5px 10px; font-weight: 800; font-size: 0.73rem;
        background: rgba(239,68,68,0.22); border: 1px solid rgba(239,68,68,0.55); color: #fca5a5; cursor: pointer; flex-shrink: 0;
      }
      .monarch-notif-row {
        margin-top: 10px; padding: 10px 12px; border-radius: 12px;
        background: rgba(245,197,66,0.08); border: 1px solid rgba(245,197,66,0.3);
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .codex-load-more { grid-column: 1 / -1; text-align: center; padding: 8px 0; }

      .mythic-pack-card { position: relative; overflow: hidden; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; background: linear-gradient(145deg, #0f172a, #1e293b); }
      .pack-ssr { border: 2px solid #f59e0b; box-shadow: 0 0 16px rgba(245,158,11,0.32); }
      .pack-ur  { border: 2px solid #ef4444; box-shadow: 0 0 18px rgba(239,68,68,0.4); }
      .pack-sp  { border: 2px solid #a855f7; box-shadow: 0 0 22px rgba(168,85,247,0.55); }
      .mythic-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 800; color: #fff; }
      .pack-ssr .mythic-badge { background: linear-gradient(90deg, #d97706, #f59e0b); }
      .pack-ur  .mythic-badge { background: linear-gradient(90deg, #dc2626, #f97316); }
      .pack-sp  .mythic-badge { background: linear-gradient(90deg, #7e22ce, #ec4899); }
      #mythicOpenOverlay { position: fixed; inset: 0; z-index: 99999; background: rgba(2,6,23,0.94); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 18px; text-align: center; }
      @keyframes packShake { 0%,100%{transform:rotate(0) scale(1)} 25%{transform:rotate(-7deg) scale(1.07)} 50%{transform:rotate(7deg) scale(1.12)} 75%{transform:rotate(-4deg) scale(1.07)} }
      @keyframes epicPopIn { 0%{opacity:0;transform:scale(0.65) translateY(20px)} 70%{opacity:1;transform:scale(1.04) translateY(-3px)} 100%{opacity:1;transform:scale(1) translateY(0)} }
      .pack-shaking { animation: packShake 0.35s infinite; font-size: 64px; }
      .mythic-reveal-card { animation: epicPopIn 0.45s cubic-bezier(0.22,1.15,0.36,1) forwards; max-width: 315px; width: 100%; background: #0f172a; border-radius: 18px; padding: 18px; }

      .mpro-overlay { position: fixed; inset: 0; z-index: 10020; background: rgba(2,6,23,0.92); display: flex; align-items: center; justify-content: center; padding: 14px; }
      .mpro-box { width: 100%; max-width: 440px; max-height: 84vh; display: flex; flex-direction: column; background: #0f172a; border: 1px solid rgba(56,189,248,0.42); border-radius: 18px; padding: 16px; color: #f8fafc; overflow: hidden; }
      .mpro-head { flex-shrink: 0; display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; background: #0f172a; position: relative; z-index: 3; }
      .mpro-close { background: none; border: none; color: #94a3b8; font-size: 1.2rem; cursor: pointer; padding: 4px 8px; }
      .mpro-tabs { flex-shrink: 0; display: flex; gap: 6px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 8px; background: #0f172a; position: relative; z-index: 3; }
      .mpro-scroll { min-height: 0; overflow-y: auto; flex: 1; padding-inline-end: 2px; position: relative; z-index: 1; }
      .mpro-tab { padding: 7px 11px; border-radius: 10px; border: 1px solid #334155; background: #1e293b; color: #cbd5e1; font-weight: 800; font-size: 0.76rem; white-space: nowrap; cursor: pointer; flex-shrink: 0; }
      .mpro-tab.active { border-color: #f59e0b; background: rgba(245,158,11,0.22); color: #fde047; }
      .mpro-card { background: #1e293b; border: 1px solid rgba(148,163,184,0.22); border-radius: 12px; padding: 10px; margin-bottom: 8px; }
      .mpro-bar-track { width: 100%; height: 7px; background: #020617; border-radius: 999px; overflow: hidden; margin-top: 6px; }
      .mpro-bar-fill { height: 100%; background: linear-gradient(90deg, #38bdf8, #f59e0b); border-radius: 999px; }
      .mpro-btn { padding: 7px 12px; border-radius: 9px; border: none; background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; font-weight: 800; font-size: 0.78rem; cursor: pointer; }
      .mpro-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .mpro-fab { position: fixed; bottom: 78px; inset-inline-end: 10px; z-index: 9980; width: 42px; height: 42px; border-radius: 50%; border: 2px solid #f59e0b; background: linear-gradient(135deg, #1e293b, #0f172a); color: #fde047; font-size: 1.1rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(0,0,0,0.55); cursor: pointer; opacity: 0.94; }
      .mpro-fab-dot { position: absolute; top: -2px; right: -2px; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 999px; background: #ef4444; color: #fff; font-size: 0.65rem; font-weight: 900; display: flex; align-items: center; justify-content: center; }

      /* شريط الأدوات، رتبة S، المفضلة، البيع الجماعي، والتحديد */
      .inv-tools-bar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin: 8px 0; }
      .inv-sort-select { flex: 1; min-width: 135px; padding: 7px 10px; border-radius: 10px; background: #0f172a; border: 1px solid rgba(148,163,184,0.35); color: #f8fafc; font-size: 0.78rem; font-weight: 700; }
      .inv-recycle-btn { padding: 7px 11px; border-radius: 10px; border: 1px solid rgba(56,189,248,0.45); background: rgba(56,189,248,0.14); color: #7dd3fc; font-size: 0.76rem; font-weight: 800; cursor: pointer; white-space: nowrap; }
      .inv-card { position: relative; }
      .inv-card.bulk-selected { outline: 2.5px solid #22c55e; box-shadow: 0 0 14px rgba(34,197,94,0.45); transform: scale(0.97); }
      .inv-fav-star { position: absolute; bottom: 26px; inset-inline-start: 6px; z-index: 4; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; background: rgba(2,6,23,0.85); border: 1px solid rgba(251,191,36,0.65); color: #fde047; cursor: pointer; }
      .inv-bulk-check { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 5; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1rem; background: rgba(2,6,23,0.88); border: 2px solid #94a3b8; color: #fff; pointer-events: none; }
      .inv-card.bulk-selected .inv-bulk-check { background: #22c55e; border-color: #fff; }
      .inv-bulk-actionbar { position: sticky; bottom: 72px; z-index: 40; margin: 8px 0 6px; padding: 10px 12px; border-radius: 14px; background: linear-gradient(135deg,#0f172a,#1e293b); border: 1.5px solid rgba(34,197,94,0.65); box-shadow: 0 10px 26px rgba(0,0,0,0.65); display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .r-S, .card-rarity-pill.r-S { background: linear-gradient(135deg, #06b6d4, #0284c7) !important; color: #fff !important; border-color: rgba(34,211,238,0.65) !important; }
      .codex-card.tier-S { border-color: rgba(6,182,212,0.6) !important; }
      .copy-count-badge { position: absolute; bottom: 26px; inset-inline-end: 6px; padding: 2px 6px; border-radius: 999px; background: rgba(2,6,23,0.85); border: 1px solid rgba(251,191,36,0.55); color: #fde047; font-size: 0.66rem; font-weight: 900; }
      .pity-shop-box { grid-column: 1 / -1; background: linear-gradient(145deg, #0f172a, #172554); border: 1px solid rgba(56,189,248,0.38); border-radius: 14px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px; }
      .hud-avatar-mini { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; border: 1.5px solid #f59e0b; vertical-align: middle; margin-inline-end: 4px; }
      .hud-rank-badge { font-size: 0.72rem; margin-inline-end: 3px; }

      .monarch-dark-world-btn {
        background: linear-gradient(135deg, #05070e 0%, #111827 55%, #1e1b4b 100%) !important;
        border: 1.5px solid rgba(168,85,247,0.75) !important;
        color: #f8fafc !important;
        box-shadow: 0 6px 20px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.12) !important;
      }
      .monarch-dark-world-btn:hover { filter: brightness(1.12); }

      .tab-view { padding-bottom: 96px !important; }
      #toastBanner {
        top: 68px !important; z-index: 999999 !important; max-width: calc(100vw - 24px);
        direction: rtl; unicode-bidi: plaintext;
        touch-action: pan-y !important; user-select: none !important; -webkit-user-select: none !important;
        cursor: grab !important; transition: translate 0.22s ease, opacity 0.22s ease, transform 0.22s ease !important;
        will-change: translate, opacity;
      }
      #toastBanner:not(.show) { opacity: 0 !important; pointer-events: none !important; }
      #monarchLivePushBanner {
        position: fixed; top: 10px; left: 50%; transform: translateX(-50%);
        width: calc(100vw - 20px); max-width: 420px; z-index: 999995;
        background: linear-gradient(135deg, rgba(15,23,42,0.97), rgba(30,41,59,0.97));
        border: 1.5px solid rgba(245,158,11,0.75); border-radius: 16px;
        padding: 10px 12px; color: #f8fafc; box-shadow: 0 14px 34px rgba(0,0,0,0.65);
        display: flex; align-items: center; gap: 10px; animation: epicPopIn 0.28s ease-out;
      }
      #monarchLivePushBanner .mpush-thumb { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; object-position: top center; border: 1.5px solid #f59e0b; flex-shrink: 0; }
      #monarchLivePushBanner .mpush-meta { flex: 1; min-width: 0; }
      #monarchLivePushBanner .mpush-title { font-size: 0.78rem; font-weight: 900; color: #fde047; margin-bottom: 2px; }
      #monarchLivePushBanner .mpush-body { font-size: 0.74rem; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #monarchLivePushBanner .mpush-act { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .hud-avatar-only { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; object-position: top center; border: 2px solid #f59e0b; display: block; flex-shrink: 0; box-shadow: 0 0 8px rgba(245,158,11,0.35); }
      .hud-avatar-fallback { width: 32px; height: 32px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #1e293b; border: 2px solid #f59e0b; color: #fde047; font-size: 0.95rem; flex-shrink: 0; }
      .inv-card-name, .codex-card-body h4, .codex-card-body .anime-sub, .card-bottom-label, .album-title-ltr { direction: ltr; unicode-bidi: isolate; }
      .ltr-num { direction: ltr; unicode-bidi: isolate; display: inline-block; }
      .monarch-hud-fixed {
        display: flex !important; flex-wrap: nowrap !important; align-items: center !important;
        justify-content: space-between !important; gap: 5px !important;
        width: 100% !important; max-width: 100vw !important; box-sizing: border-box !important;
        padding: 6px 8px !important; overflow: visible !important;
      }
      .monarch-hud-fixed .monarch-hud-stats {
        display: flex !important; flex-wrap: nowrap !important; align-items: center !important;
        gap: 4px !important; min-width: 0 !important; flex: 1 1 auto !important; justify-content: center !important;
      }
      .monarch-hud-fixed .monarch-hud-actions { display: flex !important; align-items: center !important; gap: 4px !important; flex-shrink: 0 !important; }
      .monarch-hud-fixed #btnSettings, .monarch-hud-fixed #btnAudioToggle { flex-shrink: 0 !important; position: relative !important; z-index: 4 !important; }
      .monarch-hud-fixed #btnProfileHud { flex-shrink: 0 !important; display: inline-flex !important; align-items: center !important; gap: 4px !important; padding: 3px 7px 3px 3px !important; border-radius: 999px !important; }
      .monarch-hud-fixed #hudPlayerName { display: inline-flex !important; align-items: center !important; justify-content: center !important; flex-shrink: 0 !important; width: auto !important; max-width: none !important; overflow: visible !important; }
      @media (max-width: 440px) {
        .monarch-hud-fixed { gap: 3px !important; padding: 5px 6px !important; }
        .monarch-hud-fixed > * { font-size: 0.72rem !important; min-width: 0; }
        .monarch-hud-fixed .monarch-hud-stats > * { padding: 3px 6px !important; font-size: 0.71rem !important; white-space: nowrap !important; }
        .hud-avatar-only, .hud-avatar-fallback { width: 28px; height: 28px; }
        .monarch-hud-fixed #btnSettings, .monarch-hud-fixed #btnAudioToggle { min-width: 30px !important; min-height: 30px !important; padding: 4px 6px !important; }
      }
      @media (max-width: 345px) { .monarch-hud-fixed { flex-wrap: wrap !important; } }
      .monarch-hide-in-settings { display: none !important; }
      .album-char-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 2px; }
      .album-char-card { position: relative; border-radius: 12px; overflow: hidden; background: #1e293b; border: 1.5px solid #334155; display: flex; flex-direction: column; }
      .album-char-card.owned { border-color: #22c55e; box-shadow: 0 2px 10px rgba(34,197,94,0.18); }
      .album-char-thumb { position: relative; width: 100%; aspect-ratio: 3 / 4; background: #0f172a; overflow: hidden; }
      .album-char-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
      .album-char-badge { position: absolute; top: 6px; inset-inline-start: 6px; padding: 2px 7px; border-radius: 999px; font-size: 0.66rem; font-weight: 900; color: #fff; background: rgba(2,6,23,0.85); border: 1px solid rgba(255,255,255,0.2); }
      .album-char-state { position: absolute; top: 6px; inset-inline-end: 6px; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; background: rgba(2,6,23,0.85); }
      .album-char-name { padding: 7px 6px; font-size: 0.74rem; font-weight: 800; color: #f8fafc; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; direction: ltr; }
      .lb-player-row { cursor: pointer; transition: border-color 0.16s ease, transform 0.14s ease, background 0.16s ease; }
      .lb-player-row:hover { border-color: rgba(245,197,66,0.55) !important; background: rgba(30,41,59,0.72) !important; }
      .lb-online-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-inline-end: 5px; vertical-align: middle; }
      .lb-online-dot.on { background: #22c55e; box-shadow: 0 0 6px #22c55e; }
      .lb-online-dot.off { background: #64748b; }
      .shop-subtabs-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 0 0 12px 0; }
      .shop-subtab-btn { padding: 9px 6px; border-radius: 11px; border: 1px solid #334155; background: #0f172a; color: #cbd5e1; font-weight: 800; font-size: 0.76rem; cursor: pointer; text-align: center; transition: all 0.18s ease; }
      .shop-subtab-btn.active { border-color: #f59e0b; background: rgba(245,158,11,0.2); color: #fde047; }
      .empty-state-card { text-align: center; padding: 20px 14px; border-radius: 12px; border: 1px dashed rgba(148,163,184,0.3); background: rgba(15,23,42,0.55); color: #94a3b8; font-size: 0.82rem; line-height: 1.55; }
    `;
    document.head.appendChild(st);
  })();

  /* =========================================================
     3. الثوابت والتصنيف القتالي الموحّد (شامل الرتبة S + الأساطير)
  ========================================================= */
  const DAY_MS = 24 * 60 * 60 * 1000;
  const LIMITED_CAPS = { SP: 1, UR: 3, SSR: 10 };
  const INACTIVITY_DAYS = { SP: 7, UR: 14, SSR: 21 };
  const RANK_POWER = { N: 1, C: 2, R: 3, S: 4, SR: 5, SSR: 7, UR: 9, SP: 12 };
  const RARITY_COLORS = {
    SP: "#ec4899", UR: "#ef4444", SSR: "#f59e0b",
    SR: "#a855f7", S: "#06b6d4", R: "#3b82f6", C: "#22c55e", N: "#94a3b8"
  };
  const REFUSE_PENALTY = { SSR: 100, UR: 500, SP: 1000 };
  const DUP_GOLD_REWARD = { N: 15, C: 25, R: 45, S: 60, SR: 80, SSR: 220, UR: 450, SP: 1200 };
  const RECYCLE_DUST_VALUE = { N: 3, C: 6, R: 12, S: 18, SR: 26, SSR: 70, UR: 160, SP: 450 };
  const DUST_PACK_COST = 1000;
  const SHARDS_PER_CARD = 150;
  const OFFLINE_CLAIMS_KEY = "monarch_offline_rare_claims_v1";
  const BULK_GEM_PRICES = { SSR: 250, UR: 750 };
  const SSR_CAPPED_PACKS = new Set(["pack_N", "pack_C", "pack_R", "pack_S", "pack_SR"]);

  const TROPHY_RANKS = [
    { id: "bronze_3", min: 0, icon: "🥉", rewardGems: 0 },
    { id: "bronze_2", min: 150, icon: "🥉", rewardGems: 10 },
    { id: "bronze_1", min: 300, icon: "🥉", rewardGems: 15 },
    { id: "silver_3", min: 500, icon: "🥈", rewardGems: 25 },
    { id: "silver_2", min: 750, icon: "🥈", rewardGems: 35 },
    { id: "silver_1", min: 1050, icon: "🥈", rewardGems: 50 },
    { id: "gold_3", min: 1400, icon: "🥇", rewardGems: 75 },
    { id: "gold_2", min: 1800, icon: "🥇", rewardGems: 100 },
    { id: "gold_1", min: 2300, icon: "🥇", rewardGems: 140 },
    { id: "platinum_3", min: 2900, icon: "💠", rewardGems: 180 },
    { id: "platinum_2", min: 3600, icon: "💠", rewardGems: 240 },
    { id: "platinum_1", min: 4400, icon: "💠", rewardGems: 320 },
    { id: "diamond_3", min: 5300, icon: "💎", rewardGems: 420 },
    { id: "diamond_2", min: 6300, icon: "💎", rewardGems: 550 },
    { id: "diamond_1", min: 7500, icon: "💎", rewardGems: 750 },
    { id: "monarch_3", min: 9000, icon: "👑", rewardGems: 1000 },
    { id: "monarch_2", min: 11000, icon: "👑", rewardGems: 1500 },
    { id: "monarch_1", min: 14000, icon: "👑", rewardGems: 2500 }
  ];

  const SHOP_PACKS = [
    { id: "pack_N", rarity: "N", gold: 60, gem: 0, rates: { N: 60, C: 26, R: 10, S: 3, SR: 0.9, SSR: 0.1 } },
    { id: "pack_C", rarity: "C", gold: 140, gem: 0, rates: { N: 25, C: 44, R: 20, S: 7, SR: 3.5, SSR: 0.5 } },
    { id: "pack_R", rarity: "R", gold: 320, gem: 0, rates: { C: 22, R: 45, S: 19, SR: 11, SSR: 2.6, UR: 0.4 } },
    { id: "pack_S", rarity: "S", gold: 520, gem: 2, rates: { R: 24, S: 46, SR: 22, SSR: 7, UR: 1 } },
    { id: "pack_SR", rarity: "SR", gold: 780, gem: 3, rates: { R: 15, S: 25, SR: 47, SSR: 11, UR: 2 } },
    { id: "pack_SSR", rarity: "SSR", gold: 1800, gem: 7, rates: { S: 16, SR: 46, SSR: 32, UR: 6 } },
    { id: "pack_UR", rarity: "UR", gold: 4500, gem: 14, rates: { SR: 28, SSR: 50, UR: 22 } },
    { id: "pack_SP", rarity: "SP", gold: 0, gem: 25, rates: { SR: 16, SSR: 50, UR: 33.9, SP: 0.1 } }
  ];

  const MYTHIC_PACKS = [
    { id: "mythic_ssr", rarity: "SSR", gems: 1500, goldReward: 15000, cls: "pack-ssr" },
    { id: "mythic_ur", rarity: "UR", gems: 3500, goldReward: 50000, cls: "pack-ur" },
    { id: "mythic_sp", rarity: "SP", gems: 5000, goldReward: 100000, cls: "pack-sp" }
  ];

  const RULE_STOP_TOKENS = new Set([
    "son", "monkey", "uzumaki", "uchiha", "hatake", "haruno", "hyuga", "nara",
    "kamado", "agatsuma", "hashibira", "tomioka", "kocho", "rengoku", "uzui",
    "tokito", "kanroji", "iguro", "shinazugawa", "himejima", "tsugikuni",
    "yeager", "jaeger", "ackerman", "armin", "reiner", "zeke", "kurosaki",
    "kuchiki", "zaraki", "aizen", "hitsugaya", "ishida", "kyoraku", "yamamoto",
    "urahara", "yhwach", "shihouin", "orihime", "roronoa", "vinsmoke", "trafalgar",
    "charlotte", "donquixote", "portgas", "gol", "edward", "marshal", "shanks",
    "gojo", "gojou", "ryomen", "itadori", "fushiguro", "kugisaki", "okkotsu",
    "zenin", "geto", "getou", "freecss", "zoldyck", "morow", "lucilfer",
    "midoriya", "bakugo", "todoroki", "yagi", "shigaraki", "joestar", "brando",
    "kujo", "higashikata", "giovanna", "kira", "sung", "jin", "elric", "mustang",
    "forg", "forger", "briefs", "yagami", "lamperouge", "el", "d", "von", "van", "la", "le", "de", "no"
  ]);

  function normRuleTxt(s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`".,:;!?()[\]{}]/g, " ").replace(/[-–—/]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function normRuleCompact(s) {
    return normRuleTxt(s).replace(/\s+/g, "");
  }

  // القاعدة الموحدة للأساطير (دمج جميع التحديثات في جدول واحد نظيف بدون تكرار)
  const STRICT_LEGENDS_RULES = [
    // Dragon Ball
    { names: ["son goku", "goku", "gokuu son", "kakarot"], anime: /dragon ball/i, rarity: "SP" },
    { names: ["vegeta", "prince vegeta", "vegeta iv"], anime: /dragon ball/i, rarity: "SP" },
    { names: ["zeno", "zenoh", "zen-oh", "zen ou", "omni-king", "grand zeno"], anime: /dragon ball/i, rarity: "SP" },
    { names: ["whis", "wis"], anime: /dragon ball/i, rarity: "SP" },
    { names: ["beerus", "bills"], anime: /dragon ball/i, rarity: "SP" },
    { names: ["broly"], anime: /dragon ball/i, rarity: "SP" },
    { names: ["gohan", "son gohan", "gohan son", "frieza", "freeza", "gogeta", "vegito", "vegetto", "jiren"], anime: /dragon ball/i, rarity: "UR" },
    { names: ["piccolo", "trunks", "future trunks", "cell", "perfect cell", "majin buu", "kid buu", "android 17", "android 18", "goku black", "zamasu", "hit", "toppo", "bardock", "gotenks"], anime: /dragon ball/i, rarity: "SSR" },
    { names: ["krillin", "kuririn", "master roshi", "kame-sennin", "tien", "tenshinhan", "bulma"], anime: /dragon ball/i, rarity: "S" },

    // One Piece
    { names: ["monkey d. luffy", "luffy monkey", "luffy", "nika"], anime: /one piece/i, rarity: "SP" },
    { names: ["shanks", "red-haired shanks"], anime: /one piece/i, rarity: "SP" },
    { names: ["gol d. roger", "roger gol", "gold roger"], anime: /one piece/i, rarity: "SP" },
    { names: ["edward newgate", "newgate edward", "whitebeard"], anime: /one piece/i, rarity: "SP" },
    { names: ["imu", "joy boy", "rocks d. xebec"], anime: /one piece/i, rarity: "SP" },
    { names: ["roronoa zoro", "zoro roronoa", "zoro", "kaido", "kaidou", "monkey d. garp", "garp monkey", "marshall d. teach", "blackbeard", "dracule mihawk", "mihawk dracule", "mihawk", "silvers rayleigh", "monkey d. dragon", "akainu", "sakazuki"], anime: /one piece/i, rarity: "UR" },
    { names: ["sanji", "vinsmoke sanji", "trafalgar law", "trafalgar d. water law", "law trafalgar", "portgas d. ace", "ace portgas", "sabo", "charlotte linlin", "big mom", "charlotte katakuri", "katakuri", "kuzan", "aokiji", "borsalino", "kizaru", "sengoku", "oden kozuki", "kozuki oden", "yamato", "doflamingo", "donquixote doflamingo", "boa hancock", "eustass kid", "nico robin", "nami", "jinbe"], anime: /one piece/i, rarity: "SSR" },
    { names: ["tony tony chopper", "chopper", "usopp", "franky", "brook", "marco", "crocodile", "enel", "rob lucci", "shanks buggy", "buggy", "bartholomew kuma", "ben beckman"], anime: /one piece/i, rarity: "SR" },

    // Naruto / Boruto
    { names: ["naruto uzumaki", "uzumaki naruto", "naruto"], anime: /naruto|boruto/i, rarity: "SP" },
    { names: ["sasuke uchiha", "uchiha sasuke", "sasuke"], anime: /naruto|boruto/i, rarity: "SP" },
    { names: ["madara uchiha", "uchiha madara", "madara"], anime: /naruto|boruto/i, rarity: "SP" },
    { names: ["hashirama senju", "senju hashirama", "hashirama"], anime: /naruto|boruto/i, rarity: "SP" },
    { names: ["kaguya otsutsuki", "kaguya ootsutsuki", "shibai otsutsuki", "isshiki otsutsuki"], anime: /naruto|boruto/i, rarity: "SP" },
    { names: ["itachi uchiha", "uchiha itachi", "itachi", "minato namikaze", "namikaze minato", "minato", "obito uchiha", "uchiha obito", "obito", "tobi", "nagato", "pain", "kakashi hatake", "hatake kakashi", "kakashi", "might guy", "maito gai", "momo otsutsuki", "momoshiki otsutsuki", "boruto uzumaki"], anime: /naruto|boruto/i, rarity: "UR" },
    { names: ["jiraiya", "tsunade", "orochimaru", "gaara", "tobirama senju", "hiruzen sarutobi", "killer bee", "kawaki", "shikamaru nara", "rock lee", "sakura haruno", "hinata hyuga", "neji hyuga", "kisame hoshigaki", "deidara", "sasori", "konan", "hidan", "kabuto yakushi"], anime: /naruto|boruto/i, rarity: "SSR" },
    { names: ["kurama"], anime: /naruto|boruto/i, rarity: "UR" },

    // Bleach
    { names: ["ichigo kurosaki", "kurosaki ichigo", "ichigo"], anime: /bleach/i, rarity: "SP" },
    { names: ["sosuke aizen", "sousuke aizen", "aizen sosuke", "aizen"], anime: /bleach/i, rarity: "SP" },
    { names: ["yhwach", "juha bach", "yuha bach"], anime: /bleach/i, rarity: "SP" },
    { names: ["genryusai shigekuni yamamoto", "yamamoto genryuusai shigekuni", "yamamoto"], anime: /bleach/i, rarity: "SP" },
    { names: ["kenpachi zaraki", "zaraki kenpachi", "kisuke urahara", "urahara kisuke", "shunsui kyoraku", "kyoraku shunsui", "ichibe hyosube", "ichibee hyousube", "ulquiorra cifer", "ulquiorra schiffer", "ulquiorra"], anime: /bleach/i, rarity: "UR" },
    { names: ["rukia kuchiki", "byakuya kuchiki", "toshiro hitsugaya", "yoruichi shihouin", "grimmjow jaegerjaquez", "starrk", "coyote starrk", "jugram haschwalth", "uryu ishida", "unohana", "retsu unohana", "retsu yachiru unohana", "mayuri kurotsuchi", "gin ichimaru", "renji abarai", "tosen", "nelliel", "barragan"], anime: /bleach/i, rarity: "SSR" },

    // Jujutsu Kaisen
    { names: ["satoru gojo", "gojo satoru", "satoru gojou", "gojou satoru", "gojo"], anime: /jujutsu/i, rarity: "SP" },
    { names: ["ryomen sukuna", "sukuna ryomen", "sukuna", "ryoumen sukuna"], anime: /jujutsu/i, rarity: "SP" },
    { names: ["yuta okkotsu", "okkotsu yuta", "yuuta okkotsu", "yuji itadori", "yuuji itadori", "itadori yuji", "kenjaku", "toji fushiguro", "fushiguro toji", "toji zenin", "megumi fushiguro"], anime: /jujutsu/i, rarity: "UR" },
    { names: ["suguru geto", "geto suguru", "suguru getou", "kento nanami", "nanami kento", "maki zenin", "kinji hakari", "hajime kashimo", "choso", "mahito", "jogo", "yuki tsukumo", "aoi todo", "nobara kugisaki", "toge inumaki", "uraume"], anime: /jujutsu/i, rarity: "SSR" },

    // Demon Slayer
    { names: ["yoriichi tsugikuni", "tsugikuni yoriichi", "yoriichi"], anime: /kimetsu|demon slayer/i, rarity: "SP" },
    { names: ["muzan kibutsuji", "kibutsuji muzan", "muzan"], anime: /kimetsu|demon slayer/i, rarity: "SP" },
    { names: ["tanjiro kamado", "tanjirou kamado", "kamado tanjiro", "kokushibo", "michikatsu tsugikuni", "gyomei himejima", "giyu tomioka", "giyuu tomioka", "sanemi shinazugawa"], anime: /kimetsu|demon slayer/i, rarity: "UR" },
    { names: ["kyojuro rengoku", "kyoujurou rengoku", "tengen uzui", "muichiro tokito", "muichirou tokitou", "shinobu kocho", "mitsuri kanroji", "obanai iguro", "akaza", "doma", "douma", "zenitsu agatsuma", "inosuke hashibira", "nezuko kamado", "kanao tsuyuri"], anime: /kimetsu|demon slayer/i, rarity: "SSR" },

    // Solo Leveling
    { names: ["sung jin-woo", "jin-woo sung", "jinwoo sung", "jin-u seong", "seong jin-u", "sung jinwoo"], anime: /solo leveling|level up|na honjaman/i, rarity: "SP" },
    { names: ["antares", "ashborn"], anime: /solo leveling|level up|na honjaman/i, rarity: "SP" },
    { names: ["beru", "igris", "bellion", "cha hae-in", "thomas andre", "liu zhigang", "go gun-hee", "sung il-hwan"], anime: /solo leveling|level up|na honjaman/i, rarity: "UR" },
    { names: ["choi jong-in", "baek yoon-ho", "tusk", "tank", "iron", "kaisel", "christopher reed", "baran", "frost monarch"], anime: /solo leveling|level up|na honjaman/i, rarity: "SSR" },

    // Manhwa Legends (ORV, ToG, GoH, TBATE, Lookism, Eleceed, Northern Blade, Nano Machine, Mount Hua, etc.)
    { names: ["kim dokja", "dokja kim", "yoo joonghyuk", "yu jung-hyeok", "han sooyoung"], anime: /omniscient|dokja/i, rarity: "SP" },
    { names: ["secretive plotter", "uri", "uriel", "jung heewon", "lee hyunsung", "yoo sangah", "bihyung", "persephone", "hades"], anime: /omniscient|dokja/i, rarity: "UR" },
    { names: ["shin yoosung", "lee gilyoung", "lee jihye", "gong pildu"], anime: /omniscient|dokja/i, rarity: "SSR" },
    { names: ["enryu", "phantaminum", "zahard", "jahad"], anime: /tower of god|kami no to|sinui tap/i, rarity: "SP" },
    { names: ["twenty-fifth baam", "bam", "baam", "viole", "jue viole grace", "urek mazino", "khun aguero agnis", "ha jinsung", "white", "evankhell", "koon eduan", "yuri ha zahard", "yuri zahard", "gustang", "karaka"], anime: /tower of god|kami no to|sinui tap/i, rarity: "UR" },
    { names: ["rak wraithraiser", "endorsi zahard", "androssi zahard", "hwaryun", "kaiser", "elaine", "kallavan", "maschenny", "yasratcha", "yihwa yeon", "wangnan ja", "anaak zahard"], anime: /tower of god|kami no to|sinui tap/i, rarity: "SSR" },
    { names: ["mori jin", "jin mori", "jaecheondaeseong"], anime: /god of high school/i, rarity: "SP" },
    { names: ["daewi han", "han daewi", "mira yoo", "yoo mira", "park mujin", "mujin park", "mubong park", "satan", "666:satan", "odin", "taejin jin"], anime: /god of high school/i, rarity: "UR" },
    { names: ["ilpyo park", "q", "judge r", "sujin lee", "hui mori", "mori hui"], anime: /god of high school/i, rarity: "SSR" },
    { names: ["cadis etrama di raizel", "raizel", "rai"], anime: /noblesse/i, rarity: "SP" },
    { names: ["frankenstein"], anime: /noblesse/i, rarity: "UR" },
    { names: ["muzaka", "seira j. loyard", "regis k. landegre", "gejutel", "raskreia", "m-21", "tao", "takio"], anime: /noblesse/i, rarity: "SSR" },
    { names: ["arthur leywin", "grey", "king grey", "regis"], anime: /beginning after the end/i, rarity: "SP" },
    { names: ["sylvie", "sylvia", "tessia eralith", "varay aurae", "virion eralith", "seris vritra", "caera denoix", "bairon wykes", "elijah knight", "nico sever", "agriona vritra", "kezees indrath"], anime: /beginning after the end/i, rarity: "UR" },
    { names: ["aldir", "windsom", "reynolds leywin", "alice leywin", "mica earthborn", "aya grephin"], anime: /beginning after the end/i, rarity: "SSR" },
    { names: ["kayden break", "kayden", "kartein"], anime: /eleceed/i, rarity: "SP" },
    { names: ["jiwoo seo", "seo jiwoo", "pluton", "jinyoung park", "andrei", "gestella", "seongha park"], anime: /eleceed/i, rarity: "UR" },
    { names: ["jisuk yoo", "subin lee", "wooin", "sucheon kang", "duke grayne", "curtain", "seongik han"], anime: /eleceed/i, rarity: "SSR" },
    { names: ["jin mu-won", "mu-won jin", "jin muwon"], anime: /northern blade/i, rarity: "SP" },
    { names: ["dam soo-cheon", "moyong yul-cheon", "eun ha-seol", "seo mu-sang", "yeop wol-cheon", "three-minded scholar"], anime: /northern blade/i, rarity: "UR" },
    { names: ["hyeol gi-ryung", "ha jin-wol", "kwak moon-jung", "tang mi-ryeo", "jo cheon-woo"], anime: /northern blade/i, rarity: "SSR" },
    { names: ["daniel park", "park hyung-seok", "jonggun park", "gun park", "goo kim", "joon-goo kim", "james lee", "dg", "kitae kim"], anime: /lookism/i, rarity: "SP" },
    { names: ["zack lee", "vasco", "euntae lee", "eli jang", "johan seong", "jake kim", "samuel seo", "sinyu han", "tom lee", "charles choi", "jinyoung park"], anime: /lookism/i, rarity: "UR" },
    { names: ["warren chae", "jerry kwon", "vin jin", "jay hong", "hudson ahn", "taesoo ma", "gongseob ji", "jichang kwak"], anime: /lookism/i, rarity: "SSR" },
    { names: ["cheon yeo-woon", "cheon yeowoon", "yeo-woon cheon"], anime: /nano machine/i, rarity: "SP" },
    { names: ["chun ma", "nano", "mun gyu", "bakgi", "subak", "blood demon", "blade god"], anime: /nano machine/i, rarity: "UR" },
    { names: ["chung myung", "cheongmyeong", "cheong myeong"], anime: /blossoming blade|mount hua|hwasan/i, rarity: "SP" },
    { names: ["baek cheon", "yoo iseol", "yoon jong", "jo gol", "tang bo", "tang soso", "hyun jong", "hyunjong"], anime: /blossoming blade|mount hua|hwasan/i, rarity: "UR" },
    { names: ["kim gong-ja", "gong-ja kim", "kim gongja", "cale henituse", "grid", "shin young-woo", "han israt", "han"], anime: /sss-class|count's family|overgeared|pick me up/i, rarity: "SP" },
    { names: ["bae hu-ryung", "raviel ivansia", "black dragon", "choi han", "raon miru", "raon", "alberu crossman", "eruhaben", "ron molan", "kraugel", "braham", "piazza", "yura", "jishuka", "eola", "nerissa", "jenna"], anime: /sss-class|count's family|overgeared|pick me up/i, rarity: "UR" },

    // Slime, Overlord, Eminence, Re:Zero, Fate, Misfit, Re:Monster
    { names: ["rimuru tempest", "tempest rimuru", "rimuru"], anime: /slime/i, rarity: "SP" },
    { names: ["milim nava", "veldora tempest", "guy crimson", "diablo", "benimaru", "shion", "zoro", "zegion"], anime: /slime/i, rarity: "UR" },
    { names: ["ainz ooal gown", "momonga", "suzuki satoru"], anime: /overlord/i, rarity: "SP" },
    { names: ["albedo", "shalltear bloodfallen", "demiurge", "cocytus", "sebas tian", "rubedo", "touch me"], anime: /overlord/i, rarity: "UR" },
    { names: ["cid kagenou", "shadow", "minoru kageno"], anime: /eminence in shadow|kage no jitsuryokusha/i, rarity: "SP" },
    { names: ["alpha", "beta", "delta", "epsilon", "zeta", "eta", "aurora", "elizabeth", "beatrix"], anime: /eminence in shadow|kage no jitsuryokusha/i, rarity: "UR" },
    { names: ["anos voldigoad", "voldigoad anos", "anos"], anime: /misfit|maou gakuin/i, rarity: "SP" },
    { names: ["reinhard van astrea", "van astrea reinhard", "reinhard"], anime: /re:zero/i, rarity: "SP" },
    { names: ["satella"], anime: /re:zero/i, rarity: "SP" },
    { names: ["emilia"], anime: /re:zero/i, rarity: "UR" },
    { names: ["subaru natsuki", "rem", "ram", "beatrice", "echidna", "roswaal", "garfiel tinzel", "regulus corneas", "elsa granhiert", "puck"], anime: /re:zero/i, rarity: "UR" },
    { names: ["gilgamesh", "archer", "altria pendragon", "artoria pendragon", "saber"], anime: /fate/i, rarity: "SP" },
    { names: ["shirou emiya", "emiya", "cu chulainn", "karna", "ozymandias", "morgan", "merlin", "enkidu", "jeanne d'arc", "heracles", "iskandar", "medusa"], anime: /fate/i, rarity: "UR" },

    // To Be Hero X, OPM, Mob Psycho, JoJo, HxH, AoT, FMA, Frieren, CSM, Black Clover, Blue Lock, Sakamoto, etc.
    { names: ["x"], anime: /to be hero/i, rarity: "SP" },
    { names: ["saitama"], anime: /one[- ]?punch/i, rarity: "SP" },
    { names: ["garou", "boros", "blast", "tatsumaki", "terrible tornado", "god"], anime: /one[- ]?punch/i, rarity: "UR" },
    { names: ["genos", "king", "bang", "silver fang", "fubuki", "flashy flash", "atomic samurai", "sonic", "speed-o'-sound sonic", "orochi", "psykos"], anime: /one[- ]?punch/i, rarity: "SSR" },
    { names: ["shigeo kageyama", "mob", "reigen arataka", "arataka reigen", "teruki hanazawa"], anime: /mob psycho/i, rarity: "UR" },
    { names: ["dimple", "ekubo", "ritsu kageyama", "sho suzuki", "toichiro suzuki"], anime: /mob psycho/i, rarity: "SSR" },
    { names: ["dio brando", "dio", "giorno giovanna", "jotaro kujo", "kujo jotaro", "johnny joestar", "funny valentine", "enrico pucci", "toru", "tooru"], anime: /jojo/i, rarity: "SP" },
    { names: ["joseph joestar", "jonathan joestar", "josuke higashikata", "jolyne cujoh", "kars", "kira yoshikage", "yoshikage kira", "diavolo", "jean pierre polnareff", "bruno bucciarati", "gyro zeppeli", "rohan kishibe"], anime: /jojo/i, rarity: "UR" },
    { names: ["noriaki kakyoin", "caesar zeppeli", "lisa lisa", "guido mista", "narancia ghirga", "wamuu", "esidisi", "iggy", "hol horse"], anime: /jojo/i, rarity: "SSR" },
    { names: ["meruem", "isaac netero", "netero"], anime: /hunter/i, rarity: "SP" },
    { names: ["gon freecss", "freecss gon", "killua zoldyck", "zoldyck killua", "hisoka morow", "hisoka", "chrollo lucilfer", "kurapika", "ging freecss", "neferpitou", "illumi zoldyck", "silva zoldyck", "zeno zoldyck"], anime: /hunter/i, rarity: "UR" },
    { names: ["leorio paladiknight", "feitan portor", "shaiapouf", "menthuthuyoupi", "kite", "biscuit krueger", "uvogin", "machi komacine", "razor"], anime: /hunter/i, rarity: "SSR" },
    { names: ["levi ackerman", "levi", "eren yeager", "eren jaeger", "yeager eren"], anime: /titan|shingeki/i, rarity: "SP" },
    { names: ["mikasa ackerman", "mikasa", "zeke yeager", "erwin smith", "reiner braun", "armin arlert", "kenny ackerman"], anime: /titan|shingeki/i, rarity: "UR" },
    { names: ["hange zoe", "annie leonhart", "bertholdt hoover", "jean kirschtein", "sasha braus", "ymir", "historia reiss", "falco grice", "gabi braun"], anime: /titan|shingeki/i, rarity: "SSR" },
    { names: ["edward elric", "roy mustang", "king bradley", "wrath", "father", "van hohenheim", "scar", "alphonse elric"], anime: /fullmetal/i, rarity: "UR" },
    { names: ["riza hawkeye", "greed", "envy", "lust", "olivier mira armstrong", "alex louis armstrong", "izumi curtis", "ling yao"], anime: /fullmetal/i, rarity: "SSR" },
    { names: ["frieren", "serie", "himmel"], anime: /frieren/i, rarity: "SP" },
    { names: ["fern", "stark", "flamme", "eisen", "heiter", "macht", "solitar", "aura"], anime: /frieren/i, rarity: "UR" },
    { names: ["denji", "chainsaw man", "makima", "control devil"], anime: /chainsaw/i, rarity: "SP" },
    { names: ["power", "aki hayakawa", "pochita", "reze", "kishibe", "quanxi", "asa mitaka", "yoru"], anime: /chainsaw/i, rarity: "SSR" },
    { names: ["yami sukehiro", "julius novachrono", "lucius zogratis", "asta", "yuno"], anime: /black clover/i, rarity: "UR" },
    { names: ["noelle silva", "mereoleona vermillion", "nacht faust", "licht", "dante zogratis", "zenon zogratis", "vanica zogratis", "fuegoleon vermillion", "luck voltia"], anime: /black clover/i, rarity: "SSR" },
    { names: ["yoichi isagi", "rin itoshi", "sae itoshi", "michael kaiser", "seishiro nagi", "shoei baro", "ryusei shidou", "meguru bachira"], anime: /blue lock/i, rarity: "UR" },
    { names: ["reo mikage", "hyoma chigiri", "rensuke kunigami", "oliver aiku", "jinpachi ego", "noel noa", "julian loki", "tabito karasu"], anime: /blue lock/i, rarity: "SSR" },
    { names: ["taro sakamoto", "takamura", "kei uzuki", "x", "slur", "yoichi nagumo", "nagumo"], anime: /sakamoto/i, rarity: "UR" },
    { names: ["shin asakura", "osaragi", "shishiba", "hyo", "kamihate", "riion akao"], anime: /sakamoto/i, rarity: "SSR" },
    { names: ["kafka hibino", "kaiju no 8", "gen narumi", "mina ashiro", "kikoru shinomiya", "soshiro hoshina", "kaiju no 9"], anime: /kaiju/i, rarity: "UR" },
    { names: ["ken takakura", "okarun", "momo ayase", "turbo granny", "evil eye", "jiji", "aira shiratori", "seiko ayase"], anime: /dandadan/i, rarity: "SSR" },
    { names: ["chihiro rokuhira", "sojo", "shiba", "hakuri sazanami", "kunishige rokuhira", "hiyuki"], anime: /kagurabachi/i, rarity: "UR" },
    { names: ["light yagami", "l lawliet", "l", "ryuk"], anime: /death note/i, rarity: "UR" },
    { names: ["misa amane", "near", "mello", "teru mikami", "rem"], anime: /death note/i, rarity: "SSR" },
    { names: ["lelouch lamperouge", "lelouch vi britannia", "zero"], anime: /code geass/i, rarity: "SP" },
    { names: ["c.c.", "cc", "suzaku kururugi", "kallen stadtfeld", "schneizel"], anime: /code geass/i, rarity: "UR" },
    { names: ["guts", "griffith"], anime: /berserk/i, rarity: "SP" },
    { names: ["casca", "skull knight", "zodd", "nosferatu zodd", "farnese", "serpico", "schierke"], anime: /berserk/i, rarity: "UR" },
    { names: ["musashi miyamoto", "miyamoto musashi", "takezo shinmen", "kojiro sasaki", "kojirou sasaki", "sasaki kojirou", "matahachi", "ittosai"], anime: /vagabond/i, rarity: "UR" },
    { names: ["thorfinn", "thorfinn karlsefni", "askeladd", "thors", "thorkell", "canute"], anime: /vinland/i, rarity: "UR" },
    { names: ["einar", "gardar", "hild", "floki", "garm"], anime: /vinland/i, rarity: "SSR" },
    { names: ["shin", "li xin", "ou ki", "wang qi", "kanki", "huan yi", "riboku", "li mu", "ei sei", "ou sen", "kyou kai", "yo tan wa", "mou bu", "tou", "ren pa"], anime: /kingdom/i, rarity: "UR" },
    { names: ["ken kaneki", "kaneki ken", "kishou arima", "kisho arima", "arima", "eto yoshimura", "furuta"], anime: /tokyo ghoul/i, rarity: "SP" },
    { names: ["touka kirishima", "juuzou suzuya", "seidou takizawa", "shu tsukiyama", "rize kamishiro", "amon kotaro", "uta", "kuzan yoshimura"], anime: /tokyo ghoul/i, rarity: "UR" },
    { names: ["osamu dazai", "dazai osamu", "chuya nakahara", "chuuya nakahara", "nakahara chuuya", "fyodor dostoevsky"], anime: /bungou stray|bungo stray/i, rarity: "SP" },
    { names: ["atsushi nakajima", "ryunosuke akutagawa", "akutagawa", "ranpo edogawa", "ogai mori", "yukichi fukuzawa", "doppo kunikida", "akiko yosano", "kenji miyazawa", "nikolai gogol", "sigma", "sakunosuke oda"], anime: /bungou stray|bungo stray/i, rarity: "UR" },
    { names: ["alucard", "dracula"], anime: /hellsing/i, rarity: "SP" },
    { names: ["alexander anderson", "seras victoria", "integra hellsing", "walter c. dornez", "major"], anime: /hellsing/i, rarity: "UR" },
    { names: ["sinbad", "solomon", "aladdin", "alibaba saluja", "morgiana", "judar", "hakuryuu ren", "kouen ren", "yunan", "sheba"], anime: /magi/i, rarity: "UR" },
    { names: ["simon", "kamina", "antispiral", "anti-spiral", "lordgenome", "yoko littner", "nia teppelin", "viral"], anime: /gurren lagann/i, rarity: "SP" },
    { names: ["meliodas", "escanor", "ban", "king", "merlin", "zeldris", "estarossa", "mael", "chaos arthur", "demon king"], anime: /seven deadly|nanatsu|four knights/i, rarity: "UR" },
    { names: ["yujiro hanma", "hanma yujiro", "baki hanma", "musashi miyamoto", "pickle", "biscuit oliva", "kaoru hanayama", "jack hanma", "doppo orochi", "retsu kaioh"], anime: /baki/i, rarity: "SP" },
    { names: ["zeus", "adam", "poseidon", "hades", "kojiro sasaki", "jack the ripper", "lu bu", "thor", "buddha", "shiva", "raiden tameemon", "qin shi huang", "nikola tesla", "beelzebub", "leonidas", "apollo", "susanoo", "okita souji", "brunhild"], anime: /record of ragnarok|shuumatsu no valkyrie/i, rarity: "UR" },
    { names: ["natsu dragneel", "acnologia", "zeref dragneel", "erza scarlet", "gray fullbuster", "gildarts clive", "jellal fernandes", "laxus dreyar", "lucy heartfilia", "mavis vermillion", "irene belserion", "august"], anime: /fairy tail/i, rarity: "UR" },
    { names: ["gintoki sakata", "sakata gintoki", "shinsuke takasugi", "kamui", "umibozu", "kagura", "toushiro hijikata", "sougo okita", "katsura kotaro", "utsuro"], anime: /gintama/i, rarity: "UR" },
    { names: ["izuku midoriya", "deku", "toshinori yagi", "all might", "tomura shigaraki", "all for one", "katsuki bakugo", "shoto todoroki", "enji todoroki", "endeavor", "dabi", "keigo takami", "hawks", "mirio togata", "stars and stripe", "star and stripe"], anime: /hero academia/i, rarity: "UR" },
    { names: ["shinichi kudo", "conan edogawa", "shuichi akai", "akai shuichi", "toru amuro", "rei furuya", "kaito kid", "kaito kuroba", "vermouth", "gin", "ran mori", "ai haibara", "heiji hattori"], anime: /conan|magic kaito/i, rarity: "UR" },
    { names: ["yugi mutou", "atem", "seto kaiba", "yusei fudo", "jaden yuki", "marik ishtar", "bakura"], anime: /yu-gi-oh/i, rarity: "UR" },
    { names: ["johan liebert", "kenzo tenma", "heinrich lunge", "wolfgang grimmer", "nina fortner"], anime: /monster/i, rarity: "UR" },
    { names: ["kiyotaka ayanokouji", "ayanokoji", "koenji rokusuke", "arisu sakayanagi", "ryuen kakeru", "ichika amasawa", "suzune horikita", "honami ichinose"], anime: /classroom of the elite|youkoso jitsuryoku/i, rarity: "UR" },
    { names: ["yuuichi katagiri", "kei shinomiya"], anime: /tomodachi game/i, rarity: "UR" },
    { names: ["shinji ikari", "rei ayanami", "asuka langley", "kaworu nagisa", "gendo ikari", "misato katsuragi"], anime: /evangelion/i, rarity: "UR" },
    { names: ["spike spiegel", "vicious", "jet black", "faye valentine", "vash the stampede", "nicholas d. wolfwood"], anime: /cowboy bebop|trigun/i, rarity: "UR" },
    { names: ["senku ishigami", "tsukasa shishio", "hyoga", "kohaku", "gen asagiri", "ryusui nanami", "xeno", "stanley snyder"], anime: /dr\.?\s*stone/i, rarity: "UR" },
    { names: ["rintarou okabe", "okabe rintarou", "kurisu makise", "mayuri shiina", "suzuha amane"], anime: /steins/i, rarity: "UR" },
    { names: ["shinra kusakabe", "arthur boyle", "benimaru shinmon", "sho kusakabe", "charon", "burns", "obi akitaru", "maki oze", "tamaki kotatsu", "iris", "haumea", "kurono", "joker"], anime: /fire force|shou?boutai/i, rarity: "UR" },
    { names: ["kirito", "kazuto kirigaya", "asuna yuuki", "eugeo", "alice zuberg", "yuuki konno", "heathcliff"], anime: /sword art online/i, rarity: "SSR" },
    { names: ["rudeus greyrat", "orsted", "eris greyrat", "roxy migurdia", "sylphiette", "paul greyrat", "ghislaine dedoldia", "kirimishi", "kalman"], anime: /mushoku tensei/i, rarity: "UR" },
    { names: ["inuyasha", "sesshomaru", "naraku", "kagome higurashi", "sango", "miroku"], anime: /inuyasha/i, rarity: "UR" },
    { names: ["yusuke urameshi", "hiei", "kurama", "kuwabara", "toguro", "sensui", "raizen"], anime: /yu yu hakusho/i, rarity: "UR" },
    { names: ["kenshin himura", "battousai", "makoto shishio", "hajime saito", "seijuro hiko"], anime: /rurouni kenshin/i, rarity: "UR" },
    { names: ["ippo makunouchi", "mamoru takamura", "ricardo martinez", "ichiro miyata", "takeshi sendo", "ryo mashiba"], anime: /hajime no ippo/i, rarity: "UR" },
    { names: ["subaru", "shinya kogami", "shogo makishima", "akane tsunemori"], anime: /psycho-pass/i, rarity: "UR" },
    { names: ["juzo inui", "tetsuro arahabaki"], anime: /no guns life/i, rarity: "UR" },
    { names: ["kurumi tokisaki", "shido itsuka", "tohka yatogami", "origami tobiichi", "mio takamiya"], anime: /date a live/i, rarity: "UR" },
    { names: ["naofumi iwatani", "raphtalia", "filo", "mirellia", "fitoria"], anime: /shield hero|tate no yuusha/i, rarity: "SSR" },
    { names: ["kumoko", "shiraori", "ariel", "julius"], anime: /spider|kumo desu/i, rarity: "UR" },
    { names: ["shadow the hedgehog", "sonic"], anime: /sonic/i, rarity: "N" } // يُحجب تلقائياً لاحقاً
  ];

  const STRICT_LEGENDS_MAP = new Map();
  for (let i = 0; i < STRICT_LEGENDS_RULES.length; i++) {
    const rule = STRICT_LEGENDS_RULES[i];
    for (let j = 0; j < rule.names.length; j++) {
      const k1 = normRuleTxt(rule.names[j]);
      const k2 = normRuleCompact(rule.names[j]);
      [k1, k2].forEach((key) => {
        if (!key) return;
        let bucket = STRICT_LEGENDS_MAP.get(key);
        if (!bucket) { bucket = []; STRICT_LEGENDS_MAP.set(key, bucket); }
        if (!bucket.includes(rule)) bucket.push(rule);
      });
    }
  }

  const ALLOWED_EXCEPTION_ANIME_RE = /death note|code geass|monster|classroom of the elite|youkoso jitsuryoku|dr\.?\s*stone|steins;?gate|tomodachi game|blue lock|hajime no ippo|detective conan|meitantei conan|case closed|no guns life|vinland saga|kingdom|berserk|vagabond|hellsing|tokyo ghoul|bungou? stray dogs|psycho-pass|omniscient reader|tower of god|god of high school|noblesse|beginning after the end|eleceed|northern blade|lookism|nano machine|blossoming blade|mount hua|sss-class|count's family|overgeared|pick me up|to be hero/i;
  const NON_COMBAT_ANIME_RE = /k-on|silent voice|koe no katachi|clannad|toradora|kaguya-sama|horimiya|bocchi|oregairu|fruits basket|your lie in april|shigatsu|hyouka|nichijou|kimi ni todoke|violet evergarden|anohana|haruhi|dress-up|komi|bunny girl|seishun buta|kuroko|haikyuu|slam dunk|aikatsu|real girl|food wars|shokugeki|paradise kiss|oshi no ko|lucky star|love live|idolmaster|nana|beck|given|banana fish|initial d|totoro|spirited away|sen to chihiro|apothecary diaries|kusuriya|spy x family|my dress-up|rent-a-girlfriend|kanojo, okarishimasu|quintessential quintuplets|gotoubun|nisekoi|chuunibyou|tamako|non non biyori|yuru camp|laid-back camp/i;
  const CORE_COMBAT_GENRES = ["Action", "Martial Arts", "Mecha"];
  const MAGIC_FANTASY_GENRES = ["Fantasy", "Supernatural", "Sci-Fi", "Adventure"];
  const COMBAT_STORY_RE = /\b(fight|battle|warrior|sword|demon|curse|magic|power|assassin|hero|villain|saiyan|titan|alchemist|stand|quirk|strongest|vampire|mecha|martial|monster|ninja|shinobi|pirate|shinigami|hunter|slayer|knight|combat|blade|weapon|sorcerer|mage|guild|dungeon|boss|dragon|detective|inspector|cyborg)\b/i;
  const MAJOR_ROLE_STORY_RE = /\b(main protagonist|protagonist|demon lord|supreme|emperor|empress|monarch|god of|pillar|hashira|hokage|kage|admiral|yonko|captain|commander|archmage|grandmaster|founder|sovereign|dragon king|s-rank|national level|upper moon|espada|akatsuki|sternritter|archbishop|four knights|ten commandments|seven deadly|king of)\b/i;
  const COMBAT_ROLE_STORY_RE = /\b(knight|paladin|wizard|sorcerer|hunter|assassin|swordsman|fighter|warrior|general|lieutenant|inspector|detective|officer|captain|cyborg|android|demon|angel|vampire|martial artist|hero|villain)\b/i;

  function isBlockedFranchiseChar(ch) {
    if (!ch) return false;
    const anime = String(ch.anime || "").toLowerCase();
    const name = String(ch.name || "").toLowerCase();
    const native = String(ch.nativeName || "");
    if (/one[- ]?punch/.test(anime)) return false;
    if (/\bsonic\b/i.test(anime) || /ソニック・ザ・ヘッジホッグ/.test(native)) return true;
    if (/^(sonic the hedgehog|shadow the hedgehog|miles prower|miles "tails" prower|tails the fox|knuckles the echidna|amy rose|dr\.?\s*eggman|ivo robotnik|rouge the bat|cream the rabbit|metal sonic|silver the hedgehog|blaze the cat|big the cat|vector the crocodile|espio the chameleon)$/i.test(name.trim())) {
      return true;
    }
    return false;
  }

  function matchSingleNameString(rawName, anime, allowStopToken = false) {
    const n1 = normRuleTxt(rawName);
    const n2 = normRuleCompact(rawName);
    if (!n1) return null;
    if (!allowStopToken && RULE_STOP_TOKENS.has(n1)) return null;

    const candidates = [
      ...(STRICT_LEGENDS_MAP.get(n1) || []),
      ...(n2 && n2 !== n1 ? (STRICT_LEGENDS_MAP.get(n2) || []) : [])
    ];
    const isSingleWord = !n1.includes(" ");
    for (let i = 0; i < candidates.length; i++) {
      const rule = candidates[i];
      const animeOk = !rule.anime
        || (!anime && !isSingleWord)
        || (anime && (rule.anime instanceof RegExp ? rule.anime.test(anime) : anime.includes(rule.anime)));
      if (animeOk) return rule;
    }

    // مطابقة مرنة بتبديل ترتيب الاسم (الاسم الأول + اللقب والعكس) مثل Kojirou Sasaki <-> Sasaki Kojirou
    const parts = n1.split(" ").filter(Boolean);
    if (parts.length === 2) {
      const rev = `${parts[1]} ${parts[0]}`;
      const revRules = STRICT_LEGENDS_MAP.get(rev) || [];
      for (let i = 0; i < revRules.length; i++) {
        const rule = revRules[i];
        const animeOk = !rule.anime || (anime && rule.anime.test(anime));
        if (animeOk) return rule;
      }
    }
    return null;
  }

  function matchLegendRule(ch, animeRaw) {
    const anime = typeof animeRaw === "string" ? animeRaw.toLowerCase() : String(ch?.anime || "").toLowerCase();
    if (typeof ch === "string") {
      return matchSingleNameString(ch, anime, false);
    }
    const primary = String(ch?.name || "").trim();
    // حراسة Emilia: الاسم الرئيسي يحسم قبل الألقاب البديلة (تجنب ترقية إيميليا إلى SP بسبب Satella)
    if (primary) {
      const primaryMatch = matchSingleNameString(primary, anime, true);
      if (primaryMatch) return primaryMatch;
    }
    const alts = Array.isArray(ch?.altNames) ? ch.altNames : [];
    for (let i = 0; i < alts.length; i++) {
      const altMatch = matchSingleNameString(alts[i], anime, false);
      if (altMatch) return altMatch;
    }
    return null;
  }

  function isAllowedAnimeCharacter(ch) {
    if (!ch || isBlockedFranchiseChar(ch)) return false;
    const anime = String(ch.anime || "").trim().toLowerCase();
    if (matchLegendRule(ch, anime)) return true;
    if (ALLOWED_EXCEPTION_ANIME_RE.test(anime)) return true;
    if (NON_COMBAT_ANIME_RE.test(anime)) return false;

    const genres = Array.isArray(ch.genres) ? ch.genres : [];
    const story = String(ch.bioEn || "").toLowerCase();

    if (genres.length > 0) {
      if (genres.some((g) => CORE_COMBAT_GENRES.includes(g))) return true;
      const hasMagicFantasy = genres.some((g) => MAGIC_FANTASY_GENRES.includes(g));
      const hasSoftGenre = genres.includes("Slice of Life") || genres.includes("Music");
      const hasRomance = genres.includes("Romance");
      if (hasMagicFantasy && !hasSoftGenre && (!hasRomance || COMBAT_STORY_RE.test(story))) return true;
      return false;
    }
    return COMBAT_STORY_RE.test(story);
  }

  function classifyStrictRarity(ch) {
    if (!ch) return "N";
    const anime = String(ch.anime || "").trim().toLowerCase();
    const favs = Number(ch.favorites || ch.favourites || 0);

    const legend = matchLegendRule(ch, anime);
    if (legend) return legend.rarity;

    const genres = Array.isArray(ch.genres) ? ch.genres : [];
    const story = String(ch.bioEn || "").toLowerCase();
    const isMajorRole = MAJOR_ROLE_STORY_RE.test(story);
    const isCombatRole = COMBAT_ROLE_STORY_RE.test(story);

    if (ALLOWED_EXCEPTION_ANIME_RE.test(anime)) {
      if (favs >= 14000) return "UR";
      if (favs >= 4200 || isMajorRole) return "SSR";
      if (favs >= 900 || isCombatRole) return "SR";
      if (favs >= 320) return "S";
      if (favs >= 110) return "R";
      if (favs >= 25) return "C";
      return "N";
    }

    if (NON_COMBAT_ANIME_RE.test(anime)) {
      if (favs >= 12000) return "SR";
      if (favs >= 4500) return "S";
      if (favs >= 2000) return "R";
      if (favs >= 450) return "C";
      return "N";
    }

    const isCombat =
      genres.some((g) => CORE_COMBAT_GENRES.includes(g) || MAGIC_FANTASY_GENRES.includes(g)) ||
      COMBAT_STORY_RE.test(story);

    if (isCombat) {
      if (favs >= 22000) return "UR";
      if (favs >= 5000) return "SSR";
      if (favs >= 1100 || isMajorRole) return "SR";
      if (favs >= 380) return "S";
      if (favs >= 110 || isCombatRole) return "R";
      if (favs >= 25) return "C";
      return "N";
    }

    if (favs >= 9000 || isMajorRole) return "SR";
    if (favs >= 3200) return "S";
    if (favs >= 1200 || isCombatRole) return "R";
    if (favs >= 350) return "C";
    return "N";
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchIsBlockedFranchise = isBlockedFranchiseChar;
    globalThis.__monarchClassifyRarity = classifyStrictRarity;
  }

  /* =========================================================
     4. قاموس الترجمة للغات الأربع (AR / EN / FR / JA)
  ========================================================= */
  const I18N = {
    ar: {
      app_title: "أساطير بطاقات الأنمي", app_subtitle: "اجمع النوادر • نافس أونلاين • انتزع العرش",
      start_play: "ابدأ اللعب", nav_arena: "الساحة", nav_online: "أونلاين", nav_shop: "المتجر", nav_cards: "بطاقاتي", nav_codex: "النوادر",
      solo_shuffle: "🎴 نزال الـ 6 بطاقات", solo_trivia: "🧠 ألغاز الأنمي", solo_pop: "🔥 تحدي الشعبية", solo_shadow: "👁️ تخمين الظل",
      shuffle_title: "نزال الذاكرة (6 بطاقات)", shuffle_ready: "اختر الصعوبة وابدأ",
      diff_normal: "عادي (\u200E+2 💎)", diff_hard: "صعب (\u200E+3 💎)", diff_legend: "أسطوري (\u200E+4 💎)",
      lbl_you: "أنت", lbl_opp: "الخصم", shuffle_hint: "احفظ مواقع البطاقات!", btn_start_duel: "⚡ ابدأ النزال",
      trivia_title: "ألغاز الشخصيات والقدرات", lbl_streak: "السلسلة",
      tmode_img: "🖼️ صورة", tmode_sil: "🗡️ سلاح / قدرة", tmode_lore: "📜 قصة / وصف",
      trivia_who: "من هي هذه الشخصية؟", trivia_clue: "تعرّف على الشخصية من سلاحها أو قدرتها!", trivia_lore: "من صاحب هذه القصة؟",
      btn_5050: "✂️ حذف إجابة • 50 🪙", btn_skip: "⏭️ سؤال جديد", pop_title: "أي شخصية أكثر شعبية؟",
      shadow_title: "👁️ تحدي الظل واللقطة المقربة", shadow_mode_sil: "🌑 ظل غامض", shadow_mode_zoom: "🔍 لقطة مقربة",
      shadow_q: "من صاحب هذا الظل قبل انتهاء الوقت؟", shadow_q_zoom: "من صاحب هذه اللقطة المقربة؟", shadow_timeout: "⏰ انتهى الوقت!",
      online_tab_arena: "⚔️ ساحة 1 ضد 1", online_tab_challenges: "📩 التحديات", online_tab_leaders: "🏆 المتصدرون",
      online_title: "نزال الـ 6 بطاقات المباشر", online_sub: "اختر نمط المواجهة وتحدّ خصمك بكود الغرفة المباشر",
      lbl_duel_mode: "اختر نوع المواجهة:", mode_safe_title: "نزال آمن", mode_safe_desc: "ذهب + جواهر + كؤوس بدون مخاطرة",
      mode_gems_title: "رهان الجواهر", mode_gems_desc: "30 / 100 / 1000 💎 بموافقة الطرفين",
      mode_card_title: "رهان بطاقة نادرة", mode_card_desc: "مواجهة مصيرية على بطاقات النوادر",
      lbl_pick_stake: "اضغط على بطاقتك النادرة للرهان:", btn_create_room: "➕ إنشاء غرفة نزال جديدة",
      btn_quick_match: "⚡ بحث تلقائي عن خصم", btn_cancel_qm: "✖️ إلغاء البحث التلقائي...",
      ph_room_code: "كود من 4 أرقام", btn_join_room: "دخول", lbl_room_code: "الكود", btn_leave: "خروج",
      consent_warn: "⚠️ نزال رهان: يتطلب موافقة الطرفين قبل البدء", btn_agree: "✅ أوافق على الرهان", btn_cancel: "❌ إلغاء",
      ch_title: "📩 تحديات البطاقات النادرة", ch_desc: "تظهر هنا تحديات اللاعبين على بطاقاتك النادرة.",
      lead_title: "🏆 أبطال السيرفر (أفضل 50)", shop_title: "🛒 متجر الحزم الأسطورية",
      shop_sub: "استدعِ أعظم شخصيات الأنمي — النوادر الحقيقية لا تظهر إلا للمحظوظين!",
      inv_title: "بطاقاتي", inv_unlimited: "∞ مخزون مفتوح", ph_search_cards: "🔍 ابحث بالاسم أو الأنمي...",
      filter_all: "الكل", btn_load_more: "عرض المزيد ⬇️",
      codex_title: "👑 سجل الأساطير والنوادر", codex_sub: "اضغط على أي بطاقة لقراءة ملفها الكامل أو تحدي مالكها",
      ph_search_rare: "🔍 ابحث عن أي أسطورة أنمي...", btn_claim: "رائع! استلام",
      set_title: "⚙️ الإعدادات", set_name: "اسم اللاعب في السيرفر:", btn_save: "حفظ",
      set_lang: "اللغة / Language:", set_bgm: "🎵 موسيقى الخلفية", set_sfx: "🔔 المؤثرات الصوتية",
      set_uid: "معرّف الحساب", set_shield: "درع حماية النوادر (PvP)", set_pool: "الشخصيات المحمّلة",
      pack_N: "حزمة البداية", pack_N_desc: "استدعاء أساسي لأبطال الأنمي",
      pack_C: "حزمة المغامر", pack_C_desc: "فرصة أكبر لأبطال مشهورين",
      pack_R: "حزمة النخبة", pack_R_desc: "مقاتلون مميزون من أشهر الأعمال",
      pack_S: "حزمة المحاربين S", pack_S_desc: "مقاتلون من النخبة بفرص رائعة لـ SR و SSR",
      pack_SR: "حزمة القادة", pack_SR_desc: "شخصيات قوية وفرصة لأساطير نادرة",
      pack_SSR: "الحزمة الأسطورية", pack_SSR_desc: "بوابتك نحو النوادر العالمية",
      pack_UR: "الحزمة الخرافية", pack_UR_desc: "مخصصة لصيادي البطاقات الفريدة",
      pack_SP: "الحزمة الملكية", pack_SP_desc: "أرقى استدعاء في عالم الملوك",
      mythic_ssr_t: "👑 حزمة SSR الخرافية", mythic_ssr_d: "بطاقة SSR مضمونة + 15,000 🪙 ذهب فوري",
      mythic_ur_t: "🔥 حزمة UR الأسطورية", mythic_ur_d: "بطاقة UR مضمونة + 50,000 🪙 ذهب فوري",
      mythic_sp_t: "🌌 حزمة SP الكونية", mythic_sp_d: "بطاقة SP نادرة مضمونة + 100,000 🪙 ذهب فوري",
      mythic_badge_gur: "مضمون", mythic_buy: "شراء بـ",
      lbl_anime: "الأنمي", lbl_pop: "الشعبية", lbl_serial: "النسخة", lbl_bio: "📜 السيرة والمعلومات",
      lbl_owners: "👑 الملّاك الحاليون", lbl_free_slots: "متاح في المتجر", lbl_unlimited_copy: "نسخة عامة غير محدودة",
      btn_challenge: "⚔️ تحدّي", btn_recycle: "♻️ تحويل إلى", btn_accept: "قبول", btn_reject: "رفض",
      msg_loading_bio: "جاري ترجمة المعلومات...", msg_no_cards: "لا توجد بطاقات بعد — افتح حزمة من المتجر!",
      msg_no_rares_stake: "لا تملك بطاقة نادرة (SSR/UR/SP) للرهان حالياً.", msg_no_gold: "⚠️ رصيد الذهب غير كافٍ!",
      msg_no_gems: "⚠️ رصيد الجواهر غير كافٍ!", msg_shield_off: "غير مفعّل",
      msg_protected: "👑 بطاقة نادرة محمية (تُربح أو تُخسر في نزال الرهان فقط)",
      msg_waiting_opp: "بانتظار خصم...", msg_your_turn: "🟢 دورك الآن! اختر بطاقة", msg_opp_turn: "⏳ بانتظار اختيار الخصم...",
      msg_memorize: "👀 احفظ مواقع البطاقات!", msg_shuffling: "🔀 جاري الخلط السريع...",
      msg_win: "🏆 فوز رائع!", msg_lose: "خسرت الجولة — حاول مجدداً!", msg_saved: "✅ تم الحفظ بنجاح!",
      msg_offline: "⚠️ لا يوجد اتصال بالإنترنت!", msg_loading_heroes: "⏳ جاري تحميل الأبطال...",
      dup_converted: "♻️ بطاقة مكررة! تم تحويلها إلى ذهب:", codex_more: "🌍 استدعاء أساطير الأنمي والمانهوا",
      codex_searching: "⏳ جاري البحث العالمي...", pop_pick_bet: "اختر رهانك (مؤقت 6 ثوانٍ لكل جولة • مضاعفة ×2):",
      pop_low: "مخاطرة خفيفة", pop_mid: "مخاطرة متوسطة", pop_high: "مخاطرة عالية",
      pop_round: "الجولة", pop_pot: "الجائزة", pop_time: "⏱️ الوقت",
      pop_cashout: "💰 سحب الأرباح", pop_double: "🔥 استمرار ×2",
      pop_lost: "💥 خسرت الرهان!", pop_timeout: "⏰ انتهى الوقت! خسرت الرهان", pop_cashed: "✅ تم سحب الأرباح بنجاح!",
      ch_cards_title: "⚔️ بطاقات التحدي", ch_cards_use: "تحدّي مالك الآن", ch_cards_empty: "لا تملك بطاقات تحدي من هذا المستوى.",
      ch_cards_no_targets: "لا يوجد ملاك آخرون متاحون حالياً.", ch_cards_converted: "⚔️ اكتمل حد السيرفر! حصلت على بطاقة تحدي:",
      ch_cards_sent: "⚔️ تم إرسال التحدي إلى المالك بنجاح!", ch_cards_refuse_pay: "رفض ودفع", ch_cards_paid: "💎 دفعت الغرامة وحميت بطاقتك.",
      ch_cards_forfeit: "⚠️ لا تملك جواهر كافية! خسرت البطاقة وعادت للمتجر.",
      bulk_title: "🛒 شراء حزم بالجملة", bulk_qty: "عدد الحزم:", bulk_total: "التكلفة:", bulk_buy: "شراء وفتح الكل ⚡",
      bulk_res: "🎉 نتائج فتح الحزم", bulk_ch_gained: "⚔️ بطاقات تحدي مكتسبة:", bulk_ok: "ممتاز ✓",
      dust_lbl: "✨ غبار البطاقات", dust_pack: "حزمة الغبار (1000 ✨)", dust_no: "⚠️ تحتاج 1000 غبار بطاقات!",
      sort_rarity: "الفرز: الأندر", sort_newest: "الفرز: الأحدث", sort_copies: "الفرز: الأكثر نسخاً", sort_pop: "الفرز: الشعبية", sort_anime: "الفرز: الأنمي",
      recycle_dups: "♻️ تدوير المكرر", recycle_done: "✨ تم تدوير النسخ الفائضة وحصلت على:", recycle_none: "لا توجد نسخ فائضة (N/C/R/S/SR) للتدوير.",
      hub_title: "👑 المركز الملكي", hub_daily: "📅 اليومي", hub_albums: "📚 الألبومات", hub_ranks: "🏅 الرتب", hub_inbox: "🔔 الوارد",
      daily_streak: "🔥 سلسلة الدخول (7 أيام)", daily_claim: "استلام", daily_claimed: "تم ✓",
      m_packs: "افتح 5 حزم في المتجر", m_duels: "اربح 3 نزالات ذاكرة", m_trivia: "أجب عن 5 ألغاز بنجاح", m_shadow: "اربح 3 جولات ظل/شعبية",
      rank_bronze_3: "برونزي III", rank_bronze_2: "برونزي II", rank_bronze_1: "برونزي I",
      rank_silver_3: "فضي III", rank_silver_2: "فضي II", rank_silver_1: "فضي I",
      rank_gold_3: "ذهبي III", rank_gold_2: "ذهبي II", rank_gold_1: "ذهبي I",
      rank_platinum_3: "بلاتيني III", rank_platinum_2: "بلاتيني II", rank_platinum_1: "بلاتيني I",
      rank_diamond_3: "ماسي III", rank_diamond_2: "ماسي II", rank_diamond_1: "ماسي I",
      rank_monarch_3: "ملكي III", rank_monarch_2: "ملكي II", rank_monarch_1: "ملكي I",
      rank_bronze: "برونزي", rank_silver: "فضي", rank_gold: "ذهبي", rank_platinum: "بلاتيني", rank_diamond: "ماسي", rank_monarch: "ملكي",
      cloud_title: "☁️ نقل ومزامنة الحساب سحابياً", cloud_code: "كودك الشخصي:", cloud_save: "☁️ حفظ نسخة سحابية الآن",
      cloud_restore: "استرجاع", cloud_ph: "أدخل كود الاسترجاع (MNR-...)", profile_avatar: "🖼️ صورة البروفايل واللقب",
      profile_title: "👤 الملف الشخصي", profile_name_lbl: "اسم اللاعب:", profile_avatar_lbl: "اختر الصورة الشخصية:", profile_title_lbl: "اللقب الأسطوري:", profile_no_title: "بدون لقب",
      lb_online: "🟢 متصل الآن", lb_offline: "⚫ غير متصل", lb_sp_cards: "👑 بطاقات SP", lb_no_sp: "لا يملك بطاقات SP حالياً.", lb_trophies: "الكؤوس", lb_total_cards: "إجمالي البطاقات", lb_rare_cards: "النوادر", lb_tap_hint: "اضغط لعرض الملف",
      tut_next: "التالي ←", tut_done: "انطلق للعب! 🚀",
      tut_1_t: "👑 بطاقات بنسخ عالمية محدودة", tut_1_d: "كل شخصية SP توجد منها نسخة واحدة فقط في السيرفر (#1/1)، و3 نسخ لـ UR، و10 نسخ لـ SSR!",
      tut_2_t: "⚔️ بطاقات التحدي والرهان", tut_2_d: "عند اكتمال حد السيرفر تحصل على بطاقة تحدي تتيح لك تحدي المالك: إما يقبل النزال أو يدفع الغرامة أو يخسر بطاقته!",
      tut_3_t: "🎁 المركز الملكي والأطوار", tut_3_d: "اضغط زر التاج 👑 لجمع مكافآت الدخول اليومي والمهام والألبومات، ونافس في الذاكرة والألغاز والظل وأونلاين 1v1.",
      ch_wait_accept: "⏳ بانتظار قبول الخصم:", ch_offline_queued: "📩 تم إرسال التحدي! سيصل الإشعار للخصم فور اتصاله باللعبة.",
      ch_accepted_enter: "⚔️ قبل التحدي! جاري دخول المباراة...", ch_declined_opp: "❌ رفض الخصم التحدي.", ch_cancelled_by_you: "↩️ تم إلغاء التحدي المرسل.",
      notif_ch_title: "⚔️ لديك تحدٍ جديد!", notif_ch_body: "يتحداك على", set_notif: "🔔 إشعارات التحديات على الهاتف",
      notif_on: "مفعّلة ✓", notif_live_on: "تنبيهات فورية ✓", notif_off: "معطّلة", notif_enable: "تفعيل الآن", notif_denied: "إعادة المحاولة",
      notif_hint_granted: "✅ إشعارات الهاتف والنظام مفعّلة بالكامل عند الاتصال.",
      notif_hint_webview: "✅ التنبيهات المباشرة + الصوت + الاهتزاز تعمل تلقائياً أثناء الاتصال بالإنترنت.",
      notif_hint_denied: "⚠️ الإشعارات الفورية مفعّلة باللعبة؛ لتنبيهات النظام افتح إعدادات التطبيق ← الإشعارات ← سماح.",
      notif_open_ch: "عرض ⚔️", codex_show_more: "⬇️ عرض المزيد من النوادر", hub_albums_search: "🔍 ابحث عن أنمي أو مانهوا...",
      btn_epic_art: "🖼️ تبديل لأفخم صورة للشخصية", btn_epic_loading: "⏳ جارٍ جلب أفخم الصور..."
    },
    en: {
      app_title: "Anime Card Legends", app_subtitle: "Collect Rares • Duel Online • Claim the Throne",
      start_play: "Start Game", nav_arena: "Arena", nav_online: "Online 1v1", nav_shop: "Shop", nav_cards: "My Cards", nav_codex: "Rare Codex",
      solo_shuffle: "🎴 6-Card Duel", solo_trivia: "🧠 Anime Trivia", solo_pop: "🔥 Popularity", solo_shadow: "👁️ Shadow Guess",
      shuffle_title: "Memory Duel (6 Cards)", shuffle_ready: "Choose difficulty & start",
      diff_normal: "Normal (+2 💎)", diff_hard: "Hard (+3 💎)", diff_legend: "Legendary (+4 💎)",
      lbl_you: "You", lbl_opp: "Opponent", shuffle_hint: "Memorize card positions!", btn_start_duel: "⚡ Start Duel",
      trivia_title: "Character & Ability Trivia", lbl_streak: "Streak",
      tmode_img: "🖼️ Image", tmode_sil: "🗡️ Weapon / Power", tmode_lore: "📜 Story / Lore",
      trivia_who: "Who is this character?", trivia_clue: "Guess by weapon or power!", trivia_lore: "Who does this story belong to?",
      btn_5050: "✂️ Remove 1 (50 🪙)", btn_skip: "⏭️ New Question", pop_title: "Which character is more popular?",
      shadow_title: "👁️ Shadow & Close-Up Challenge", shadow_mode_sil: "🌑 Silhouette", shadow_mode_zoom: "🔍 Close-Up",
      shadow_q: "Who is behind this shadow?", shadow_q_zoom: "Who is in this close-up?", shadow_timeout: "⏰ Time's up!",
      online_tab_arena: "⚔️ 1v1 Arena", online_tab_challenges: "📩 Challenges", online_tab_leaders: "🏆 Leaderboard",
      online_title: "Live 6-Card Duel", online_sub: "Pick your duel mode and battle live with a room code",
      lbl_duel_mode: "Select Duel Mode:", mode_safe_title: "Safe Duel", mode_safe_desc: "Gold + Gems + Trophies with zero risk",
      mode_gems_title: "Gem Wager", mode_gems_desc: "30 / 100 / 1000 💎 with mutual consent",
      mode_card_title: "Rare Card Stake", mode_card_desc: "High-stakes clash for rare limited cards",
      lbl_pick_stake: "Tap your rare card to stake:", btn_create_room: "➕ Create Duel Room",
      btn_quick_match: "⚡ Auto Matchmaking (Quick Match)", btn_cancel_qm: "✖️ Cancel Quick Match...",
      ph_room_code: "4-digit code", btn_join_room: "Join", lbl_room_code: "Code", btn_leave: "Leave",
      consent_warn: "⚠️ Wager Duel: Both players must agree before starting", btn_agree: "✅ Agree to Stake", btn_cancel: "❌ Cancel",
      ch_title: "📩 Rare Card Challenges", ch_desc: "Incoming challenges for your rare cards appear here.",
      lead_title: "🏆 Server Champions (Top 50)", shop_title: "🛒 Legendary Pack Shop",
      shop_sub: "Summon iconic anime heroes — true limited rares await the luckiest!",
      inv_title: "My Cards", inv_unlimited: "∞ Unlimited Vault", ph_search_cards: "🔍 Search by name or anime...",
      filter_all: "All", btn_load_more: "Load More ⬇️",
      codex_title: "👑 Legends & Rares Codex", codex_sub: "Tap any card to read its full dossier or challenge its owner",
      ph_search_rare: "🔍 Search any anime legend...", btn_claim: "Awesome! Claim",
      set_title: "⚙️ Settings", set_name: "Server Player Name:", btn_save: "Save",
      set_lang: "Language:", set_bgm: "🎵 Background Music", set_sfx: "🔔 Sound Effects",
      set_uid: "Account ID", set_shield: "Protection Shield", set_pool: "Loaded Characters",
      pack_N: "Starter Pack", pack_N_desc: "Core anime heroes summon", pack_C: "Adventurer Pack", pack_C_desc: "Fan-favorite heroes",
      pack_R: "Elite Pack", pack_R_desc: "Iconic fighters from hit series", pack_S: "S-Tier Pack", pack_S_desc: "Elite S fighters with strong SR/SSR odds",
      pack_SR: "Captain Pack", pack_SR_desc: "Strong heroes & legends", pack_SSR: "Mythic Pack", pack_SSR_desc: "Gateway to global rares",
      pack_UR: "Ultra Pack", pack_UR_desc: "For rare card hunters", pack_SP: "Monarch Pack", pack_SP_desc: "The ultimate royal summon",
      mythic_ssr_t: "👑 Mythic SSR Pack", mythic_ssr_d: "Guaranteed SSR + 15,000 🪙 Instant Gold",
      mythic_ur_t: "🔥 Legendary UR Pack", mythic_ur_d: "Guaranteed UR + 50,000 🪙 Instant Gold",
      mythic_sp_t: "🌌 Cosmic SP Pack", mythic_sp_d: "Guaranteed Rare SP + 100,000 🪙 Instant Gold",
      mythic_badge_gur: "Guaranteed", mythic_buy: "Buy for",
      lbl_anime: "Anime", lbl_pop: "Popularity", lbl_serial: "Edition", lbl_bio: "📜 Biography & Lore",
      lbl_owners: "👑 Current Owners", lbl_free_slots: "Available in Shop", lbl_unlimited_copy: "Standard Unlimited Edition",
      btn_challenge: "⚔️ Challenge", btn_recycle: "♻️ Convert to", btn_accept: "Accept", btn_reject: "Decline",
      msg_loading_bio: "Loading dossier...", msg_no_cards: "No cards yet — open a pack in the Shop!",
      msg_no_rares_stake: "No limited rare card (SSR/UR/SP) to stake.", msg_no_gold: "⚠️ Not enough Gold!",
      msg_no_gems: "⚠️ Not enough Gems!", msg_shield_off: "Inactive",
      msg_protected: "👑 Protected Rare Card", msg_waiting_opp: "Waiting for opponent...",
      msg_your_turn: "🟢 Your turn! Pick a card", msg_opp_turn: "⏳ Waiting for opponent...",
      msg_memorize: "👀 Memorize the 6 cards!", msg_shuffling: "🔀 Rapid shuffling...",
      msg_win: "🏆 Victory!", msg_lose: "Defeat — try again!", msg_saved: "✅ Saved!",
      msg_offline: "⚠️ Offline!", msg_loading_heroes: "⏳ Loading heroes...",
      dup_converted: "♻️ Duplicate! Converted to Gold:", codex_more: "🌍 Summon Anime & Manhwa Legends",
      codex_searching: "⏳ Searching worldwide...", pop_pick_bet: "Pick your wager (6s timer • Double ×2):",
      pop_low: "Low Risk", pop_mid: "Medium Risk", pop_high: "High Risk",
      pop_round: "Round", pop_pot: "Pot", pop_time: "⏱️ Time",
      pop_cashout: "💰 Cash Out", pop_double: "🔥 Double ×2",
      pop_lost: "💥 Wager lost!", pop_timeout: "⏰ Time's up!", pop_cashed: "✅ Prize collected!",
      ch_cards_title: "⚔️ Challenge Cards", ch_cards_use: "Challenge Owner", ch_cards_empty: "No challenge cards of this tier.",
      ch_cards_no_targets: "No other owners available right now.", ch_cards_converted: "⚔️ Server cap reached! Got Challenge Card:",
      ch_cards_sent: "⚔️ Challenge sent to owner!", ch_cards_refuse_pay: "Refuse & Pay", ch_cards_paid: "💎 Penalty paid. Card safe.",
      ch_cards_forfeit: "⚠️ Not enough gems! Card lost & returned to shop.",
      bulk_title: "🛒 Bulk Pack Purchase", bulk_qty: "Quantity:", bulk_total: "Total:", bulk_buy: "Buy & Open All ⚡",
      bulk_res: "🎉 Pack Results", bulk_ch_gained: "⚔️ Challenge Cards Gained:", bulk_ok: "Awesome ✓",
      dust_lbl: "✨ Card Dust", dust_pack: "Dust Pack (1000 ✨)", dust_no: "⚠️ Requires 1000 Card Dust!",
      sort_rarity: "Sort: Rarest", sort_newest: "Sort: Newest", sort_copies: "Sort: Most Copies", sort_pop: "Sort: Popularity", sort_anime: "Sort: Anime",
      recycle_dups: "♻️ Recycle Extras", recycle_done: "✨ Recycled extra copies for:", recycle_none: "No extra N/C/R/S/SR copies to recycle.",
      hub_title: "👑 Royal Hub", hub_daily: "📅 Daily", hub_albums: "📚 Albums", hub_ranks: "🏅 Ranks", hub_inbox: "🔔 Inbox",
      daily_streak: "🔥 7-Day Login Streak", daily_claim: "Claim", daily_claimed: "Done ✓",
      m_packs: "Open 5 Shop Packs", m_duels: "Win 3 Memory Duels", m_trivia: "Answer 5 Trivia Correctly", m_shadow: "Win 3 Shadow/Pop Rounds",
      rank_bronze_3: "Bronze III", rank_bronze_2: "Bronze II", rank_bronze_1: "Bronze I",
      rank_silver_3: "Silver III", rank_silver_2: "Silver II", rank_silver_1: "Silver I",
      rank_gold_3: "Gold III", rank_gold_2: "Gold II", rank_gold_1: "Gold I",
      rank_platinum_3: "Platinum III", rank_platinum_2: "Platinum II", rank_platinum_1: "Platinum I",
      rank_diamond_3: "Diamond III", rank_diamond_2: "Diamond II", rank_diamond_1: "Diamond I",
      rank_monarch_3: "Royal III", rank_monarch_2: "Royal II", rank_monarch_1: "Royal I",
      rank_bronze: "Bronze", rank_silver: "Silver", rank_gold: "Gold", rank_platinum: "Platinum", rank_diamond: "Diamond", rank_monarch: "Royal",
      cloud_title: "☁️ Cloud Account Sync", cloud_code: "Your Sync Code:", cloud_save: "☁️ Save Cloud Backup",
      cloud_restore: "Restore", cloud_ph: "Enter Sync Code (MNR-...)", profile_avatar: "🖼️ Profile Avatar & Title",
      profile_title: "👤 Player Profile", profile_name_lbl: "Player Name:", profile_avatar_lbl: "Choose Avatar:", profile_title_lbl: "Legendary Title:", profile_no_title: "No Title",
      lb_online: "🟢 Online Now", lb_offline: "⚫ Offline", lb_sp_cards: "👑 SP Cards", lb_no_sp: "No SP cards yet.", lb_trophies: "Trophies", lb_total_cards: "Total Cards", lb_rare_cards: "Rare Cards", lb_tap_hint: "Tap to view profile",
      tut_next: "Next →", tut_done: "Let's Play! 🚀",
      tut_1_t: "👑 Globally Limited Rares", tut_1_d: "Only 1 SP copy exists server-wide (#1/1), 3 copies for UR, and 10 copies for SSR!",
      tut_2_t: "⚔️ Challenge Cards & Stakes", tut_2_d: "Pulling a capped rare grants a Challenge Card: challenge the owner to duel, pay gems, or forfeit the card!",
      tut_3_t: "🎁 Royal Hub & Modes", tut_3_d: "Tap the Crown 👑 for Daily Streaks, Missions, Albums & Inbox, and battle in Arena & Online 1v1.",
      ch_wait_accept: "⏳ Waiting for acceptance:", ch_offline_queued: "📩 Challenge sent! Opponent will be notified as soon as they connect.",
      ch_accepted_enter: "⚔️ accepted! Entering duel...", ch_declined_opp: "❌ Opponent declined the challenge.", ch_cancelled_by_you: "↩️ Challenge cancelled.",
      notif_ch_title: "⚔️ New Challenge Incoming!", notif_ch_body: "challenges you for", set_notif: "🔔 Phone Challenge Notifications",
      notif_on: "Enabled ✓", notif_live_on: "Live Alerts ✓", notif_off: "Paused", notif_enable: "Enable Now", notif_denied: "Retry / Guide",
      notif_hint_granted: "✅ Phone & system challenge notifications are fully enabled while online.",
      notif_hint_webview: "✅ Live heads-up alerts, sound & vibration work automatically while online.",
      notif_hint_denied: "⚠️ In-game live alerts are active; allow Notifications in your browser/app Settings for OS alerts.",
      notif_open_ch: "View ⚔️", codex_show_more: "⬇️ Show More Rares", hub_albums_search: "🔍 Search anime or manhwa...",
      btn_epic_art: "🖼️ Switch to More Epic Art", btn_epic_loading: "⏳ Fetching epic art..."
    },
    fr: {
      app_title: "Légendes des Cartes Anime", app_subtitle: "Collectionne les Rares • Duel en Ligne",
      start_play: "Jouer", nav_arena: "Arène", nav_online: "En ligne", nav_shop: "Boutique", nav_cards: "Mes Cartes", nav_codex: "Raretés",
      solo_shuffle: "🎴 Duel 6 Cartes", solo_trivia: "🧠 Quiz Anime", solo_pop: "🔥 Popularité", solo_shadow: "👁️ Ombre",
      shuffle_title: "Duel Mémoire (6 Cartes)", shuffle_ready: "Choisis la difficulté",
      diff_normal: "Normal (+2 💎)", diff_hard: "Difficile (+3 💎)", diff_legend: "Légendaire (+4 💎)",
      lbl_you: "Toi", lbl_opp: "Adversaire", shuffle_hint: "Mémorise les cartes !", btn_start_duel: "⚡ Lancer le Duel",
      trivia_title: "Quiz Personnages", lbl_streak: "Série", tmode_img: "🖼️ Image", tmode_sil: "🗡️ Arme / Pouvoir", tmode_lore: "📜 Histoire",
      trivia_who: "Qui est ce personnage ?", trivia_clue: "Devine grâce au pouvoir !", trivia_lore: "À qui appartient cette histoire ?",
      btn_5050: "✂️ Retirer 1 (50 🪙)", btn_skip: "⏭️ Suivant", pop_title: "Quel personnage est le plus populaire ?",
      shadow_title: "👁️ Défi Ombre & Zoom", shadow_mode_sil: "🌑 Silhouette", shadow_mode_zoom: "🔍 Gros Plan",
      shadow_q: "Qui se cache derrière cette ombre ?", shadow_q_zoom: "Qui est sur ce gros plan ?", shadow_timeout: "⏰ Temps écoulé !",
      online_tab_arena: "⚔️ Arène 1v1", online_tab_challenges: "📩 Défis", online_tab_leaders: "🏆 Classement",
      online_title: "Duel Direct 6 Cartes", online_sub: "Affronte un joueur avec un code",
      lbl_duel_mode: "Mode de Duel :", mode_safe_title: "Duel Sûr", mode_safe_desc: "Or + Gemmes + Trophées sans risque",
      mode_gems_title: "Pari Gemmes", mode_gems_desc: "30 / 100 / 1000 💎 avec accord mutuel",
      mode_card_title: "Pari Carte Rare", mode_card_desc: "Duel décisif pour cartes rares",
      lbl_pick_stake: "Choisis ta carte rare :", btn_create_room: "➕ Créer une Salle",
      btn_quick_match: "⚡ Recherche Automatique (Quick Match)", btn_cancel_qm: "✖️ Annuler la recherche...",
      ph_room_code: "Code à 4 chiffres", btn_join_room: "Rejoindre", lbl_room_code: "Code", btn_leave: "Quitter",
      consent_warn: "⚠️ Accord des deux joueurs requis", btn_agree: "✅ Accepter", btn_cancel: "❌ Annuler",
      ch_title: "📩 Défis de Cartes Rares", ch_desc: "Les défis pour tes cartes rares s'affichent ici.",
      lead_title: "🏆 Top 50", shop_title: "🛒 Boutique de Packs", shop_sub: "Invoque les plus grands héros !",
      inv_title: "Mes Cartes", inv_unlimited: "∞ Stock Illimité", ph_search_cards: "🔍 Chercher...",
      filter_all: "Tout", btn_load_more: "Afficher plus ⬇️", codex_title: "👑 Codex des Légendes",
      codex_sub: "Clique sur une carte pour voir son dossier", ph_search_rare: "🔍 Chercher...", btn_claim: "Récupérer",
      set_title: "⚙️ Paramètres", set_name: "Nom :", btn_save: "Enregistrer", set_lang: "Langue :",
      set_bgm: "🎵 Musique", set_sfx: "🔔 Effets", set_uid: "ID", set_shield: "Bouclier", set_pool: "Personnages",
      pack_N: "Pack Débutant", pack_N_desc: "Invocation de base", pack_C: "Pack Aventurier", pack_C_desc: "Héros appréciés",
      pack_R: "Pack Élite", pack_R_desc: "Combattants célèbres", pack_S: "Pack Rang S", pack_S_desc: "Combattants S avec bonnes chances SR/SSR",
      pack_SR: "Pack Capitaine", pack_SR_desc: "Héros puissants", pack_SSR: "Pack Mythique", pack_SSR_desc: "Éditions rares",
      pack_UR: "Pack Ultra", pack_UR_desc: "Chasseurs de rares", pack_SP: "Pack Royal", pack_SP_desc: "Invocation suprême",
      mythic_ssr_t: "👑 Pack SSR Mythique", mythic_ssr_d: "SSR garanti + 15 000 🪙 Or",
      mythic_ur_t: "🔥 Pack UR Légendaire", mythic_ur_d: "UR garanti + 50 000 🪙 Or",
      mythic_sp_t: "🌌 Pack SP Cosmique", mythic_sp_d: "SP rare garanti + 100 000 🪙 Or",
      mythic_badge_gur: "Garanti", mythic_buy: "Acheter",
      lbl_anime: "Anime", lbl_pop: "Popularité", lbl_serial: "Édition", lbl_bio: "📜 Biographie",
      lbl_owners: "👑 Propriétaires", lbl_free_slots: "Dispo", lbl_unlimited_copy: "Standard",
      btn_challenge: "⚔️ Défier", btn_recycle: "♻️ Convertir", btn_accept: "Accepter", btn_reject: "Refuser",
      msg_loading_bio: "Traduction...", msg_no_cards: "Aucune carte !", msg_no_rares_stake: "Aucune carte rare.",
      msg_no_gold: "⚠️ Pas assez d'or !", msg_no_gems: "⚠️ Pas assez de gemmes !", msg_shield_off: "Inactif",
      msg_protected: "👑 Carte Protégée", msg_waiting_opp: "En attente...", msg_your_turn: "🟢 À toi !",
      msg_opp_turn: "⏳ Tour adverse...", msg_memorize: "👀 Mémorise !", msg_shuffling: "🔀 Mélange...",
      msg_win: "🏆 Victoire !", msg_lose: "Défaite !", msg_saved: "✅ Enregistré !",
      msg_offline: "⚠️ Hors ligne !", msg_loading_heroes: "⏳ Chargement des héros...",
      dup_converted: "♻️ Double ! Or :", codex_more: "🌍 Invoquer Légendes Anime & Manhwa", codex_searching: "⏳ Recherche...",
      pop_pick_bet: "Choisis ta mise (6s • ×2) :", pop_low: "Faible", pop_mid: "Moyen", pop_high: "Haut",
      pop_round: "Manche", pop_pot: "Gains", pop_time: "⏱️ Temps",
      pop_cashout: "💰 Encaisser", pop_double: "🔥 Doubler ×2", pop_lost: "💥 Perdu !", pop_timeout: "⏰ Temps écoulé !", pop_cashed: "✅ Encaissé !",
      ch_cards_title: "⚔️ Cartes de Défi", ch_cards_use: "Défier", ch_cards_empty: "Aucune carte de défi de ce rang.",
      ch_cards_no_targets: "Aucun autre propriétaire disponible.", ch_cards_converted: "⚔️ Limite atteinte ! Carte de défi :",
      ch_cards_sent: "⚔️ Défi envoyé !", ch_cards_refuse_pay: "Refuser & Payer", ch_cards_paid: "💎 Pénalité payée.",
      ch_cards_forfeit: "⚠️ Gemmes insuffisantes ! Carte perdue.", bulk_title: "🛒 Achat en Gros", bulk_qty: "Quantité :",
      bulk_total: "Total :", bulk_buy: "Acheter & Ouvrir ⚡", bulk_res: "🎉 Résultats", bulk_ch_gained: "⚔️ Cartes de défi :", bulk_ok: "Super ✓",
      dust_lbl: "✨ Poussière", dust_pack: "Pack Poussière (1000 ✨)", dust_no: "⚠️ 1000 Poussières requises !",
      sort_rarity: "Tri : Rareté", sort_newest: "Tri : Récentes", sort_copies: "Tri : Copies", sort_pop: "Tri : Popularité", sort_anime: "Tri : Anime",
      recycle_dups: "♻️ Recycler Doublons", recycle_done: "✨ Doublons recyclés :", recycle_none: "Aucun doublon N/C/R/S/SR.",
      hub_title: "👑 Centre Royal", hub_daily: "📅 Quotidien", hub_albums: "📚 Albums", hub_ranks: "🏅 Rangs", hub_inbox: "🔔 Boîte",
      daily_streak: "🔥 Série de 7 Jours", daily_claim: "Réclamer", daily_claimed: "Fait ✓",
      m_packs: "Ouvrir 5 packs", m_duels: "Gagner 3 duels mémoire", m_trivia: "5 bonnes réponses quiz", m_shadow: "Gagner 3 manches Ombre/Pop",
      rank_bronze_3: "Bronze III", rank_bronze_2: "Bronze II", rank_bronze_1: "Bronze I",
      rank_silver_3: "Argent III", rank_silver_2: "Argent II", rank_silver_1: "Argent I",
      rank_gold_3: "Or III", rank_gold_2: "Or II", rank_gold_1: "Or I",
      rank_platinum_3: "Platine III", rank_platinum_2: "Platine II", rank_platinum_1: "Platine I",
      rank_diamond_3: "Diamant III", rank_diamond_2: "Diamant II", rank_diamond_1: "Diamant I",
      rank_monarch_3: "Royal III", rank_monarch_2: "Royal II", rank_monarch_1: "Royal I",
      rank_bronze: "Bronze", rank_silver: "Argent", rank_gold: "Or", rank_platinum: "Platine", rank_diamond: "Diamant", rank_monarch: "Royal",
      cloud_title: "☁️ Sauvegarde Cloud", cloud_code: "Ton Code :", cloud_save: "☁️ Sauvegarder",
      cloud_restore: "Restaurer", cloud_ph: "Code (MNR-...)", profile_avatar: "🖼️ Avatar & Titre",
      profile_title: "👤 Profil du Joueur", profile_name_lbl: "Nom :", profile_avatar_lbl: "Avatar :", profile_title_lbl: "Titre :", profile_no_title: "Aucun titre",
      lb_online: "🟢 En ligne", lb_offline: "⚫ Hors ligne", lb_sp_cards: "👑 Cartes SP", lb_no_sp: "Aucune carte SP.", lb_trophies: "Trophées", lb_total_cards: "Total Cartes", lb_rare_cards: "Rares", lb_tap_hint: "Voir le profil",
      tut_next: "Suivant →", tut_done: "C'est parti ! 🚀",
      tut_1_t: "👑 Cartes Rares Limitées", tut_1_d: "1 seule copie SP par serveur (#1/1), 3 UR et 10 SSR !",
      tut_2_t: "⚔️ Cartes de Défi", tut_2_d: "Les doublons deviennent des Cartes de Défi pour affronter les propriétaires !",
      tut_3_t: "🎁 Centre Royal & Modes", tut_3_d: "Clique sur 👑 pour les missions quotidiennes, albums et défis.",
      ch_wait_accept: "⏳ En attente d'acceptation :", ch_offline_queued: "📩 Défi envoyé !", ch_accepted_enter: "⚔️ a accepté !",
      ch_declined_opp: "❌ Défi refusé.", ch_cancelled_by_you: "↩️ Défi annulé.",
      notif_ch_title: "⚔️ Nouveau Défi Reçu !", notif_ch_body: "te défie pour", set_notif: "🔔 Notifications des Défis",
      notif_on: "Activées ✓", notif_live_on: "Alertes Direct ✓", notif_off: "Désactivées", notif_enable: "Activer", notif_denied: "Réessayer",
      notif_hint_granted: "✅ Notifications activées en ligne.", notif_hint_webview: "✅ Alertes directes actives.", notif_hint_denied: "⚠️ Autorisez les notifications dans les réglages.",
      notif_open_ch: "Voir ⚔️", codex_show_more: "⬇️ Afficher Plus", hub_albums_search: "🔍 Chercher anime ou manhwa...",
      btn_epic_art: "🖼️ Changer d'image épique", btn_epic_loading: "⏳ Recherche d'images..."
    },
    ja: {
      app_title: "アニメカード・レジェンド", app_subtitle: "限定レア収集 • オンライン対戦",
      start_play: "ゲーム開始", nav_arena: "アリーナ", nav_online: "オンライン", nav_shop: "ショップ", nav_cards: "所持カード", nav_codex: "限定図鑑",
      solo_shuffle: "🎴 6枚決闘", solo_trivia: "🧠 クイズ", solo_pop: "🔥 人気対決", solo_shadow: "👁️ シルエット",
      shuffle_title: "記憶決闘 (6枚)", shuffle_ready: "難易度を選択",
      diff_normal: "普通 (+2 💎)", diff_hard: "難しい (+3 💎)", diff_legend: "伝説 (+4 💎)",
      lbl_you: "あなた", lbl_opp: "相手", shuffle_hint: "位置を記憶せよ！", btn_start_duel: "⚡ 決闘開始",
      trivia_title: "アニメクイズ", lbl_streak: "連勝", tmode_img: "🖼️ 画像", tmode_sil: "🗡️ 武器・能力", tmode_lore: "📜 ストーリー",
      trivia_who: "このキャラは誰？", trivia_clue: "ヒントから当てよう！", trivia_lore: "この物語の主人公は？",
      btn_5050: "✂️ 1択削除 (50 🪙)", btn_skip: "⏭️ 次の問題", pop_title: "より人気のあるキャラは？",
      shadow_title: "👁️ シルエット＆ズームクイズ", shadow_mode_sil: "🌑 シルエット", shadow_mode_zoom: "🔍 ズーム",
      shadow_q: "この影のキャラは誰？", shadow_q_zoom: "このアップは誰？", shadow_timeout: "⏰ 時間切れ！",
      online_tab_arena: "⚔️ 1対1対戦", online_tab_challenges: "📩 挑戦状", online_tab_leaders: "🏆 ランキング",
      online_title: "リアルタイム6枚決闘", online_sub: "ルームコードで対戦しよう",
      lbl_duel_mode: "モード選択：", mode_safe_title: "安全マッチ", mode_safe_desc: "リスクなしで報酬獲得",
      mode_gems_title: "ジェム賭け戦", mode_gems_desc: "30 / 100 / 1000 💎",
      mode_card_title: "限定カード争奪戦", mode_card_desc: "希少カードを懸けた勝負",
      lbl_pick_stake: "賭けるレアカードを選択：", btn_create_room: "➕ ルーム作成",
      btn_quick_match: "⚡ 自動マッチング (Quick Match)", btn_cancel_qm: "✖️ 検索をキャンセル...",
      ph_room_code: "4桁コード", btn_join_room: "参加", lbl_room_code: "コード", btn_leave: "退出",
      consent_warn: "⚠️ 双方の同意が必要です", btn_agree: "✅ 同意", btn_cancel: "❌ キャンセル",
      ch_title: "📩 挑戦状", ch_desc: "届いた挑戦状が表示されます。", lead_title: "🏆 トップ50",
      shop_title: "🛒 ガチャショップ", shop_sub: "名作アニメの英雄を召喚！",
      inv_title: "所持カード", inv_unlimited: "∞ 無制限", ph_search_cards: "🔍 検索...",
      filter_all: "すべて", btn_load_more: "さらに表示 ⬇️", codex_title: "👑 伝説レア図鑑",
      codex_sub: "タップして詳細を確認", ph_search_rare: "🔍 検索...", btn_claim: "受け取る！",
      set_title: "⚙️ 設定", set_name: "名前：", btn_save: "保存", set_lang: "言語 :",
      set_bgm: "🎵 BGM", set_sfx: "🔔 効果音", set_uid: "ID", set_shield: "シールド", set_pool: "キャラ数",
      pack_N: "スターター", pack_N_desc: "基本召喚", pack_C: "冒険者", pack_C_desc: "定番ヒーロー",
      pack_R: "エリート", pack_R_desc: "精鋭キャラ", pack_S: "Sランク", pack_S_desc: "精鋭Sファイター召喚",
      pack_SR: "隊長", pack_SR_desc: "強力キャラ", pack_SSR: "神話", pack_SSR_desc: "限定レアへの扉",
      pack_UR: "ウルトラ", pack_UR_desc: "レアハンター専用", pack_SP: "王族", pack_SP_desc: "最高峰の召喚",
      mythic_ssr_t: "👑 神話SSRパック", mythic_ssr_d: "SSR確定 + 15,000 🪙",
      mythic_ur_t: "🔥 伝説URパック", mythic_ur_d: "UR確定 + 50,000 🪙",
      mythic_sp_t: "🌌 宇宙SPパック", mythic_sp_d: "SP確定 + 100,000 🪙",
      mythic_badge_gur: "確定", mythic_buy: "購入",
      lbl_anime: "作品名", lbl_pop: "人気度", lbl_serial: "シリアル", lbl_bio: "📜 プロフィール",
      lbl_owners: "👑 所有者", lbl_free_slots: "在庫", lbl_unlimited_copy: "通常版",
      btn_challenge: "⚔️ 挑戦", btn_recycle: "♻️ 変換", btn_accept: "承諾", btn_reject: "拒否",
      msg_loading_bio: "翻訳中...", msg_no_cards: "カードがありません", msg_no_rares_stake: "レアカードがありません",
      msg_no_gold: "⚠️ ゴールド不足！", msg_no_gems: "⚠️ ジェム不足！", msg_shield_off: "未発動",
      msg_protected: "👑 保護カード", msg_waiting_opp: "待機中...", msg_your_turn: "🟢 あなたの番！",
      msg_opp_turn: "⏳ 相手の番...", msg_memorize: "👀 記憶せよ！", msg_shuffling: "🔀 シャッフル中...",
      msg_win: "🏆 勝利！", msg_lose: "敗北！", msg_saved: "✅ 保存しました！",
      msg_offline: "⚠️ オフラインです！", msg_loading_heroes: "⏳ ヒーロー読込中...",
      dup_converted: "♻️ 重複！ゴールド:", codex_more: "🌍 アニメ・マンガ伝説召喚", codex_searching: "⏳ 検索中...",
      pop_pick_bet: "賭け金を選択 (6秒 • 2倍)：", pop_low: "低", pop_mid: "中", pop_high: "高",
      pop_round: "ラウンド", pop_pot: "賞金", pop_time: "⏱️ 時間",
      pop_cashout: "💰 獲得", pop_double: "🔥 2倍", pop_lost: "💥 没収！", pop_timeout: "⏰ 時間切れ！", pop_cashed: "✅ 獲得！",
      ch_cards_title: "⚔️ チャレンジカード", ch_cards_use: "所有者に挑戦", ch_cards_empty: "カードがありません。",
      ch_cards_no_targets: "現在挑戦できる所有者がいません。", ch_cards_converted: "⚔️ 上限到達！チャレンジカード獲得:",
      ch_cards_sent: "⚔️ 挑戦を送信しました！", ch_cards_refuse_pay: "拒否して支払う", ch_cards_paid: "💎 ペナルティ支払い完了。",
      ch_cards_forfeit: "⚠️ ジェム不足！カード没収。", bulk_title: "🛒 まとめ買い", bulk_qty: "パック数:",
      bulk_total: "合計:", bulk_buy: "購入して一括開封 ⚡", bulk_res: "🎉 開封結果", bulk_ch_gained: "⚔️ チャレンジカード:", bulk_ok: "OK ✓",
      dust_lbl: "✨ カードダスト", dust_pack: "ダストパック (1000 ✨)", dust_no: "⚠️ 1000ダスト必要です！",
      sort_rarity: "並替: レア度", sort_newest: "並替: 新着", sort_copies: "並替: 所持数", sort_pop: "並替: 人気", sort_anime: "並替: 作品名",
      recycle_dups: "♻️ 重複分解", recycle_done: "✨ ダストを獲得:", recycle_none: "分解できる重複カードがありません。",
      hub_title: "👑 ロイヤルハブ", hub_daily: "📅 デイリー", hub_albums: "📚 アルバム", hub_ranks: "🏅 ランク", hub_inbox: "🔔 受信箱",
      daily_streak: "🔥 7日間ログイン連続", daily_claim: "受取", daily_claimed: "済 ✓",
      m_packs: "パックを5回開封", m_duels: "記憶決闘で3勝", m_trivia: "クイズに5問正解", m_shadow: "影/人気で3勝",
      rank_bronze_3: "ブロンズ III", rank_bronze_2: "ブロンズ II", rank_bronze_1: "ブロンズ I",
      rank_silver_3: "シルバー III", rank_silver_2: "シルバー II", rank_silver_1: "シルバー I",
      rank_gold_3: "ゴールド III", rank_gold_2: "ゴールド II", rank_gold_1: "ゴールド I",
      rank_platinum_3: "プラチナ III", rank_platinum_2: "プラチナ II", rank_platinum_1: "プラチナ I",
      rank_diamond_3: "ダイヤ III", rank_diamond_2: "ダイヤ II", rank_diamond_1: "ダイヤ I",
      rank_monarch_3: "ロイヤル III", rank_monarch_2: "ロイヤル II", rank_monarch_1: "ロイヤル I",
      rank_bronze: "ブロンズ", rank_silver: "シルバー", rank_gold: "ゴールド", rank_platinum: "プラチナ", rank_diamond: "ダイヤ", rank_monarch: "ロイヤル",
      cloud_title: "☁️ クラウド同期", cloud_code: "同期コード:", cloud_save: "☁️ クラウド保存",
      cloud_restore: "復元", cloud_ph: "コード入力 (MNR-...)", profile_avatar: "🖼️ アバター＆称号",
      profile_title: "👤 プロフィール", profile_name_lbl: "プレイヤー名:", profile_avatar_lbl: "アバターを選択:", profile_title_lbl: "伝説の称号:", profile_no_title: "称号なし",
      lb_online: "🟢 オンライン", lb_offline: "⚫ オフライン", lb_sp_cards: "👑 SPカード", lb_no_sp: "SPカードなし", lb_trophies: "トロフィー", lb_total_cards: "総カード", lb_rare_cards: "レア", lb_tap_hint: "詳細表示",
      tut_next: "次へ →", tut_done: "プレイ開始！🚀",
      tut_1_t: "👑 サーバー限定レア", tut_1_d: "SPは1枚(#1/1)、URは3枚、SSRは10枚限定！",
      tut_2_t: "⚔️ チャレンジカード", tut_2_d: "上限超えはチャレンジカードに変換！",
      tut_3_t: "🎁 ロイヤルハブ＆対戦", tut_3_d: "王冠👑ボタンでデイリー報酬・アルバム・受信箱を確認できます。",
      ch_wait_accept: "⏳ 相手の承諾待ち:", ch_offline_queued: "📩 挑戦を送信しました！", ch_accepted_enter: "⚔️ 承諾されました！",
      ch_declined_opp: "❌ 辞退しました。", ch_cancelled_by_you: "↩️ キャンセルしました。",
      notif_ch_title: "⚔️ 新しい挑戦状！", notif_ch_body: "からの挑戦:", set_notif: "🔔 挑戦通知",
      notif_on: "有効 ✓", notif_live_on: "ライブ通知 ✓", notif_off: "オフ", notif_enable: "有効にする", notif_denied: "再試行",
      notif_hint_granted: "✅ 通知は有効です。", notif_hint_webview: "✅ ライブ通知が有効です。", notif_hint_denied: "⚠️ 設定で通知を許可してください。",
      notif_open_ch: "表示 ⚔️", codex_show_more: "⬇️ さらに表示", hub_albums_search: "🔍 アニメ・マンガ検索...",
      btn_epic_art: "🖼️ より豪華な画像に切替", btn_epic_loading: "⏳ 画像検索中..."
    }
  };

  /* =========================================================
     5. حالة اللاعب، الاختصارات، والخزنة الأوفلاين (IndexedDB)
  ========================================================= */
  const STORAGE_KEY = "monarch_anime_cards_v2";
  const CACHE_CHARS_KEY = "monarch_chars_cache_v2";
  const CACHE_TRANS_KEY = "monarch_trans_cache_v1";

  const makeUid = () => "u_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const makeSyncCode = () => "MNR-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const getTodayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  let state = {
    uid: makeUid(),
    syncCode: makeSyncCode(),
    name: "Monarch_" + Math.floor(100 + Math.random() * 900),
    avatar: "",
    title: "",
    unlockedTitles: [],
    titleTrialsClaimed: {},
    lang: "ar",
    bgmEnabled: false,
    sfxEnabled: true,
    phoneNotifEnabled: true,
    gold: 2500,
    gems: 50,
    trophies: 0,
    dust: 0,
    pityCount: 0,
    tutorialDone: false,
    shieldUntil: 0,
    favoritesMap: {},
    challengeCards: { SP: 0, UR: 0, SSR: 0 },
    shards: {},
    stats: { packs: 0, duels: 0, trivia: 0, pop: 0, shadow: 0 },
    daily: { date: getTodayKey(), streak: 0, lastStreakDate: "", progress: { packs: 0, duels: 0, trivia: 0, shadow: 0 }, claimed: {} },
    albumsClaimed: {},
    ranksClaimed: {},
    achClaimed: {},
    inboxHistory: [],
    inventory: []
  };

  let characterCatalog = new Map();
  let cachedRarityPools = null;
  let cachedPoolSize = -1;
  let limitedRegistry = {};
  let transCache = {};
  let codexPageCursor = 1;

  function fmtCompact(n) {
    const num = Number(n) || 0;
    if (num >= 1e9) return (num / 1e9).toFixed(num % 1e9 === 0 ? 0 : 1) + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(num % 1e6 === 0 ? 0 : 1) + "M";
    if (num >= 1e4) return (num / 1e3).toFixed(num % 1e3 === 0 ? 0 : 1) + "K";
    return num.toLocaleString();
  }

  function vibrate(ms) {
    try { if (state.sfxEnabled && navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
  }

  function t(key) {
    const lang = state.lang || "ar";
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function getRankByTrophies(tr) {
    const v = Number(tr) || 0;
    let best = TROPHY_RANKS[0];
    for (let i = 0; i < TROPHY_RANKS.length; i++) {
      if (v >= TROPHY_RANKS[i].min) best = TROPHY_RANKS[i];
    }
    return best;
  }

  function ensureStateIntegrity() {
    const today = getTodayKey();
    if (!state.syncCode) state.syncCode = makeSyncCode();
    if (!state.challengeCards) state.challengeCards = { SP: 0, UR: 0, SSR: 0 };
    if (!state.shards || typeof state.shards !== "object") state.shards = {};
    if (!state.favoritesMap || typeof state.favoritesMap !== "object") state.favoritesMap = {};
    if (!state.unlockedTitles) state.unlockedTitles = [];
    if (!state.titleTrialsClaimed) state.titleTrialsClaimed = {};
    if (!state.stats) state.stats = { packs: 0, duels: 0, trivia: 0, pop: 0, shadow: 0 };
    if (!state.daily) state.daily = { date: today, streak: 0, lastStreakDate: "", progress: {}, claimed: {} };
    if (state.daily.date !== today) {
      state.daily.date = today;
      state.daily.progress = { packs: 0, duels: 0, trivia: 0, shadow: 0 };
      state.daily.claimed = {};
    }
    if (!state.daily.progress) state.daily.progress = { packs: 0, duels: 0, trivia: 0, shadow: 0 };
    if (!state.daily.claimed) state.daily.claimed = {};
    if (!state.albumsClaimed) state.albumsClaimed = {};
    if (!state.ranksClaimed) state.ranksClaimed = {};
    if (!state.achClaimed) state.achClaimed = {};
    if (!state.inboxHistory) state.inboxHistory = [];
    if (!Array.isArray(state.inventory)) state.inventory = [];
    state.dust = Number(state.dust || 0);
    state.pityCount = Number(state.pityCount || 0);
    state.trophies = Math.max(0, Number(state.trophies || 0));
    state.gold = Math.max(0, Number(state.gold || 0));
    state.gems = Math.max(0, Number(state.gems || 0));
    if (typeof state.phoneNotifEnabled !== "boolean") state.phoneNotifEnabled = true;
  }

  function trackProgress(statKey, amount = 1) {
    ensureStateIntegrity();
    state.stats[statKey] = Number(state.stats[statKey] || 0) + amount;
    state.daily.progress[statKey] = Number(state.daily.progress[statKey] || 0) + amount;
  }

  let isNormalizingInv = false;
  function normalizeAndDedupeInventory(convertOverflowToChallenge = false) {
    if (isNormalizingInv) return { SP: 0, UR: 0, SSR: 0 };
    isNormalizingInv = true;
    const gainedCh = { SP: 0, UR: 0, SSR: 0 };
    try {
      ensureStateIntegrity();
      const catByName = new Map();
      characterCatalog.forEach((c) => {
        if (c && c.name) catByName.set(String(c.name).trim().toLowerCase(), c);
      });
      const merged = new Map();
      for (let i = 0; i < state.inventory.length; i++) {
        const item = state.inventory[i];
        if (!item || typeof item !== "object") continue;
        const normName = String(item.name || "").trim().toLowerCase();
        const cat = characterCatalog.get(Number(item.charId || item.id)) || catByName.get(normName) || null;
        const uniqueKey = String(cat?.id || item.charId || item.id || normName || "");
        if (!uniqueKey) continue;

        const strictR = classifyStrictRarity({
          id: cat?.id || item.charId || item.id,
          name: cat?.name || item.name,
          nativeName: cat?.nativeName || item.nativeName || "",
          altNames: cat?.altNames || item.altNames || [],
          anime: cat?.anime || item.anime || "",
          bioEn: cat?.bioEn || item.bioEn || "",
          favorites: cat?.favorites || item.favorites || 0,
          genres: cat?.genres || item.genres || []
        });
        const bestR = strictR || item.rarity || "N";
        const cnt = Math.max(1, Number(item.copies || item.count || 1));

        if (!merged.has(uniqueKey)) {
          const obj = {
            ...item,
            charId: cat?.id || item.charId || item.id,
            name: cat?.name || item.name,
            nativeName: cat?.nativeName || item.nativeName || "",
            altNames: (Array.isArray(cat?.altNames) && cat.altNames.length) ? cat.altNames : (item.altNames || []),
            anime: cat?.anime || item.anime || "Anime Legend",
            genres: (Array.isArray(cat?.genres) && cat.genres.length) ? cat.genres : (Array.isArray(item.genres) ? item.genres : []),
            image: cat?.image || item.image || "",
            bioEn: cat?.bioEn || item.bioEn || "",
            favorites: Number(cat?.favorites || item.favorites || 0),
            rarity: bestR,
            copies: cnt,
            count: cnt,
            acquiredAt: item.acquiredAt || Date.now()
          };
          if (LIMITED_CAPS[bestR]) {
            const cap = LIMITED_CAPS[bestR];
            obj.maxCopies = cap;
            obj.serial = Math.min(cap, Math.max(1, Number(obj.serial) || 1));
            if (Array.isArray(obj.serials)) {
              obj.serials = Array.from(new Set(obj.serials.map(Number).filter((s) => s >= 1 && s <= cap)));
              if (!obj.serials.length) obj.serials = [obj.serial];
            }
          } else {
            obj.maxCopies = null; obj.serial = null; obj.serials = null;
          }
          merged.set(uniqueKey, obj);
        } else {
          const ex = merged.get(uniqueKey);
          ex.rarity = bestR;
          ex.copies = Math.max(1, Number(ex.copies || 1)) + cnt;
          ex.count = ex.copies;
        }
      }

      const cleaned = [];
      merged.forEach((card) => {
        const cap = LIMITED_CAPS[card.rarity];
        if (cap) {
          card.maxCopies = cap;
          if (card.copies > cap) {
            if (convertOverflowToChallenge) {
              const extra = card.copies - cap;
              state.challengeCards[card.rarity] = Number(state.challengeCards[card.rarity] || 0) + extra;
              gainedCh[card.rarity] = (gainedCh[card.rarity] || 0) + extra;
            }
            card.copies = cap;
            card.count = cap;
          }
        } else {
          card.maxCopies = null; card.serial = null; card.serials = null;
        }
        cleaned.push(card);
      });
      state.inventory = cleaned;
    } finally {
      isNormalizingInv = false;
    }
    return gainedCh;
  }

  /* --- خزنة التخزين أوفلاين (IndexedDB) --- */
  const OFFLINE_DB_NAME = "monarch_offline_db_v1";
  const OFFLINE_DB_VER = 1;
  const MAX_OFFLINE_IMG_CACHE = 520;
  const offlineBlobUrlMap = new Map();
  const offlineBlobPromiseMap = new Map();
  let offlineDbPromise = null;
  let offlineWarmupStarted = false;

  function upgradeImageUrl(url) {
    const s = String(url || "").trim();
    if (!s) return "";
    return s
      .replace(/\/file\/anilistcdn\/character\/medium\//i, "/file/anilistcdn/character/large/")
      .replace(/^http:\/\//i, "https://");
  }

  function resolveImgForOffline(url) {
    const clean = upgradeImageUrl(url);
    if (!clean) return "";
    return offlineBlobUrlMap.get(clean) || clean;
  }

  function openOfflineDb() {
    if (offlineDbPromise) return offlineDbPromise;
    offlineDbPromise = new Promise((resolve) => {
      try {
        if (typeof indexedDB === "undefined") return resolve(null);
        const req = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VER);
        req.onupgradeneeded = () => {
          const idb = req.result;
          if (!idb.objectStoreNames.contains("images")) idb.createObjectStore("images", { keyPath: "url" });
          if (!idb.objectStoreNames.contains("catalog")) idb.createObjectStore("catalog", { keyPath: "id" });
          if (!idb.objectStoreNames.contains("trans")) idb.createObjectStore("trans", { keyPath: "k" });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
    return offlineDbPromise;
  }

  async function idbGet(storeName, key) {
    const idb = await openOfflineDb();
    if (!idb) return null;
    return new Promise((resolve) => {
      try {
        const req = idb.transaction(storeName, "readonly").objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }

  async function idbGetAll(storeName) {
    const idb = await openOfflineDb();
    if (!idb) return [];
    return new Promise((resolve) => {
      try {
        const req = idb.transaction(storeName, "readonly").objectStore(storeName).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) { resolve([]); }
    });
  }

  async function saveImageBlobToVault(url, blob) {
    const clean = upgradeImageUrl(url);
    if (!clean || !blob || !blob.size) return;
    if (!offlineBlobUrlMap.has(clean)) {
      try { offlineBlobUrlMap.set(clean, URL.createObjectURL(blob)); } catch (_) {}
    }
    const idb = await openOfflineDb();
    if (!idb) return;
    try {
      const store = idb.transaction("images", "readwrite").objectStore("images");
      store.put({ url: clean, blob, at: Date.now() });
      const countReq = store.count();
      countReq.onsuccess = () => {
        if (countReq.result > MAX_OFFLINE_IMG_CACHE) {
          const curReq = store.openCursor();
          let deleted = 0;
          const excess = countReq.result - MAX_OFFLINE_IMG_CACHE;
          curReq.onsuccess = () => {
            const cursor = curReq.result;
            if (cursor && deleted < excess) {
              store.delete(cursor.key);
              deleted++;
              cursor.continue();
            }
          };
        }
      };
    } catch (_) {}
  }

  async function getCachedImageBlob(url) {
    const clean = upgradeImageUrl(url);
    if (!clean || /^blob:|^data:/i.test(clean)) return null;
    if (offlineBlobPromiseMap.has(clean)) return offlineBlobPromiseMap.get(clean);

    const p = (async () => {
      const rec = await idbGet("images", clean);
      if (rec?.blob && rec.blob.size > 0) {
        if (!offlineBlobUrlMap.has(clean)) {
          try { offlineBlobUrlMap.set(clean, URL.createObjectURL(rec.blob)); } catch (_) {}
        }
        return rec.blob;
      }
      if (!navigator.onLine || typeof fetch !== "function") return null;
      try {
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
        const res = await fetch(clean, { mode: "cors", signal: ctrl?.signal });
        if (timer) clearTimeout(timer);
        if (!res || !res.ok) return null;
        const blob = await res.blob();
        if (blob && blob.size > 0) {
          await saveImageBlobToVault(clean, blob);
          return blob;
        }
      } catch (_) {}
      return null;
    })().finally(() => offlineBlobPromiseMap.delete(clean));

    offlineBlobPromiseMap.set(clean, p);
    return p;
  }

  window._monarchGetCachedImgBlob = getCachedImageBlob;
  window._monarchSaveImgBlob = saveImageBlobToVault;
  window._monarchResolveOfflineImg = resolveImgForOffline;

  async function saveCatalogItemsToVault(items) {
    if (!Array.isArray(items) || !items.length) return;
    const idb = await openOfflineDb();
    if (!idb) return;
    try {
      const store = idb.transaction("catalog", "readwrite").objectStore("catalog");
      for (let i = 0; i < items.length; i++) {
        const c = items[i];
        if (c && c.id) store.put({ ...c, image: upgradeImageUrl(c.image), bioEn: String(c.bioEn || "").slice(0, 420) });
      }
    } catch (_) {}
  }

  async function saveTransKeyToVault(k, v) {
    const idb = await openOfflineDb();
    if (!idb || !k || !v) return;
    try { idb.transaction("trans", "readwrite").objectStore("trans").put({ k, v }); } catch (_) {}
  }

  function warmOfflineImageCache() {
    if (offlineWarmupStarted || !navigator.onLine) return;
    offlineWarmupStarted = true;
    const targets = [];
    const seen = new Set();
    const pushUrl = (u) => {
      const clean = upgradeImageUrl(u);
      if (!clean || /^blob:|^data:/i.test(clean) || seen.has(clean)) return;
      seen.add(clean);
      targets.push(clean);
    };
    if (state.avatar) pushUrl(state.avatar);
    state.inventory.forEach((c) => pushUrl(c?.image));
    Array.from(characterCatalog.values())
      .sort((a, b) => ((RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0)) || ((b.favorites || 0) - (a.favorites || 0)))
      .slice(0, 90)
      .forEach((c) => pushUrl(c?.image));

    let idx = 0;
    const runNext = async () => {
      if (!navigator.onLine) { offlineWarmupStarted = false; return; }
      while (idx < targets.length) {
        if (document.hidden || isGameplayBusy()) { setTimeout(runNext, 4500); return; }
        const url = targets[idx++];
        if (!offlineBlobUrlMap.has(url)) {
          await getCachedImageBlob(url).catch(() => {});
          await new Promise((r) => setTimeout(r, 220));
        }
      }
    };
    setTimeout(runNext, 3000);
  }

  async function hydrateFromOfflineVault() {
    try {
      const [catItems, transItems, imgItems] = await Promise.all([
        idbGetAll("catalog"), idbGetAll("trans"), idbGetAll("images")
      ]);
      let newCatalog = 0;
      imgItems.forEach((rec) => {
        if (rec?.url && rec?.blob && rec.blob.size > 0 && !offlineBlobUrlMap.has(rec.url)) {
          try { offlineBlobUrlMap.set(rec.url, URL.createObjectURL(rec.blob)); } catch (_) {}
        }
      });
      transItems.forEach((rec) => {
        if (rec?.k && rec?.v && !transCache[rec.k]) transCache[rec.k] = rec.v;
      });
      const staleVaultIds = [];
      catItems.forEach((c) => {
        if (!c || !c.id) return;
        if (isBlockedFranchiseChar(c)) { staleVaultIds.push(c.id); return; }
        const prev = characterCatalog.get(Number(c.id));
        if (!prev) {
          if (registerCharacter(c, false)) newCatalog++;
        } else {
          if (c.bioEn && c.bioEn.length > (prev.bioEn || "").length) prev.bioEn = c.bioEn;
          if (Array.isArray(c.altNames) && c.altNames.length && (!prev.altNames || !prev.altNames.length)) prev.altNames = c.altNames;
        }
      });
      if (staleVaultIds.length) {
        const idbDel = await openOfflineDb();
        if (idbDel) {
          try {
            const stDel = idbDel.transaction("catalog", "readwrite").objectStore("catalog");
            staleVaultIds.forEach((sid) => stDel.delete(sid));
          } catch (_) {}
        }
      }
      if (newCatalog > 0 || imgItems.length > 0) {
        cachedRarityPools = null;
        if (typeof updateHud === "function") updateHud();
        if (document.getElementById("viewCards")?.classList.contains("active")) renderInventory(false);
        if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
        if (typeof window._monarchRefreshAlbumsUi === "function") window._monarchRefreshAlbumsUi();
      }
    } catch (_) {}
  }

  document.addEventListener("error", (e) => {
    const el = e.target;
    if (!el || el.tagName !== "IMG") return;
    const orig = el.dataset?.origSrc || el.getAttribute("src") || "";
    const clean = upgradeImageUrl(orig);
    if (!clean || /^blob:|^data:/i.test(clean) || el.dataset?.idbTried === "1") return;
    el.dataset.idbTried = "1";
    const cached = offlineBlobUrlMap.get(clean);
    if (cached) { el.src = cached; return; }
    idbGet("images", clean).then((rec) => {
      if (rec?.blob && rec.blob.size > 0) {
        const bUrl = URL.createObjectURL(rec.blob);
        offlineBlobUrlMap.set(clean, bUrl);
        el.src = bUrl;
      }
    }).catch(() => {});
  }, true);

  function loadCaches() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") state = { ...state, ...saved };
      const cachedChars = JSON.parse(localStorage.getItem(CACHE_CHARS_KEY) || "[]");
      if (Array.isArray(cachedChars)) cachedChars.forEach((c) => registerCharacter(c, false));
      transCache = JSON.parse(localStorage.getItem(CACHE_TRANS_KEY) || "{}");
    } catch (_) {}
    ensureStateIntegrity();
    normalizeAndDedupeInventory(false);
    flushSaveNow();
    hydrateFromOfflineVault().then(() => {
      if (navigator.onLine) warmOfflineImageCache();
    });
  }

  let saveDebounceTimer = null;
  let saveDirty = false;
  function flushSaveNow() {
    if (saveDebounceTimer) { clearTimeout(saveDebounceTimer); saveDebounceTimer = null; }
    saveDirty = false;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
    if (typeof syncPlayerToCloud === "function") syncPlayerToCloud();
  }
  function saveState() {
    saveDirty = true;
    if (saveDebounceTimer) return;
    saveDebounceTimer = setTimeout(() => {
      saveDebounceTimer = null;
      if (saveDirty) flushSaveNow();
    }, 200);
  }

  let charCacheTimer = null;
  let charCacheDirty = false;
  function flushCharCacheNow() {
    if (charCacheTimer) { clearTimeout(charCacheTimer); charCacheTimer = null; }
    charCacheDirty = false;
    const arr = Array.from(characterCatalog.values());
    try {
      localStorage.setItem(CACHE_CHARS_KEY, JSON.stringify(arr));
      localStorage.setItem("monarch_anilist_cursor_v1", String(codexPageCursor));
    } catch (_) {
      try {
        const compact = arr.map((c) => ({ ...c, bioEn: c.bioEn ? c.bioEn.slice(0, 260) : "" }));
        localStorage.setItem(CACHE_CHARS_KEY, JSON.stringify(compact));
      } catch (__) {}
    }
    saveCatalogItemsToVault(arr);
    cachedRarityPools = null;
    const el = document.getElementById("settingsCatalogCount");
    if (el) el.textContent = characterCatalog.size;
  }

  window.addEventListener("pagehide", () => {
    if (saveDirty) flushSaveNow();
    if (charCacheDirty) flushCharCacheNow();
  });

  function saveCharCache(immediate = false) {
    cachedRarityPools = null;
    const el = document.getElementById("settingsCatalogCount");
    if (el) el.textContent = characterCatalog.size;
    if (immediate) return flushCharCacheNow();
    charCacheDirty = true;
    if (charCacheTimer) return;
    charCacheTimer = setTimeout(() => {
      charCacheTimer = null;
      if (charCacheDirty) flushCharCacheNow();
    }, 1200);
  }

  function getCachedPoolsByRarity() {
    if (cachedRarityPools && cachedPoolSize === characterCatalog.size && characterCatalog.size > 0) return cachedRarityPools;
    const pools = { SP: [], UR: [], SSR: [], SR: [], S: [], R: [], C: [], N: [] };
    characterCatalog.forEach((c) => { if (c && pools[c.rarity]) pools[c.rarity].push(c); });
    cachedRarityPools = pools;
    cachedPoolSize = characterCatalog.size;
    return pools;
  }

  /* =========================================================
     6. جلب الشخصيات من AniList + الفهرس الموحد + منع السونيك
  ========================================================= */
  const ANILIST_ENDPOINT = "https://graphql.anilist.co";
  const MAX_CATALOG_SIZE = 2500;
  const CURSOR_KEY = "monarch_anilist_cursor_v2";

  function isGameplayBusy() {
    try {
      if (typeof soloState !== "undefined" && soloState?.active && soloState.phase !== "idle" && soloState.phase !== "result") return true;
      if (typeof popBetState !== "undefined" && popBetState?.phase === "playing") return true;
      if (typeof shadowTimerInterval !== "undefined" && shadowTimerInterval !== null) return true;
      if (typeof currentRoomCode !== "undefined" && currentRoomCode !== null) return true;
      if (document.getElementById("mythicOpenOverlay")) return true;
    } catch (_) {}
    return false;
  }

  function trimCatalogToCap() {
    if (characterCatalog.size <= MAX_CATALOG_SIZE) return;
    const all = Array.from(characterCatalog.values()).sort((a, b) => {
      const aLim = LIMITED_CAPS[a.rarity] ? 1 : 0;
      const bLim = LIMITED_CAPS[b.rarity] ? 1 : 0;
      return (bLim - aLim) || (Number(b.favorites || 0) - Number(a.favorites || 0));
    });
    const kept = all.slice(0, MAX_CATALOG_SIZE);
    characterCatalog.clear();
    kept.forEach((c) => characterCatalog.set(c.id, c));
    cachedRarityPools = null;
  }

  function cleanDescription(raw) {
    if (!raw) return "";
    return raw.replace(/~!([\s\S]*?)!~/g, "").replace(/<[^>]+>/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_~`#>]/g, "").replace(/\s+/g, " ").trim().slice(0, 420);
  }

  function makeFallbackSvg(name, rarity) {
    const safe = encodeURIComponent((name || "Hero").slice(0, 14));
    const r = encodeURIComponent(rarity || "R");
    return `data:image/svg+xml;charset=utf-8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='420'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%231b2345'/><stop offset='100%25' stop-color='%230b0f1e'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g)'/><text x='50%25' y='46%25' fill='%23f5c542' font-size='42' font-weight='bold' text-anchor='middle'>${r}</text><text x='50%25' y='58%25' fill='%23ffffff' font-size='20' text-anchor='middle'>${safe}</text></svg>`;
  }

  function makeMysteryFallbackSvg() {
    return "data:image/svg+xml;charset=utf-8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='260'><rect width='100%25' height='100%25' fill='%230f172a'/><text x='50%25' y='52%25' fill='%23475569' font-size='78' font-weight='900' text-anchor='middle' dominant-baseline='middle'>?</text></svg>";
  }

  function pickPrimaryMediaNode(nodes) {
    if (!Array.isArray(nodes) || !nodes.length) return null;
    const valid = nodes.filter((m) => m && m.format !== "MUSIC" && m.format !== "PV");
    const pool = valid.length ? valid : nodes;
    let best = pool[0];
    let bestScore = -999;
    for (let i = 0; i < pool.length; i++) {
      const m = pool[i];
      let score = (pool.length - i) * 3;
      if (m.format === "TV") score += 45;
      else if (m.format === "MANGA") score += 38;
      else if (m.format === "ONA") score += 30;
      else if (m.format === "MOVIE") score += 12;
      else if (m.format === "OVA" || m.format === "SPECIAL") score += 6;
      if (Number(m.episodes || 0) >= 12) score += 18;
      if (Number(m.chapters || 0) >= 20) score += 16;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    return best;
  }

  let albumsRefreshDebounce = null;
  function scheduleAlbumsAutoRefresh() {
    if (albumsRefreshDebounce) return;
    albumsRefreshDebounce = setTimeout(() => {
      albumsRefreshDebounce = null;
      if (typeof window._monarchRefreshAlbumsUi === "function") window._monarchRefreshAlbumsUi();
    }, 350);
  }

  function registerCharacter(raw, shouldSave = true) {
    const id = Number(raw.id);
    const imgUrl = upgradeImageUrl(raw.image);
    if (!id || !imgUrl || imgUrl.includes("default.jpg")) return null;
    const prev = characterCatalog.get(id);
    const incomingBio = String(raw.bioEn || "").trim();
    const prevBio = String(prev?.bioEn || "").trim();
    const bestBio = (incomingBio && (!prevBio || (incomingBio.length > prevBio.length && !/is a character from/i.test(incomingBio))))
      ? incomingBio
      : (prevBio || `${raw.name || "Hero"} is a character from ${raw.anime || "anime"}.`);

    const obj = {
      id,
      name: raw.name || prev?.name || "Anime Hero",
      nativeName: raw.nativeName || prev?.nativeName || "",
      altNames: (Array.isArray(raw.altNames) && raw.altNames.length) ? raw.altNames : (prev?.altNames || []),
      anime: (raw.anime && raw.anime !== "Anime Legend") ? raw.anime : (prev?.anime || "Anime Legend"),
      genres: (Array.isArray(raw.genres) && raw.genres.length) ? raw.genres : (prev?.genres || []),
      favorites: Math.max(Number(raw.favorites || raw.favourites || 0), Number(prev?.favorites || 0)),
      image: prev?.image || imgUrl,
      canonicalImage: imgUrl,
      bioEn: bestBio.slice(0, 420)
    };
    if (isBlockedFranchiseChar(obj)) return null;
    if (!isAllowedAnimeCharacter(obj)) return null;
    obj.rarity = classifyStrictRarity(obj);
    characterCatalog.set(id, obj);
    if (typeof window._monarchApplyStoredEpicArtToChar === "function") {
      window._monarchApplyStoredEpicArtToChar(obj);
    }
    if (shouldSave) saveCharCache();
    scheduleAlbumsAutoRefresh();
    return obj;
  }

  let isFetchingAniList = false;
  async function fetchAniListPage(page, searchQuery = "", sortMode = "FAVOURITES_DESC") {
    const isSearch = Boolean(searchQuery && searchQuery.trim());
    const query = `
      query ($page: Int, $search: String) {
        Page(page: $page, perPage: 45) {
          characters(sort: ${sortMode}, search: $search) {
            id
            name { full native alternative }
            image { large }
            description(asHtml: false)
            favourites
            media(sort: POPULARITY_DESC, perPage: 5) {
              nodes { type format episodes chapters title { romaji english } genres }
            }
          }
        }
      }
    `;
    const variables = { page };
    if (isSearch) variables.search = searchQuery.trim();
    const res = await fetch(ANILIST_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables })
    });
    if (!res.ok) return 0;
    const json = await res.json();
    const list = json?.data?.Page?.characters || [];
    const before = characterCatalog.size;
    list.forEach((item) => {
      if (!isSearch && characterCatalog.size >= MAX_CATALOG_SIZE + 500) return;
      const img = upgradeImageUrl(item.image?.large || "");
      if (!img || img.includes("default.jpg")) return;
      const node = pickPrimaryMediaNode(item.media?.nodes || []);
      const animeTitle = node?.title?.english || node?.title?.romaji || "Anime Legend";
      registerCharacter({
        id: item.id,
        name: item.name?.full,
        nativeName: item.name?.native || "",
        altNames: Array.isArray(item.name?.alternative) ? item.name.alternative.filter(Boolean).slice(0, 6) : [],
        anime: animeTitle,
        genres: node?.genres || [],
        favorites: item.favourites || 0,
        image: img,
        bioEn: cleanDescription(item.description) || `${item.name?.full} from ${animeTitle}.`
      }, false);
    });
    const added = characterCatalog.size - before;
    if (added > 0) saveCharCache();
    return added;
  }

  function getNextUnseenPage() {
    return Math.max(1, Number(localStorage.getItem(CURSOR_KEY)) || 1);
  }

  async function loadNextCatalogBatch(showNotice = false) {
    if (isFetchingAniList || !navigator.onLine) return 0;
    if (!showNotice && isGameplayBusy()) return 0;
    const cap = showNotice ? MAX_CATALOG_SIZE + 500 : MAX_CATALOG_SIZE;
    if (characterCatalog.size >= cap) {
      if (showNotice) showToast(`✅ ${characterCatalog.size} / ${cap}`);
      return 0;
    }
    isFetchingAniList = true;
    let added = 0;
    try {
      const targetPage = getNextUnseenPage();
      added = await fetchAniListPage(targetPage, "", "FAVOURITES_DESC");
      codexPageCursor = targetPage + 1;
      localStorage.setItem(CURSOR_KEY, String(codexPageCursor));
      if (added > 0) {
        updateHud();
        if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
      }
      if (showNotice) showToast(added > 0 ? `+${added} (${characterCatalog.size})` : "⏳ ...");
    } catch (_) {} finally { isFetchingAniList = false; }
    return added;
  }

  async function ensureRichCatalog() {
    if (!localStorage.getItem("monarch_combat_clean_v2")) {
      trimCatalogToCap();
      saveCharCache();
      localStorage.setItem("monarch_combat_clean_v2", "1");
    }
    if (isFetchingAniList || !navigator.onLine || characterCatalog.size >= MAX_CATALOG_SIZE) return;
    isFetchingAniList = true;
    try {
      const nextP = getNextUnseenPage();
      const pages = characterCatalog.size < 80 ? [1, 2, 3] : [nextP];
      for (const p of pages) {
        await fetchAniListPage(p, "", "FAVOURITES_DESC");
        codexPageCursor = Math.max(codexPageCursor, p + 1);
        localStorage.setItem(CURSOR_KEY, String(codexPageCursor));
      }
      saveCharCache();
      initStartScreenBackground();
      updateHud();
      if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
    } catch (_) {} finally { isFetchingAniList = false; }
  }

  /* =========================================================
     7. الترجمة الفورية، قناع الأسماء للألغاز، والألقاب
  ========================================================= */
  const INSTANT_BIO_DICT = {
    "satoru gojo": { ar: "أقوى ساحر جوجوتسو في عصره، يمتلك عيني الستة وتقنية اللامحدود وتوسع نطاق الفراغ اللامتناهي." },
    "satoru gojou": { ar: "أقوى ساحر جوجوتسو في عصره، يمتلك عيني الستة وتقنية اللامحدود وتوسع نطاق الفراغ اللامتناهي." },
    "ryomen sukuna": { ar: "ملك اللعنات الأسطوري، يُعرف بقوته التدميرية الهائلة ومهارته القتالية المطلقة." },
    "sung jin-woo": { ar: "ملك الظلال الذي ارتقى من أضعف صياد إلى قوة لا تُقهر قادر على إحياء جيش من الظلال." },
    "jin-u seong": { ar: "ملك الظلال الذي ارتقى من أضعف صياد إلى قوة لا تُقهر قادر على إحياء جيش من الظلال." },
    "son goku": { ar: "مقاتل سايان نشأ على الأرض ويعشق تحدي الأقوى باستمرار حتى وصوله للغريزة الفائقة." },
    "gokuu son": { ar: "مقاتل سايان نشأ على الأرض ويعشق تحدي الأقوى باستمرار حتى وصوله للغريزة الفائقة." },
    "monkey d. luffy": { ar: "قبطان قراصنة قبعة القش الساعي ليصبح ملك القراصنة بقدرة فاكهة المطاط." },
    "luffy monkey": { ar: "قبطان قراصنة قبعة القش الساعي ليصبح ملك القراصنة بقدرة فاكهة المطاط." }
  };

  async function getTranslatedText(cacheKey, textEn) {
    const lang = state.lang || "ar";
    if (lang === "en" || !textEn) return textEn;
    const fullKey = `${cacheKey}_${lang}`;
    if (transCache[fullKey]) return transCache[fullKey];
    const idbHit = await idbGet("trans", fullKey).catch(() => null);
    if (idbHit?.v) { transCache[fullKey] = idbHit.v; return idbHit.v; }
    if (!navigator.onLine) return textEn;
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(textEn.slice(0, 380))}&langpair=en|${lang}`);
      if (res.ok) {
        const data = await res.json();
        const tr = data?.responseData?.translatedText;
        if (tr && !tr.toUpperCase().includes("MYMEMORY WARNING")) {
          transCache[fullKey] = tr;
          saveTransKeyToVault(fullKey, tr);
          try { localStorage.setItem(CACHE_TRANS_KEY, JSON.stringify(transCache)); } catch (_) {}
          return tr;
        }
      }
    } catch (_) {}
    return textEn;
  }

  function hashBioText(str) {
    let h = 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  const TRIVIA_STOP_WORDS = new Set([
    "the", "of", "and", "from", "san", "kun", "chan", "sama", "dono", "von", "van", "del", "der", "den", "la", "le", "el", "al",
    "no", "ni", "wa", "wo", "de", "son", "portgas", "monkey", "donquixote", "charlotte", "vinsmoke", "trafalgar"
  ]);
  const escapeRegExpSafe = (str) => String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function enrichCharAliases(charObj) {
    if (!charObj) return charObj;
    const cid = Number(charObj.charId || charObj.id || 0);
    const cat = cid ? characterCatalog.get(cid) : null;
    if (!cat || cat === charObj) return charObj;
    return {
      ...cat, ...charObj,
      nativeName: charObj.nativeName || cat.nativeName || "",
      altNames: Array.from(new Set([...(Array.isArray(charObj.altNames) ? charObj.altNames : []), ...(Array.isArray(cat.altNames) ? cat.altNames : [])]))
    };
  }

  function expandRomanizedVariants(token) {
    const low = String(token || "").trim().toLowerCase();
    if (low.length < 3) return [];
    const set = new Set([low]);
    set.add(low.replace(/ou/g, "o").replace(/uu/g, "u"));
    set.add(low.replace(/oo/g, "u").replace(/oh/g, "o"));
    set.add(low.replace(/shi/g, "si").replace(/chi/g, "ti").replace(/tsu/g, "tu"));
    set.add(low.replace(/l/g, "r"));
    set.add(low.replace(/r/g, "l"));
    set.add(low.replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, "$1"));
    if (low.length >= 6) {
      for (let i = 2; i < low.length - 3; i++) {
        const pair = low.slice(i, i + 2);
        if (/^[a-z]{2}$/.test(pair)) set.add(low.slice(0, i + 2) + pair + low.slice(i + 2));
      }
    }
    return Array.from(set).filter((v) => v.length >= 3);
  }

  function collectCharacterNameTargets(charObj) {
    const c = enrichCharAliases(charObj) || {};
    const rawNames = [c.name, ...(Array.isArray(c.altNames) ? c.altNames : [])].map((s) => String(s || "").trim()).filter(Boolean);
    const nativeParts = String(c.nativeName || "").split(/[・\s()（）「」]+/).map((s) => s.trim()).filter((s) => s.length >= 2);
    const phrases = new Set();
    const tokens = new Set();
    const firstLastPairs = [];
    rawNames.forEach((full) => {
      if (full.length >= 2) phrases.add(full);
      const words = full.replace(/[()[\]"'«»]/g, " ").split(/[\s,./\-]+/).map((w) => w.trim()).filter(Boolean);
      const sigWords = words.filter((w) => w.length >= 3 && !TRIVIA_STOP_WORDS.has(w.toLowerCase()));
      if (words.length >= 2 && words[0].length >= 3 && words[words.length - 1].length >= 3) {
        firstLastPairs.push([words[0], words[words.length - 1]]);
      }
      sigWords.forEach((w) => expandRomanizedVariants(w).forEach((v) => tokens.add(v)));
    });
    return {
      phrases: Array.from(phrases).sort((a, b) => b.length - a.length),
      tokens: Array.from(tokens).sort((a, b) => b.length - a.length),
      firstLastPairs,
      nativeParts: Array.from(new Set(nativeParts)).sort((a, b) => b.length - a.length)
    };
  }

  function buildArabicPhoneticRegex(latinToken) {
    const clean = String(latinToken || "").toLowerCase().replace(/[^a-z]/g, "");
    if (clean.length < 3) return null;
    const consonants = clean.replace(/[aeiouyw]/g, "");
    if (consonants.length < 2 || (clean.length < 4 && consonants.length < 3)) return null;
    let pat = "";
    for (let i = 0; i < clean.length; i++) {
      const two = clean.slice(i, i + 2);
      const three = clean.slice(i, i + 3);
      if (three === "sch") { pat += "(?:ش|سك)"; i += 2; continue; }
      if (two === "ch") { pat += "(?:تش|ش|ك|خ)"; i += 1; continue; }
      if (two === "sh") { pat += "[شس]"; i += 1; continue; }
      if (two === "th") { pat += "[ثذت]"; i += 1; continue; }
      if (two === "ph") { pat += "ف"; i += 1; continue; }
      if (two === "kh") { pat += "خ"; i += 1; continue; }
      if (two === "gh") { pat += "[غجق]"; i += 1; continue; }
      if (two === "zh") { pat += "ج"; i += 1; continue; }
      if (two === "ou" || two === "oo" || two === "uu") { pat += "[واؤ]?"; i += 1; continue; }
      if (two === "ei" || two === "ai" || two === "ay") { pat += "[ايئى]?"; i += 1; continue; }
      const ch = clean[i];
      if (ch === clean[i + 1]) continue;
      if (ch === "a") pat += "[اأإآى]?";
      else if (ch === "e" || ch === "i" || ch === "y") pat += "[يئىاأإ]?";
      else if (ch === "o" || ch === "u" || ch === "w") pat += "[واؤ]?";
      else if (ch === "b") pat += "ب";
      else if (ch === "c") pat += "[كسك]";
      else if (ch === "d") pat += "[دض]";
      else if (ch === "f") pat += "ف";
      else if (ch === "g") pat += "[جغق]";
      else if (ch === "h") pat += "[هح]?";
      else if (ch === "j") pat += "ج";
      else if (ch === "k" || ch === "q") pat += "[كق]";
      else if (ch === "l") pat += "ل";
      else if (ch === "m") pat += "م";
      else if (ch === "n") pat += "ن";
      else if (ch === "p") pat += "[بف]";
      else if (ch === "r") pat += "ر";
      else if (ch === "s") pat += "[سص](?:[اأإي]?(?:[سص]))?";
      else if (ch === "t") pat += "[تطث]";
      else if (ch === "v") pat += "[فو]";
      else if (ch === "x") pat += "(?:كس|إكس|اكس)";
      else if (ch === "z") pat += "[زظذ]";
    }
    if (!pat) return null;
    try {
      return new RegExp(`(^|[\\s«"'(\\[،.:؛\\-])(?:و|ف|ب|ل|ك|ال|وال|بال|لل)?${pat}(?:اً|ا|ون|ين|ات)?(?=$|[\\s»"')\\]،.:؛!؟\\-])`, "gi");
    } catch (_) { return null; }
  }

  function maskCharacterNamePreTranslation(rawEn, charObj, placeholder = "this character") {
    let txt = String(rawEn || "").trim();
    if (!txt) return "";
    const targets = collectCharacterNameTargets(charObj);
    const poss = placeholder === "???" ? "???" : (placeholder === "this character" ? "their" : `${placeholder}'s`);
    targets.firstLastPairs.forEach(([f, l]) => {
      const midRx = "(?:\\s+[A-Z][\\w'’\\-]+){0,3}\\s+";
      txt = txt.replace(new RegExp(`\\b${escapeRegExpSafe(f)}${midRx}${escapeRegExpSafe(l)}(?:'s|’s)?\\b`, "gi"), (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
      txt = txt.replace(new RegExp(`\\b${escapeRegExpSafe(l)}${midRx}${escapeRegExpSafe(f)}(?:'s|’s)?\\b`, "gi"), (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
    });
    targets.phrases.forEach((ph) => {
      txt = txt.replace(new RegExp(`\\b${escapeRegExpSafe(ph)}(?:'s|’s)?\\b`, "gi"), (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
    });
    targets.tokens.forEach((tok) => {
      txt = txt.replace(new RegExp(`\\b${escapeRegExpSafe(tok)}(?:'s|’s)?\\b`, "gi"), (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
    });
    targets.nativeParts.forEach((np) => { txt = txt.split(np).join(placeholder); });
    const phEsc = escapeRegExpSafe(placeholder);
    txt = txt.replace(new RegExp(`(${phEsc})(?:,?\\s*(?:also\\s+)?(?:known\\s+as|nicknamed|called|aliased)\\s+${phEsc})+`, "gi"), placeholder);
    return txt.replace(new RegExp(`(?:${phEsc}\\s*){2,}`, "gi"), `${placeholder} `).replace(/\s+/g, " ").trim();
  }

  function maskCharacterNameInText(text, charObj) {
    let out = String(text || "").trim();
    if (!out) return "";
    const targets = collectCharacterNameTargets(charObj);
    targets.firstLastPairs.forEach(([f, l]) => {
      out = out.replace(new RegExp(`\\b${escapeRegExpSafe(f)}(?:\\s+[\\w'’\\-]+){0,3}\\s+${escapeRegExpSafe(l)}(?:'s|’s)?\\b`, "gi"), "???");
      out = out.replace(new RegExp(`\\b${escapeRegExpSafe(l)}(?:\\s+[\\w'’\\-]+){0,3}\\s+${escapeRegExpSafe(f)}(?:'s|’s)?\\b`, "gi"), "???");
    });
    targets.phrases.forEach((ph) => { out = out.replace(new RegExp(`\\b${escapeRegExpSafe(ph)}(?:'s|’s)?\\b`, "gi"), "???"); });
    targets.tokens.forEach((tok) => { out = out.replace(new RegExp(`\\b${escapeRegExpSafe(tok)}(?:'s|’s)?\\b`, "gi"), "???"); });
    targets.nativeParts.forEach((np) => { out = out.split(np).join("???"); });
    targets.tokens.forEach((tok) => {
      const arRx = buildArabicPhoneticRegex(tok);
      if (arRx) out = out.replace(arRx, (_, lead) => `${lead || ""}???`);
    });
    out = out.replace(/\?\?\?\s+[\u0600-\u06FFA-Za-z'’\-]{2,18}\s+\?\?\?/g, "???");
    return out.replace(/(?:\?\?\?[\s،,]*){2,}/g, "??? ").replace(/\s+/g, " ").trim();
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchMaskBioPre = maskCharacterNamePreTranslation;
    globalThis.__monarchMaskBioName = maskCharacterNameInText;
    globalThis.__monarchCollectNameTargets = collectCharacterNameTargets;
  }

  async function fetchRichBioForChar(cid) {
    if (!cid || !navigator.onLine) return "";
    try {
      const res = await fetch(ANILIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          query: `query ($id: Int) { Character(id: $id) { id name { full native alternative } image { large } description(asHtml: false) favourites media(sort: POPULARITY_DESC, perPage: 5) { nodes { type format episodes chapters title { english romaji } genres } } } }`,
          variables: { id: Number(cid) }
        })
      });
      if (!res.ok) return "";
      const nd = (await res.json())?.data?.Character;
      if (!nd?.id) return "";
      const richBio = cleanDescription(nd.description);
      const node = pickPrimaryMediaNode(nd.media?.nodes || []);
      const cur = characterCatalog.get(Number(cid));
      if (cur) {
        if (richBio && richBio.length > (cur.bioEn || "").length) cur.bioEn = richBio;
        if (nd.image?.large && !cur.canonicalImage) cur.canonicalImage = upgradeImageUrl(nd.image.large);
        if (node) {
          cur.anime = node.title?.english || node.title?.romaji || cur.anime;
          if (Array.isArray(node.genres) && node.genres.length) cur.genres = node.genres;
        }
        saveCharCache();
      }
      return richBio;
    } catch (_) { return ""; }
  }

  function getTranslatedBio(charObj) {
    const lang = state.lang || "ar";
    const keyName = String(charObj?.name || "").toLowerCase().trim();
    const animeLow = String(charObj?.anime || "").toLowerCase().trim();
    if (keyName === "x" && /to be hero/i.test(animeLow)) {
      if (lang === "ar") return Promise.resolve("البطل الغامض المصنّف رقم 1 في عالم To Be Hero X؛ يمتلك قدرة أسطورية على التلاعب بالأبعاد والواقع بفرقعة أصابعه ولم يُهزم قط.");
      return Promise.resolve("The mysterious undefeated #1 hero of To Be Hero X, capable of bending dimensions and reality with a snap of his fingers.");
    }
    if (lang !== "en" && INSTANT_BIO_DICT[keyName]?.[lang]) return Promise.resolve(INSTANT_BIO_DICT[keyName][lang]);
    const rawBio = charObj?.bioEn || `${charObj?.name || "Hero"} from ${charObj?.anime || "Anime"}.`;
    return Promise.race([
      getTranslatedText(`bio_${charObj?.id || 0}_${hashBioText(rawBio)}`, rawBio),
      new Promise((resolve) => setTimeout(() => resolve(rawBio), 2500))
    ]);
  }

  async function getTranslatedBioForTrivia(charObj) {
    const lang = state.lang || "ar";
    const rich = enrichCharAliases(charObj);
    const keyName = String(rich?.name || "").toLowerCase().trim();
    const animeLow = String(rich?.anime || "").toLowerCase().trim();
    if (keyName === "x" && /to be hero/i.test(animeLow)) {
      const xTxt = lang === "ar"
        ? "بطل غامض مصنّف رقم 1 في عالم To Be Hero X؛ يمتلك قدرة أسطورية على التلاعب بالأبعاد والواقع بفرقعة أصابعه ولم يُهزم قط."
        : "The mysterious undefeated #1 hero of To Be Hero X, capable of bending dimensions and reality with a snap of his fingers.";
      return maskCharacterNameInText(xTxt, rich);
    }
    if (lang !== "en" && INSTANT_BIO_DICT[keyName]?.[lang]) return maskCharacterNameInText(INSTANT_BIO_DICT[keyName][lang], rich);
    const rawBio = rich?.bioEn || `Character from ${rich?.anime || "Anime"}.`;
    const preMasked = maskCharacterNamePreTranslation(rawBio, rich, lang === "en" ? "???" : "this character");
    let tr = preMasked;
    try {
      tr = await Promise.race([
        getTranslatedText(`tbio2_${rich?.id || 0}_${hashBioText(preMasked)}`, preMasked),
        new Promise((resolve) => setTimeout(() => resolve(preMasked), 2500))
      ]);
    } catch (_) {}
    return maskCharacterNameInText(tr, rich);
  }

  const EPIC_TITLES_CATALOG = [
    { id: "pirate_king", icon: "🏴‍☠️", names: { ar: "ملك القراصنة", en: "Pirate King", fr: "Roi des Pirates", ja: "海賊王" }, rewardGems: 100, reqs: [{ type: "cards", target: 40 }, { type: "duels", target: 10 }, { type: "trophies", target: 300 }] },
    { id: "sword_saint", icon: "⚔️", names: { ar: "قديس السيوف", en: "Sword Saint", fr: "Saint de l'Épée", ja: "剣聖" }, rewardGems: 150, reqs: [{ type: "shadow", target: 15 }, { type: "trivia", target: 15 }, { type: "ssrPlus", target: 5 }] },
    { id: "shadow_monarch", icon: "🌑", names: { ar: "ملك الظلال", en: "Shadow Monarch", fr: "Monarque des Ombres", ja: "影の君主" }, rewardGems: 220, reqs: [{ type: "shadow", target: 25 }, { type: "packs", target: 40 }, { type: "trophies", target: 800 }] },
    { id: "soul_reaper", icon: "💀", names: { ar: "قائد الشينيغامي", en: "Captain of Reapers", fr: "Capitaine des Faucheurs", ja: "死神隊長" }, rewardGems: 300, reqs: [{ type: "cards", target: 120 }, { type: "pop", target: 25 }, { type: "urPlus", target: 8 }] },
    { id: "phantom_emperor", icon: "👁️", names: { ar: "إمبراطور الأوهام", en: "Phantom Emperor", fr: "Empereur Fantôme", ja: "幻影皇帝" }, rewardGems: 400, reqs: [{ type: "trivia", target: 45 }, { type: "duels", target: 30 }, { type: "albums", target: 2 }] },
    { id: "demon_overlord", icon: "😈", names: { ar: "ملك الشياطين", en: "Demon Overlord", fr: "Seigneur Démon", ja: "魔王" }, rewardGems: 550, reqs: [{ type: "packs", target: 100 }, { type: "cards", target: 220 }, { type: "trophies", target: 1800 }] },
    { id: "crimson_pillar", icon: "🔥", names: { ar: "الهاشيرا القرمزي", en: "Crimson Pillar", fr: "Pilier Cramoisi", ja: "紅蓮の柱" }, rewardGems: 750, reqs: [{ type: "shadow", target: 50 }, { type: "pop", target: 40 }, { type: "spOwned", target: 3 }] },
    { id: "god_of_destruction", icon: "💥", names: { ar: "حاكم الدمار", en: "God of Destruction", fr: "Dieu de la Destruction", ja: "破壊神" }, rewardGems: 1000, reqs: [{ type: "duels", target: 60 }, { type: "cards", target: 350 }, { type: "trophies", target: 3500 }, { type: "spOwned", target: 5 }] },
    { id: "void_sorcerer", icon: "♾️", names: { ar: "ساحر اللانهاية", en: "Sorcerer of Infinity", fr: "Sorcier de l'Infini", ja: "無限の呪術師" }, rewardGems: 1400, reqs: [{ type: "trivia", target: 100 }, { type: "shadow", target: 80 }, { type: "albums", target: 5 }, { type: "trophies", target: 6000 }] },
    { id: "supreme_omni_king", icon: "👑", names: { ar: "الحاكم الأعلى للأكوان", en: "Supreme Omni-King", fr: "Roi Suprême des Univers", ja: "全宇宙の頂点" }, rewardGems: 2500, reqs: [{ type: "cards", target: 500 }, { type: "spOwned", target: 10 }, { type: "duels", target: 100 }, { type: "trophies", target: 10000 }] }
  ];
  const EPIC_TITLE_ID_SET = new Set(EPIC_TITLES_CATALOG.map((x) => x.id));
  const EPIC_TITLE_MAP = new Map(EPIC_TITLES_CATALOG.map((x) => [x.id, x]));

  function getTitleStatValue(type) {
    ensureStateIntegrity();
    if (type === "cards") return state.inventory.length;
    if (type === "trophies") return Number(state.trophies || 0);
    if (type === "spOwned") return state.inventory.filter((c) => c.rarity === "SP").length;
    if (type === "urPlus") return state.inventory.filter((c) => c.rarity === "SP" || c.rarity === "UR").length;
    if (type === "ssrPlus") return state.inventory.filter((c) => c.rarity === "SP" || c.rarity === "UR" || c.rarity === "SSR").length;
    if (type === "albums") return Object.keys(state.albumsClaimed || {}).filter((k) => state.albumsClaimed[k]).length;
    return Number(state.stats?.[type] || 0);
  }

  function formatTitleReqLabel(req) {
    const lang = state.lang || "ar";
    const cur = Math.min(req.target, getTitleStatValue(req.type));
    const labels = {
      cards: { ar: "بطاقات", en: "Cards", fr: "Cartes", ja: "カード" },
      duels: { ar: "انتصارات النزال", en: "Duel Wins", fr: "Victoires Duel", ja: "決闘勝利" },
      trophies: { ar: "كؤوس", en: "Trophies", fr: "Trophées", ja: "トロフィー" },
      shadow: { ar: "جولات الظل", en: "Shadow Wins", fr: "Victoires Ombre", ja: "シルエット勝利" },
      trivia: { ar: "ألغاز صحيحة", en: "Trivia Wins", fr: "Quiz Réussis", ja: "クイズ正解" },
      pop: { ar: "جولات الشعبية", en: "Popularity Wins", fr: "Victoires Pop.", ja: "人気対決勝利" },
      packs: { ar: "حزم مفتوحة", en: "Packs Opened", fr: "Packs Ouverts", ja: "パック開封" },
      ssrPlus: { ar: "بطاقات SSR+", en: "SSR+ Cards", fr: "Cartes SSR+", ja: "SSR+カード" },
      urPlus: { ar: "بطاقات UR/SP", en: "UR/SP Cards", fr: "Cartes UR/SP", ja: "UR/SPカード" },
      spOwned: { ar: "بطاقات SP", en: "SP Cards", fr: "Cartes SP", ja: "SPカード" },
      albums: { ar: "ألبومات مكتملة", en: "Albums Done", fr: "Albums Complets", ja: "アルバム完成" }
    };
    const l = (labels[req.type] && (labels[req.type][lang] || labels[req.type].en)) || req.type;
    return `${l}: ${cur}/${req.target}`;
  }

  function localizeTitle(title) {
    const raw = String(title || "").trim();
    if (!raw) return "";
    const lang = state.lang || "ar";
    const entry = EPIC_TITLE_MAP.get(raw);
    if (entry) return `${entry.icon} ${entry.names[lang] || entry.names.en}`;
    for (let i = 0; i < EPIC_TITLES_CATALOG.length; i++) {
      const it = EPIC_TITLES_CATALOG[i];
      if (Object.values(it.names).includes(raw)) return `${it.icon} ${it.names[lang] || it.names.en}`;
    }
    return "";
  }

  const ICONIC_CLUES = [
    { re: /gojo/i, icon: "🤞", clueEn: "Blindfold, Six Eyes, Limitless & Unlimited Void", clueAr: "عصابة العينين، العيون الست، اللانهاية والمجال اللانهائي." },
    { re: /sukuna/i, icon: "🔥", clueEn: "King of Curses, 20 Cursed Fingers & Malevolent Shrine", clueAr: "ملك اللعنات، 20 إصبعاً ملعوناً والضريح الشرير." },
    { re: /luffy/i, icon: "👒", clueEn: "Straw Hat, Gum-Gum Fruit & Gear 5", clueAr: "قبعة القش، فاكهة المطاط والتحول الخامس (Gear 5)." },
    { re: /zoro/i, icon: "⚔️", clueEn: "Three-Sword Style (Santoryu), Enma & Green Hair", clueAr: "أسلوب الثلاث سيوف (سانتوريو)، سيف إنما والشعر الأخضر." },
    { re: /goku/i, icon: "🟠", clueEn: "Power Pole, Kamehameha & Ultra Instinct", clueAr: "العصا السحرية، كاميهاميها والغريزة الفائقة." },
    { re: /vegeta/i, icon: "💥", clueEn: "Saiyan Prince, Final Flash & Ultra Ego", clueAr: "أمير السايان، الوميض النهائي والغرور الفائق." },
    { re: /naruto/i, icon: "🍥", clueEn: "Nine-Tails Fox (Kurama), Rasengan & Shadow Clones", clueAr: "ثعلب الذيول التسعة (كوراما)، الراسينغان ونسخ الظل." },
    { re: /sasuke/i, icon: "⚡", clueEn: "Sharingan, Rinnegan, Chidori & Uchiha Avenger", clueAr: "الشارينغان، الرينيغان، تشيدوري ومنتقم عشيرة الأوتشيها." },
    { re: /itachi/i, icon: "🐦‍⬛", clueEn: "Crows, Tsukuyomi, Amaterasu & Susanoo", clueAr: "الغربان، التسوكويومي، الأماتيراس والسوسانو." },
    { re: /kakashi/i, icon: "📖", clueEn: "Copy Ninja, Masked Face, Raikiri & Kamui", clueAr: "النينجا الناسخ، القناع، رايكيري وتقنية الكاموي." },
    { re: /levi/i, icon: "🗡️", clueEn: "ODM Gear, Dual Blades & Humanity's Strongest Soldier", clueAr: "عدة المناورة، النصلان المزدوجان وأقوى جندي للبشرية." },
    { re: /eren/i, icon: "⚡", clueEn: "Attack Titan, Founding Titan & Rumbling", clueAr: "العملاق المهاجم، العملاق المؤسس ودكّ الأرض." },
    { re: /jin-?woo|jin-u/i, icon: "🌑", clueEn: "Twin Daggers, 'Arise' Command & Shadow Monarch Army", clueAr: "الخنجران التوأم، أمر «انهض» وجيش ملك الظلال." },
    { re: /saitama/i, icon: "🥊", clueEn: "Yellow Suit, Red Gloves & One Punch", clueAr: "البدلة الصفراء، القفازات الحمراء واللكمة الواحدة القاضية." },
    { re: /light yagami/i, icon: "📓", clueEn: "Black Notebook that kills anyone whose name is written in it", clueAr: "مفكرة سوداء تقتل كل من يُكتب اسمه فيها." },
    { re: /ichigo/i, icon: "🗡️", clueEn: "Zangetsu, Bankai, Getsuga Tenshou & Soul Reaper", clueAr: "زانغيتسو، البانكاي، غيتسوغا تينشو وحاصد الأرواح." },
    { re: /ulquiorra/i, icon: "🦇", clueEn: "4th Espada, Lanza del Relámpago & Segunda Etapa", clueAr: "الإسبادا الرابع، رمح البرق والتحول الثاني." },
    { re: /tanjiro/i, icon: "🌊", clueEn: "Hanafuda Earrings, Water Breathing & Sun Breathing", clueAr: "أقراط الهانافودا، تنفس الماء وتنفس الشمس." },
    { re: /killua/i, icon: "⚡", clueEn: "Godspeed Lightning, Yo-Yos & Zoldyck Assassin", clueAr: "سرعة الإله الكهربائية، اليويو وقاتل عائلة زولديك." },
    { re: /hisoka/i, icon: "🃏", clueEn: "Bungee Gum & Deadly Playing Cards", clueAr: "علكة بانجي القابلة للتمدد وأوراق اللعب القاتلة." },
    { re: /maki oze/i, icon: "🔥", clueEn: "Second-generation pyrokinetic, Iron Owls & military prowess", clueAr: "مقاتلة نارية من الجيل الثاني تتحكم باللهب مع بومتيها الحديديتين." },
    { re: /shinra/i, icon: "🔥", clueEn: "Devil's Footprints & Third-Generation Fire Ignition from feet", clueAr: "آثار قدم الشيطان وإطلاق اللهب من قدميه بسرعة فائقة." },
    { re: /edward elric/i, icon: "🦾", clueEn: "Automail Arm & Leg, Alchemy without transmutation circle", clueAr: "ذراع وساق آليتان والخيمياء دون دائرة تحويل." },
    { re: /rimuru/i, icon: "💧", clueEn: "Blue Slime, Predator skill & Ruler of Tempest", clueAr: "سلايم أزرق، مهارة المفترس وحاكم مملكة تيمبست." },
    { re: /denji/i, icon: "🪚", clueEn: "Chainsaw Devil Heart & ripcord on the chest", clueAr: "قلب شيطان المنشار وحبل التشغيل في صدره." },
    { re: /lelouch/i, icon: "👁️", clueEn: "Geass of Absolute Obedience & Zero Mask", clueAr: "قوة الجياس للطاعة المطلقة وقناع زيرو." }
  ];

  function buildDynamicClueEn(ch) {
    const iconic = ICONIC_CLUES.find((x) => x.re.test(ch.name || ""));
    if (iconic) {
      return { icon: iconic.icon, textEn: maskCharacterNamePreTranslation(iconic.clueEn, ch, "this character"), textAr: maskCharacterNameInText(iconic.clueAr, ch) };
    }
    const sentences = (ch.bioEn || "").trim().split(/(?<=[.!?])\s+/).filter((s) => s.length > 18);
    if (!sentences[0]) {
      return { icon: "✨", textEn: `Notable ${ch.rarity || ""} character from ${ch.anime || "Anime"}.`, textAr: `شخصية بارزة بتصنيف ${ch.rarity || ""} من أنمي ${ch.anime || "الأنمي"}.`, isTemplate: true };
    }
    return { icon: "✨", textEn: maskCharacterNamePreTranslation(sentences[0], ch, "this character").slice(0, 170), textAr: null };
  }

  /* =========================================================
     8. الصوت، الإشعارات، اللغات، النوادر متعدد النسخ، والتحديات الاختيارية
  ========================================================= */
  let toastTimer = null;
  let toastAnimTimer = null;
  let toastSeq = 0;
  let incomingChallengesCache = [];
  let leaderboardPlayersCache = [];
  const handledChallengePopupIds = new Set();

  function escapeToastHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function dismissToastNow(dirX = 0) {
    const el = document.getElementById("toastBanner");
    clearTimeout(toastTimer);
    clearTimeout(toastAnimTimer);
    if (!el) return;
    if (dirX !== 0) {
      el.style.transition = "translate 0.16s ease, opacity 0.16s ease";
      el.style.translate = `${dirX > 0 ? 280 : -280}px 0px`;
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
      const mySeq = toastSeq;
      toastAnimTimer = setTimeout(() => {
        if (toastSeq !== mySeq) return;
        el.classList.remove("show");
        el.style.translate = "0px 0px";
        el.style.opacity = "";
        el.style.pointerEvents = "";
      }, 170);
    } else {
      el.classList.remove("show");
      el.style.translate = "0px 0px";
      el.style.opacity = "";
      el.style.pointerEvents = "";
    }
  }

  function bindToastSwipeDismiss(el) {
    if (!el || el.dataset.swipeBound === "1") return;
    el.dataset.swipeBound = "1";
    let dragging = false, startX = 0, lastDx = 0, startAt = 0;
    const getX = (ev) => (ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.changedTouches && ev.changedTouches[0] ? ev.changedTouches[0].clientX : ev.clientX);
    const onStart = (ev) => {
      if (!el.classList.contains("show")) return;
      dragging = true; startX = getX(ev); lastDx = 0; startAt = Date.now();
      clearTimeout(toastTimer); el.style.transition = "none"; el.style.cursor = "grabbing";
    };
    const onMove = (ev) => {
      if (!dragging) return;
      const x = getX(ev);
      if (!Number.isFinite(x)) return;
      lastDx = x - startX;
      el.style.translate = `${lastDx}px 0px`;
      el.style.opacity = String(Math.max(0.15, 1 - Math.abs(lastDx) / 140));
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false; el.style.cursor = "grab";
      const elapsed = Date.now() - startAt;
      if (Math.abs(lastDx) >= 42) dismissToastNow(lastDx);
      else if (Math.abs(lastDx) < 8 && elapsed < 320) dismissToastNow(0);
      else {
        el.style.transition = "translate 0.18s ease, opacity 0.18s ease";
        el.style.translate = "0px 0px"; el.style.opacity = "";
        const mySeq = toastSeq;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { if (toastSeq === mySeq) dismissToastNow(0); }, 1800);
      }
    };
    if (window.PointerEvent) {
      el.addEventListener("pointerdown", onStart);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onEnd);
      window.addEventListener("pointercancel", onEnd);
    } else {
      el.addEventListener("touchstart", onStart, { passive: true });
      el.addEventListener("touchmove", onMove, { passive: true });
      el.addEventListener("touchend", onEnd);
      el.addEventListener("touchcancel", onEnd);
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toastBanner");
    if (!el) return;
    bindToastSwipeDismiss(el);
    toastSeq++;
    const mySeq = toastSeq;
    clearTimeout(toastTimer); clearTimeout(toastAnimTimer);
    el.style.transition = ""; el.style.translate = "0px 0px"; el.style.opacity = ""; el.style.pointerEvents = "";
    el.style.direction = (state.lang || "ar") === "ar" ? "rtl" : "ltr";
    el.innerHTML = escapeToastHtml(msg).replace(/([+-]\d[\d.,KMB]*)/g, '<span class="ltr-num">$1</span>');
    el.classList.add("show");
    toastTimer = setTimeout(() => { if (toastSeq === mySeq) dismissToastNow(0); }, 2100);
  }

  function playSfx(type = "click") {
    if (!state.sfxEnabled) return;
    if (type === "win") vibrate([20, 30, 35]);
    else if (type === "summon") vibrate([28, 35, 50]);
    else vibrate(10);
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      if (type === "summon") {
        [440, 554.37, 659.25, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.type = "triangle"; osc.frequency.setValueAtTime(freq, now + i * 0.06);
          gain.gain.setValueAtTime(0.001, now + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.06 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.06 + 0.32);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.35);
        });
      } else {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        if (type === "win") {
          osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
          gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.start(now); osc.stop(now + 0.25);
        } else {
          osc.frequency.setValueAtTime(440, now);
          gain.gain.setValueAtTime(0.04, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now); osc.stop(now + 0.08);
        }
      }
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 800);
    } catch (_) {}
  }

  let bgmCtx = null, bgmBuffer = null, bgmSource = null, bgmLoading = false;
  async function updateBgmPlayback() {
    const oldAudio = document.getElementById("bgmAudio");
    if (oldAudio) { oldAudio.pause(); oldAudio.currentTime = 0; }
    const btn = document.getElementById("btnAudioToggle");
    if (btn) btn.textContent = state.bgmEnabled ? "🔊" : "🔇";
    if (!state.bgmEnabled) {
      if (bgmSource) { try { bgmSource.stop(); } catch (_) {} bgmSource = null; }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!bgmCtx) bgmCtx = new AudioCtx();
      if (bgmCtx.state === "suspended") await bgmCtx.resume();
      if (!bgmBuffer) {
        if (bgmLoading) return;
        bgmLoading = true;
        const src = oldAudio?.getAttribute("src") || "bgm.mp3";
        const res = await fetch(src);
        bgmBuffer = await bgmCtx.decodeAudioData(await res.arrayBuffer());
        bgmLoading = false;
      }
      if (!state.bgmEnabled || bgmSource) return;
      const srcNode = bgmCtx.createBufferSource(), gainNode = bgmCtx.createGain();
      srcNode.buffer = bgmBuffer; srcNode.loop = true; gainNode.gain.value = 0.35;
      srcNode.connect(gainNode); gainNode.connect(bgmCtx.destination); srcNode.start(0);
      bgmSource = srcNode;
    } catch (_) { bgmLoading = false; }
  }

  document.addEventListener("visibilitychange", () => {
    if (!bgmCtx) return;
    if (document.hidden) bgmCtx.suspend().catch(() => {});
    else if (state.bgmEnabled) bgmCtx.resume().catch(() => {});
  });

  function populateMyStakeCardsRow() {
    if (typeof renderOnlineStakePicker === "function") renderOnlineStakePicker();
  }

  function updateShadowTabText() {
    const b = document.querySelector('[data-solo="shadow"]');
    if (b) b.textContent = t("solo_shadow");
    const ht = document.getElementById("shadowHeadTitle");
    if (ht) ht.textContent = t("shadow_title");
    const bs = document.getElementById("btnShadowSil");
    if (bs) bs.textContent = t("shadow_mode_sil");
    const bz = document.getElementById("btnShadowZoom");
    if (bz) bz.textContent = t("shadow_mode_zoom");
  }

  function updateTriviaHintBtn() {
    const b = document.getElementById("btnTriviaHint");
    if (b) b.textContent = t("trivia_hint");
  }

  function applyLanguage(lang) {
    state.lang = I18N[lang] ? lang : "ar";
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder"))); });
    document.querySelectorAll(".lang-chip").forEach((btn) => { btn.classList.toggle("active", btn.dataset.lang === state.lang); });
    saveState();
    updateHud();
    renderShop();
    renderInventory(false);
    renderCodex();
    renderIncomingChallenges(incomingChallengesCache);
    renderLeaderboard(leaderboardPlayersCache);
    populateMyStakeCardsRow();
    updateShadowTabText();
    updateTriviaHintBtn();
    if (typeof triviaState !== "undefined" && triviaState?.target) refreshTriviaView();
    if (!document.getElementById("settingsModal")?.classList.contains("hidden")) cleanSettingsModalSections();
    refreshNotificationSettingUi();
    if (document.getElementById("outgoingChallengeBanner") && activeOutgoingInfo) renderOutgoingChallengeBanner(activeOutgoingInfo, activeOutgoingCleanup);
    if (document.getElementById("profileModal")) openProfileModal();
    if (typeof window._monarchRefreshAuthUi === "function") window._monarchRefreshAuthUi();
    if (typeof window._monarchRefreshPromoUi === "function") window._monarchRefreshPromoUi();
    if (typeof window._monarchRefreshMarketUi === "function") window._monarchRefreshMarketUi();
    if (typeof window._monarchRefreshWorldCodexBtn === "function") window._monarchRefreshWorldCodexBtn();
    if (typeof window._monarchRefreshOpenRooms === "function") window._monarchRefreshOpenRooms();
    if (typeof window._monarchRefreshLbProfile === "function") window._monarchRefreshLbProfile();
    const hub = document.getElementById("royalHubModal");
    if (hub) openRoyalHubModal(hub.querySelector(".mpro-tab.active")?.dataset?.htab || "daily");
  }

  /* --- ملكية النوادر متعددة النسخ (SP:1, UR:3, SSR:10) + قائمة الانتظار الأوفلاين --- */
  function isValidOwner(ow) {
    return Boolean(ow && typeof ow === "object" && ow.uid && typeof ow.name === "string" && ow.name.trim() && ow.name.trim().toLowerCase() !== "undefined");
  }

  function getCleanOwnersForChar(cid, maxCopies) {
    const map = new Map();
    const remote = limitedRegistry[cid]?.owners || {};
    const now = typeof getServerNow === "function" ? getServerNow() : Date.now();
    const ch = characterCatalog.get(Number(cid));
    const maxIdleMs = (INACTIVITY_DAYS[ch?.rarity] || 30) * DAY_MS;

    Object.entries(remote).forEach(([slot, ow]) => {
      if (!isValidOwner(ow)) return;
      const slotNum = Number(slot);
      if (slotNum < 1 || slotNum > maxCopies) return;
      if (ow.lastActiveAt && ow.uid !== state.uid && now - ow.lastActiveAt > maxIdleMs) return;
      map.set(String(slotNum), ow);
    });

    const myOwned = state.inventory.find((c) => Number(c.charId) === Number(cid) && LIMITED_CAPS[c.rarity]);
    if (myOwned) {
      const serials = Array.isArray(myOwned.serials) && myOwned.serials.length
        ? myOwned.serials
        : [Number(myOwned.serial) || 1];
      serials.forEach((sNum) => {
        const s = Math.min(maxCopies, Math.max(1, Number(sNum) || 1));
        const curAtSlot = map.get(String(s));
        if (!curAtSlot || curAtSlot.uid === state.uid) {
          map.set(String(s), {
            uid: state.uid, name: state.name,
            claimedAt: myOwned.acquiredAt || now, lastActiveAt: now
          });
        }
      });
    }
    return map;
  }

  function readOfflineRareQueue() {
    try {
      const list = JSON.parse(localStorage.getItem(OFFLINE_CLAIMS_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }
  function saveOfflineRareQueue(list) {
    try { localStorage.setItem(OFFLINE_CLAIMS_KEY, JSON.stringify(list || [])); } catch (_) {}
  }
  function queueOfflineRareClaim(cardObj) {
    if (!cardObj?.charId || !cardObj?.serial) return;
    const list = readOfflineRareQueue().filter((x) => !(Number(x.charId) === Number(cardObj.charId) && Number(x.serial) === Number(cardObj.serial)));
    list.push({
      charId: Number(cardObj.charId), name: cardObj.name || "", rarity: cardObj.rarity,
      serial: Number(cardObj.serial), maxCopies: Number(cardObj.maxCopies || LIMITED_CAPS[cardObj.rarity] || 10),
      at: Date.now()
    });
    saveOfflineRareQueue(list);
  }

  async function claimSlotAtomic(cid, preferredSlot, rarity, metaObj) {
    if (!db || !navigator.onLine || !state?.uid) return { ok: false, offline: true, slot: preferredSlot };
    const ownersRef = db.ref(`limitedCards/${cid}/owners`);
    const maxCopies = LIMITED_CAPS[rarity] || 1;
    const now = typeof getServerNow === "function" ? getServerNow() : Date.now();
    const maxIdleMs = (INACTIVITY_DAYS[rarity] || 30) * DAY_MS;

    try {
      const res = await ownersRef.transaction((currentOwners) => {
        const obj = (currentOwners && typeof currentOwners === "object") ? { ...currentOwners } : {};
        let targetSlot = null;
        if (preferredSlot >= 1 && preferredSlot <= maxCopies) {
          const cur = obj[String(preferredSlot)];
          const isStale = cur && cur.lastActiveAt && cur.uid !== state.uid && (now - Number(cur.lastActiveAt) > maxIdleMs);
          if (!cur || !isValidOwner(cur) || isStale) targetSlot = preferredSlot;
        }
        if (!targetSlot) {
          for (let s = 1; s <= maxCopies; s++) {
            const cur = obj[String(s)];
            const isStale = cur && cur.lastActiveAt && cur.uid !== state.uid && (now - Number(cur.lastActiveAt) > maxIdleMs);
            if (!cur || !isValidOwner(cur) || isStale) { targetSlot = s; break; }
          }
        }
        if (!targetSlot) return; // جميع الخانات محجوزة عالمياً
        obj[String(targetSlot)] = { uid: state.uid, name: state.name, claimedAt: now, lastActiveAt: now };
        return obj;
      });
      if (!res || !res.committed) return { ok: false, offline: false, full: true };
      const val = res.snapshot.val() || {};
      let claimedSlot = null;
      for (let s = 1; s <= maxCopies; s++) {
        if (val[String(s)]?.uid === state.uid) claimedSlot = s;
      }
      return claimedSlot ? { ok: true, slot: claimedSlot } : { ok: false, offline: false, full: true };
    } catch (_) {
      return { ok: false, offline: true, slot: preferredSlot };
    }
  }

  async function syncPendingOfflineRareClaims() {
    if (!db || !navigator.onLine || !state?.uid) return;
    const queue = readOfflineRareQueue();
    if (!queue.length) return;
    const remaining = [];
    let modifiedInv = false;

    for (const item of queue) {
      const cid = Number(item.charId);
      const rarity = item.rarity;
      const cap = LIMITED_CAPS[rarity];
      if (!cid || !cap) continue;
      const res = await claimSlotAtomic(cid, Number(item.serial || 1), rarity);
      if (res.ok) {
        const card = state.inventory.find((c) => Number(c.charId) === cid);
        if (card) {
          card.serial = res.slot;
          const curSerials = Array.isArray(card.serials) ? card.serials : [];
          if (!curSerials.includes(res.slot)) curSerials.push(res.slot);
          card.serials = curSerials;
          modifiedInv = true;
        }
      } else if (res.offline) {
        remaining.push(item);
      } else if (res.full) {
        // السيرفر اكتمل قبل اتصال اللاعب أوفلاين -> تحويل تلقائي إلى 150 شظية
        state.inventory = state.inventory.filter((c) => !(Number(c.charId) === cid && Number(c.serial || 1) === Number(item.serial)));
        state.shards[cid] = Number(state.shards[cid] || 0) + SHARDS_PER_CARD;
        modifiedInv = true;
      }
    }
    saveOfflineRareQueue(remaining);
    if (modifiedInv) {
      flushSaveNow();
      updateHud();
      renderInventory(false);
      renderCodex();
    }
  }

  let lastLimitedSyncAt = 0;
  async function syncPlayerToCloud(forceLimited = false) {
    if (!db || !navigator.onLine || !state?.uid) return;
    const now = Date.now();
    const rankObj = getRankByTrophies(state.trophies);
    const spCount = state.inventory.filter((c) => c.rarity === "SP").length;
    const rareCount = state.inventory.filter((c) => LIMITED_CAPS[c.rarity]).length;
    const spCardsPayload = state.inventory
      .filter((c) => c && c.rarity === "SP")
      .slice(0, 40)
      .map((c) => ({ id: Number(c.charId || c.id || 0), name: c.name || "", anime: c.anime || "", image: c.image || "", serial: Number(c.serial || 1) }));

    db.ref(`players/${state.uid}`).update({
      uid: state.uid, name: state.name, trophies: Number(state.trophies || 0),
      spCount, rareCount, totalCards: state.inventory.length,
      avatar: state.avatar || "", title: state.title || "",
      rankIcon: rankObj.icon, rankId: rankObj.id, spCards: spCardsPayload,
      shieldUntil: state.shieldUntil || 0, lastActive: getServerTs()
    }).catch(() => {});

    if (!forceLimited && now - lastLimitedSyncAt < 120000) return;
    lastLimitedSyncAt = now;
    const ts = typeof getServerNow === "function" ? getServerNow() : now;
    for (let i = 0; i < state.inventory.length; i++) {
      const card = state.inventory[i];
      const max = LIMITED_CAPS[card.rarity];
      if (!max || !card.charId) continue;
      const serials = Array.isArray(card.serials) && card.serials.length ? card.serials : [card.serial || 1];
      serials.forEach((slot) => {
        db.ref(`limitedCards/${card.charId}/owners/${slot}`).update({
          uid: state.uid, name: state.name, lastActiveAt: ts
        }).catch(() => {});
      });
    }
  }

  async function backupAccountToCloud(showMessage = true) {
    if (!db || !navigator.onLine) { if (showMessage) showToast(t("msg_offline")); return false; }
    ensureStateIntegrity();
    try {
      const cleanPayload = JSON.parse(JSON.stringify({ ...state, backedUpAt: Date.now() }));
      await db.ref(`cloudBackups/${state.syncCode}`).set(cleanPayload);
      if (showMessage) showToast(`☁️ ${t("msg_saved")} (${state.syncCode})`);
      return true;
    } catch (_) { if (showMessage) showToast("⚠️ Backup error"); return false; }
  }

  async function restoreAccountFromCloud(codeRaw) {
    const code = String(codeRaw || "").trim().toUpperCase();
    if (!/^MNR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return showToast("⚠️ MNR-XXXX-XXXX");
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    try {
      const snap = await db.ref(`cloudBackups/${code}`).get();
      if (!snap.exists()) return showToast("❌ Code not found!");
      const data = snap.val();
      if (!data || typeof data !== "object") return showToast("❌ Invalid backup!");
      state = { ...state, ...data, syncCode: code };
      ensureStateIntegrity();
      normalizeAndDedupeInventory(false);
      flushSaveNow();
      applyLanguage(state.lang);
      updateHud(); renderInventory(true); renderCodex(); populateMyStakeCardsRow();
      showToast(`✅ ${t("msg_saved")}`);
    } catch (_) { showToast("⚠️ Restore failed!"); }
  }

  function pushInboxLog(text) {
    ensureStateIntegrity();
    state.inboxHistory.unshift({ text, at: Date.now() });
    if (state.inboxHistory.length > 20) state.inboxHistory.length = 20;
    saveState();
  }

  async function sendChallengeCardAttack(rarity, specificTarget = null) {
    ensureStateIntegrity();
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    if ((state.challengeCards[rarity] || 0) <= 0) return showToast(t("ch_cards_empty"));

    const onlineUids = new Set();
    try {
      const playersSnap = await db.ref("players").get();
      if (playersSnap.exists()) {
        const now = getServerNow();
        playersSnap.forEach((child) => {
          const p = child.val();
          if (p && p.uid && p.lastActive && (now - Number(p.lastActive) < 120000)) onlineUids.add(p.uid);
        });
      }
    } catch (_) {}

    let target = specificTarget;
    if (target) {
      if (!onlineUids.has(target.uid)) return showToast("⚠️ هذا اللاعب غير متصل حالياً! لم يتم خصم بطاقة التحدي.");
    } else {
      const candidates = [];
      Object.entries(limitedRegistry).forEach(([cid, entry]) => {
        const ch = characterCatalog.get(Number(cid));
        if (!ch || ch.rarity !== rarity) return;
        const owners = entry?.owners || {};
        Object.entries(owners).forEach(([slot, ow]) => {
          if (isValidOwner(ow) && ow.uid !== state.uid && onlineUids.has(ow.uid)) {
            candidates.push({ charId: Number(cid), charName: ch.name, rarity, slot: Number(slot), uid: ow.uid, name: ow.name });
          }
        });
      });
      if (!candidates.length) return showToast("⚠️ لا يوجد مالك متصل حالياً لهذه الرتبة! لم يتم خصم بطاقة التحدي.");
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }

    requestPhoneNotificationPermission(true);

    let targetIsOnline = onlineUids.has(target.uid);
    try {
      const pSnap = await db.ref(`players/${target.uid}/lastActive`).get();
      if (pSnap.exists()) {
        const nowTs = typeof getServerNow === "function" ? getServerNow() : Date.now();
        targetIsOnline = (nowTs - Number(pSnap.val() || 0)) < 120000;
      }
    } catch (_) {}

    if (characterCatalog.size < 6) await ensureRichCatalog();
    const roomCode = String(Math.floor(1000 + Math.random() * 9000));
    const boardCards = pickSixUniqueRarityCards().map((c) => ({ id: c.id, name: c.name, image: c.image, rarity: c.rarity }));
    const expiresAt = Date.now() + 90000;
    const challengeId = "chc_" + Date.now();

    await db.ref(`duels/${roomCode}`).set({
      code: roomCode, duelType: "challenge_card", challengeTier: rarity,
      targetCharId: target.charId, targetSlot: target.slot,
      goldStake: 0, gemsStake: 0, status: "waiting", turn: "p1",
      cards: boardCards, picked: ["", "", "", "", "", ""],
      p1: { uid: state.uid, name: state.name, consent: true, stakeCard: null }, p2: null,
      createdAt: Date.now(), expiresAt
    });

    await db.ref(`challenges/${target.uid}/${challengeId}`).set({
      id: challengeId, kind: "challenge_card", fromUid: state.uid, fromName: state.name,
      charId: target.charId, charName: target.charName, rarity, slot: target.slot,
      penaltyGems: REFUSE_PENALTY[rarity] || 100, roomCode, status: "pending",
      createdAt: Date.now(), expiresAt
    });

    state.challengeCards[rarity] = Math.max(0, state.challengeCards[rarity] - 1);
    pushInboxLog(`⚔️ ${target.charName} (${rarity}) → ${target.name}`);
    flushSaveNow();
    updateHud();

    startOutgoingChallengeWatcher({
      database: db, roomCode, targetUid: target.uid, targetName: target.name, challengeId,
      kind: "challenge_card", timeoutMs: 90000,
      onDeclineOrCancel: async (reason) => {
        if (reason !== "declined") {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
          flushSaveNow(); updateHud();
        }
      }
    });
    showToast(targetIsOnline ? `${t("ch_wait_accept")} ${target.name} (#${roomCode})` : t("ch_offline_queued"));
  }

  /* --- إشعارات الهاتف، التنبيه الفوري، والتحدي الاختياري (+1000 💎) --- */
  const NOTIFIED_CH_KEY = "monarch_notified_ch_v1";
  const OUTGOING_CH_KEY = "monarch_outgoing_ch_v1";
  let notifiedChallengeIds = new Set();
  try {
    const savedN = JSON.parse(localStorage.getItem(NOTIFIED_CH_KEY) || "[]");
    if (Array.isArray(savedN)) notifiedChallengeIds = new Set(savedN.slice(-60));
  } catch (_) {}

  function persistNotifiedIds() {
    try { localStorage.setItem(NOTIFIED_CH_KEY, JSON.stringify(Array.from(notifiedChallengeIds).slice(-60))); } catch (_) {}
  }

  function hasNativeNotifBridge() {
    try {
      return Boolean(
        window.Capacitor?.Plugins?.LocalNotifications || window.Capacitor?.Plugins?.PushNotifications ||
        window.cordova?.plugins?.notification?.local ||
        typeof window.Android?.showNotification === "function" ||
        typeof window.AndroidInterface?.showNotification === "function" ||
        typeof window.NativeBridge?.showNotification === "function" ||
        typeof window.ReactNativeWebView?.postMessage === "function"
      );
    } catch (_) { return false; }
  }

  function getNotifPermissionState() {
    if (hasNativeNotifBridge()) return "native";
    if (typeof Notification === "undefined") return "unsupported";
    return Notification.permission || "default";
  }

  async function requestPhoneNotificationPermission(silent = true) {
    try {
      const capLocal = window.Capacitor?.Plugins?.LocalNotifications;
      if (capLocal?.requestPermissions) {
        const r = await capLocal.requestPermissions().catch(() => null);
        if (r?.display === "granted") { state.phoneNotifEnabled = true; refreshNotificationSettingUi(); return "granted"; }
      }
      if (typeof window.Android?.requestNotificationPermission === "function") window.Android.requestNotificationPermission();
      else if (typeof window.AndroidInterface?.requestNotificationPermission === "function") window.AndroidInterface.requestNotificationPermission();
      if (hasNativeNotifBridge()) { state.phoneNotifEnabled = true; refreshNotificationSettingUi(); return "granted"; }
      if (typeof Notification === "undefined") {
        if (!silent) { state.phoneNotifEnabled = true; saveState(); }
        refreshNotificationSettingUi(); return "unsupported";
      }
      if (Notification.permission === "default") {
        const res = await Notification.requestPermission();
        if (res === "granted") state.phoneNotifEnabled = true;
        refreshNotificationSettingUi(); return res;
      }
      refreshNotificationSettingUi(); return Notification.permission;
    } catch (_) { refreshNotificationSettingUi(); return silent ? "default" : "unsupported"; }
  }

  let livePushTimer = null;
  function showLiveHeadsUpPush(title, body, ch) {
    try {
      if (state.phoneNotifEnabled === false) return;
      document.getElementById("monarchLivePushBanner")?.remove();
      clearTimeout(livePushTimer);
      const iconUrl = (ch?.charId && characterCatalog.get(Number(ch.charId))?.image) || state.avatar || "";
      const banner = document.createElement("div");
      banner.id = "monarchLivePushBanner";
      banner.style.direction = (state.lang || "ar") === "ar" ? "rtl" : "ltr";
      const thumbHtml = iconUrl
        ? `<img class="mpush-thumb" referrerpolicy="no-referrer" src="${resolveImgForOffline(iconUrl)}" alt="" onerror="this.style.display='none'" />`
        : `<div class="mpush-thumb" style="display:flex;align-items:center;justify-content:center;background:#1e293b;font-size:1.1rem;">🔔</div>`;
      const canView = Boolean(ch && ch.roomCode);
      banner.innerHTML = `
        ${thumbHtml}
        <div class="mpush-meta">
          <div class="mpush-title">${escapeToastHtml(title || t("notif_ch_title"))}</div>
          <div class="mpush-body">${escapeToastHtml(body || "")}</div>
        </div>
        <div class="mpush-act">
          ${canView ? `<button type="button" class="mpro-btn mpush-view" style="padding:6px 10px;font-size:0.74rem;">${t("notif_open_ch")}</button>` : ""}
          <button type="button" class="mpro-close mpush-close" aria-label="Close" style="font-size:1rem;padding:4px 6px;">✕</button>
        </div>
      `;
      banner.querySelector(".mpush-close")?.addEventListener("click", () => banner.remove());
      banner.querySelector(".mpush-view")?.addEventListener("click", () => {
        banner.remove(); switchMainTab("viewOnline"); switchOnlineSubTab("challenges");
      });
      document.body.appendChild(banner);
      livePushTimer = setTimeout(() => banner.remove(), 7500);
    } catch (_) {}
  }

  function dispatchSystemPhoneNotification(title, body, ch) {
    if (state.phoneNotifEnabled === false) return false;
    let delivered = false;
    const iconUrl = (ch?.charId && characterCatalog.get(Number(ch.charId))?.image) || state.avatar || undefined;
    try {
      const capLocal = window.Capacitor?.Plugins?.LocalNotifications;
      if (capLocal?.schedule) {
        capLocal.schedule({ notifications: [{ id: Math.floor(Date.now() % 2147483000), title, body, extra: ch || {} }] }).catch(() => {});
        delivered = true;
      }
      const corLocal = window.cordova?.plugins?.notification?.local;
      if (corLocal?.schedule) { corLocal.schedule({ id: Math.floor(Date.now() % 999999), title, text: body, foreground: true }); delivered = true; }
      const payloadJson = JSON.stringify({ type: "challenge", id: ch?.id || "", roomCode: ch?.roomCode || "", fromName: ch?.fromName || "", charName: ch?.charName || "" });
      for (const br of [window.Android, window.AndroidInterface, window.NativeBridge]) {
        if (!br) continue;
        if (typeof br.showNotification === "function") { br.showNotification(title, body, payloadJson); delivered = true; break; }
        if (typeof br.notify === "function") { br.notify(title, body); delivered = true; break; }
      }
      if (!delivered && typeof window.ReactNativeWebView?.postMessage === "function") {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "LOCAL_NOTIFICATION", title, body, data: ch || {} }));
        delivered = true;
      }
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const opts = { body, tag: `monarch_ch_${ch?.id || Date.now()}`, renotify: true, ...(iconUrl ? { icon: iconUrl } : {}) };
        if (navigator.serviceWorker?.getRegistration) {
          navigator.serviceWorker.getRegistration().then((reg) => {
            if (reg?.showNotification) return reg.showNotification(title, opts);
            const n = new Notification(title, opts);
            n.onclick = () => { try { window.focus(); } catch (_) {} switchMainTab("viewOnline"); switchOnlineSubTab("challenges"); };
          }).catch(() => { try { new Notification(title, opts); } catch (_) {} });
        } else {
          new Notification(title, opts);
        }
        delivered = true;
      }
    } catch (_) {}
    showLiveHeadsUpPush(title, body, ch);
    return delivered;
  }

  function notifyIncomingChallenges(pendingList) {
    if (!Array.isArray(pendingList) || !pendingList.length) return;
    let newlyArrived = 0;
    pendingList.forEach((ch) => {
      if (!ch || !ch.id || notifiedChallengeIds.has(ch.id)) return;
      notifiedChallengeIds.add(ch.id);
      newlyArrived++;
      pushInboxLog(`⚔️ ${ch.fromName || "Player"} → ${ch.charName || ""}`);
      if (state.phoneNotifEnabled !== false) {
        dispatchSystemPhoneNotification(t("notif_ch_title"), `${ch.fromName || "Player"} ${t("notif_ch_body")} ${ch.charName || ""} (${ch.rarity || ""} #${ch.slot || 1})`, ch);
      }
    });
    if (newlyArrived > 0) {
      persistNotifiedIds();
      if (state.phoneNotifEnabled !== false) { playSfx("summon"); vibrate([140, 60, 140]); }
    }
  }

  function refreshNotificationSettingUi() {
    const lbl = document.getElementById("monarchPhoneNotifLbl");
    if (lbl) lbl.textContent = t("set_notif");
    const btn = document.getElementById("btnTogglePhoneNotif");
    const hint = document.getElementById("monarchPhoneNotifHint");
    if (!btn) return;
    const perm = getNotifPermissionState();
    const liveOn = state.phoneNotifEnabled !== false;
    btn.disabled = false;
    if (!liveOn) { btn.textContent = t("notif_off"); btn.style.background = "#334155"; }
    else if (perm === "granted" || perm === "native") { btn.textContent = t("notif_on"); btn.style.background = ""; }
    else if (perm === "denied" || perm === "unsupported") { btn.textContent = t("notif_live_on"); btn.style.background = "linear-gradient(135deg,#0284c7,#2563eb)"; }
    else { btn.textContent = t("notif_enable"); btn.style.background = "linear-gradient(135deg,#f59e0b,#d97706)"; }
    if (hint) {
      if (!liveOn) hint.textContent = "";
      else if (perm === "granted" || perm === "native") { hint.textContent = t("notif_hint_granted"); hint.style.color = "#4ade80"; }
      else if (perm === "denied") { hint.textContent = t("notif_hint_denied"); hint.style.color = "#fbbf24"; }
      else if (perm === "unsupported") { hint.textContent = t("notif_hint_webview"); hint.style.color = "#7dd3fc"; }
      else hint.textContent = "";
    }
  }

  function openOptionalChallengePopup(ch) {
    if (!ch || handledChallengePopupIds.has(ch.id)) return;
    document.getElementById("optionalChModal")?.remove();
    const isAr = (state.lang || "ar") === "ar";
    const overlay = document.createElement("div");
    overlay.id = "optionalChModal";
    overlay.className = "mpro-overlay";
    overlay.style.zIndex = "10099";
    overlay.innerHTML = `
      <div class="mpro-box" style="max-width:360px;text-align:center;border:2px solid #f59e0b;">
        <h3 style="color:#fbbf24;margin:0 0 8px;">⚔️ ${isAr ? "تحدي بطاقة نادرة (اختياري)!" : "Rare Card Challenge (Optional)!"}</h3>
        <p style="font-size:0.86rem;color:#e2e8f0;margin:0 0 12px;">
          <b>${escapeToastHtml(ch.fromName || "")}</b> ${isAr ? "يتحداك على" : "challenges you for"}<br/>
          <b style="color:#fbbf24;">${escapeToastHtml(ch.charName || "")} (${ch.rarity || ""} #${ch.slot || 1})</b>
        </p>
        <div style="background:rgba(34,197,94,0.14);border:1px solid rgba(34,197,94,0.45);border-radius:10px;padding:8px;margin-bottom:12px;font-size:0.8rem;color:#86efac;">
          🎁 ${isAr ? "مكافأة القبول والدفاع الناجح: +1,000 💎 جوهرة!" : "Victory Reward: +1,000 💎 Gems!"}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="btnOptAccept" class="mpro-btn" style="padding:10px;">⚔️ ${t("btn_accept")}</button>
          <button type="button" id="btnOptReject" class="secondary-btn" style="padding:10px;">❌ ${t("btn_reject")}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.querySelector("#btnOptAccept").onclick = () => {
      handledChallengePopupIds.add(ch.id);
      overlay.remove();
      acceptIncomingChallenge(ch, db);
    };
    overlay.querySelector("#btnOptReject").onclick = async () => {
      handledChallengePopupIds.add(ch.id);
      overlay.remove();
      await handleChallengeDecline(ch);
    };
  }

  function processIncomingChallengesList(rawObj) {
    const list = Object.values(rawObj || {}).filter((c) => c && c.status === "pending");
    incomingChallengesCache = list;
    const badge = document.getElementById("incomingBadge");
    const dot = document.getElementById("navOnlineDot");
    if (badge) { badge.textContent = list.length; badge.classList.toggle("hidden", list.length === 0); }
    if (dot) dot.classList.toggle("hidden", list.length === 0);
    renderIncomingChallenges(list);
    refreshRoyalFabBadge();
    notifyIncomingChallenges(list);
    if (list.length) {
      const chCard = list.find((x) => !handledChallengePopupIds.has(x.id));
      if (chCard) openOptionalChallengePopup(chCard);
    }
    return list;
  }

  let activeOutgoingRefRoom = null, activeOutgoingRefCh = null, activeOutgoingCode = null;
  let activeOutgoingCleanup = null, activeOutgoingTimeout = null, activeOutgoingInfo = null;

  function clearOutgoingChallengeUiAndListeners() {
    if (activeOutgoingRefRoom) { activeOutgoingRefRoom.off(); activeOutgoingRefRoom = null; }
    if (activeOutgoingRefCh) { activeOutgoingRefCh.off(); activeOutgoingRefCh = null; }
    if (activeOutgoingTimeout) { clearTimeout(activeOutgoingTimeout); activeOutgoingTimeout = null; }
    activeOutgoingCode = null; activeOutgoingCleanup = null; activeOutgoingInfo = null;
    try { localStorage.removeItem(OUTGOING_CH_KEY); } catch (_) {}
    document.getElementById("outgoingChallengeBanner")?.remove();
  }

  function shouldAutoEnterDuelFromChallenge(chStatus, roomVal) {
    if (chStatus === "accepted") return true;
    if (roomVal?.p2?.uid) return true;
    if (roomVal?.status && roomVal.status !== "waiting") return true;
    return false;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchShouldAutoEnterDuel = shouldAutoEnterDuelFromChallenge;
    globalThis.__monarchNotifyChallengeHelper = dispatchSystemPhoneNotification;
  }

  function renderOutgoingChallengeBanner(info, onCancel) {
    document.getElementById("outgoingChallengeBanner")?.remove();
    const banner = document.createElement("div");
    banner.id = "outgoingChallengeBanner";
    banner.innerHTML = `
      <span>${t("ch_wait_accept")} <b>${escapeToastHtml(info.targetName || "")}</b> <span class="ltr-num">(#${info.roomCode})</span></span>
      <button type="button" class="och-cancel-btn">${t("btn_cancel")}</button>
    `;
    banner.querySelector(".och-cancel-btn").onclick = () => { if (typeof onCancel === "function") onCancel(); };
    document.body.appendChild(banner);
  }

  function startOutgoingChallengeWatcher(opts) {
    const { database, roomCode, targetUid, targetName, challengeId, kind, timeoutMs = 0, expiresAt: fixedExpiry = 0, onDeclineOrCancel } = opts;
    if (!database || !roomCode) return;
    clearOutgoingChallengeUiAndListeners();
    activeOutgoingCode = roomCode;
    const expiryTs = fixedExpiry || (timeoutMs > 0 ? Date.now() + timeoutMs : 0);
    activeOutgoingInfo = { roomCode, targetUid, targetName, challengeId, kind, expiresAt: expiryTs };
    try { localStorage.setItem(OUTGOING_CH_KEY, JSON.stringify(activeOutgoingInfo)); } catch (_) {}

    let settled = false;
    const cancelSelf = async (reasonMsg, reasonKey = "cancelled") => {
      if (settled) return;
      settled = true;
      clearOutgoingChallengeUiAndListeners();
      if (challengeId && targetUid) await database.ref(`challenges/${targetUid}/${challengeId}`).remove().catch(() => {});
      await database.ref(`duels/${roomCode}`).remove().catch(() => {});
      if (typeof onDeclineOrCancel === "function") await onDeclineOrCancel(reasonKey);
      if (reasonMsg) showToast(reasonMsg);
    };
    activeOutgoingCleanup = () => cancelSelf(t("ch_cancelled_by_you"), "cancelled");
    renderOutgoingChallengeBanner(activeOutgoingInfo, activeOutgoingCleanup);

    if (expiryTs > 0) {
      activeOutgoingTimeout = setTimeout(() => cancelSelf(t("ch_declined_opp"), "timeout"), Math.max(1200, expiryTs - Date.now()));
    }

    const enterMatchNow = () => {
      if (settled) return;
      settled = true;
      clearOutgoingChallengeUiAndListeners();
      showToast(`⚔️ ${targetName} ${t("ch_accepted_enter")}`);
      switchMainTab("viewOnline"); switchOnlineSubTab("lobby"); attachToRoom(roomCode, "p1");
    };

    const roomRef = database.ref(`duels/${roomCode}`);
    activeOutgoingRefRoom = roomRef;
    roomRef.on("value", (snap) => {
      if (settled) return;
      if (!snap.exists()) { settled = true; clearOutgoingChallengeUiAndListeners(); return; }
      if (shouldAutoEnterDuelFromChallenge(null, snap.val())) enterMatchNow();
    });

    if (challengeId && targetUid) {
      const chRef = database.ref(`challenges/${targetUid}/${challengeId}`);
      activeOutgoingRefCh = chRef;
      chRef.on("value", async (snap) => {
        if (settled) return;
        const val = snap.exists() ? snap.val() : null;
        if (!val) return;
        if (shouldAutoEnterDuelFromChallenge(val.status, null)) enterMatchNow();
        else if (val.status === "declined") {
          settled = true; clearOutgoingChallengeUiAndListeners();
          await database.ref(`challenges/${targetUid}/${challengeId}`).remove().catch(() => {});
          await database.ref(`duels/${roomCode}`).remove().catch(() => {});
          if (typeof onDeclineOrCancel === "function") await onDeclineOrCancel("declined");
          showToast(t("ch_declined_opp"));
        }
      });
    }
  }

  async function resumePendingOutgoingChallenge(database = null) {
    const rt = database || db;
    if (!rt || !navigator.onLine || activeOutgoingCode) return;
    try {
      const saved = JSON.parse(localStorage.getItem(OUTGOING_CH_KEY) || "null");
      if (!saved || !saved.roomCode) return;
      if (saved.expiresAt && Date.now() >= Number(saved.expiresAt)) { localStorage.removeItem(OUTGOING_CH_KEY); return; }
      const rSnap = await rt.ref(`duels/${saved.roomCode}`).get();
      if (!rSnap.exists()) { localStorage.removeItem(OUTGOING_CH_KEY); return; }
      if (shouldAutoEnterDuelFromChallenge(null, rSnap.val())) {
        localStorage.removeItem(OUTGOING_CH_KEY);
        switchMainTab("viewOnline"); switchOnlineSubTab("lobby"); attachToRoom(saved.roomCode, "p1");
        return;
      }
      startOutgoingChallengeWatcher({
        database: rt, roomCode: saved.roomCode, targetUid: saved.targetUid, targetName: saved.targetName,
        challengeId: saved.challengeId, kind: saved.kind, expiresAt: Number(saved.expiresAt || 0)
      });
    } catch (_) {}
  }

  async function acceptIncomingChallenge(ch, database = null) {
    const rt = database || db;
    if (!ch || !ch.roomCode) return;
    document.getElementById("optionalChModal")?.remove();
    document.getElementById("royalHubModal")?.remove();
    if (rt && ch.id && state?.uid) await rt.ref(`challenges/${state.uid}/${ch.id}/status`).set("accepted").catch(() => {});
    const inp = document.getElementById("inputRoomCode");
    if (inp) inp.value = ch.roomCode;
    switchMainTab("viewOnline"); switchOnlineSubTab("lobby"); joinOnlineRoom(ch.roomCode);
  }

  // رفض اختياري نظيف بدون مصادرة بطاقة أو خصم غرامة عند عدم القبول
  async function handleChallengeDecline(ch) {
    if (!db || !ch) return;
    handledChallengePopupIds.add(ch.id);
    await db.ref(`challenges/${state.uid}/${ch.id}`).update({ status: "declined" }).catch(() => {});
    if (ch.roomCode) await db.ref(`duels/${ch.roomCode}`).remove().catch(() => {});
    setTimeout(() => { db?.ref(`challenges/${state.uid}/${ch.id}`).remove().catch(() => {}); }, 2500);
    showToast(t("ch_declined_opp"));
  }

  let activeChallengesDbRef = null;
  function bindIncomingChallengesListener(database = null) {
    const rt = database || db;
    if (!rt || !state?.uid) return;
    if (activeChallengesDbRef) activeChallengesDbRef.off("value");
    activeChallengesDbRef = rt.ref(`challenges/${state.uid}`);
    activeChallengesDbRef.on("value", (snap) => processIncomingChallengesList(snap.val()));
  }

  function initFirebaseListeners() {
    if (!db) return;
    let codexSyncTimer = null;
    db.ref("limitedCards").on("value", (snap) => {
      limitedRegistry = snap.val() || {};
      if (document.getElementById("viewCodex")?.classList.contains("active")) {
        clearTimeout(codexSyncTimer);
        codexSyncTimer = setTimeout(renderCodex, 250);
      }
    });
    bindIncomingChallengesListener(db);
    db.ref("players").orderByChild("trophies").limitToLast(50).on("value", (snap) => {
      const players = [];
      snap.forEach((child) => { const v = child.val(); if (v && v.name) players.push(v); });
      leaderboardPlayersCache = players;
      renderLeaderboard(players);
    });
  }

  /* =========================================================
     9. الشريط العلوي، بطاقات التحدي، المخزون (مفضلة + بيع جماعي + شظايا 150)، والدوسيه
  ========================================================= */
  let invRenderLimit = 30;
  let invFilterRarity = "ALL";
  let invSearchQuery = "";
  let invSortMode = "rarity";
  let invFavOnly = false;
  let bulkSellMode = false;
  const bulkSelectedSet = new Set();
  let leaderboardSortMode = "trophies";

  function updateHud() {
    ensureStateIntegrity();
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const rankObj = getRankByTrophies(state.trophies);
    const totalCh = Number(state.challengeCards.SP || 0) + Number(state.challengeCards.UR || 0) + Number(state.challengeCards.SSR || 0);

    const hudNameEl = document.getElementById("hudPlayerName");
    const settingsBtn = document.getElementById("btnSettings");
    const audioBtn = document.getElementById("btnAudioToggle");
    const goldEl = document.getElementById("goldCount");
    if (hudNameEl) {
      const avSrc = state.avatar || state.inventory[0]?.image || "";
      hudNameEl.innerHTML = avSrc
        ? `<img class="hud-avatar-only" src="${resolveImgForOffline(avSrc)}" data-orig-src="${upgradeImageUrl(avSrc)}" alt="" />`
        : `<span class="hud-avatar-fallback">👤</span>`;
    }
    const anchorEl = hudNameEl || goldEl;
    let hudBar = null;
    if (anchorEl && settingsBtn) {
      let cur = anchorEl.parentElement;
      while (cur && cur !== document.body && cur.id !== "appShell") {
        if (cur.contains(settingsBtn)) { hudBar = cur; break; }
        cur = cur.parentElement;
      }
    }
    if (!hudBar) hudBar = anchorEl?.closest("header, .top-hud, .hud-bar, .hud-row");
    if (hudBar && hudBar.id !== "appShell") {
      hudBar.classList.add("monarch-hud-fixed");
      const statsWrap = goldEl?.closest(".hud-stats, .hud-currencies, .hud-resources, .hud-right, .hud-left");
      if (statsWrap && statsWrap !== hudBar && !statsWrap.contains(settingsBtn)) statsWrap.classList.add("monarch-hud-stats");
      const actWrap = settingsBtn?.parentElement;
      if (actWrap && actWrap !== hudBar && (!audioBtn || actWrap.contains(audioBtn)) && (!goldEl || !actWrap.contains(goldEl))) actWrap.classList.add("monarch-hud-actions");
    }

    setTxt("startPlayerName", `${rankObj.icon} ${state.name}`);
    setTxt("hudTrophies", fmtCompact(state.trophies));
    setTxt("goldCount", fmtCompact(state.gold));
    setTxt("gemCount", fmtCompact(state.gems));
    setTxt("ticketCount", fmtCompact(totalCh));
    setTxt("invTotalCount", state.inventory.length);
    setTxt("settingsUid", state.uid);
    setTxt("settingsCatalogCount", characterCatalog.size);

    if (!window._onlineHeartbeatStarted) {
      window._onlineHeartbeatStarted = true;
      setInterval(() => {
        if (db && navigator.onLine && !document.hidden) db.ref(`players/${state.uid}/lastActive`).set(getServerTs()).catch(() => {});
      }, 25000);
    }

    const ticketPill = document.getElementById("ticketCount")?.closest("button, div, span");
    if (ticketPill && !ticketPill.dataset.chModalBound) {
      ticketPill.dataset.chModalBound = "1";
      ticketPill.style.cursor = "pointer";
      ticketPill.addEventListener("click", (e) => { e.stopPropagation(); openChallengeCardsModal(); });
    }

    const inp = document.getElementById("inputPlayerName");
    if (inp && document.activeElement !== inp) inp.value = state.name;
    document.getElementById("netDot")?.classList.toggle("offline", !navigator.onLine);
    const shieldActive = state.shieldUntil && state.shieldUntil > Date.now();
    setTxt("settingsShield", shieldActive ? `${Math.ceil((state.shieldUntil - Date.now()) / 3600000)}h` : t("msg_shield_off"));
    refreshRoyalFabBadge();
  }

  function openChallengeCardsModal() {
    ensureStateIntegrity();
    document.getElementById("chCardsModal")?.remove();
    const isAr = (state.lang || "ar") === "ar";
    const tiers = [
      { key: "SP", color: "#ec4899", bg: "rgba(236,72,153,0.16)" },
      { key: "UR", color: "#ef4444", bg: "rgba(239,68,68,0.16)" },
      { key: "SSR", color: "#f59e0b", bg: "rgba(245,158,11,0.16)" }
    ];
    const overlay = document.createElement("div");
    overlay.id = "chCardsModal";
    overlay.className = "mpro-overlay";
    overlay.innerHTML = `
      <div class="mpro-box" style="max-width:360px;">
        <div class="mpro-head">
          <h3 style="margin:0;font-size:1rem;color:#fb7185;">${t("ch_cards_title")}</h3>
          <button type="button" class="mpro-close" id="btnCloseChCards">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:12px;">
          ${tiers.map((tr) => {
            const cnt = Number(state.challengeCards[tr.key] || 0);
            return `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:${tr.bg};border:1px solid ${tr.color};">
                <div>
                  <div style="font-weight:900;color:${tr.color};font-size:0.95rem;">${tr.key} × ${cnt}</div>
                  <div style="font-size:0.72rem;color:#86efac;">🎁 +1,000 💎 ${isAr ? "لمن يقبل التحدي ويفوز" : "win reward"}</div>
                </div>
                <button type="button" class="mpro-btn" data-use-ch="${tr.key}" ${cnt <= 0 ? "disabled" : ""}>⚔️ ${t("ch_cards_use")}</button>
              </div>
            `;
          }).join("")}
        </div>
        <button type="button" id="btnDoneChCards" class="secondary-btn full-w">${t("btn_cancel")}</button>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.querySelector("#btnCloseChCards").onclick = () => overlay.remove();
    overlay.querySelector("#btnDoneChCards").onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    overlay.querySelectorAll("[data-use-ch]").forEach((btn) => {
      btn.addEventListener("click", () => { overlay.remove(); sendChallengeCardAttack(btn.dataset.useCh); });
    });
  }

  function ensureTierSFilterChips() {
    ["invRarityFilters", "codexRarityFilters"].forEach((boxId) => {
      const box = document.getElementById(boxId);
      if (!box || box.querySelector('[data-r="S"], [data-cr="S"]')) return;
      const isCodex = boxId === "codexRarityFilters";
      const attr = isCodex ? "data-cr" : "data-r";
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "r-chip"; btn.setAttribute(attr, "S"); btn.textContent = "S";
      btn.addEventListener("click", () => {
        box.querySelectorAll(".r-chip").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        if (isCodex) { codexFilter = "S"; codexRenderLimit = 48; renderCodex(); }
        else { invFilterRarity = "S"; renderInventory(true); }
      });
      const rChip = box.querySelector(`[${attr}="R"]`);
      if (rChip && rChip.nextSibling) box.insertBefore(btn, rChip.nextSibling);
      else box.appendChild(btn);
    });
  }

  function ensureInvToolsUi() {
    ensureTierSFilterChips();
    const filtersBox = document.getElementById("invRarityFilters");
    if (filtersBox && !document.getElementById("chipInvFav")) {
      const chip = document.createElement("button");
      chip.type = "button"; chip.id = "chipInvFav"; chip.className = "r-chip";
      if (invFavOnly) chip.classList.add("active");
      chip.textContent = (state.lang || "ar") === "ar" ? "⭐ المفضلة" : "⭐ Favorites";
      chip.addEventListener("click", () => {
        invFavOnly = !invFavOnly;
        chip.classList.toggle("active", invFavOnly);
        playSfx("click");
        renderInventory(true);
      });
      filtersBox.appendChild(chip);
    }

    const grid = document.getElementById("invGrid");
    if (!grid || !grid.parentElement) return;
    let bar = document.getElementById("invProToolsBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "invProToolsBar";
      bar.className = "inv-tools-bar";
      grid.parentElement.insertBefore(bar, grid);
    }

    const isAr = (state.lang || "ar") === "ar";
    bar.innerHTML = `
      <select id="invSortSelect" class="inv-sort-select">
        <option value="rarity" ${invSortMode === "rarity" ? "selected" : ""}>${t("sort_rarity")}</option>
        <option value="newest" ${invSortMode === "newest" ? "selected" : ""}>${t("sort_newest")}</option>
        <option value="copies" ${invSortMode === "copies" ? "selected" : ""}>${t("sort_copies")}</option>
        <option value="pop" ${invSortMode === "pop" ? "selected" : ""}>${t("sort_pop")}</option>
        <option value="anime" ${invSortMode === "anime" ? "selected" : ""}>${t("sort_anime")}</option>
      </select>
      <button type="button" id="btnToggleBulkSell" class="inv-recycle-btn" style="border-color:${bulkSellMode ? "#22c55e" : "rgba(251,191,36,0.55)"};background:${bulkSellMode ? "rgba(34,197,94,0.22)" : "rgba(251,191,36,0.14)"};color:${bulkSellMode ? "#86efac" : "#fde047"};">${bulkSellMode ? (isAr ? "✖️ إلغاء التحديد" : "✖️ Cancel") : (isAr ? "🏷️ تحديد للبيع الجماعي" : "🏷️ Bulk Sell")}</button>
      <button type="button" id="btnRecycleExtras" class="inv-recycle-btn">${t("recycle_dups")} (${fmtCompact(state.dust)} ✨)</button>
    `;
    bar.querySelector("#invSortSelect").addEventListener("change", (e) => { invSortMode = e.target.value; playSfx("click"); renderInventory(true); });
    bar.querySelector("#btnToggleBulkSell").addEventListener("click", () => {
      bulkSellMode = !bulkSellMode; bulkSelectedSet.clear(); playSfx("click"); renderInventory(false);
    });
    bar.querySelector("#btnRecycleExtras").addEventListener("click", recycleExtraDuplicates);
  }

  function recycleExtraDuplicates() {
    ensureStateIntegrity();
    let totalDust = 0, totalGold = 0, recycledCount = 0;
    state.inventory.forEach((c) => {
      if (LIMITED_CAPS[c.rarity] || state.favoritesMap?.[c.charId]) return;
      const copies = Math.max(1, Number(c.copies || c.count || 1));
      if (copies > 1) {
        const extra = copies - 1;
        totalDust += extra * (RECYCLE_DUST_VALUE[c.rarity] || 5);
        totalGold += extra * Math.floor((DUP_GOLD_REWARD[c.rarity] || 30) * 0.5);
        c.copies = 1; c.count = 1; recycledCount += extra;
      }
    });
    if (recycledCount === 0) return showToast(t("recycle_none"));
    state.dust += totalDust; state.gold += totalGold;
    flushSaveNow(); updateHud(); renderInventory(false); renderShop(); playSfx("win");
    showToast(`${t("recycle_done")} +${totalDust} ✨ | +${fmtCompact(totalGold)} 🪙`);
  }

  function calcBulkSaleStats() {
    let goldSum = 0, dustSum = 0, gemsSum = 0, count = 0;
    const selectedCards = [];
    state.inventory.forEach((c) => {
      if (!c || !bulkSelectedSet.has(c.uidCard)) return;
      if (c.rarity === "SP" || state.favoritesMap?.[c.charId]) return;
      count++;
      selectedCards.push(c);
      if (BULK_GEM_PRICES[c.rarity]) {
        gemsSum += BULK_GEM_PRICES[c.rarity];
      } else {
        const copies = Math.max(1, Number(c.copies || c.count || 1));
        goldSum += (RANK_POWER[c.rarity] || 1) * 18 * copies;
        dustSum += (RECYCLE_DUST_VALUE[c.rarity] || 5) * copies;
      }
    });
    return { count, goldSum, dustSum, gemsSum, selectedCards };
  }

  async function executeBulkSellNow() {
    const stats = calcBulkSaleStats();
    if (!stats.count) return;
    const removeIds = new Set(stats.selectedCards.map((x) => x.uidCard));
    for (const c of stats.selectedCards) {
      if (LIMITED_CAPS[c.rarity] && db && navigator.onLine && c.charId) {
        const sList = Array.isArray(c.serials) && c.serials.length ? c.serials : [c.serial || 1];
        sList.forEach((s) => {
          db.ref(`limitedCards/${c.charId}/owners/${s}`).get().then((snap) => {
            if (snap.exists() && snap.val()?.uid === state.uid) db.ref(`limitedCards/${c.charId}/owners/${s}`).remove().catch(() => {});
          }).catch(() => {});
        });
      }
    }
    state.inventory = state.inventory.filter((c) => !removeIds.has(c.uidCard));
    state.gold += stats.goldSum;
    state.dust += stats.dustSum;
    state.gems += stats.gemsSum;
    bulkSelectedSet.clear();
    bulkSellMode = false;
    flushSaveNow(); updateHud(); renderInventory(false); renderShop(); renderCodex();
    playSfx("win");
    const parts = [];
    if (stats.goldSum) parts.push(`+${fmtCompact(stats.goldSum)} 🪙`);
    if (stats.dustSum) parts.push(`+${fmtCompact(stats.dustSum)} ✨`);
    if (stats.gemsSum) parts.push(`+${fmtCompact(stats.gemsSum)} 💎`);
    showToast(`✅ ${parts.join(" | ")}`);
  }

  function renderBulkActionBar(grid, filteredList) {
    document.getElementById("invBulkActionBar")?.remove();
    if (!bulkSellMode || !grid?.parentElement) return;
    const isAr = (state.lang || "ar") === "ar";
    const stats = calcBulkSaleStats();
    const bar = document.createElement("div");
    bar.id = "invBulkActionBar";
    bar.className = "inv-bulk-actionbar";
    const rewardTxt = [stats.goldSum ? `+${fmtCompact(stats.goldSum)} 🪙` : "", stats.dustSum ? `+${fmtCompact(stats.dustSum)} ✨` : "", stats.gemsSum ? `+${fmtCompact(stats.gemsSum)} 💎` : ""].filter(Boolean).join(" ") || "0";
    bar.innerHTML = `
      <div style="font-size:0.76rem;color:#e2e8f0;font-weight:800;">
        ${isAr ? "المحدد:" : "Selected:"} <span class="ltr-num">${stats.count}</span> • <span style="color:#fde047;">${rewardTxt}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" id="btnBulkSelectAllNoFav" class="secondary-btn" style="padding:6px 9px;font-size:0.72rem;">${isAr ? "تحديد العادية والمكررة" : "Select Common/UR/SSR"}</button>
        <button type="button" id="btnBulkConfirmSell" class="mpro-btn" style="padding:6px 11px;font-size:0.74rem;" ${stats.count === 0 ? "disabled" : ""}>💰 ${isAr ? "تأكيد البيع" : "Sell Selected"}</button>
      </div>
    `;
    grid.parentElement.insertBefore(bar, grid.nextSibling);
    bar.querySelector("#btnBulkSelectAllNoFav").onclick = () => {
      filteredList.forEach((c) => {
        if (c && c.rarity !== "SP" && !state.favoritesMap?.[c.charId]) bulkSelectedSet.add(c.uidCard);
      });
      renderInventory(false);
    };
    bar.querySelector("#btnBulkConfirmSell").onclick = executeBulkSellNow;
  }

  function renderInventory(resetLimit = false) {
    if (resetLimit) invRenderLimit = 30;
    const grid = document.getElementById("invGrid");
    const loadMoreBox = document.getElementById("invLoadMoreBox");
    if (!grid) return;

    ensureInvToolsUi();

    const sorted = [...state.inventory].sort((a, b) => {
      const fa = state.favoritesMap?.[a.charId] ? 1 : 0;
      const fb = state.favoritesMap?.[b.charId] ? 1 : 0;
      if (fa !== fb) return fb - fa;
      if (invSortMode === "newest") return Number(b.acquiredAt || 0) - Number(a.acquiredAt || 0);
      if (invSortMode === "copies") return Number(b.copies || 1) - Number(a.copies || 1);
      if (invSortMode === "pop") return Number(b.favorites || 0) - Number(a.favorites || 0);
      if (invSortMode === "anime") return String(a.anime || "").localeCompare(String(b.anime || ""));
      return (RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0) || (Number(b.favorites || 0) - Number(a.favorites || 0));
    });

    const q = invSearchQuery.trim().toLowerCase();
    const filtered = sorted.filter((c) => {
      if (invFavOnly && !state.favoritesMap?.[c.charId]) return false;
      const matchR = invFilterRarity === "ALL" || c.rarity === invFilterRarity;
      return matchR && (!q || String(c.name || "").toLowerCase().includes(q) || String(c.anime || "").toLowerCase().includes(q));
    });

    const slice = filtered.slice(0, invRenderLimit);
    grid.innerHTML = "";
    if (slice.length === 0) {
      grid.innerHTML = `<p class="muted-text" style="grid-column:1/-1;text-align:center;padding:24px;">${t("msg_no_cards")}</p>`;
      loadMoreBox?.classList.add("hidden");
      renderBulkActionBar(grid, []);
      return;
    }

    const frag = document.createDocumentFragment();
    slice.forEach((card) => {
      const isFav = Boolean(state.favoritesMap?.[card.charId]);
      const isSellable = card.rarity !== "SP" && !isFav;
      const isSel = bulkSellMode && isSellable && bulkSelectedSet.has(card.uidCard);
      const div = document.createElement("div");
      div.className = "inv-card" + (isSel ? " bulk-selected" : "");
      div.dataset.charId = String(card.charId || "");
      const serialHtml = card.serial ? `<span class="serial-tag">#${card.serial}/${card.maxCopies}</span>` : "";
      const copies = Math.max(1, Number(card.copies || card.count || 1));
      const copyHtml = !card.serial && copies > 1 ? `<span class="copy-count-badge">×${copies}</span>` : "";
      const fallback = makeFallbackSvg(card.name, card.rarity);
      div.innerHTML = `
        <img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" />
        <div class="inv-card-top"><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span>${serialHtml}</div>
        <button type="button" class="inv-fav-star" title="Favorite">${isFav ? "⭐" : "☆"}</button>
        ${bulkSellMode && isSellable ? `<span class="inv-bulk-check">${isSel ? "✓" : ""}</span>` : ""}
        ${copyHtml}
        <div class="inv-card-name">${card.name}</div>
      `;
      div.querySelector(".inv-fav-star")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.favoritesMap[card.charId]) delete state.favoritesMap[card.charId];
        else { state.favoritesMap[card.charId] = true; bulkSelectedSet.delete(card.uidCard); }
        flushSaveNow(); playSfx("click"); renderInventory(false);
      });
      div.addEventListener("click", () => {
        if (bulkSellMode) {
          if (!isSellable) return showToast(card.rarity === "SP" ? "🔒 SP محمية!" : "⭐ البطاقة في المفضلة!");
          if (bulkSelectedSet.has(card.uidCard)) bulkSelectedSet.delete(card.uidCard);
          else bulkSelectedSet.add(card.uidCard);
          playSfx("click");
          renderInventory(false);
        } else {
          openCardDossierModal(card, true);
        }
      });
      frag.appendChild(div);
    });
    grid.appendChild(frag);
    loadMoreBox?.classList.toggle("hidden", filtered.length <= invRenderLimit);
    renderBulkActionBar(grid, filtered);
  }

  let dossierOpenSeq = 0;
  async function openCardDossierModal(cardOrChar, isOwnedCard = false) {
    const modal = document.getElementById("cardModal");
    const body = document.getElementById("cardModalBody");
    if (!modal || !body) return;

    const mySeq = ++dossierOpenSeq;
    const cid = Number(cardOrChar.charId || cardOrChar.id);
    const catalogChar = characterCatalog.get(cid) || cardOrChar;
    const rarity = classifyStrictRarity(catalogChar) || catalogChar.rarity || cardOrChar.rarity || "R";
    if (catalogChar && catalogChar.rarity !== rarity) catalogChar.rarity = rarity;
    const isLimited = Boolean(LIMITED_CAPS[rarity]);
    const maxCopies = LIMITED_CAPS[rarity] || null;
    const isFav = Boolean(state.favoritesMap?.[cid]);
    const isAr = (state.lang || "ar") === "ar";

    if (isOwnedCard && cardOrChar) {
      if (cardOrChar.rarity !== rarity) {
        cardOrChar.rarity = rarity;
        if (isLimited) {
          cardOrChar.maxCopies = maxCopies;
          cardOrChar.serial = Math.min(maxCopies, Math.max(1, Number(cardOrChar.serial) || 1));
        } else {
          cardOrChar.maxCopies = null; cardOrChar.serial = null; cardOrChar.serials = null;
        }
        flushSaveNow();
      }
    }

    const fallback = makeFallbackSvg(catalogChar.name, rarity);
    document.getElementById("cardModalTitle").textContent = catalogChar.name;
    const serialDisplay = isLimited
      ? (cardOrChar.serial ? `#${Math.min(maxCopies, Math.max(1, Number(cardOrChar.serial)))}/${maxCopies}` : `${maxCopies}/${maxCopies}`)
      : t("lbl_unlimited_copy");

    let ownersSectionHtml = "";
    if (isLimited) {
      const ownersMap = getCleanOwnersForChar(cid, maxCopies);
      const freeCount = Math.max(0, maxCopies - ownersMap.size);
      const hasChCard = Number(state.challengeCards?.[rarity] || 0) > 0;
      let rowsHtml = `<div class="dossier-owner-row"><span>🛒 ${t("lbl_free_slots")}</span><b dir="ltr" style="color:${freeCount > 0 ? "#4ade80" : "#fb7185"};">${freeCount} / ${maxCopies}</b></div>`;
      ownersMap.forEach((ow, slot) => {
        const isMe = ow.uid === state.uid;
        const btnHtml = !isMe
          ? `<div style="display:flex;gap:5px;">
              ${hasChCard ? `<button class="mpro-btn btn-dossier-chcard" data-cid="${cid}" data-slot="${slot}" data-ouid="${ow.uid}" data-oname="${ow.name}">🎟️ ${rarity}</button>` : ""}
              <button class="danger-btn-sm btn-dossier-ch" data-cid="${cid}" data-slot="${slot}" data-ouid="${ow.uid}" data-oname="${ow.name}">${t("btn_challenge")}</button>
            </div>`
          : `<span class="status-badge">👑 ${t("lbl_you")}</span>`;
        rowsHtml += `
          <div class="dossier-owner-row">
            <span>${isMe ? "👑 " + ow.name : "👤 " + ow.name} <small dir="ltr" style="color:var(--gold);">#${slot}/${maxCopies}</small></span>
            ${btnHtml}
          </div>`;
      });
      ownersSectionHtml = `<div class="field-label" style="margin-top:8px;">${t("lbl_owners")}</div><div class="dossier-owners-section">${rowsHtml}</div>`;
    }

    const shardCount = Number(state.shards?.[cid] || 0);
    const shardSectionHtml = isLimited ? `
      <div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(168,85,247,0.14);border:1px solid rgba(168,85,247,0.4);display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span style="font-size:0.78rem;color:#e9d5ff;font-weight:800;">🧩 ${isAr ? "الشظايا:" : "Shards:"} <b class="ltr-num">${shardCount} / ${SHARDS_PER_CARD}</b></span>
        ${shardCount >= SHARDS_PER_CARD ? `<button id="btnDossierShardRedeem" type="button" class="mpro-btn" style="padding:5px 10px;font-size:0.74rem;">🎁 ${isAr ? "تبديل بـ 1000 💎" : "Trade 1000 💎"}</button>` : ""}
      </div>` : "";

    let footerActionHtml = `<button id="btnCycleEpicArt" type="button" class="secondary-btn full-w" style="margin-top:8px;border-color:rgba(168,85,247,0.45);">${t("btn_epic_art")}</button>`;
    if (isOwnedCard) {
      footerActionHtml += `<button id="btnToggleDossierFav" type="button" class="secondary-btn full-w" style="margin-top:8px;border-color:${isFav ? "#fbbf24" : "#334155"};">${isFav ? (isAr ? "⭐ إزالة من المفضلة" : "⭐ Remove Favorite") : (isAr ? "☆ إضافة للمفضلة (محمية)" : "☆ Add to Favorites")}</button>`;
      footerActionHtml += `<button id="btnSetCardAvatar" type="button" class="secondary-btn full-w" style="margin-top:8px;border-color:rgba(245,197,66,0.45);">🖼️ ${t("profile_avatar")}</button>`;
    }
    if (isOwnedCard && !isLimited) {
      const sellVal = (RANK_POWER[rarity] || 1) * 18;
      const dustVal = RECYCLE_DUST_VALUE[rarity] || 5;
      footerActionHtml += `<button id="btnRecycleCard" class="secondary-btn full-w" style="margin-top:8px;">${t("btn_recycle")} ${sellVal} 🪙 + ${dustVal} ✨</button>`;
    } else if (isOwnedCard && isLimited && BULK_GEM_PRICES[rarity] && !isFav) {
      footerActionHtml += `<button id="btnSellLimitedGems" type="button" class="secondary-btn full-w" style="margin-top:8px;border-color:rgba(34,197,94,0.5);color:#86efac;">💎 ${isAr ? "بيع مباشر بـ" : "Direct Sell for"} ${BULK_GEM_PRICES[rarity]} 💎</button>`;
    } else if (isOwnedCard && isLimited) {
      footerActionHtml += `<p class="status-badge" style="display:block;text-align:center;margin-top:10px;">${t("msg_protected")}</p>`;
    }

    body.innerHTML = `
      <div class="dossier-hero">
        <img class="dossier-poster" data-char-id="${cid}" referrerpolicy="no-referrer" src="${resolveImgForOffline(catalogChar.image)}" data-orig-src="${upgradeImageUrl(catalogChar.image)}" alt="${catalogChar.name}" onerror="this.onerror=null;this.src='${fallback}'" />
        <div class="dossier-side">
          <span class="card-rarity-pill r-${rarity}" style="margin:0;">${rarity}</span>
          ${catalogChar.nativeName ? `<div class="dossier-native">${catalogChar.nativeName}</div>` : ""}
          <div class="muted-text"><b>${t("lbl_anime")}:</b> ${catalogChar.anime || "Anime Legend"}</div>
          <div class="dossier-stat-row">
            <div class="dossier-stat-box">${t("lbl_pop")}<b>❤️ ${(catalogChar.favorites || 0).toLocaleString()}</b></div>
            <div class="dossier-stat-box">${t("lbl_serial")}<b>${serialDisplay}</b></div>
          </div>
        </div>
      </div>
      <div class="field-label">${t("lbl_bio")}</div>
      <div id="dossierBioText" class="dossier-lore-box">${t("msg_loading_bio")}</div>
      ${shardSectionHtml}
      ${ownersSectionHtml}
      ${footerActionHtml}
    `;

    body.querySelectorAll(".btn-dossier-ch").forEach((btn) => {
      btn.addEventListener("click", () => { sendDirectChallenge(Number(btn.dataset.cid), Number(btn.dataset.slot), btn.dataset.ouid, btn.dataset.oname); modal.classList.add("hidden"); });
    });
    body.querySelectorAll(".btn-dossier-chcard").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendChallengeCardAttack(rarity, { charId: Number(btn.dataset.cid), charName: catalogChar.name, rarity, slot: Number(btn.dataset.slot), uid: btn.dataset.ouid, name: btn.dataset.oname });
        modal.classList.add("hidden");
      });
    });

    const cycleBtn = document.getElementById("btnCycleEpicArt");
    if (cycleBtn) {
      if (typeof window._monarchSyncEpicBtnLabel === "function") window._monarchSyncEpicBtnLabel(catalogChar, cycleBtn);
      cycleBtn.addEventListener("click", async () => {
        if (typeof window._monarchCycleEpicArt === "function") await window._monarchCycleEpicArt(catalogChar, modal, cycleBtn);
      });
    }

    document.getElementById("btnToggleDossierFav")?.addEventListener("click", () => {
      if (state.favoritesMap[cid]) delete state.favoritesMap[cid]; else state.favoritesMap[cid] = true;
      flushSaveNow(); playSfx("click"); renderInventory(false); openCardDossierModal(cardOrChar, isOwnedCard);
    });

    document.getElementById("btnDossierShardRedeem")?.addEventListener("click", () => {
      if (Number(state.shards[cid] || 0) < SHARDS_PER_CARD) return;
      state.shards[cid] -= SHARDS_PER_CARD;
      state.gems += 1000;
      flushSaveNow(); updateHud(); playSfx("win"); showToast("🧩 +1,000 💎");
      openCardDossierModal(cardOrChar, isOwnedCard);
    });

    document.getElementById("btnSetCardAvatar")?.addEventListener("click", () => {
      state.avatar = catalogChar.image || "";
      flushSaveNow(); updateHud(); showToast(`🖼️ ${t("msg_saved")}`);
    });

    document.getElementById("btnSellLimitedGems")?.addEventListener("click", async () => {
      if (!BULK_GEM_PRICES[rarity] || state.favoritesMap?.[cid]) return;
      bulkSelectedSet.clear();
      bulkSelectedSet.add(cardOrChar.uidCard);
      await executeBulkSellNow();
      modal.classList.add("hidden");
    });

    document.getElementById("btnRecycleCard")?.addEventListener("click", () => {
      const idx = state.inventory.findIndex((x) => x.uidCard === cardOrChar.uidCard || Number(x.charId) === cid);
      if (idx !== -1) {
        const sellVal = (RANK_POWER[rarity] || 1) * 18;
        const dustVal = RECYCLE_DUST_VALUE[rarity] || 5;
        const target = state.inventory[idx];
        const copies = Math.max(1, Number(target.copies || target.count || 1));
        if (copies > 1) { target.copies = copies - 1; target.count = target.copies; }
        else state.inventory.splice(idx, 1);
        state.gold += sellVal; state.dust += dustVal;
        flushSaveNow(); updateHud(); renderInventory(false); renderShop();
        modal.classList.add("hidden"); showToast(`+${sellVal} 🪙 | +${dustVal} ✨`);
      }
    });

    modal.classList.remove("hidden");
    if (typeof window._monarchEnsureAuthenticPortrait === "function") {
      window._monarchEnsureAuthenticPortrait(catalogChar).then((restoredUrl) => {
        if (!restoredUrl || mySeq !== dossierOpenSeq || modal.classList.contains("hidden")) return;
        const poster = modal.querySelector(".dossier-poster");
        if (poster) {
          poster.referrerPolicy = "no-referrer";
          poster.dataset.origSrc = upgradeImageUrl(restoredUrl);
          poster.src = resolveImgForOffline(restoredUrl);
        }
        window._monarchSyncEpicBtnLabel?.(catalogChar, document.getElementById("btnCycleEpicArt"));
      }).catch(() => {});
    }

    const bioTextRaw = String(catalogChar.bioEn || "").trim();
    if ((!bioTextRaw || /is a character from|^.* from .*\.$/i.test(bioTextRaw)) && cid && navigator.onLine) {
      const fetchedRich = await fetchRichBioForChar(cid);
      if (mySeq !== dossierOpenSeq) return;
      if (fetchedRich && fetchedRich.length > bioTextRaw.length) catalogChar.bioEn = fetchedRich;
    }
    const translatedBio = await getTranslatedBio(catalogChar);
    if (mySeq !== dossierOpenSeq) return;
    const bioEl = document.getElementById("dossierBioText");
    if (bioEl) bioEl.textContent = translatedBio;
  }

  /* =========================================================
     10. سجل النوادر، صائد الأساطير العالمي الموحد، ولوحة المتصدرين
  ========================================================= */
  let codexFilter = "ALL";
  let codexSearch = "";
  let codexRenderLimit = 48;

  const WORLD_LEGENDS_TARGETS = [
    "Kim Dokja", "Yoo Joonghyuk", "Han Sooyoung", "Sung Jin-Woo", "Cha Hae-In", "Igris", "Beru", "Bellion", "Antares", "Ashborn",
    "Twenty-Fifth Baam", "Urek Mazino", "Khun Aguero Agnis", "Enryu", "Phantaminum", "Zahard", "Mori Jin", "Daewi Han", "Park Mujin",
    "Cadis Etrama Di Raizel", "Frankenstein", "Arthur Leywin", "Tessia Eralith", "Kayden Break", "Jiwoo Seo", "Jin Mu-Won",
    "Daniel Park", "Jonggun Park", "Goo Kim", "James Lee", "Cheon Yeo-Woon", "Chung Myung", "Cale Henituse", "Kim Gong-Ja", "Grid",
    "Grand Zeno", "Zeno", "Whis", "Beerus", "Broly", "Son Goku", "Vegeta", "Monkey D. Luffy", "Shanks", "Imu", "Gol D. Roger",
    "Satoru Gojo", "Ryomen Sukuna", "Naruto Uzumaki", "Sasuke Uchiha", "Ichigo Kurosaki", "Sosuke Aizen", "Yhwach",
    "Rimuru Tempest", "Anos Voldigoad", "Ainz Ooal Gown", "Cid Kagenou", "Reinhard van Astrea", "Frieren", "X", "Guts", "Griffith",
    "Kojirou Sasaki", "Miyamoto Musashi", "Thorfinn", "Ken Kaneki", "Osamu Dazai", "Chuuya Nakahara", "Yujiro Hanma"
  ];
  const WORLD_SERIES_QUEUE = [
    "To Be Hero X", "Dragon Ball Super", "One Piece", "Naruto", "Bleach", "Jujutsu Kaisen",
    "Solo Leveling", "Omniscient Reader", "Tower of God", "The God of High School", "Noblesse",
    "The Beginning After the End", "Eleceed", "Lookism", "Legend of the Northern Blade", "Nano Machine",
    "Return of the Blossoming Blade", "Vagabond", "Vinland Saga", "Berserk", "Kingdom",
    "Bungou Stray Dogs", "Tokyo Ghoul", "Frieren", "Dandadan", "Sakamoto Days", "Kagurabachi", "Blue Lock", "Baki"
  ];
  let worldHuntBusy = false;
  let worldSeriesIdx = 0;

  async function ensureZenoFromDragonBallSuper() {
    if (!navigator.onLine) return 0;
    const hasZeno = Array.from(characterCatalog.values()).some(
      (c) => /dragon ball/i.test(String(c?.anime || "")) && /\b(zeno|zenoh|zen-oh)\b/i.test(String(c?.name || ""))
    );
    if (hasZeno) return 0;
    let added = 0;
    try {
      const res = await fetch(ANILIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          query: `query ($search: String) { Media(search: $search, type: ANIME, sort: POPULARITY_DESC) { title { english romaji } genres characters(perPage: 25, sort: FAVOURITES_DESC) { nodes { id name { full native alternative } image { large } description(asHtml: false) favourites } } } }`,
          variables: { search: "Dragon Ball Super" }
        })
      });
      if (res.ok) {
        const med = (await res.json())?.data?.Media;
        const nodes = med?.characters?.nodes || [];
        const animeName = med?.title?.english || med?.title?.romaji || "Dragon Ball Super";
        for (const ch of nodes) {
          if (ch?.id && /\b(zeno|zenoh|zen-oh)\b/i.test(`${ch.name?.full || ""} ${(ch.name?.alternative || []).join(" ")}`)) {
            const r = registerCharacter({
              id: ch.id, name: ch.name?.full || "Zeno", nativeName: ch.name?.native || "",
              altNames: ch.name?.alternative || [], anime: animeName, genres: med?.genres || ["Action"],
              favorites: Math.max(25000, Number(ch.favourites || 0)), image: ch.image?.large || "",
              bioEn: cleanDescription(ch.description) || "Omni-King and supreme ruler of all universes in Dragon Ball Super."
            }, false);
            if (r) added++;
          }
        }
      }
      if (added === 0) added += await fetchAniListPage(1, "Zeno");
      if (added > 0) saveCharCache();
    } catch (_) {}
    return added;
  }

  async function runWorldLegendsHunt(showFeedback = true) {
    if (worldHuntBusy || !navigator.onLine) {
      if (!navigator.onLine && showFeedback) showToast(t("msg_offline"));
      return 0;
    }
    worldHuntBusy = true;
    const btn = document.getElementById("btnFetchMegaLegends");
    if (btn) { btn.disabled = true; btn.textContent = t("codex_searching"); }
    let added = 0;
    const before = characterCatalog.size;
    try {
      await ensureZenoFromDragonBallSuper();
      // البحث السريع عن الشخصيات الأسطورية المفقودة + سلسلتي مانهوا/أنمي
      const existingNames = new Set(Array.from(characterCatalog.values()).map((c) => normRuleTxt(c?.name)));
      const missingTargets = WORLD_LEGENDS_TARGETS.filter((n) => !existingNames.has(normRuleTxt(n))).slice(0, 6);
      await Promise.allSettled(missingTargets.map((q) => fetchAniListPage(1, q)));

      const batchSeries = [];
      for (let i = 0; i < 2; i++) {
        batchSeries.push(WORLD_SERIES_QUEUE[worldSeriesIdx % WORLD_SERIES_QUEUE.length]);
        worldSeriesIdx++;
      }
      for (const sTitle of batchSeries) {
        const res = await fetch(ANILIST_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            query: `query ($search: String) { Page(page: 1, perPage: 2) { media(search: $search, sort: POPULARITY_DESC) { title { english romaji } genres characters(perPage: 16, sort: FAVOURITES_DESC) { nodes { id name { full native alternative } image { large } description(asHtml: false) favourites } } } } }`,
            variables: { search: sTitle }
          })
        }).catch(() => null);
        if (res && res.ok) {
          const mediaList = (await res.json())?.data?.Page?.media || [];
          mediaList.forEach((m) => {
            const title = m?.title?.english || m?.title?.romaji || sTitle;
            (m?.characters?.nodes || []).forEach((ch) => {
              if (!ch?.id || !ch?.image?.large) return;
              registerCharacter({
                id: ch.id, name: ch.name?.full, nativeName: ch.name?.native || "",
                altNames: ch.name?.alternative || [], anime: title, genres: m.genres || [],
                favorites: ch.favourites || 0, image: ch.image.large,
                bioEn: cleanDescription(ch.description) || `${ch.name?.full} from ${title}.`
              }, false);
            });
          });
        }
      }
      added = Math.max(0, characterCatalog.size - before);
      if (added > 0) saveCharCache();
      renderCodex();
      updateHud();
      if (showFeedback) showToast(added > 0 ? `✨ +${added} (${characterCatalog.size})` : "✅ تم تحديث سجل الأساطير والصور!");
      // جلب الصور الفخمة للنوادر المكتشفة فوراً بالتوازي
      if (typeof window._monarchWarmupEpicPortraits === "function") {
        const rares = Array.from(characterCatalog.values()).filter((c) => LIMITED_CAPS[c.rarity]);
        window._monarchWarmupEpicPortraits(rares, { limit: 12 });
      }
    } catch (_) {} finally {
      worldHuntBusy = false;
      window._monarchRefreshWorldCodexBtn();
    }
    return added;
  }

  window._monarchRefreshWorldCodexBtn = () => {
    const btn = document.getElementById("btnFetchMegaLegends");
    if (!btn) return;
    btn.disabled = worldHuntBusy;
    btn.className = "primary-btn full-w monarch-dark-world-btn";
    btn.textContent = worldHuntBusy ? t("codex_searching") : t("codex_more");
  };

  function renderCodex() {
    ensureTierSFilterChips();
    const grid = document.getElementById("codexGrid");
    const counterEl = document.getElementById("codexDiscoveredCount");
    if (!grid) return;
    if (counterEl?.parentElement && counterEl.parentElement.id !== "viewCodex" && !counterEl.parentElement.querySelector("#codexGrid")) {
      counterEl.parentElement.style.display = "none";
    }

    const allLegends = Array.from(characterCatalog.values())
      .filter((ch) => ch && LIMITED_CAPS[ch.rarity])
      .sort((a, b) => (RANK_POWER[b.rarity] - RANK_POWER[a.rarity]) || ((b.favorites || 0) - (a.favorites || 0)));

    const q = (codexSearch || "").trim().toLowerCase();
    const filtered = allLegends.filter((c) =>
      (codexFilter === "ALL" || c.rarity === codexFilter) &&
      (!q || String(c.name || "").toLowerCase().includes(q) || String(c.anime || "").toLowerCase().includes(q))
    );

    const visibleSlice = filtered.slice(0, codexRenderLimit);
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();
    visibleSlice.forEach((ch) => {
      const max = LIMITED_CAPS[ch.rarity];
      const owners = getCleanOwnersForChar(ch.id, max);
      const freeCount = Math.max(0, max - owners.size);
      const fallback = makeFallbackSvg(ch.name, ch.rarity);
      const card = document.createElement("div");
      card.className = `codex-card tier-${ch.rarity}`;
      card.dataset.charId = String(ch.id);
      card.innerHTML = `
        <img class="codex-card-img" referrerpolicy="no-referrer" src="${resolveImgForOffline(ch.image)}" data-orig-src="${upgradeImageUrl(ch.image)}" alt="${ch.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" />
        <div class="inv-card-top"><span class="card-rarity-pill r-${ch.rarity}">${ch.rarity}</span><span class="serial-tag">${freeCount}/${max}</span></div>
        <div class="codex-card-body">
          <h4>${ch.name}</h4>
          <div class="anime-sub">${ch.anime || "Anime Legend"}</div>
          <div class="codex-card-foot">
            <span style="color:${freeCount > 0 ? "#4ade80" : "#fb7185"};">${t("lbl_free_slots")}: ${freeCount}/${max}</span>
            <span style="color:var(--gold);">ℹ️</span>
          </div>
        </div>
      `;
      card.addEventListener("click", () => openCardDossierModal(ch, false));
      frag.appendChild(card);
    });
    grid.appendChild(frag);

    if (filtered.length > codexRenderLimit) {
      const pageWrap = document.createElement("div");
      pageWrap.className = "codex-load-more";
      pageWrap.innerHTML = `<button id="btnCodexShowMore" class="secondary-btn full-w">${t("codex_show_more")}</button>`;
      grid.appendChild(pageWrap);
      document.getElementById("btnCodexShowMore")?.addEventListener("click", () => { codexRenderLimit += 48; renderCodex(); });
    }

    const moreWrap = document.createElement("div");
    moreWrap.className = "codex-load-more";
    moreWrap.innerHTML = `<button id="btnFetchMegaLegends" type="button" class="primary-btn full-w monarch-dark-world-btn">${t("codex_more")}</button>`;
    grid.appendChild(moreWrap);
    document.getElementById("btnFetchMegaLegends")?.addEventListener("click", () => runWorldLegendsHunt(true));
    window._monarchRefreshWorldCodexBtn();
  }

  async function sendDirectChallenge(charId, slot, targetUid, targetName) {
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    const ch = characterCatalog.get(charId);
    if (!ch) return;
    const myMatchingCard = state.inventory.find((c) => c.rarity === ch.rarity);
    if (!myMatchingCard) return showToast(`⚠️ ${ch.rarity} — ${t("msg_no_rares_stake")}`);
    requestPhoneNotificationPermission(true);

    let targetIsOnline = false;
    try {
      const pSnap = await db.ref(`players/${targetUid}/lastActive`).get();
      if (pSnap.exists()) targetIsOnline = ((getServerNow() - Number(pSnap.val() || 0)) < 120000);
    } catch (_) {}

    if (characterCatalog.size < 6) await ensureRichCatalog();
    const roomCode = String(Math.floor(1000 + Math.random() * 9000));
    const boardCards = pickSixUniqueRarityCards().map((c) => ({ id: c.id, name: c.name, image: c.image, rarity: c.rarity }));
    await db.ref(`duels/${roomCode}`).set({
      code: roomCode, duelType: "stake_card", goldStake: 0, gemsStake: 0, status: "waiting", turn: "p1",
      cards: boardCards, picked: ["", "", "", "", "", ""],
      p1: { uid: state.uid, name: state.name, consent: true, stakeCard: myMatchingCard }, p2: null, createdAt: Date.now()
    });

    const challengeId = "ch_" + Date.now();
    await db.ref(`challenges/${targetUid}/${challengeId}`).set({
      id: challengeId, kind: "direct_stake", fromUid: state.uid, fromName: state.name,
      charId, charName: ch.name, rarity: ch.rarity, slot, roomCode, status: "pending", createdAt: Date.now()
    });
    pushInboxLog(`⚔️ ${ch.name} → ${targetName} (${roomCode})`);
    startOutgoingChallengeWatcher({ database: db, roomCode, targetUid, targetName, challengeId, kind: "direct_stake" });
    showToast(targetIsOnline ? `${t("ch_wait_accept")} ${targetName} (#${roomCode})` : t("ch_offline_queued"));
  }

  function renderIncomingChallenges(list) {
    const box = document.getElementById("challengesList");
    if (!box) return;
    if (!list.length) {
      const isAr = (state.lang || "ar") === "ar";
      box.innerHTML = `<div class="empty-state-card">${
        isAr ? "📭 لا توجد تحديات واردة حالياً.<br/>يمكنك تحدي ملاك البطاقات النادرة من تبويب <b>النوادر</b> أو بدء مواجهة من <b>ساحة 1 ضد 1</b>."
             : "📭 No incoming challenges yet.<br/>Challenge owners from the <b>Rare Codex</b> or start a match in <b>1v1 Arena</b>."
      }</div>`;
      return;
    }
    box.innerHTML = "";
    list.forEach((ch) => {
      const div = document.createElement("div");
      div.className = "codex-item";
      const isAr = (state.lang || "ar") === "ar";
      div.innerHTML = `
        <div class="codex-meta">
          <h4>⚔️ ${ch.fromName}</h4>
          <p class="muted-text"><b>${ch.charName} (<span class="ltr-num">${ch.rarity} #${ch.slot}</span>)</b> • <span style="color:#86efac;">+1,000 💎</span></p>
        </div>
        <div class="row-gap">
          <button class="primary-btn btn-accept-ch">${t("btn_accept")}</button>
          <button class="danger-btn-sm btn-reject-ch">${isAr ? "رفض" : t("btn_reject")}</button>
        </div>
      `;
      div.querySelector(".btn-accept-ch").addEventListener("click", () => acceptIncomingChallenge(ch, db));
      div.querySelector(".btn-reject-ch").addEventListener("click", () => handleChallengeDecline(ch));
      box.appendChild(div);
    });
  }

  function resolvePlayerSpCards(player) {
    const out = [], seen = new Set();
    const pushSp = (entry) => {
      if (!entry) return;
      const cid = Number(entry.charId || entry.id || 0);
      const cat = cid ? characterCatalog.get(cid) : null;
      const name = String(entry.name || cat?.name || "").trim();
      const image = entry.image || cat?.image || "";
      if (!name && !cid) return;
      const key = cid ? `id_${cid}` : `nm_${name.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ id: cid, name: name || "SP Legend", anime: entry.anime || cat?.anime || "", image, serial: Number(entry.serial || 1) });
    };
    if (player && player.uid === state.uid) state.inventory.filter((c) => c && c.rarity === "SP").forEach(pushSp);
    if (Array.isArray(player?.spCards)) player.spCards.forEach(pushSp);
    if (player?.uid && limitedRegistry && typeof limitedRegistry === "object") {
      Object.entries(limitedRegistry).forEach(([cidStr, reg]) => {
        const matchSlot = Object.entries(reg?.owners || {}).find(([, ow]) => ow && ow.uid === player.uid);
        if (!matchSlot) return;
        const cat = characterCatalog.get(Number(cidStr));
        if (cat && cat.rarity === "SP") pushSp({ id: Number(cidStr), name: cat.name, anime: cat.anime, image: cat.image, serial: Number(matchSlot[0]) || 1 });
      });
    }
    return out;
  }

  function isLeaderboardPlayerOnline(player) {
    if (!player) return false;
    if (player.uid === state.uid) return true;
    const la = Number(player.lastActive || 0);
    return Boolean(la && (getServerNow() - la < 120000));
  }

  function openLeaderboardPlayerModal(initialPlayer) {
    if (!initialPlayer) return;
    document.getElementById("lbPlayerModal")?.remove();
    let playerData = { ...initialPlayer };
    const overlay = document.createElement("div");
    overlay.id = "lbPlayerModal"; overlay.className = "mpro-overlay"; overlay.style.zIndex = "10065";
    document.body.appendChild(overlay);

    const draw = () => {
      const online = isLeaderboardPlayerOnline(playerData);
      const rk = (playerData.rankId && TROPHY_RANKS.find((r) => r.id === playerData.rankId)) || getRankByTrophies(playerData.trophies || 0);
      const locTitle = playerData.title ? localizeTitle(playerData.title) : "";
      const spList = resolvePlayerSpCards(playerData);
      const avSrc = playerData.avatar || spList[0]?.image || "";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:420px;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${playerData.uid === state.uid ? "★ " : ""}${playerData.name || "Player"}</h3>
            <button type="button" class="mpro-close" id="btnCloseLbModal">✕</button>
          </div>
          <div class="mpro-scroll">
            <div class="mpro-card" style="display:flex;align-items:center;gap:12px;border-color:${online ? "rgba(34,197,94,0.5)" : "rgba(148,163,184,0.28)"};">
              ${avSrc ? `<img src="${avSrc}" alt="" style="width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:top center;border:2.5px solid #f59e0b;flex-shrink:0;" />` : `<div class="hud-avatar-fallback" style="width:62px;height:62px;font-size:1.5rem;">👤</div>`}
              <div style="min-width:0;flex:1;">
                <span style="font-size:0.74rem;font-weight:800;padding:2px 8px;border-radius:999px;background:${online ? "rgba(34,197,94,0.16)" : "rgba(100,116,139,0.2)"};color:${online ? "#4ade80" : "#94a3b8"};">${online ? t("lb_online") : t("lb_offline")}</span>
                <div style="font-size:0.84rem;font-weight:800;color:#fbbf24;margin-top:5px;">${rk.icon} ${t("rank_" + rk.id)}</div>
                <div style="font-size:0.78rem;color:#cbd5e1;margin-top:2px;">🏷️ ${locTitle || t("profile_no_title")}</div>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">
              <div class="mpro-card" style="margin:0;text-align:center;"><div style="font-size:0.7rem;color:#94a3b8;">${t("lb_trophies")}</div><div style="font-weight:900;font-size:0.95rem;color:#fde047;">🏆 <span class="ltr-num">${fmtCompact(playerData.trophies || 0)}</span></div></div>
              <div class="mpro-card" style="margin:0;text-align:center;"><div style="font-size:0.7rem;color:#94a3b8;">${t("lb_total_cards")}</div><div style="font-weight:900;font-size:0.95rem;color:#38bdf8;">🎴 <span class="ltr-num">${fmtCompact(playerData.totalCards || 0)}</span></div></div>
              <div class="mpro-card" style="margin:0;text-align:center;"><div style="font-size:0.7rem;color:#94a3b8;">${t("lb_rare_cards")}</div><div style="font-weight:900;font-size:0.95rem;color:#f472b6;">👑 <span class="ltr-num">${fmtCompact(playerData.rareCount || 0)}</span></div></div>
            </div>
            <div style="font-weight:900;font-size:0.84rem;color:#f472b6;margin:4px 2px 8px;">${t("lb_sp_cards")} (<span class="ltr-num">${spList.length}</span>)</div>
            ${spList.length ? `<div class="album-char-grid">${spList.map((c) => {
              const fb = makeFallbackSvg(c.name, "SP");
              return `<div class="album-char-card" style="border-color:rgba(236,72,153,0.6);"><div class="album-char-thumb"><img src="${c.image || fb}" alt="" onerror="this.onerror=null;this.src='${fb}'" /><span class="album-char-badge" style="border-color:#ec4899;color:#f472b6;">SP #${c.serial || 1}/1</span></div><div class="album-char-name">${c.name}</div></div>`;
            }).join("")}</div>` : `<div class="empty-state-card">${t("lb_no_sp")}</div>`}
          </div>
        </div>
      `;
      overlay.querySelector("#btnCloseLbModal").onclick = () => { window._monarchRefreshLbProfile = null; overlay.remove(); };
      overlay.onclick = (e) => { if (e.target === overlay) { window._monarchRefreshLbProfile = null; overlay.remove(); } };
    };
    window._monarchRefreshLbProfile = draw;
    draw();
    if (db && navigator.onLine && playerData.uid) {
      db.ref(`players/${playerData.uid}`).get().then((snap) => {
        if (snap.exists() && document.getElementById("lbPlayerModal")) { playerData = { ...playerData, ...(snap.val() || {}) }; draw(); }
      }).catch(() => {});
    }
  }

  function renderLeaderboard(players) {
    const box = document.getElementById("leaderboardList");
    if (!box) return;
    const lang = state.lang || "ar";
    const LL = {
      ar: { top: "🏆 أفضل 50", sp: "👑 النوادر (SP)", cards: "🎴 إجمالي البطاقات", empty: "🏆 لا يوجد لاعبون نشطون في التصنيف بعد." },
      en: { top: "🏆 Top 50", sp: "👑 Rares (SP)", cards: "🎴 Total Cards", empty: "🏆 No active ranked players yet." },
      fr: { top: "🏆 Top 50", sp: "👑 Rares (SP)", cards: "🎴 Total Cartes", empty: "🏆 Aucun joueur classé actif." },
      ja: { top: "🏆 トップ50", sp: "👑 レア (SP)", cards: "🎴 総カード数", empty: "🏆 ランキングプレイヤーはまだいません。" }
    }[lang] || { top: "🏆 Top 50", sp: "👑 Rares (SP)", cards: "🎴 Total Cards", empty: "🏆 No active ranked players yet." };

    const list = [...(players || leaderboardPlayersCache || [])].filter((p) => {
      if (!p || !p.name) return false;
      if (p.uid === state.uid) return true;
      return Number(p.trophies || 0) > 0 || Number(p.totalCards || 0) > 0 || Number(p.rareCount || 0) > 0;
    });
    const sortTabsHtml = `
      <div class="mpro-tabs" style="margin-bottom:10px;">
        <button type="button" class="mpro-tab${leaderboardSortMode === "trophies" ? " active" : ""}" data-lsort="trophies">${LL.top}</button>
        <button type="button" class="mpro-tab${leaderboardSortMode === "sp" ? " active" : ""}" data-lsort="sp">${LL.sp}</button>
        <button type="button" class="mpro-tab${leaderboardSortMode === "cards" ? " active" : ""}" data-lsort="cards">${LL.cards}</button>
      </div>
    `;
    list.sort((a, b) => leaderboardSortMode === "sp" ? (b.spCount || b.rareCount || 0) - (a.spCount || a.rareCount || 0) : leaderboardSortMode === "cards" ? (b.totalCards || 0) - (a.totalCards || 0) : (b.trophies || 0) - (a.trophies || 0));
    const displayed = list.slice(0, 50);
    if (!displayed.length) {
      box.innerHTML = sortTabsHtml + `<div class="empty-state-card">${LL.empty}</div>`;
    } else {
      box.innerHTML = sortTabsHtml + displayed.map((p, idx) => {
        const rkObj = (p.rankId && TROPHY_RANKS.find((r) => r.id === p.rankId)) || getRankByTrophies(p.trophies || 0);
        const rk = p.rankIcon || rkObj.icon;
        const online = isLeaderboardPlayerOnline(p);
        const av = p.avatar ? `<img class="hud-avatar-mini" src="${p.avatar}" alt="" />` : "";
        const locTitle = p.title ? localizeTitle(p.title) : "";
        const badgeVal = leaderboardSortMode === "sp" ? `👑 <span class="ltr-num">${p.spCount || p.rareCount || 0}</span> SP` : leaderboardSortMode === "cards" ? `🎴 <span class="ltr-num">${p.totalCards || 0}</span>` : `🏆 <span class="ltr-num">${fmtCompact(p.trophies || 0)}</span>`;
        return `
          <div class="codex-item lb-player-row" data-lb-idx="${idx}" title="${t("lb_tap_hint")}">
            <b class="ltr-num" style="font-size:1rem;color:var(--gold);width:32px;text-align:center;">#${idx + 1}</b>
            <div class="codex-meta">
              <h4><span class="lb-online-dot ${online ? "on" : "off"}"></span>${av}${rk} ${p.uid === state.uid ? "★ " + p.name : p.name}</h4>
              <p class="muted-text">${locTitle ? `🏷️ ${locTitle} • ` : ""}👑 <span class="ltr-num">${p.rareCount || 0}</span></p>
            </div>
            <span class="status-badge">${badgeVal}</span>
          </div>`;
      }).join("");
    }
    box.querySelectorAll("[data-lsort]").forEach((btn) => btn.addEventListener("click", () => { leaderboardSortMode = btn.dataset.lsort; renderLeaderboard(leaderboardPlayersCache); }));
    box.querySelectorAll("[data-lb-idx]").forEach((row) => row.addEventListener("click", () => { const p = displayed[Number(row.dataset.lbIdx)]; if (p) openLeaderboardPlayerModal(p); }));
  }

  /* =========================================================
     11. المتجر، سوق اللاعبين، أكواد الهدايا، والإحالة
  ========================================================= */
  let currentShopSubTab = "packs";
  let promoRedeeming = false;

  function rollRarity(rates) {
    const entries = Object.entries(rates);
    let rand = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
    for (let i = 0; i < entries.length; i++) { rand -= entries[i][1]; if (rand <= 0) return entries[i][0]; }
    return entries[0][0];
  }

  function pickCharForRarity(targetRarity) {
    const pools = getCachedPoolsByRarity();
    const pool = pools[targetRarity];
    if (pool && pool.length) return pool[Math.floor(Math.random() * pool.length)];
    const fallbackOrder = targetRarity === "SP" ? ["SP", "UR", "SSR", "SR", "S", "R", "C", "N"] : ["SR", "S", "R", "C", "N", "SSR", "UR"];
    for (const key of fallbackOrder) { if (pools[key]?.length) return pools[key][Math.floor(Math.random() * pools[key].length)]; }
    const all = Array.from(characterCatalog.values()).filter((c) => targetRarity === "SP" || c.rarity !== "SP");
    return all.length ? all[Math.floor(Math.random() * all.length)] : null;
  }

  // إضافة بطاقة + حجز سلوّت سحابي ذري + تشغيل جلب الصورة الأسطورية تلقائياً للبطاقات الجديدة
  function grantPulledCharacter(chosen, forcedRarity = null) {
    ensureStateIntegrity();
    const rarity = forcedRarity || chosen.rarity || "N";
    const maxCopies = LIMITED_CAPS[rarity] || null;
    const normName = String(chosen.name || "").trim().toLowerCase();
    const existing = state.inventory.find((c) => Number(c.charId) === Number(chosen.id) || String(c.name || "").trim().toLowerCase() === normName);

    if (maxCopies) {
      if (existing) {
        const curCopies = Math.max(1, Number(existing.copies || existing.count || 1));
        if (curCopies >= maxCopies) {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
          return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
        }
        const owners = getCleanOwnersForChar(chosen.id, maxCopies);
        let freeSlot = null;
        for (let s = 1; s <= maxCopies; s++) {
          const curOw = owners.get(String(s));
          if (!curOw && !(Array.isArray(existing.serials) && existing.serials.includes(s))) { freeSlot = s; break; }
        }
        if (!freeSlot) {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
          return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
        }
        existing.copies = curCopies + 1; existing.count = existing.copies;
        if (!Array.isArray(existing.serials)) existing.serials = [existing.serial || 1];
        existing.serials.push(freeSlot);
        claimSlotAtomic(chosen.id, freeSlot, rarity).then((r) => { if (r.offline) queueOfflineRareClaim({ ...existing, serial: freeSlot }); });
        return { card: existing, rarity, status: "copy", serial: freeSlot, maxCopies };
      }

      const owners = getCleanOwnersForChar(chosen.id, maxCopies);
      let freeSlot = null;
      for (let s = 1; s <= maxCopies; s++) { if (!owners.has(String(s))) { freeSlot = s; break; } }
      if (!freeSlot) {
        state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
      }
      const newLimited = {
        uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        charId: chosen.id, name: chosen.name, nativeName: chosen.nativeName || "",
        altNames: Array.isArray(chosen.altNames) ? chosen.altNames : [],
        anime: chosen.anime || "Anime Legend", genres: Array.isArray(chosen.genres) ? chosen.genres : [],
        image: chosen.image, bioEn: chosen.bioEn || "", favorites: Number(chosen.favorites || 0),
        rarity, serial: freeSlot, serials: [freeSlot], maxCopies, copies: 1, count: 1, acquiredAt: Date.now()
      };
      state.inventory.push(newLimited);
      claimSlotAtomic(chosen.id, freeSlot, rarity).then((res) => {
        if (res.ok && res.slot && res.slot !== newLimited.serial) {
          newLimited.serial = res.slot; newLimited.serials = [res.slot]; flushSaveNow();
        } else if (res.offline) {
          queueOfflineRareClaim(newLimited);
        } else if (res.full) {
          state.inventory = state.inventory.filter((c) => c.uidCard !== newLimited.uidCard);
          state.shards[chosen.id] = Number(state.shards[chosen.id] || 0) + SHARDS_PER_CARD;
          flushSaveNow(); updateHud(); renderInventory(false);
        }
      });
      if (typeof window._monarchAutoFetchForPull === "function") window._monarchAutoFetchForPull(newLimited);
      return { card: newLimited, rarity, status: "new", serial: freeSlot, maxCopies };
    }

    if (existing) {
      existing.copies = Math.max(1, Number(existing.copies || existing.count || 1)) + 1;
      existing.count = existing.copies;
      const smallGold = Math.floor((DUP_GOLD_REWARD[rarity] || 30) * 0.5);
      state.gold += smallGold;
      return { card: existing, rarity, status: "duplicate", bonusGold: smallGold };
    }

    const newRegular = {
      uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      charId: chosen.id, name: chosen.name, nativeName: chosen.nativeName || "",
      altNames: Array.isArray(chosen.altNames) ? chosen.altNames : [],
      anime: chosen.anime || "Anime Legend", genres: Array.isArray(chosen.genres) ? chosen.genres : [],
      image: chosen.image, bioEn: chosen.bioEn || "", favorites: Number(chosen.favorites || 0),
      rarity, serial: null, maxCopies: null, copies: 1, count: 1, acquiredAt: Date.now()
    };
    state.inventory.push(newRegular);
    if (typeof window._monarchAutoFetchForPull === "function") window._monarchAutoFetchForPull(newRegular);
    return { card: newRegular, rarity, status: "new" };
  }

  function rollAndGrantFromPack(pack) {
    let rolledRarity = rollRarity(pack.rates);
    if (pack.id !== "pack_SP" && rolledRarity === "SP") rolledRarity = "UR";
    if (SSR_CAPPED_PACKS.has(pack.id) && (rolledRarity === "SP" || rolledRarity === "UR")) rolledRarity = "SSR";
    const chosen = pickCharForRarity(rolledRarity);
    return chosen ? grantPulledCharacter(chosen, rolledRarity) : null;
  }

  function openBulkPackModal(pack, currency) {
    document.getElementById("bulkPackModal")?.remove();
    const unitPrice = currency === "gem" ? pack.gem : pack.gold;
    const icon = currency === "gem" ? "💎" : "🪙";
    let qty = 1;
    const modal = document.createElement("div");
    modal.id = "bulkPackModal"; modal.className = "mpro-overlay";
    const draw = () => {
      modal.innerHTML = `
        <div class="mpro-box" style="max-width:360px;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#38bdf8;"><span class="card-rarity-pill r-${pack.rarity}" style="margin:0;">${pack.rarity}</span> ${t(pack.id)}</h3>
            <button type="button" class="mpro-close" id="bClose">✕</button>
          </div>
          <div style="font-size:0.82rem;color:#cbd5e1;margin-bottom:8px;">${t("bulk_qty")}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            <button type="button" id="bMinus" style="width:40px;height:40px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:1.2rem;font-weight:800;cursor:pointer;">-</button>
            <input id="bQtyInp" type="number" min="1" max="50" value="${qty}" style="flex:1;height:40px;text-align:center;border-radius:10px;border:1px solid #38bdf8;background:#020617;color:#fff;font-size:1.05rem;font-weight:900;" />
            <button type="button" id="bPlus" style="width:40px;height:40px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:1.2rem;font-weight:800;cursor:pointer;">+</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px;">
            ${[1, 5, 10, 20, 50].map((n) => `<button type="button" data-q="${n}" style="padding:7px 4px;border-radius:8px;border:1px solid ${qty === n ? "#f59e0b" : "#334155"};background:${qty === n ? "rgba(245,158,11,0.22)" : "#1e293b"};color:#fff;font-weight:800;font-size:0.8rem;cursor:pointer;">×${n}</button>`).join("")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:#1e293b;margin-bottom:12px;">
            <span style="font-size:0.84rem;color:#cbd5e1;">${t("bulk_total")}</span>
            <span style="font-size:1rem;font-weight:900;color:#fbbf24;direction:ltr;">${fmtCompact(unitPrice * qty)} ${icon}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;">
            <button type="button" id="bCancel" style="padding:10px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-weight:700;cursor:pointer;">${t("btn_cancel")}</button>
            <button type="button" id="bGo" style="padding:10px;border-radius:10px;border:none;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-weight:800;cursor:pointer;">${t("bulk_buy")}</button>
          </div>
        </div>`;
      modal.querySelector("#bClose").onclick = () => modal.remove();
      modal.querySelector("#bCancel").onclick = () => modal.remove();
      modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
      modal.querySelector("#bMinus").onclick = () => { qty = Math.max(1, qty - 1); draw(); };
      modal.querySelector("#bPlus").onclick = () => { qty = Math.min(50, qty + 1); draw(); };
      modal.querySelector("#bQtyInp").onchange = (ev) => { qty = Math.max(1, Math.min(50, Number(ev.target.value) || 1)); draw(); };
      modal.querySelectorAll("[data-q]").forEach((b) => { b.onclick = () => { qty = Number(b.dataset.q); draw(); }; });
      modal.querySelector("#bGo").onclick = () => { modal.remove(); executeRegularPackPurchase(pack.id, currency, qty); };
    };
    document.body.appendChild(modal);
    draw();
  }

  async function executeRegularPackPurchase(packId, currency, qty = 1) {
    const pack = SHOP_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    if (characterCatalog.size < 25) await ensureRichCatalog();
    if (!characterCatalog.size) return showToast(t("msg_loading_heroes"));
    const totalCost = (currency === "gem" ? pack.gem : pack.gold) * qty;
    if (currency === "gold") { if (state.gold < totalCost) return showToast(t("msg_no_gold")); state.gold -= totalCost; }
    else { if (state.gems < totalCost) return showToast(t("msg_no_gems")); state.gems -= totalCost; }

    const summaryMap = new Map();
    const chGained = { SP: 0, UR: 0, SSR: 0 };
    let bonusGoldTotal = 0, lastSingleOutcome = null;

    for (let i = 0; i < qty; i++) {
      const res = rollAndGrantFromPack(pack);
      if (!res) continue;
      lastSingleOutcome = res;
      if (res.bonusGold) bonusGoldTotal += res.bonusGold;
      if (res.status === "challenge_card") chGained[res.rarity] += 1;
      const k = String(res.card.name || res.card.id).trim().toLowerCase();
      const entry = summaryMap.get(k);
      if (entry) { entry.count += 1; if (res.status === "challenge_card") entry.chCount += 1; }
      else summaryMap.set(k, { card: res.card, rarity: res.rarity, count: 1, chCount: res.status === "challenge_card" ? 1 : 0 });
    }
    trackProgress("packs", qty);
    saveState(); updateHud(); renderShop();

    if (qty === 1 && lastSingleOutcome) {
      const o = lastSingleOutcome;
      if (o.status === "challenge_card") { playSfx("summon"); showSummonReveal(o.card, `${t("ch_cards_converted")} +1 ${o.rarity}`); }
      else if (o.status === "duplicate") { playSfx("win"); showSummonReveal(o.card, `${t("dup_converted")} +${o.bonusGold} 🪙 (×${o.card.copies})`); }
      else showSummonReveal(o.card, o.serial ? `👑 #${o.serial}/${o.maxCopies}` : o.card.anime);
      return;
    }
    playSfx("summon");
    showBulkResultsModal(Array.from(summaryMap.values()), chGained, bonusGoldTotal, qty);
  }

  function showBulkResultsModal(items, chGained, bonusGold, totalPacks) {
    document.getElementById("bulkResultsModal")?.remove();
    items.sort((a, b) => (RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0));
    const chParts = [];
    if (chGained.SP) chParts.push(`+${chGained.SP} SP`);
    if (chGained.UR) chParts.push(`+${chGained.UR} UR`);
    if (chGained.SSR) chParts.push(`+${chGained.SSR} SSR`);

    const modal = document.createElement("div");
    modal.id = "bulkResultsModal"; modal.className = "mpro-overlay";
    modal.innerHTML = `
      <div class="mpro-box" style="border-color:rgba(251,191,36,0.5);">
        <div class="mpro-head"><h3 style="margin:0;font-size:1rem;color:#fbbf24;">${t("bulk_res")} (×${totalPacks})</h3><button type="button" class="mpro-close" id="bResX">✕</button></div>
        ${bonusGold > 0 ? `<div style="padding:6px 10px;border-radius:10px;background:rgba(251,191,36,0.16);color:#fde047;font-size:0.78rem;text-align:center;margin-bottom:6px;">🪙 +${fmtCompact(bonusGold)}</div>` : ""}
        ${chParts.length ? `<div style="padding:6px 10px;border-radius:10px;background:rgba(239,68,68,0.18);color:#fca5a5;font-size:0.8rem;text-align:center;margin-bottom:8px;">${t("bulk_ch_gained")} <b>${chParts.join(" | ")}</b></div>` : ""}
        <div class="mpro-scroll" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px 2px;">
          ${items.map((it) => {
            const col = RARITY_COLORS[it.rarity] || "#94a3b8";
            const fb = makeFallbackSvg(it.card.name, it.rarity);
            const leftBadge = it.chCount > 0 ? `<span style="position:absolute;top:4px;left:4px;padding:2px 5px;border-radius:6px;background:rgba(239,68,68,0.92);color:#fff;font-size:0.62rem;font-weight:900;">⚔️×${it.chCount}</span>` : it.count > 1 ? `<span style="position:absolute;top:4px;left:4px;padding:2px 5px;border-radius:6px;background:rgba(0,0,0,0.78);color:#fbbf24;font-size:0.65rem;font-weight:900;">×${it.count}</span>` : "";
            return `
              <div style="position:relative;border-radius:10px;overflow:hidden;border:1.5px solid ${col};background:#1e293b;">
                <span style="position:absolute;top:4px;right:4px;padding:2px 5px;border-radius:6px;background:${col};color:#fff;font-size:0.64rem;font-weight:900;">${it.rarity}</span>
                ${leftBadge}
                <img class="mpro-img" data-char-id="${it.card.charId || it.card.id || ""}" loading="lazy" decoding="async" src="${resolveImgForOffline(it.card.image || "")}" alt="${it.card.name || ""}" onerror="this.onerror=null;this.src='${fb}'" style="width:100%;height:92px;object-fit:cover;display:block;" />
                <div style="padding:4px;font-size:0.7rem;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.card.name || ""}</div>
              </div>`;
          }).join("")}
        </div>
        <button type="button" id="bResOk" class="mpro-btn" style="margin-top:10px;width:100%;padding:10px;font-size:0.9rem;">${t("bulk_ok")}</button>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#bResX").onclick = () => modal.remove();
    modal.querySelector("#bResOk").onclick = () => modal.remove();
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    if (typeof window._monarchWarmupEpicPortraits === "function") {
      window._monarchWarmupEpicPortraits(items.map((it) => it.card), { limit: 6 });
    }
  }

  async function openDustPack() {
    ensureStateIntegrity();
    if (state.dust < DUST_PACK_COST) return showToast(t("dust_no"));
    if (characterCatalog.size < 25) await ensureRichCatalog();
    state.dust -= DUST_PACK_COST;
    const rolled = rollRarity({ SR: 71, SSR: 20, UR: 9 });
    const chosen = pickCharForRarity(rolled);
    if (!chosen) return;
    const outcome = grantPulledCharacter(chosen, rolled);
    trackProgress("packs", 1); saveState(); updateHud(); renderShop();
    const note = outcome.status === "challenge_card" ? `${t("ch_cards_converted")} +1 ${rolled}` : outcome.serial ? `👑 #${outcome.serial}/${outcome.maxCopies}` : chosen.anime;
    showSummonReveal(outcome.card, note);
  }

  async function openMythicPack(pack) {
    if (state.gems < pack.gems) return showToast(`${t("msg_no_gems")} (${pack.gems} 💎)`);
    if (characterCatalog.size < 25) await ensureRichCatalog();
    const chosen = pickCharForRarity(pack.rarity);
    if (!chosen) return showToast(t("msg_loading_heroes"));
    state.gems -= pack.gems; state.gold += pack.goldReward;
    const outcome = grantPulledCharacter(chosen, pack.rarity);
    trackProgress("packs", 1); saveState(); updateHud(); playSfx("summon");
    if (typeof window._monarchAutoFetchForPull === "function") window._monarchAutoFetchForPull(outcome.card);

    const col = RARITY_COLORS[pack.rarity] || "#f59e0b";
    const fb = makeFallbackSvg(outcome.card.name, pack.rarity);
    document.getElementById("mythicOpenOverlay")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "mythicOpenOverlay";
    overlay.innerHTML = `<div class="pack-shaking">🎁</div><h2 style="color:#fff;margin-top:14px;font-size:1.1rem;">${t(pack.id + "_t")}</h2>`;
    document.body.appendChild(overlay);

    setTimeout(() => {
      if (!document.body.contains(overlay)) return;
      const badgeTxt = outcome.status === "challenge_card" ? `⚔️ +1 ${pack.rarity}` : `${pack.rarity} #${outcome.serial || 1}/${LIMITED_CAPS[pack.rarity] || 10}`;
      const subNote = outcome.status === "challenge_card" ? `<p style="color:#fca5a5;font-size:0.82rem;margin:4px 0;">${t("ch_cards_converted")} +1 ${pack.rarity}</p>` : "";
      overlay.innerHTML = `
        <div class="mythic-reveal-card" style="border:2px solid ${col};box-shadow:0 0 34px ${col}88;">
          <span class="mythic-badge" style="background:${col};margin-bottom:10px;">${badgeTxt}</span>
          <img class="mpro-img" data-char-id="${outcome.card.charId || outcome.card.id || ""}" src="${resolveImgForOffline(outcome.card.image)}" alt="${outcome.card.name}" onerror="this.onerror=null;this.src='${fb}'" style="width:100%;height:240px;object-fit:cover;border-radius:12px;margin-bottom:10px;border:1px solid ${col}66;" />
          <h3 style="color:#fff;margin:6px 0;font-size:1.15rem;">${outcome.card.name}</h3>
          <p style="color:#94a3b8;font-size:0.8rem;margin:2px 0;">${outcome.card.anime || ""}</p>
          ${subNote}
          <p style="color:#fbbf24;font-weight:900;font-size:1rem;margin:8px 0;">+${pack.goldReward.toLocaleString()} 🪙</p>
          <button id="btnCloseMythicOverlay" class="primary-btn" style="width:100%;margin-top:8px;">${t("btn_claim")}</button>
        </div>`;
      document.getElementById("btnCloseMythicOverlay")?.addEventListener("click", () => overlay.remove());
    }, 750);
  }

  function showSummonReveal(card, noteText) {
    playSfx("summon");
    const modal = document.getElementById("summonModal");
    const stage = document.getElementById("summonCardStage");
    if (!modal || !stage) return;
    if (typeof window._monarchAutoFetchForPull === "function") window._monarchAutoFetchForPull(card);
    const fallback = makeFallbackSvg(card.name, card.rarity);
    document.getElementById("summonHeadline").textContent = `✨ ${card.rarity} — ${card.name}`;
    document.getElementById("summonNote").textContent = noteText;
    const serialHtml = card.serial ? `<span class="serial-tag">#${card.serial}/${card.maxCopies}</span>` : "";
    stage.innerHTML = `
      <img data-char-id="${card.charId || card.id || ""}" referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" alt="${card.name}" onerror="this.onerror=null;this.src='${fallback}'" />
      <div class="inv-card-top"><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span>${serialHtml}</div>
      <div class="inv-card-name">${card.name}</div>
    `;
    modal.classList.remove("hidden");
  }

  /* --- سوق اللاعبين (Player Market) + أكواد الهدايا (Promo Codes) + نظام الإحالة --- */
  function openSellGemsModal() {
    document.getElementById("sellGemsModal")?.remove();
    const isAr = (state.lang || "ar") === "ar";
    const sellable = state.inventory.filter((c) => c && c.rarity !== "SP" && !state.favoritesMap?.[c.charId]);
    const overlay = document.createElement("div");
    overlay.id = "sellGemsModal"; overlay.className = "mpro-overlay";
    overlay.innerHTML = `
      <div class="mpro-box">
        <div class="mpro-head">
          <h3 style="margin:0;font-size:1rem;color:#fbbf24;">💎 ${isAr ? "عرض بطاقة في السوق" : "List Card on Market"}</h3>
          <button type="button" class="mpro-close" id="btnCloseSellGems">✕</button>
        </div>
        <div class="mpro-scroll">
          ${sellable.length ? sellable.slice(0, 40).map((c) => `
            <div class="mpro-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="min-width:0;flex:1;">
                <b style="font-size:0.84rem;color:#fff;">${c.name}</b>
                <div style="font-size:0.72rem;color:#94a3b8;">${c.rarity}${c.serial ? ` #${c.serial}` : ""}</div>
              </div>
              <input type="number" class="mk-price-inp" min="10" max="50000" value="${BULK_GEM_PRICES[c.rarity] || 50}" style="width:74px;padding:6px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fbbf24;font-weight:800;text-align:center;" />
              <button type="button" class="mpro-btn btn-list-mk" data-uidcard="${c.uidCard}">${isAr ? "عرض" : "List"}</button>
            </div>
          `).join("") : `<div class="empty-state-card">${t("msg_no_cards")}</div>`}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector("#btnCloseSellGems").onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    overlay.querySelectorAll(".btn-list-mk").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!db || !navigator.onLine) return showToast(t("msg_offline"));
        const card = state.inventory.find((c) => c.uidCard === btn.dataset.uidcard);
        if (!card) return;
        const price = Math.max(10, Math.min(50000, Number(btn.parentElement.querySelector(".mk-price-inp")?.value) || 50));
        const lid = "mk_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5);
        await db.ref(`playerMarket/listings/${lid}`).set({
          id: lid, sellerUid: state.uid, sellerName: state.name, priceGems: price, createdAt: Date.now(),
          card: { charId: card.charId, name: card.name, anime: card.anime, rarity: card.rarity, image: card.image, serial: card.serial || null, maxCopies: card.maxCopies || null }
        });
        state.inventory = state.inventory.filter((c) => c.uidCard !== card.uidCard);
        flushSaveNow(); updateHud(); renderInventory(false); overlay.remove(); renderShop();
        showToast(`✅ ${card.name} → ${price} 💎`);
      });
    });
  }

  async function syncMarketPayouts() {
    if (!db || !navigator.onLine || !state?.uid) return;
    try {
      const snap = await db.ref(`playerMarket/payouts/${state.uid}`).get();
      if (!snap.exists()) return;
      let earned = 0;
      snap.forEach((ch) => { earned += Number(ch.val()?.gems || 0); });
      if (earned > 0) {
        await db.ref(`playerMarket/payouts/${state.uid}`).remove();
        state.gems += earned;
        flushSaveNow(); updateHud(); playSfx("win");
        showToast(`💎 +${fmtCompact(earned)} (Market)`);
      }
    } catch (_) {}
  }

  async function renderPlayerMarketPane(container) {
    const isAr = (state.lang || "ar") === "ar";
    container.innerHTML = `<div class="pity-shop-box"><div style="display:flex;justify-content:space-between;align-items:center;"><b style="color:#fbbf24;">🏪 ${isAr ? "سوق اللاعبين" : "Player Market"}</b><button type="button" id="btnOpenSellGems" class="mpro-btn">💎 ${isAr ? "بيع بطاقة" : "Sell Card"}</button></div></div><div id="marketListingsWrap" style="grid-column:1/-1;">⏳ ...</div>`;
    container.querySelector("#btnOpenSellGems")?.addEventListener("click", openSellGemsModal);
    const wrap = container.querySelector("#marketListingsWrap");
    if (!db || !navigator.onLine) { wrap.innerHTML = `<div class="empty-state-card">${t("msg_offline")}</div>`; return; }
    syncMarketPayouts();
    try {
      const snap = await db.ref("playerMarket/listings").limitToLast(40).get();
      const list = [];
      snap.forEach((ch) => { const v = ch.val(); if (v && v.card) list.push(v); });
      if (!list.length) { wrap.innerHTML = `<div class="empty-state-card">${isAr ? "السوق فارغ حالياً." : "Market is empty right now."}</div>`; return; }
      wrap.innerHTML = list.reverse().map((it) => `
        <div class="mpro-card" style="display:flex;align-items:center;gap:10px;">
          <img src="${resolveImgForOffline(it.card.image)}" style="width:46px;height:60px;object-fit:cover;border-radius:8px;" alt="" />
          <div style="flex:1;min-width:0;">
            <b style="font-size:0.86rem;color:#fff;">${it.card.name}</b>
            <div style="font-size:0.72rem;color:#94a3b8;">${it.card.rarity} • 👤 ${it.sellerName}</div>
          </div>
          ${it.sellerUid === state.uid
            ? `<button type="button" class="secondary-btn btn-cancel-mk" data-lid="${it.id}" style="padding:6px 10px;font-size:0.74rem;">${t("btn_cancel")}</button>`
            : `<button type="button" class="mpro-btn btn-buy-mk" data-lid="${it.id}">${it.priceGems} 💎</button>`}
        </div>
      `).join("");
      wrap.querySelectorAll(".btn-cancel-mk").forEach((b) => b.addEventListener("click", async () => {
        const lSnap = await db.ref(`playerMarket/listings/${b.dataset.lid}`).get();
        const item = lSnap.val();
        if (!item) return renderShop();
        await db.ref(`playerMarket/listings/${b.dataset.lid}`).remove();
        grantPulledCharacter({ ...item.card, id: item.card.charId }, item.card.rarity);
        flushSaveNow(); updateHud(); renderInventory(false); renderShop();
      }));
      wrap.querySelectorAll(".btn-buy-mk").forEach((b) => b.addEventListener("click", async () => {
        const lSnap = await db.ref(`playerMarket/listings/${b.dataset.lid}`).get();
        const item = lSnap.val();
        if (!item) return renderShop();
        if (state.gems < item.priceGems) return showToast(t("msg_no_gems"));
        const res = await db.ref(`playerMarket/listings/${b.dataset.lid}`).transaction((cur) => cur ? null : undefined);
        if (!res?.committed) return showToast("❌ Sold out");
        state.gems -= item.priceGems;
        await db.ref(`playerMarket/payouts/${item.sellerUid}`).push({ gems: item.priceGems, at: Date.now() });
        grantPulledCharacter({ ...item.card, id: item.card.charId }, item.card.rarity);
        flushSaveNow(); updateHud(); renderInventory(false); renderShop();
        showToast(`✅ ${item.card.name}`);
      }));
    } catch (_) { wrap.innerHTML = `<div class="empty-state-card">⚠️ Error loading market</div>`; }
  }

  async function redeemPromoCodeNow(rawCode) {
    if (promoRedeeming) return;
    const code = String(rawCode || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!code) return;
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    promoRedeeming = true;
    try {
      const snap = await db.ref(`promoCodes/${code}`).get();
      if (!snap.exists()) return showToast("❌ كود غير صالح أو منتهي الصلاحية!");
      const data = snap.val() || {};
      const usedSnap = await db.ref(`promoUsed/${code}/${state.uid}`).get();
      if (usedSnap.exists()) return showToast("⚠️ استخدمت هذا الكود مسبقاً!");
      const maxUses = Number(data.maxUses || 0);
      if (maxUses > 0 && Number(data.usedCount || 0) >= maxUses) return showToast("⚠️ انتهى عدد استخدامات الكود!");

      const gems = Number(data.gems || 0);
      const gold = Number(data.gold || 0);
      await db.ref(`promoUsed/${code}/${state.uid}`).set({ at: Date.now(), name: state.name });
      await db.ref(`promoCodes/${code}/usedCount`).transaction((n) => Number(n || 0) + 1);
      state.gems += gems; state.gold += gold;
      flushSaveNow(); updateHud(); playSfx("win");
      showToast(`🎁 +${fmtCompact(gems)} 💎${gold ? ` | +${fmtCompact(gold)} 🪙` : ""}`);
    } catch (_) { showToast("⚠️ خطأ في تفعيل الكود"); }
    finally { promoRedeeming = false; }
  }

  function renderPromoAndReferralPane(container) {
    const isAr = (state.lang || "ar") === "ar";
    const myRefCode = "REF-" + String(state.uid || "").slice(-6).toUpperCase();
    container.innerHTML = `
      <div class="mpro-card" style="grid-column:1/-1;">
        <div style="font-weight:900;color:#fbbf24;margin-bottom:8px;">🎁 ${isAr ? "أكواد الجواهر والهدايا" : "Promo & Gift Codes"}</div>
        <div style="display:flex;gap:8px;">
          <input id="inpPromoShop" type="text" placeholder="${isAr ? "أدخل الكود..." : "Enter promo code..."}" style="flex:1;padding:9px 11px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-weight:800;text-transform:uppercase;" />
          <button type="button" id="btnRedeemPromoShop" class="mpro-btn">${isAr ? "تفعيل" : "Redeem"}</button>
        </div>
      </div>
      <div class="mpro-card" style="grid-column:1/-1;border-color:rgba(56,189,248,0.4);">
        <div style="font-weight:900;color:#38bdf8;margin-bottom:6px;">🤝 ${isAr ? "دعوة الأصدقاء (+100 💎 لكل صديق)" : "Invite Friends (+100 💎 each)"}</div>
        <div style="font-size:0.78rem;color:#cbd5e1;margin-bottom:8px;">${isAr ? "كود دعوتك الشخصي:" : "Your Referral Code:"} <b dir="ltr" style="color:#fde047;">${myRefCode}</b></div>
        <div style="display:flex;gap:8px;">
          <input id="inpFriendRef" type="text" placeholder="REF-XXXXXX" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-weight:800;text-transform:uppercase;" />
          <button type="button" id="btnClaimFriendRef" class="mpro-btn">${isAr ? "تأكيد" : "Claim"}</button>
        </div>
      </div>`;
    container.querySelector("#btnRedeemPromoShop")?.addEventListener("click", () => redeemPromoCodeNow(container.querySelector("#inpPromoShop")?.value));
    container.querySelector("#btnClaimFriendRef")?.addEventListener("click", async () => {
      const code = String(container.querySelector("#inpFriendRef")?.value || "").trim().toUpperCase();
      if (!/^REF-[A-Z0-9]{4,8}$/.test(code) || code === myRefCode) return showToast("⚠️ كود غير صالح");
      if (!db || !navigator.onLine) return showToast(t("msg_offline"));
      if (state.claimedRefBy) return showToast("⚠️ تم استخدام دعوة مسبقاً!");
      state.claimedRefBy = code;
      state.gems += 100;
      flushSaveNow(); updateHud(); playSfx("win");
      showToast("🤝 +100 💎!");
    });
  }

  window._monarchRefreshMarketUi = () => { if (currentShopSubTab === "market") renderShop(); };
  window._monarchRefreshPromoUi = () => { if (currentShopSubTab === "codes") renderShop(); };

  function renderShop() {
    const grid = document.getElementById("shopPacksGrid");
    if (!grid) return;
    ensureStateIntegrity();
    const isAr = (state.lang || "ar") === "ar";
    grid.innerHTML = "";

    const tabsBar = document.createElement("div");
    tabsBar.className = "shop-subtabs-bar";
    tabsBar.style.gridColumn = "1 / -1";
    tabsBar.innerHTML = `
      <button type="button" class="shop-subtab-btn${currentShopSubTab === "packs" ? " active" : ""}" data-stab="packs">🛒 ${isAr ? "الحزم" : "Packs"}</button>
      <button type="button" class="shop-subtab-btn${currentShopSubTab === "market" ? " active" : ""}" data-stab="market">🏪 ${isAr ? "سوق اللاعبين" : "Market"}</button>
      <button type="button" class="shop-subtab-btn${currentShopSubTab === "codes" ? " active" : ""}" data-stab="codes">🎁 ${isAr ? "أكواد ودعوات" : "Codes"}</button>
    `;
    tabsBar.querySelectorAll("[data-stab]").forEach((b) => b.addEventListener("click", () => {
      currentShopSubTab = b.dataset.stab; playSfx("click"); renderShop();
    }));
    grid.appendChild(tabsBar);

    if (currentShopSubTab === "market") return renderPlayerMarketPane(grid);
    if (currentShopSubTab === "codes") return renderPromoAndReferralPane(grid);

    const dustBox = document.createElement("div");
    dustBox.className = "pity-shop-box";
    dustBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span style="font-size:0.82rem;color:#7dd3fc;font-weight:800;">${t("dust_lbl")}: <b>${fmtCompact(state.dust)} ✨</b></span>
        <button type="button" id="btnBuyDustPack" class="mpro-btn" ${state.dust < DUST_PACK_COST ? "disabled" : ""}>${t("dust_pack")}</button>
      </div>`;
    grid.appendChild(dustBox);
    dustBox.querySelector("#btnBuyDustPack")?.addEventListener("click", openDustPack);

    SHOP_PACKS.forEach((pack) => {
      const card = document.createElement("div");
      card.className = "pack-card";
      card.innerHTML = `
        <div class="pack-info">
          <h3><span class="card-rarity-pill r-${pack.rarity}" style="margin:0;">${pack.rarity}</span> ${t(pack.id)}</h3>
          <div class="pack-desc">${t(pack.id + "_desc")}</div>
        </div>
        <div class="pack-btns">
          ${pack.gold > 0 ? `<button type="button" class="buy-btn gold" data-pack="${pack.id}" data-curr="gold">${pack.gold} 🪙</button>` : ""}
          ${pack.gem > 0 ? `<button type="button" class="buy-btn gem" data-pack="${pack.id}" data-curr="gem">${pack.gem} 💎</button>` : ""}
        </div>`;
      card.querySelectorAll(".buy-btn").forEach((btn) => btn.addEventListener("click", () => openBulkPackModal(pack, btn.dataset.curr)));
      grid.appendChild(card);
    });

    MYTHIC_PACKS.forEach((pack) => {
      const card = document.createElement("div");
      card.className = `mythic-pack-card ${pack.cls}`;
      card.innerHTML = `
        <div>
          <span class="mythic-badge">${pack.rarity} ${t("mythic_badge_gur")}</span>
          <h3 style="color:#fff;margin:8px 0 4px;">${t(pack.id + "_t")}</h3>
          <p style="color:#cbd5e1;font-size:13px;margin:0;">${t(pack.id + "_d")}</p>
        </div>
        <button type="button" class="primary-btn" style="width:100%;margin-top:8px;">${t("mythic_buy")} ${pack.gems.toLocaleString()} 💎</button>`;
      card.querySelector("button")?.addEventListener("click", () => openMythicPack(pack));
      grid.appendChild(card);
    });
  }

  /* =========================================================
     12. أطوار اللعب الفردي (نزال الـ 6 بطاقات، الألغاز، الشعبية، والظل)
  ========================================================= */
  function pickSixUniqueRarityCards() {
    const pools = getCachedPoolsByRarity();
    const order = ["SP", "UR", "SSR", "SR", "S", "R", "C", "N"];
    const picked = [];
    const usedIds = new Set();
    order.forEach((r) => {
      if (picked.length >= 6) return;
      const list = pools[r] || [];
      if (!list.length) return;
      for (let t0 = 0; t0 < 8; t0++) {
        const c = list[Math.floor(Math.random() * list.length)];
        if (c && !usedIds.has(c.id)) { usedIds.add(c.id); picked.push(c); break; }
      }
    });
    const all = Array.from(characterCatalog.values());
    let guard = 0;
    while (picked.length < 6 && all.length > 0 && guard++ < 80) {
      const c = all[Math.floor(Math.random() * all.length)];
      if (c && !usedIds.has(c.id)) { usedIds.add(c.id); picked.push(c); }
    }
    return picked;
  }

  let soloState = {
    active: false, difficulty: "normal", phase: "idle",
    cards: [], slots: [0, 1, 2, 3, 4, 5], revealed: [true, true, true, true, true, true],
    youPicked: null, botPicked: null, youScore: 0, botScore: 0
  };
  let shuffleTimer = null;

  function renderSoloBoard() {
    const board = document.getElementById("soloCardsBoard");
    if (!board) return;
    board.innerHTML = "";
    const showFace = soloState.phase === "memorize" || soloState.phase === "result";
    for (let slotIdx = 0; slotIdx < 6; slotIdx++) {
      const card = soloState.cards[soloState.slots[slotIdx]];
      if (!card) continue;
      const isFlipped = showFace || soloState.revealed[slotIdx];
      const slotEl = document.createElement("div");
      slotEl.className = "duel-slot";
      slotEl.dataset.slotIdx = String(slotIdx);
      const fb = makeFallbackSvg(card.name, card.rarity);
      let badgeHtml = "";
      if (soloState.youPicked === slotIdx) badgeHtml = `<span class="pick-marker">${t("lbl_you")}</span>`;
      else if (soloState.botPicked === slotIdx) badgeHtml = `<span class="pick-marker" style="background:var(--accent);">${t("lbl_opp")}</span>`;

      slotEl.innerHTML = `
        <div class="duel-card-inner ${isFlipped ? "" : "is-flipped"}">
          <div class="duel-face duel-front" style="border-color:${RARITY_COLORS[card.rarity]};">
            ${badgeHtml}
            <img data-char-id="${card.id}" src="${resolveImgForOffline(card.image)}" alt="${card.name}" onerror="this.onerror=null;this.src='${fb}'" />
            <div class="inv-card-top"><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span></div>
            <div class="duel-front-name">${card.name}</div>
          </div>
          <div class="duel-face duel-back"></div>
        </div>`;
      slotEl.addEventListener("click", () => handleSoloCardClick(slotIdx));
      board.appendChild(slotEl);
    }
  }

  function animateBoardSwap(boardId, slotA, slotB, onMidSwap) {
    const board = document.getElementById(boardId);
    if (!board) return onMidSwap();
    const elA = board.querySelector(`.duel-slot[data-slot-idx="${slotA}"]`);
    const elB = board.querySelector(`.duel-slot[data-slot-idx="${slotB}"]`);
    if (!elA || !elB) return onMidSwap();
    const rA = elA.getBoundingClientRect();
    const rB = elB.getBoundingClientRect();
    const dx = rB.left - rA.left, dy = rB.top - rA.top;
    elA.classList.add("moving-card"); elB.classList.add("moving-card");
    elA.style.transition = "transform 0.24s cubic-bezier(0.22,1,0.36,1)";
    elB.style.transition = "transform 0.24s cubic-bezier(0.22,1,0.36,1)";
    elA.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.04)`;
    elB.style.transform = `translate3d(${-dx}px, ${-dy}px, 0) scale(1.04)`;
    playSfx("flip");
    setTimeout(() => { onMidSwap(); }, 255);
  }

  async function startSoloShuffleDuel() {
    if (characterCatalog.size < 20) await ensureRichCatalog();
    const cards = pickSixUniqueRarityCards();
    if (cards.length < 6) return showToast(t("msg_loading_heroes"));
    clearInterval(shuffleTimer);
    soloState = {
      active: true, difficulty: soloState.difficulty, phase: "memorize",
      cards, slots: [0, 1, 2, 3, 4, 5], revealed: [true, true, true, true, true, true],
      youPicked: null, botPicked: null, youScore: 0, botScore: 0
    };
    document.getElementById("soloYouScore").textContent = "0";
    document.getElementById("soloBotScore").textContent = "0";
    document.getElementById("soloShuffleStatus").textContent = t("msg_memorize");
    document.getElementById("btnStartSoloDuel").disabled = true;
    renderSoloBoard();

    setTimeout(() => {
      soloState.phase = "shuffling";
      soloState.revealed = [false, false, false, false, false, false];
      document.getElementById("soloShuffleStatus").textContent = t("msg_shuffling");
      renderSoloBoard();

      const stepsTotal = soloState.difficulty === "legend" ? 12 : soloState.difficulty === "hard" ? 8 : 5;
      const stepSpeed = soloState.difficulty === "legend" ? 310 : soloState.difficulty === "hard" ? 370 : 440;
      let step = 0;
      shuffleTimer = setInterval(() => {
        const a = Math.floor(Math.random() * 6);
        let b = Math.floor(Math.random() * 6);
        while (b === a) b = Math.floor(Math.random() * 6);
        animateBoardSwap("soloCardsBoard", a, b, () => {
          const tmp = soloState.slots[a];
          soloState.slots[a] = soloState.slots[b];
          soloState.slots[b] = tmp;
          renderSoloBoard();
        });
        step++;
        if (step >= stepsTotal) {
          clearInterval(shuffleTimer);
          setTimeout(() => {
            soloState.phase = "pick_you";
            document.getElementById("soloShuffleStatus").textContent = t("msg_your_turn");
          }, 300);
        }
      }, stepSpeed);
    }, 2400);
  }

  function handleSoloCardClick(slotIdx) {
    if (soloState.phase !== "pick_you" || soloState.revealed[slotIdx]) return;
    soloState.youPicked = slotIdx;
    soloState.revealed[slotIdx] = true;
    const card = soloState.cards[soloState.slots[slotIdx]];
    soloState.youScore = RANK_POWER[card.rarity] || 1;
    document.getElementById("soloYouScore").textContent = soloState.youScore;
    playSfx("flip");
    soloState.phase = "pick_bot";
    document.getElementById("soloShuffleStatus").textContent = t("msg_opp_turn");
    renderSoloBoard();
    setTimeout(botPickCards, 650);
  }

  function botPickCards() {
    const avail = [0, 1, 2, 3, 4, 5].filter((i) => i !== soloState.youPicked);
    let chosenSlot = avail[Math.floor(Math.random() * avail.length)];
    const smartChance = soloState.difficulty === "legend" ? 0.72 : soloState.difficulty === "hard" ? 0.45 : 0.15;
    if (Math.random() < smartChance) {
      let bestP = -1;
      avail.forEach((s) => {
        const p = RANK_POWER[soloState.cards[soloState.slots[s]].rarity] || 0;
        if (p > bestP) { bestP = p; chosenSlot = s; }
      });
    }
    soloState.botPicked = chosenSlot;
    soloState.revealed[chosenSlot] = true;
    soloState.botScore = RANK_POWER[soloState.cards[soloState.slots[chosenSlot]].rarity] || 1;
    document.getElementById("soloBotScore").textContent = soloState.botScore;
    finishSoloShuffleDuel();
  }

  function finishSoloShuffleDuel() {
    soloState.phase = "result";
    const youWin = soloState.youScore > soloState.botScore;
    const draw = soloState.youScore === soloState.botScore;
    const gemBonus = soloState.difficulty === "legend" ? 4 : soloState.difficulty === "hard" ? 3 : 2;
    const goldBonus = soloState.difficulty === "legend" ? 260 : soloState.difficulty === "hard" ? 180 : 110;

    if (youWin) {
      state.gold += goldBonus; state.gems += gemBonus; state.trophies += 12;
      trackProgress("duels", 1);
      playSfx("win");
      document.getElementById("soloShuffleStatus").textContent = `${t("msg_win")} +${goldBonus} 🪙 +${gemBonus} 💎`;
    } else if (draw) {
      state.gold += 55; playSfx("click");
      document.getElementById("soloShuffleStatus").textContent = "🤝 +55 🪙";
    } else {
      state.gold += 30; playSfx("lose");
      document.getElementById("soloShuffleStatus").textContent = `${t("msg_lose")} +30 🪙`;
    }
    saveState(); updateHud();
    document.getElementById("btnStartSoloDuel").disabled = false;
    renderSoloBoard();
  }

  /* --- ألغاز الأنمي --- */
  let triviaState = { mode: "img", target: null, options: [], streak: 0, locked: false, hintUsed: false, loreText: "", clueData: null };

  async function loadNextTriviaQuestion() {
    if (characterCatalog.size < 16) await ensureRichCatalog();
    const all = Array.from(characterCatalog.values());
    if (all.length < 4) return showToast(t("msg_loading_heroes"));
    triviaState.locked = false;
    triviaState.hintUsed = false;
    triviaState.clueData = null;

    let candidates = all.filter((c) => ["SP", "UR", "SSR", "SR"].includes(c.rarity));
    if (triviaState.mode === "sil") {
      const iconicCandidates = candidates.filter((c) => ICONIC_CLUES.some((x) => x.re.test(c.name || "")));
      if (iconicCandidates.length >= 4) candidates = iconicCandidates;
    } else if (triviaState.mode === "lore") {
      const bioCandidates = candidates.filter((c) => (c.bioEn || "").length >= 45 && !/is a character from/i.test(c.bioEn));
      if (bioCandidates.length >= 4) candidates = bioCandidates;
    }
    const pool = candidates.length >= 4 ? candidates : all;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const options = [target];
    while (options.length < 4) {
      const cand = all[Math.floor(Math.random() * all.length)];
      if (!options.some((o) => o.id === cand.id)) options.push(cand);
    }
    options.sort(() => Math.random() - 0.5);
    triviaState.target = target;
    triviaState.options = options;
    triviaState.loreText = "";
    refreshTriviaView();

    if (triviaState.mode === "lore") {
      if ((target.bioEn || "").length < 60 && navigator.onLine) await fetchRichBioForChar(target.id);
      const maskedBio = await getTranslatedBioForTrivia(target);
      if (triviaState.target?.id === target.id) { triviaState.loreText = maskedBio; refreshTriviaView(); }
    } else if (triviaState.mode === "sil") {
      const clue = buildDynamicClueEn(target);
      triviaState.clueData = { icon: clue.icon, text: clue.textEn };
      if ((state.lang || "ar") === "ar" && clue.textAr) {
        triviaState.clueData.text = clue.textAr;
        refreshTriviaView();
      } else if ((state.lang || "ar") !== "en") {
        const translatedClue = await getTranslatedText(`clue2_${target.id}`, clue.textEn);
        if (triviaState.target?.id === target.id) {
          triviaState.clueData.text = maskCharacterNameInText(translatedClue, target);
          refreshTriviaView();
        }
      } else {
        refreshTriviaView();
      }
    }
  }

  function refreshTriviaView() {
    const t0 = triviaState.target;
    if (!t0) return;
    document.getElementById("triviaStreak").textContent = triviaState.streak;
    const mediaBox = document.getElementById("triviaMediaBox");
    const qText = document.getElementById("triviaQuestionText");
    const fb = makeFallbackSvg(t0.name, t0.rarity);
    mediaBox.innerHTML = "";
    if (triviaState.mode === "img") {
      qText.textContent = t("trivia_who");
      mediaBox.innerHTML = `<img data-char-id="${t0.id}" src="${resolveImgForOffline(t0.image)}" alt="?" onerror="this.onerror=null;this.src='${fb}'" />`;
    } else if (triviaState.mode === "sil") {
      qText.textContent = t("trivia_clue");
      const lang = state.lang || "ar";
      const clueInfo = triviaState.clueData || { icon: "🗡️", text: maskCharacterNameInText(buildDynamicClueEn(t0).textEn, t0) };
      const seriesLabel = lang === "ar" ? "السلسلة" : lang === "fr" ? "Série" : lang === "ja" ? "作品" : "Series";
      const rarityLabel = lang === "ar" ? "التصنيف" : lang === "fr" ? "Rareté" : lang === "ja" ? "レアリティ" : "Rarity";
      mediaBox.innerHTML = `
        <div class="clue-card-box">
          <div class="clue-emblem">${clueInfo.icon}</div>
          <div style="font-size:0.86rem;line-height:1.5;color:#f8fafc;font-weight:700;">${clueInfo.text}</div>
          <div class="clue-tags">
            <span class="clue-tag">🎬 ${seriesLabel}: ${t0.anime || "Anime"}</span>
            <span class="clue-tag">⭐ ${rarityLabel}: ${t0.rarity}</span>
          </div>
        </div>`;
    } else {
      qText.textContent = t("trivia_lore");
      const rawDesc = triviaState.loreText || t("msg_loading_bio");
      mediaBox.innerHTML = `<p style="font-size:0.84rem;line-height:1.55;color:#e2e8f0;padding:8px;">“${rawDesc}”</p>`;
    }

    const optEl = document.getElementById("triviaOptions");
    optEl.innerHTML = "";
    triviaState.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "trivia-opt";
      btn.dataset.cid = opt.id; btn.textContent = opt.name;
      btn.addEventListener("click", () => handleTriviaAnswer(opt.id, btn));
      optEl.appendChild(btn);
    });
  }

  function useTriviaHint() {
    if (triviaState.locked || triviaState.hintUsed || !triviaState.target) return;
    if (state.gold < 50) return showToast(t("msg_no_gold"));
    const wrongs = Array.from(document.querySelectorAll(".trivia-opt")).filter((b) => Number(b.dataset.cid) !== triviaState.target.id && !b.disabled);
    if (!wrongs.length) return;
    state.gold -= 50; triviaState.hintUsed = true;
    wrongs[Math.floor(Math.random() * wrongs.length)].disabled = true;
    playSfx("click"); saveState(); updateHud();
  }

  function handleTriviaAnswer(chosenId, btn) {
    if (triviaState.locked || !triviaState.target) return;
    triviaState.locked = true;
    const isCorrect = Number(chosenId) === Number(triviaState.target.id);
    if (isCorrect) {
      btn.classList.add("correct");
      triviaState.streak += 1;
      const gAdd = 65 + triviaState.streak * 15;
      const gemAdd = triviaState.streak % 3 === 0 ? 1 : 0;
      state.gold += gAdd; state.gems += gemAdd; state.trophies += 4;
      trackProgress("trivia", 1); playSfx("win");
      showToast(`✨ +${gAdd} 🪙${gemAdd ? " +1 💎" : ""}`);
    } else {
      btn.classList.add("wrong");
      document.querySelectorAll(".trivia-opt").forEach((b) => {
        if (Number(b.dataset.cid) === Number(triviaState.target.id)) b.classList.add("correct");
      });
      triviaState.streak = 0; playSfx("lose");
    }
    saveState(); updateHud();
    document.getElementById("triviaStreak").textContent = triviaState.streak;
    setTimeout(loadNextTriviaQuestion, 1300);
  }

  /* --- تحدي الشعبية --- */
  let popBetState = { phase: "betting", baseBet: 100, currentPot: 0, round: 0, deadline: 0, timerId: null, left: null, right: null };

  function stopPopTimer() {
    if (popBetState.timerId) { clearInterval(popBetState.timerId); popBetState.timerId = null; }
  }

  function pickDifficultyScaledPair(roundNum) {
    const sorted = Array.from(characterCatalog.values()).filter((c) => c && c.image).sort((a, b) => (b.favorites || 0) - (a.favorites || 0));
    if (sorted.length < 4) return [null, null];
    const topSlice = sorted.slice(0, Math.min(sorted.length, 420));
    let left, right;
    for (let t0 = 0; t0 < 25; t0++) {
      const idxA = Math.floor(Math.random() * (topSlice.length - 1));
      const minGap = roundNum <= 2 ? 45 : roundNum <= 4 ? 14 : 3;
      const maxGap = roundNum <= 2 ? 180 : roundNum <= 4 ? 65 : 18;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const step = minGap + Math.floor(Math.random() * (maxGap - minGap + 1));
      const idxB = Math.max(0, Math.min(topSlice.length - 1, idxA + dir * step));
      const cA = topSlice[idxA], cB = topSlice[idxB];
      if (cA && cB && cA.id !== cB.id && cA.favorites !== cB.favorites) { left = cA; right = cB; break; }
    }
    if (!left || !right) { left = topSlice[0]; right = topSlice[Math.min(12, topSlice.length - 1)]; }
    return [left, right];
  }

  function preloadImagePair(urlA, urlB) {
    const loadOne = (u) => new Promise((res) => {
      if (!u) return res();
      const im = new Image(); im.referrerPolicy = "no-referrer";
      let done = false;
      const finish = () => { if (!done) { done = true; res(); } };
      im.onload = finish; im.onerror = finish; im.src = resolveImgForOffline(u);
      setTimeout(finish, 1800);
    });
    return Promise.all([loadOne(urlA), loadOne(urlB)]);
  }

  async function startPopRoundWithPreload(betAmount) {
    if (characterCatalog.size < 20) await ensureRichCatalog();
    if (popBetState.phase === "betting") {
      if (state.gold < betAmount) return showToast(t("msg_no_gold"));
      state.gold -= betAmount;
      popBetState.baseBet = betAmount; popBetState.currentPot = betAmount; popBetState.round = 1;
      saveState(); updateHud();
    } else { popBetState.round += 1; }
    const [left, right] = pickDifficultyScaledPair(popBetState.round);
    if (!left || !right) return showToast(t("msg_loading_heroes"));
    popBetState.left = left; popBetState.right = right;
    const grid = document.getElementById("popBattleGrid");
    if (grid) grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--text-muted);">${t("msg_loading_heroes")}</div>`;
    await preloadImagePair(left.image, right.image);
    popBetState.phase = "playing";
    popBetState.deadline = Date.now() + 6000;
    renderPopularityGame();
    stopPopTimer();
    popBetState.timerId = setInterval(() => {
      if (popBetState.phase !== "playing") return stopPopTimer();
      const leftMs = Math.max(0, popBetState.deadline - Date.now());
      const bar = document.getElementById("popTimerFill");
      const head = document.getElementById("popTimerHead");
      const txt = document.getElementById("popTimerSec");
      if (bar) { bar.style.width = `${(leftMs / 6000) * 100}%`; bar.classList.toggle("danger", leftMs <= 2000); }
      if (head) head.classList.toggle("danger", leftMs <= 2000);
      if (txt) txt.textContent = `${(leftMs / 1000).toFixed(1)}s`;
      if (leftMs <= 0) handlePopRoundOutcome("timeout");
    }, 80);
  }

  function handlePopRoundOutcome(sidePicked) {
    if (popBetState.phase !== "playing") return;
    stopPopTimer(); popBetState.phase = "deciding";
    const { left, right } = popBetState;
    const moreSide = (left.favorites || 0) >= (right.favorites || 0) ? "left" : "right";
    const won = sidePicked !== "timeout" && sidePicked === moreSide;
    if (won) {
      popBetState.currentPot *= 2;
      if (popBetState.round >= 3) state.gems += 1;
      trackProgress("pop", 1); playSfx("win");
    } else {
      popBetState.currentPot = 0; popBetState.phase = "lost"; playSfx("lose");
      showToast(sidePicked === "timeout" ? t("pop_timeout") : t("pop_lost"));
    }
    saveState(); updateHud(); renderPopularityGame(sidePicked);
  }

  function renderPopularityGame(pickedSide = null) {
    const grid = document.getElementById("popBattleGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const vs = document.querySelector(".vs-divider");
    if (vs) vs.style.display = popBetState.phase === "betting" ? "none" : "";

    if (popBetState.phase === "betting") {
      grid.innerHTML = `
        <div class="pop-bet-panel" style="grid-column:1/-1;">
          <div style="font-size:0.86rem;font-weight:800;color:var(--gold);">${t("pop_pick_bet")}</div>
          <div class="pop-bets-row">
            <button type="button" class="pop-bet-btn" data-bet="50"><span>🪙 50</span><small>${t("pop_low")}</small></button>
            <button type="button" class="pop-bet-btn" data-bet="250"><span>🪙 250</span><small>${t("pop_mid")}</small></button>
            <button type="button" class="pop-bet-btn" data-bet="1000"><span>🪙 1,000</span><small>${t("pop_high")}</small></button>
          </div>
        </div>`;
      grid.querySelectorAll(".pop-bet-btn").forEach((b) => b.addEventListener("click", () => startPopRoundWithPreload(Number(b.dataset.bet))));
      return;
    }

    const { left, right, currentPot, round, phase } = popBetState;
    const revealStats = phase === "deciding" || phase === "lost";
    const moreSide = (left.favorites || 0) >= (right.favorites || 0) ? "left" : "right";
    const header = document.createElement("div");
    header.style.gridColumn = "1 / -1";
    header.innerHTML = `
      <div class="pop-hud-bar">
        <span>🔥 ${t("pop_round")} <b>${round}</b></span>
        <span style="color:#4ade80;font-weight:900;">${t("pop_pot")}: ${fmtCompact(currentPot)} 🪙</span>
      </div>
      ${phase === "playing" ? `<div class="pop-timer-wrap"><div class="pop-timer-head" id="popTimerHead"><span>${t("pop_time")}</span><span id="popTimerSec">6.0s</span></div><div class="pop-timer-track"><div class="pop-timer-fill" id="popTimerFill"></div></div></div>` : ""}`;
    grid.appendChild(header);

    [{ side: "left", ch: left }, { side: "right", ch: right }].forEach(({ side, ch }) => {
      const box = document.createElement("div");
      const cls = revealStats ? (side === moreSide ? "win-hl" : (pickedSide === side ? "lose-hl" : "")) : "";
      box.className = `pop-card ${cls}`;
      const fb = makeFallbackSvg(ch.name, ch.rarity);
      box.innerHTML = `
        <img data-char-id="${ch.id}" src="${resolveImgForOffline(ch.image)}" alt="${ch.name}" onerror="this.onerror=null;this.src='${fb}'" />
        ${revealStats ? `<div class="pop-fav-badge">❤️ ${Number(ch.favorites || 0).toLocaleString()}</div>` : ""}
        <div style="font-weight:800;font-size:0.9rem;">${ch.name}</div>
        <div style="font-size:0.72rem;color:var(--text-muted);">${ch.anime}</div>`;
      if (phase === "playing") box.addEventListener("click", () => handlePopRoundOutcome(side));
      grid.appendChild(box);
    });

    if (phase === "deciding") {
      const dec = document.createElement("div");
      dec.className = "pop-decision-box"; dec.style.gridColumn = "1 / -1";
      dec.innerHTML = `
        <button type="button" class="btn-cashout" id="btnPopCashout">${t("pop_cashout")} (+${fmtCompact(currentPot)} 🪙)</button>
        <button type="button" class="btn-double" id="btnPopDouble">${t("pop_double")} (${fmtCompact(currentPot * 2)} 🪙)</button>`;
      grid.appendChild(dec);
      document.getElementById("btnPopCashout")?.addEventListener("click", () => {
        state.gold += popBetState.currentPot; state.trophies += popBetState.round * 4;
        showToast(`${t("pop_cashed")} +${fmtCompact(popBetState.currentPot)} 🪙`);
        popBetState.phase = "betting"; popBetState.currentPot = 0; popBetState.round = 0;
        saveState(); updateHud(); renderPopularityGame();
      });
      document.getElementById("btnPopDouble")?.addEventListener("click", () => startPopRoundWithPreload(popBetState.baseBet));
    } else if (phase === "lost") {
      const retry = document.createElement("div");
      retry.style.cssText = "grid-column:1 / -1;text-align:center;margin-top:8px;";
      retry.innerHTML = `<button type="button" class="primary-btn" id="btnPopRetry" style="width:100%;">${t("btn_skip")}</button>`;
      grid.appendChild(retry);
      document.getElementById("btnPopRetry")?.addEventListener("click", () => { popBetState.phase = "betting"; renderPopularityGame(); });
    }
  }

  /* --- تحدي الظل واللقطة المقربة --- */
  let shadowTimerInterval = null;
  let shadowCurrentMode = "sil";
  let shadowTarget = null;
  let shadowLocked = false;
  let shadowRevealSeq = 0;

  function revealShadowPortrait(stageEl, imgEl, targetChar) {
    if (!stageEl || !imgEl || !targetChar) return;
    shadowRevealSeq++;
    const orig = resolveImgForOffline(targetChar.canonicalImage || targetChar.image);
    imgEl.style.display = ""; imgEl.style.opacity = ""; imgEl.style.filter = "";
    imgEl.style.objectPosition = "top center";
    imgEl.classList.remove("masked", "zoomed");
    imgEl.src = orig || makeFallbackSvg(targetChar.name, targetChar.rarity);
  }

  function injectShadowModeUi() {
    const modeRow = document.querySelector("#viewArena .mode-switch-row");
    if (modeRow && !document.querySelector('[data-solo="shadow"]')) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "mode-pill"; btn.dataset.solo = "shadow";
      btn.textContent = t("solo_shadow");
      modeRow.appendChild(btn);
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-solo]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".solo-pane").forEach((p) => p.classList.add("hidden"));
        document.getElementById("soloShadowPane")?.classList.remove("hidden");
        loadNextShadowQuestion();
      });
    }
    const arenaView = document.getElementById("viewArena");
    if (arenaView && !document.getElementById("soloShadowPane")) {
      const pane = document.createElement("div");
      pane.id = "soloShadowPane"; pane.className = "solo-pane hidden";
      pane.innerHTML = `
        <div class="panel-card">
          <div class="panel-head"><h3 id="shadowHeadTitle">${t("shadow_title")}</h3><div class="trivia-sub-tabs"><button type="button" class="sub-pill active" id="btnShadowSil">${t("shadow_mode_sil")}</button><button type="button" class="sub-pill" id="btnShadowZoom">${t("shadow_mode_zoom")}</button></div></div>
          <div class="shadow-stage" id="shadowStageBox"><img id="shadowImgEl" class="shadow-img masked" alt="?" /></div>
          <div style="text-align:center;font-weight:900;color:#fbbf24;margin-bottom:8px;" id="shadowTimerLabel">⏱️ 8.0s</div>
          <div id="shadowQLabel" style="text-align:center;font-size:0.9rem;font-weight:800;margin-bottom:10px;">${t("shadow_q")}</div>
          <div class="trivia-options" id="shadowOptionsGrid"></div>
        </div>`;
      arenaView.appendChild(pane);
      document.getElementById("btnShadowSil")?.addEventListener("click", (e) => {
        shadowCurrentMode = "sil";
        document.querySelectorAll("#soloShadowPane .sub-pill").forEach((x) => x.classList.remove("active"));
        e.currentTarget.classList.add("active");
        loadNextShadowQuestion();
      });
      document.getElementById("btnShadowZoom")?.addEventListener("click", (e) => {
        shadowCurrentMode = "zoom";
        document.querySelectorAll("#soloShadowPane .sub-pill").forEach((x) => x.classList.remove("active"));
        e.currentTarget.classList.add("active");
        loadNextShadowQuestion();
      });
    }
  }

  async function loadNextShadowQuestion() {
    clearInterval(shadowTimerInterval);
    shadowTimerInterval = null;
    if (characterCatalog.size < 16) await ensureRichCatalog();
    const all = Array.from(characterCatalog.values());
    const highPool = all.filter((c) => ["SP", "UR", "SSR", "SR"].includes(c.rarity));
    const offlineVerifiedPool = (highPool.length >= 4 ? highPool : all).filter((c) => {
      const clean = upgradeImageUrl(c.canonicalImage || c.image);
      return navigator.onLine || offlineBlobUrlMap.has(clean);
    });
    const pool = offlineVerifiedPool.length >= 4 ? offlineVerifiedPool : (highPool.length >= 4 ? highPool : all);
    if (pool.length < 4) return showToast(t("msg_loading_heroes"));

    shadowLocked = false;
    shadowRevealSeq++;
    const target = pool[Math.floor(Math.random() * pool.length)];
    shadowTarget = target;
    const opts = [target];
    while (opts.length < 4) {
      const c = all[Math.floor(Math.random() * all.length)];
      if (!opts.some((o) => o.id === c.id)) opts.push(c);
    }
    opts.sort(() => Math.random() - 0.5);

    const stageEl = document.getElementById("shadowStageBox");
    const imgEl = document.getElementById("shadowImgEl");
    const qLbl = document.getElementById("shadowQLabel");
    const tLbl = document.getElementById("shadowTimerLabel");
    const optBox = document.getElementById("shadowOptionsGrid");
    if (!imgEl || !optBox) return;

    if (qLbl) qLbl.textContent = shadowCurrentMode === "sil" ? t("shadow_q") : t("shadow_q_zoom");
    const srcUrl = resolveImgForOffline(target.canonicalImage || target.image);
    imgEl.referrerPolicy = "no-referrer";
    imgEl.onerror = () => { imgEl.onerror = null; imgEl.src = makeMysteryFallbackSvg(); };

    if (shadowCurrentMode === "sil") {
      imgEl.className = "shadow-img masked";
      imgEl.style.objectPosition = "top center";
      imgEl.src = srcUrl || makeMysteryFallbackSvg();
    } else {
      imgEl.className = "shadow-img zoomed";
      imgEl.style.filter = "";
      imgEl.style.objectPosition = `${32 + Math.floor(Math.random() * 36)}% ${18 + Math.floor(Math.random() * 25)}%`;
      imgEl.src = srcUrl || makeMysteryFallbackSvg();
    }

    optBox.innerHTML = "";
    opts.forEach((o) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "trivia-opt";
      b.textContent = o.name; b.dataset.cid = String(o.id);
      b.addEventListener("click", () => handleShadowPick(o.id, b));
      optBox.appendChild(b);
    });

    const deadline = Date.now() + 8000;
    shadowTimerInterval = setInterval(() => {
      if (shadowLocked) { clearInterval(shadowTimerInterval); shadowTimerInterval = null; return; }
      const leftMs = Math.max(0, deadline - Date.now());
      if (tLbl) tLbl.textContent = `⏱️ ${(leftMs / 1000).toFixed(1)}s`;
      if (leftMs <= 0) {
        clearInterval(shadowTimerInterval); shadowTimerInterval = null;
        shadowLocked = true;
        revealShadowPortrait(stageEl, imgEl, target);
        playSfx("lose");
        showToast(`${t("shadow_timeout")} (${target.name})`);
        setTimeout(loadNextShadowQuestion, 1400);
      }
    }, 100);
  }

  function handleShadowPick(pickedId, btn) {
    if (shadowLocked || !shadowTarget) return;
    shadowLocked = true;
    clearInterval(shadowTimerInterval);
    shadowTimerInterval = null;
    const stageEl = document.getElementById("shadowStageBox");
    const imgEl = document.getElementById("shadowImgEl");
    revealShadowPortrait(stageEl, imgEl, shadowTarget);
    const ok = Number(pickedId) === Number(shadowTarget.id);
    if (ok) {
      btn.classList.add("correct");
      state.gold += 85; state.gems += 2; state.trophies += 6;
      trackProgress("shadow", 1); playSfx("win");
      showToast("👁️ +85 🪙 +2 💎");
    } else {
      btn.classList.add("wrong");
      document.querySelectorAll("#shadowOptionsGrid .trivia-opt").forEach((x) => {
        if (Number(x.dataset.cid) === Number(shadowTarget.id)) x.classList.add("correct");
      });
      playSfx("lose");
    }
    saveState(); updateHud();
    setTimeout(loadNextShadowQuestion, 1400);
  }

  /* =========================================================
     13. النزال أونلاين 1v1، الغرف المفتوحة، والبحث التلقائي
  ========================================================= */
  let currentRoomRef = null;
  let currentRoomCode = null;
  let currentRole = null;
  let selectedWagerMode = "safe";
  let selectedStakeUid = null;
  let quickMatchTimer = null;
  let quickMatchActiveRef = null;
  let quickMatchId = null;

  function renderOnlineStakePicker() {
    const picker = document.getElementById("onlineStakeCardPicker") || document.getElementById("myStakeCardsRow");
    if (!picker) return;
    const rares = state.inventory.filter((c) => ["SSR", "UR", "SP"].includes(c.rarity));
    picker.innerHTML = "";
    if (!rares.length) {
      picker.innerHTML = `<span style="color:#fca5a5;font-size:0.78rem;">${t("msg_no_rares_stake")}</span>`;
      return;
    }
    rares.forEach((c) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `stake-mini-chip ${selectedStakeUid === c.uidCard ? "selected" : ""}`;
      chip.innerHTML = `<img data-char-id="${c.charId || ""}" src="${resolveImgForOffline(c.image)}" alt="" /><span>${c.rarity} ${c.name.split(" ")[0]}</span>`;
      chip.addEventListener("click", () => { selectedStakeUid = c.uidCard; renderOnlineStakePicker(); });
      picker.appendChild(chip);
    });
  }

  function updateOnlineBetControlsUi() {
    document.getElementById("onlineGemWagerBox")?.classList.toggle("hidden", selectedWagerMode !== "gems");
    const cardBox = document.getElementById("onlineCardWagerBox");
    if (cardBox) {
      cardBox.classList.toggle("hidden", selectedWagerMode !== "card");
      if (selectedWagerMode === "card") renderOnlineStakePicker();
    }
  }

  async function createOnlineRoom() {
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    if (characterCatalog.size < 20) await ensureRichCatalog();
    const cards = pickSixUniqueRarityCards();
    if (cards.length < 6) return showToast(t("msg_loading_heroes"));

    const gemAmount = selectedWagerMode === "gems" ? Number(document.getElementById("onlineGemWagerAmount")?.value || 30) : 0;
    if (selectedWagerMode === "gems" && state.gems < gemAmount) return showToast(t("msg_no_gems"));
    let p1StakeCard = null;
    if (selectedWagerMode === "card") {
      p1StakeCard = state.inventory.find((c) => c.uidCard === selectedStakeUid);
      if (!p1StakeCard) return showToast(t("msg_no_rares_stake"));
    }

    const code = String(Math.floor(1000 + Math.random() * 9000));
    const needsConsent = selectedWagerMode !== "safe";
    await db.ref(`rooms/${code}`).set({
      code, duelType: "normal", wagerMode: selectedWagerMode, wagerGems: gemAmount,
      p1: { uid: state.uid, name: state.name, agreed: !needsConsent, score: 0, pickedSlot: null, stakeCard: p1StakeCard || null },
      p2: null, cards, slots: [0, 1, 2, 3, 4, 5], revealed: [false, false, false, false, false, false],
      phase: "waiting", turn: "p1", winnerRole: null, rewarded: {}, isPublic: true, createdAt: getServerTs()
    });
    attachToRoom(code, "p1");
    showToast(`${t("lbl_room_code")}: ${code}`);
  }

  async function joinOnlineRoom(codeInput) {
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    const code = String(codeInput || "").trim();
    if (!code) return;
    const snap = await db.ref(`rooms/${code}`).get();
    if (!snap.exists()) return showToast("⚠️ Room not found");
    const room = snap.val();
    if (room.p2 && room.p2.uid !== state.uid && room.p1?.uid !== state.uid) return showToast("⚠️ Room is full");

    let role = "p2";
    if (room.p1?.uid === state.uid) role = "p1";
    else {
      if (room.wagerMode === "gems" && state.gems < Number(room.wagerGems || 0)) return showToast(t("msg_no_gems"));
      const needsConsent = room.wagerMode !== "safe";
      let p2StakeCard = null;
      if (room.duelType === "challenge_card" && room.challengeCardMeta) {
        p2StakeCard = state.inventory.find((c) => Number(c.charId) === Number(room.challengeCardMeta.charId)) || room.challengeCardMeta;
      } else if (room.wagerMode === "card") {
        p2StakeCard = state.inventory.find((c) => ["SSR", "UR", "SP"].includes(c.rarity)) || null;
      }
      await db.ref(`rooms/${code}/p2`).set({
        uid: state.uid, name: state.name, agreed: !needsConsent, score: 0, pickedSlot: null, stakeCard: p2StakeCard
      });
      await db.ref(`rooms/${code}/phase`).set(needsConsent ? "consent" : "memorize");
      await db.ref(`rooms/${code}/isPublic`).set(false);
    }
    attachToRoom(code, role);
  }

  function attachToRoom(code, role) {
    if (currentRoomRef) currentRoomRef.off();
    currentRoomCode = code; currentRole = role;
    currentRoomRef = db.ref(`rooms/${code}`);
    document.getElementById("onlineLobbyPane")?.classList.add("hidden");
    document.getElementById("onlineMatchPane")?.classList.remove("hidden");
    document.getElementById("roomCodeBadge").textContent = `${t("lbl_room_code")}: ${code}`;

    currentRoomRef.on("value", (snap) => {
      const room = snap.val();
      if (!room) {
        currentRoomRef?.off(); currentRoomRef = null; currentRoomCode = null; currentRole = null;
        document.getElementById("onlineLobbyPane")?.classList.remove("hidden");
        document.getElementById("onlineMatchPane")?.classList.add("hidden");
        return;
      }
      renderOnlineRoomState(room);
    });
  }

  async function leaveCurrentRoom() {
    if (currentRoomRef) currentRoomRef.off();
    if (db && currentRoomCode && currentRole === "p1") db.ref(`rooms/${currentRoomCode}`).remove().catch(() => {});
    currentRoomRef = null; currentRoomCode = null; currentRole = null;
    document.getElementById("onlineLobbyPane")?.classList.remove("hidden");
    document.getElementById("onlineMatchPane")?.classList.add("hidden");
    if (typeof window._monarchRefreshOpenRooms === "function") window._monarchRefreshOpenRooms();
  }

  function startOnlineVisibleShuffle(room) {
    if (!db || !currentRoomCode || room.phase !== "memorize" || currentRole !== "p1") return;
    setTimeout(async () => {
      const snap = await db.ref(`rooms/${currentRoomCode}`).get();
      if (!snap.exists() || snap.val().phase !== "memorize") return;
      await db.ref(`rooms/${currentRoomCode}/phase`).set("shuffling");
      const currentSlots = [...(snap.val().slots || [0, 1, 2, 3, 4, 5])];
      let step = 0;
      const timer = setInterval(async () => {
        if (!currentRoomCode) return clearInterval(timer);
        const a = Math.floor(Math.random() * 6);
        let b = Math.floor(Math.random() * 6);
        while (b === a) b = Math.floor(Math.random() * 6);
        const tmp = currentSlots[a]; currentSlots[a] = currentSlots[b]; currentSlots[b] = tmp;
        await db.ref(`rooms/${currentRoomCode}/slots`).set([...currentSlots]);
        step++;
        if (step >= 7) {
          clearInterval(timer);
          await db.ref(`rooms/${currentRoomCode}`).update({ phase: "playing", turn: "p1" });
        }
      }, 420);
    }, 2400);
  }

  function renderOnlineBoard(room) {
    const board = document.getElementById("onlineCardsBoard");
    if (!board || !Array.isArray(room.cards)) return;
    board.innerHTML = "";
    const showFace = room.phase === "memorize" || room.phase === "result";
    const slots = room.slots || [0, 1, 2, 3, 4, 5];
    const revealed = room.revealed || [false, false, false, false, false, false];
    for (let slotIdx = 0; slotIdx < 6; slotIdx++) {
      const card = room.cards[slots[slotIdx]];
      if (!card) continue;
      const isFlipped = showFace || revealed[slotIdx];
      const slotEl = document.createElement("div");
      slotEl.className = "duel-slot"; slotEl.dataset.slotIdx = String(slotIdx);
      const fb = makeFallbackSvg(card.name, card.rarity);
      let badgeHtml = "";
      if (room.p1?.pickedSlot === slotIdx) badgeHtml = `<span class="pick-marker">${room.p1.name}</span>`;
      else if (room.p2?.pickedSlot === slotIdx) badgeHtml = `<span class="pick-marker" style="background:var(--accent);">${room.p2.name}</span>`;
      slotEl.innerHTML = `
        <div class="duel-card-inner ${isFlipped ? "" : "is-flipped"}">
          <div class="duel-face duel-front" style="border-color:${RARITY_COLORS[card.rarity]};">
            ${badgeHtml}
            <img data-char-id="${card.id}" src="${resolveImgForOffline(card.image)}" alt="${card.name}" onerror="this.onerror=null;this.src='${fb}'" />
            <div class="inv-card-top"><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span></div>
            <div class="duel-front-name">${card.name}</div>
          </div>
          <div class="duel-face duel-back"></div>
        </div>`;
      slotEl.addEventListener("click", () => handleOnlineCardPick(room, slotIdx));
      board.appendChild(slotEl);
    }
  }

  async function handleOnlineCardPick(room, slotIdx) {
    if (!db || !currentRoomCode || room.phase !== "playing" || room.turn !== currentRole || room.revealed?.[slotIdx]) return;
    const card = room.cards[room.slots[slotIdx]];
    const power = RANK_POWER[card.rarity] || 1;
    const nextRev = [...(room.revealed || [false, false, false, false, false, false])];
    nextRev[slotIdx] = true;
    await db.ref(`rooms/${currentRoomCode}/${currentRole}`).update({ pickedSlot: slotIdx, score: power });
    await db.ref(`rooms/${currentRoomCode}/revealed`).set(nextRev);
    if (currentRole === "p1") await db.ref(`rooms/${currentRoomCode}/turn`).set("p2");
    else {
      const s1 = Number(room.p1?.score || 0), s2 = power;
      const winnerRole = s1 > s2 ? "p1" : s2 > s1 ? "p2" : "draw";
      await db.ref(`rooms/${currentRoomCode}`).update({ phase: "result", winnerRole });
    }
  }

  async function finalizeOnlineMatchRewards(room) {
    if (!db || !currentRoomCode || room.phase !== "result" || room.rewarded?.[state.uid]) return;
    await db.ref(`rooms/${currentRoomCode}/rewarded/${state.uid}`).set(true);
    const won = room.winnerRole === currentRole;
    const draw = room.winnerRole === "draw";
    if (won) {
      state.gold += 300; state.trophies += 25;
      trackProgress("duels", 1);
      if (room.wagerMode === "gems") state.gems += Number(room.wagerGems || 0);
      else state.gems += 5;

      // مكافأة المدافع (+1,000 جوهرة) عند دفاعه بنجاح عن بطاقته ضد التحدي
      if (room.duelType === "challenge_card" && currentRole === "p2") {
        state.gems += 1000;
        showToast("🛡️🏆 +1,000 💎!");
      }
      if (room.wagerMode === "card" || room.duelType === "challenge_card") {
        const oppStake = currentRole === "p1" ? room.p2?.stakeCard : room.p1?.stakeCard;
        if (oppStake && oppStake.charId) {
          const cid = oppStake.charId;
          const catChar = characterCatalog.get(Number(cid)) || { id: cid, ...oppStake };
          const slot = oppStake.serial || 1;
          await claimSlotAtomic(cid, slot, oppStake.rarity, {
            uid: state.uid, name: state.name, rarity: oppStake.rarity, nameChar: oppStake.name,
            anime: oppStake.anime, image: oppStake.image, lastActive: Date.now()
          });
          const ex = state.inventory.find((c) => Number(c.charId) === Number(cid) && c.serial === slot);
          if (!ex) {
            const winCard = {
              uidCard: "win_" + Date.now(), charId: cid, name: catChar.name, anime: catChar.anime,
              rarity: oppStake.rarity, image: catChar.image, favorites: catChar.favorites || 0,
              serial: slot, maxCopies: LIMITED_CAPS[oppStake.rarity], obtainedAt: Date.now()
            };
            state.inventory.unshift(winCard);
            if (typeof window._monarchAutoFetchForPull === "function") window._monarchAutoFetchForPull(winCard);
          }
        }
      }
      playSfx("win");
      if (!(room.duelType === "challenge_card" && currentRole === "p2")) showToast(t("msg_win"));
    } else if (!draw) {
      state.gold += 50; state.trophies = Math.max(0, state.trophies - 10);
      if (room.wagerMode === "gems") state.gems = Math.max(0, state.gems - Number(room.wagerGems || 0));
      if (room.wagerMode === "card" || room.duelType === "challenge_card") {
        const myStake = currentRole === "p1" ? room.p1?.stakeCard : room.p2?.stakeCard;
        if (myStake && myStake.charId) {
          state.inventory = state.inventory.filter((c) => Number(c.charId) !== Number(myStake.charId));
        }
      }
      playSfx("lose"); showToast(t("msg_lose"));
    } else { state.gold += 100; showToast("🤝 +100 🪙"); }
    saveState(); updateHud();
  }

  function renderOnlineRoomState(room) {
    document.getElementById("onlineP1Name").textContent = room.p1?.name || "P1";
    document.getElementById("onlineP2Name").textContent = room.p2?.name || "...";
    document.getElementById("onlineP1Score").textContent = room.p1?.score || 0;
    document.getElementById("onlineP2Score").textContent = room.p2?.score || 0;
    const statusEl = document.getElementById("onlineMatchStatus");
    const consentBox = document.getElementById("onlineConsentBox");

    if (room.phase === "waiting") { statusEl.textContent = t("msg_waiting_opp"); consentBox.classList.add("hidden"); }
    else if (room.phase === "consent") {
      statusEl.textContent = t("consent_warn");
      const me = currentRole === "p1" ? room.p1 : room.p2;
      consentBox.classList.toggle("hidden", Boolean(me?.agreed));
    } else if (room.phase === "memorize") {
      consentBox.classList.add("hidden"); statusEl.textContent = t("msg_memorize");
      startOnlineVisibleShuffle(room);
    } else if (room.phase === "shuffling") { consentBox.classList.add("hidden"); statusEl.textContent = t("msg_shuffling"); }
    else if (room.phase === "playing") { consentBox.classList.add("hidden"); statusEl.textContent = room.turn === currentRole ? t("msg_your_turn") : t("msg_opp_turn"); }
    else if (room.phase === "result") {
      consentBox.classList.add("hidden");
      statusEl.textContent = room.winnerRole === currentRole ? t("msg_win") : room.winnerRole === "draw" ? "🤝" : t("msg_lose");
      finalizeOnlineMatchRewards(room);
    }
    renderOnlineBoard(room);
  }

  function injectQuickMatchUi() {
    const pane = document.getElementById("onlineLobbyPane");
    if (!pane) return;
    if (!document.getElementById("btnQuickMatch")) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.id = "btnQuickMatch"; btn.className = "quick-match-btn";
      btn.textContent = t("btn_quick_match");
      const createBtn = document.getElementById("btnCreateRoom");
      if (createBtn) createBtn.insertAdjacentElement("afterend", btn);
      else pane.appendChild(btn);
      btn.addEventListener("click", startOrCancelQuickMatch);
    }
    if (!document.getElementById("openDuelRoomsWrap")) {
      const box = document.createElement("div");
      box.id = "openDuelRoomsWrap";
      box.style.cssText = "margin-top:12px;border-top:1px solid rgba(148,163,184,0.2);padding-top:10px;";
      box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b id="openRoomsTitle" style="font-size:0.86rem;color:#fbbf24;">🏟️ Open Duel Rooms</b><button type="button" id="btnRefreshOpenRooms" class="secondary-btn" style="padding:5px 10px;font-size:0.74rem;">🔄</button></div><div id="openDuelRoomsList" style="display:grid;gap:8px;"></div>`;
      pane.appendChild(box);
      document.getElementById("btnRefreshOpenRooms")?.addEventListener("click", refreshOpenDuelRooms);
    }
  }

  async function refreshOpenDuelRooms() {
    const titleEl = document.getElementById("openRoomsTitle");
    const listEl = document.getElementById("openDuelRoomsList");
    if (!listEl) return;
    const isAr = (state.lang || "ar") === "ar";
    if (titleEl) titleEl.textContent = isAr ? "🏟️ الغرف المفتوحة الآن" : "🏟️ Open Duel Rooms";
    if (!db || !navigator.onLine) { listEl.innerHTML = `<div class="empty-state-card">${t("msg_offline")}</div>`; return; }
    try {
      const snap = await db.ref("rooms").limitToLast(25).get();
      const now = Date.now(), open = [];
      snap.forEach((ch) => {
        const r = ch.val();
        if (r && r.phase === "waiting" && !r.p2 && r.p1?.uid !== state.uid && now - Number(r.createdAt || 0) < 900000) open.push(r);
      });
      if (!open.length) {
        listEl.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.78rem;padding:8px;">${isAr ? "لا توجد غرف متاحة حالياً." : "No open rooms right now."}</div>`;
        return;
      }
      listEl.innerHTML = open.slice(0, 8).map((r) => `
        <div class="mpro-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:0;">
          <div style="min-width:0;">
            <b style="color:#fff;font-size:0.84rem;">👤 ${r.p1?.name || "Player"}</b>
            <div style="font-size:0.72rem;color:#94a3b8;">${r.wagerMode === "gems" ? `💎 ${r.wagerGems}` : r.wagerMode === "card" ? "🃏 Rare Card" : "🛡️ Safe"} • #${r.code}</div>
          </div>
          <button type="button" class="mpro-btn btn-join-open-room" data-code="${r.code}">${t("btn_join_room")}</button>
        </div>
      `).join("");
      listEl.querySelectorAll(".btn-join-open-room").forEach((b) => b.addEventListener("click", () => joinOnlineRoom(b.dataset.code)));
    } catch (_) {}
  }
  window._monarchRefreshOpenRooms = refreshOpenDuelRooms;

  function stopQuickMatchSearch() {
    clearTimeout(quickMatchTimer); quickMatchTimer = null;
    if (quickMatchActiveRef) {
      quickMatchActiveRef.off();
      if (db && quickMatchId) db.ref(`matchmaking/${quickMatchId}`).remove().catch(() => {});
      quickMatchActiveRef = null; quickMatchId = null;
    }
    const btn = document.getElementById("btnQuickMatch");
    if (btn) { btn.classList.remove("searching"); btn.textContent = t("btn_quick_match"); }
  }

  async function startOrCancelQuickMatch() {
    if (quickMatchActiveRef) return stopQuickMatchSearch();
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    if (characterCatalog.size < 20) await ensureRichCatalog();
    const btn = document.getElementById("btnQuickMatch");
    if (btn) { btn.classList.add("searching"); btn.textContent = t("btn_cancel_qm"); }

    const queueSnap = await db.ref("matchmaking").limitToLast(12).get();
    const now = getServerNow();
    let foundTicket = null;
    queueSnap.forEach((ch) => {
      const v = ch.val();
      if (v && v.uid !== state.uid && !v.matchedRoom && now - (v.at || 0) < 35000) foundTicket = { key: ch.key, ...v };
    });

    if (foundTicket) {
      const cards = pickSixUniqueRarityCards();
      const code = String(Math.floor(1000 + Math.random() * 9000));
      await db.ref(`rooms/${code}`).set({
        code, duelType: "normal", wagerMode: "safe", wagerGems: 0,
        p1: { uid: foundTicket.uid, name: foundTicket.name, agreed: true, score: 0, pickedSlot: null },
        p2: { uid: state.uid, name: state.name, agreed: true, score: 0, pickedSlot: null },
        cards, slots: [0, 1, 2, 3, 4, 5], revealed: [false, false, false, false, false, false],
        phase: "memorize", turn: "p1", winnerRole: null, rewarded: {}, isPublic: false, createdAt: getServerTs()
      });
      await db.ref(`matchmaking/${foundTicket.key}`).update({ matchedRoom: code });
      stopQuickMatchSearch();
      attachToRoom(code, "p2");
      return showToast("⚡ Match Found!");
    }

    quickMatchId = state.uid + "_" + Date.now();
    quickMatchActiveRef = db.ref(`matchmaking/${quickMatchId}`);
    await quickMatchActiveRef.set({ uid: state.uid, name: state.name, at: getServerTs(), matchedRoom: null });
    quickMatchActiveRef.on("value", (snap) => {
      const v = snap.val();
      if (v && v.matchedRoom) {
        const roomCode = v.matchedRoom;
        stopQuickMatchSearch();
        attachToRoom(roomCode, "p1");
        showToast("⚡ Match Found!");
      }
    });
    quickMatchTimer = setTimeout(stopQuickMatchSearch, 30000);
  }

  /* =========================================================
     14. المركز الملكي (اليومي + الألبومات + الرتب + الوارد)
  ========================================================= */
  const DAILY_STREAK_REWARDS = [
    { day: 1, gold: 400, gems: 5, text: "400 🪙 + 5 💎" },
    { day: 2, gold: 800, gems: 10, text: "800 🪙 + 10 💎" },
    { day: 3, gold: 1500, gems: 20, text: "1500 🪙 + 20 💎" },
    { day: 4, gold: 2500, gems: 30, dust: 120, text: "2500 🪙 + 30 💎 + 120 ✨" },
    { day: 5, gold: 4000, gems: 50, text: "4000 🪙 + 50 💎" },
    { day: 6, gold: 6500, gems: 85, dust: 250, text: "6500 🪙 + 85 💎 + 250 ✨" },
    { day: 7, gold: 10000, gems: 250, dust: 450, text: "10,000 🪙 + 250 💎 + 450 ✨" }
  ];
  const DAILY_MISSIONS = [
    { id: "m_packs", stat: "packs", target: 5, gold: 600, gems: 12, dust: 80 },
    { id: "m_duels", stat: "duels", target: 3, gold: 750, gems: 15, dust: 100 },
    { id: "m_trivia", stat: "trivia", target: 5, gold: 500, gems: 10, dust: 60 },
    { id: "m_shadow", stat: "shadow", target: 3, gold: 800, gems: 18, dust: 120 }
  ];
  const COLLECTION_MILESTONES = [
    { id: "c15", need: 15, gems: 40, gold: 1500 },
    { id: "c40", need: 40, gems: 100, gold: 4000 },
    { id: "c80", need: 80, gems: 220, gold: 9000 },
    { id: "c150", need: 150, gems: 450, gold: 20000 }
  ];

  const ALBUM_SERIES_ALIASES = [
    { re: /dragon ball|dragonball/i, title: "Dragon Ball" },
    { re: /one piece/i, title: "One Piece" },
    { re: /naruto|boruto|shippuuden|shippuden/i, title: "Naruto" },
    { re: /bleach/i, title: "Bleach" },
    { re: /jujutsu kaisen/i, title: "Jujutsu Kaisen" },
    { re: /kimetsu no yaiba|demon slayer/i, title: "Demon Slayer" },
    { re: /attack on titan|shingeki no kyojin/i, title: "Attack on Titan" },
    { re: /solo leveling|na honjaman level up/i, title: "Solo Leveling" },
    { re: /hunter x hunter|hunter×hunter/i, title: "Hunter x Hunter" },
    { re: /my hero academia|boku no hero academia/i, title: "My Hero Academia" },
    { re: /fullmetal alchemist|hagane no renkinjutsushi/i, title: "Fullmetal Alchemist" },
    { re: /death note/i, title: "Death Note" },
    { re: /chainsaw man/i, title: "Chainsaw Man" },
    { re: /jojo'?s bizarre adventure|steel ball run|stone ocean/i, title: "JoJo's Bizarre Adventure" },
    { re: /one-?punch man/i, title: "One-Punch Man" },
    { re: /black clover/i, title: "Black Clover" },
    { re: /fairy tail/i, title: "Fairy Tail" },
    { re: /tokyo ghoul/i, title: "Tokyo Ghoul" },
    { re: /re:?zero/i, title: "Re:ZERO" },
    { re: /that time i got reincarnated as a slime|tensei shitara slime/i, title: "Reincarnated as a Slime" },
    { re: /overlord/i, title: "Overlord" },
    { re: /sword art online/i, title: "Sword Art Online" },
    { re: /frieren|sousou no frieren/i, title: "Frieren: Beyond Journey's End" },
    { re: /nanatsu no taizai|seven deadly sins/i, title: "The Seven Deadly Sins" },
    { re: /vinland saga/i, title: "Vinland Saga" },
    { re: /berserk/i, title: "Berserk" },
    { re: /vagabond/i, title: "Vagabond" },
    { re: /record of ragnarok|shuumatsu no walkure/i, title: "Record of Ragnarok" },
    { re: /omniscient reader/i, title: "Omniscient Reader's Viewpoint" },
    { re: /tower of god|kami no tou/i, title: "Tower of God" },
    { re: /god of high school/i, title: "The God of High School" },
    { re: /tbate|beginning after the end/i, title: "The Beginning After the End" },
    { re: /to be hero x/i, title: "To Be Hero X" },
    { re: /gintama/i, title: "Gintama" },
    { re: /code geass/i, title: "Code Geass" },
    { re: /mob psycho 100/i, title: "Mob Psycho 100" },
    { re: /fate\/(stay night|zero|grand order|apocrypha)/i, title: "Fate Series" },
    { re: /fire force|enen no shouboutai/i, title: "Fire Force" },
    { re: /dandadan/i, title: "DAN DA DAN" },
    { re: /kaiju no\.? 8|kaijuu 8-gou/i, title: "Kaiju No. 8" }
  ];

  function normalizeAlbumSeries(rawAnime) {
    const s = String(rawAnime || "").trim();
    if (!s || /^anime legend$/i.test(s)) return "";
    for (let i = 0; i < ALBUM_SERIES_ALIASES.length; i++) {
      if (ALBUM_SERIES_ALIASES[i].re.test(s)) return ALBUM_SERIES_ALIASES[i].title;
    }
    return s.replace(/:\s*(season\s*\d+|part\s*\d+|the movie|final season|shippuden|brotherhood|super|z|gt|kaizoku-ou).*$/i, "").replace(/\s*\(\d{4}\)$/, "").trim();
  }
  if (typeof globalThis !== "undefined") globalThis.__monarchNormalizeAlbumSeries = normalizeAlbumSeries;

  function buildAnimeAlbumsList() {
    const groups = new Map();
    const rarityPriority = { SP: 8, UR: 7, SSR: 6, SR: 5, S: 4, R: 3, C: 2, N: 1 };
    characterCatalog.forEach((ch) => {
      if (!ch || !ch.anime || isBlockedFranchiseChar(ch)) return;
      const series = normalizeAlbumSeries(ch.anime);
      if (!series) return;
      if (!groups.has(series)) groups.set(series, []);
      groups.get(series).push(ch);
    });
    const list = [];
    groups.forEach((chars, title) => {
      const isLegendSeries = ALBUM_SERIES_ALIASES.some((a) => a.title === title);
      if (chars.length < (isLegendSeries ? 2 : 3)) return;
      chars.sort((a, b) => ((rarityPriority[b.rarity] || 0) - (rarityPriority[a.rarity] || 0)) || ((b.favorites || 0) - (a.favorites || 0)));
      list.push({ title, chars: chars.slice(0, 12), totalCount: chars.length });
    });
    list.sort((a, b) => (b.chars[0]?.favorites || 0) - (a.chars[0]?.favorites || 0));
    return list;
  }

  function refreshRoyalFabBadge() {
    const badge = document.getElementById("royalFabBadge");
    if (!badge) return;
    ensureStateIntegrity();
    const today = getTodayKey();
    let pending = 0;
    if (state.daily.lastStreakDate !== today) pending++;
    DAILY_MISSIONS.forEach((m) => { if (!state.daily.claimed?.[m.id] && (state.daily.progress?.[m.stat] || 0) >= m.target) pending++; });
    TROPHY_RANKS.forEach((r) => { if (r.rewardGems > 0 && state.trophies >= r.min && !state.ranksClaimed?.[r.id]) pending++; });
    COLLECTION_MILESTONES.forEach((m) => { if (state.inventory.length >= m.need && !state.achClaimed?.[m.id]) pending++; });
    badge.textContent = pending;
    badge.style.display = pending > 0 ? "flex" : "none";
  }

  function injectRoyalHubFab() {
    if (document.getElementById("royalHubFab")) return;
    const fab = document.createElement("button");
    fab.type = "button"; fab.id = "royalHubFab"; fab.title = t("hub_title");
    fab.innerHTML = `👑<span class="fab-badge" id="royalFabBadge" style="display:none;">0</span>`;
    document.body.appendChild(fab);
    fab.addEventListener("click", () => { playSfx("click"); openRoyalHubModal("daily"); });
    refreshRoyalFabBadge();
  }

  function renderHubDaily(body) {
    ensureStateIntegrity();
    const today = getTodayKey();
    const canClaimToday = state.daily.lastStreakDate !== today;
    const activeDay = canClaimToday ? Math.min(7, (state.daily.streak % 7) + 1) : ((state.daily.streak - 1) % 7) + 1;
    let html = `<div style="font-weight:900;color:#fbbf24;margin-bottom:8px;">${t("daily_streak")} (${state.daily.streak})</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:14px;">`;
    DAILY_STREAK_REWARDS.forEach((d) => {
      const done = d.day < activeDay || (d.day === activeDay && !canClaimToday);
      const isCur = d.day === activeDay && canClaimToday;
      html += `<div class="mpro-card" style="margin:0;padding:7px 4px;text-align:center;border-color:${isCur ? "#fbbf24" : done ? "#22c55e" : "#334155"};"><div style="font-size:0.7rem;color:#94a3b8;">D${d.day}</div><div style="font-size:0.72rem;font-weight:900;color:#fff;margin:3px 0;">${d.text}</div>${isCur ? `<button type="button" id="btnClaimDaily" class="mpro-btn" style="padding:4px 6px;font-size:0.68rem;">${t("daily_claim")}</button>` : done ? `<span style="color:#4ade80;font-size:0.68rem;font-weight:800;">✓</span>` : `<span style="font-size:0.68rem;">🔒</span>`}</div>`;
    });
    html += `</div>`;
    DAILY_MISSIONS.forEach((m) => {
      const prog = Math.min(m.target, state.daily.progress?.[m.stat] || 0);
      const done = prog >= m.target, claimed = Boolean(state.daily.claimed?.[m.id]);
      html += `<div class="mpro-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><div style="flex:1;"><div style="font-size:0.82rem;font-weight:800;">${t(m.id)} (${prog}/${m.target})</div><div style="font-size:0.72rem;color:#fbbf24;">+${m.gold} 🪙 +${m.gems} 💎 +${m.dust} ✨</div><div class="mpro-prog"><div class="mpro-prog-fill" style="width:${Math.round((prog / m.target) * 100)}%"></div></div></div><button type="button" class="mpro-btn btn-claim-miss" data-mid="${m.id}" ${!done || claimed ? "disabled" : ""}>${claimed ? t("daily_claimed") : t("daily_claim")}</button></div>`;
    });
    body.innerHTML = html;
    body.querySelector("#btnClaimDaily")?.addEventListener("click", () => {
      const rw = DAILY_STREAK_REWARDS[activeDay - 1];
      state.daily.lastStreakDate = today; state.daily.streak += 1;
      state.gold += rw.gold; state.gems += rw.gems; if (rw.dust) state.dust += rw.dust;
      pushInboxLog(`📅 D${activeDay}: ${rw.text}`); playSfx("win"); flushSaveNow(); updateHud(); renderHubDaily(body);
    });
    body.querySelectorAll(".btn-claim-miss").forEach((b) => b.addEventListener("click", () => {
      const m = DAILY_MISSIONS.find((x) => x.id === b.dataset.mid);
      if (!m || state.daily.claimed[m.id]) return;
      state.daily.claimed[m.id] = true;
      state.gold += m.gold; state.gems += m.gems; state.dust += m.dust;
      playSfx("win"); flushSaveNow(); updateHud(); renderHubDaily(body);
    }));
  }

  function attachAlbumCardClicks(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll(".hub-album-char[data-char-id]").forEach((cardEl) => {
      cardEl.addEventListener("click", (e) => {
        e.stopPropagation();
        const cid = Number(cardEl.dataset.charId);
        const cat = characterCatalog.get(cid);
        if (!cat) return;
        const owned = state.inventory.find((x) => Number(x.charId || x.id) === cid);
        openCardDossierModal(owned || cat, Boolean(owned));
      });
    });
  }
  window._monarchAttachAlbumCardClicks = attachAlbumCardClicks;

  function openAlbumDetailModal(album) {
    document.getElementById("albumDetailModal")?.remove();
    const ownedIds = new Set(state.inventory.map((c) => Number(c.charId || c.id)));
    const isAr = (state.lang || "ar") === "ar";
    const overlay = document.createElement("div");
    overlay.id = "albumDetailModal"; overlay.className = "mpro-overlay";
    overlay.innerHTML = `
      <div class="mpro-box" style="max-width:460px;">
        <div class="mpro-head">
          <h3 style="margin:0;font-size:1rem;color:#fbbf24;">📚 ${album.title}</h3>
          <button type="button" class="mpro-close" id="btnCloseAlbumDet">✕</button>
        </div>
        <div style="font-size:0.78rem;color:#94a3b8;margin-bottom:8px;">${isAr ? "اضغط على أي بطاقة لعرض ملفها الكامل أو تحدي مالكها" : "Tap any character for full dossier or challenge"}</div>
        <div class="mpro-scroll" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px 2px;">
          ${album.chars.map((ch) => {
            const hasIt = ownedIds.has(Number(ch.id));
            const fb = makeFallbackSvg(ch.name, ch.rarity);
            return `
              <div class="hub-album-char ${hasIt ? "owned" : "missing"}" data-char-id="${ch.id}" style="position:relative;border-radius:10px;overflow:hidden;border:1.5px solid ${hasIt ? RARITY_COLORS[ch.rarity] : "#334155"};background:#1e293b;cursor:pointer;">
                <span style="position:absolute;top:4px;right:4px;padding:2px 5px;border-radius:6px;background:${RARITY_COLORS[ch.rarity]};color:#fff;font-size:0.62rem;font-weight:900;">${ch.rarity}</span>
                <img class="mpro-img" data-char-id="${ch.id}" src="${resolveImgForOffline(ch.image)}" alt="${ch.name}" onerror="this.onerror=null;this.src='${fb}'" style="width:100%;aspect-ratio:3/4;object-fit:cover;display:block;${hasIt ? "" : "filter:grayscale(0.75) opacity(0.65);"}" />
                <div style="padding:4px;font-size:0.7rem;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ch.name}</div>
              </div>`;
          }).join("")}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector("#btnCloseAlbumDet").onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    attachAlbumCardClicks(overlay);
  }

  let albumsFilterText = "";
  function renderHubAlbums(body) {
    const ownedIds = new Set(state.inventory.map((c) => Number(c.charId || c.id)));
    const allAlbums = buildAnimeAlbumsList();
    const q = albumsFilterText.trim().toLowerCase();
    const albums = q ? allAlbums.filter((a) => a.title.toLowerCase().includes(q) || a.chars.some((c) => (c.name || "").toLowerCase().includes(q))) : allAlbums;

    body.innerHTML = `<input id="hubAlbumsSearchInput" type="search" placeholder="${t("hub_albums_search")}" value="${escapeToastHtml(albumsFilterText)}" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;margin-bottom:10px;font-size:0.82rem;" />`;
    body.querySelector("#hubAlbumsSearchInput")?.addEventListener("input", (e) => { albumsFilterText = e.target.value; renderHubAlbums(body); });

    const listWrap = document.createElement("div");
    listWrap.innerHTML = albums.slice(0, 30).map((al) => {
      const ownedCount = al.chars.filter((c) => ownedIds.has(Number(c.id))).length;
      const done = ownedCount >= al.chars.length && al.chars.length > 0;
      const claimed = Boolean(state.albumsClaimed?.[al.title]);
      const cover = al.chars[0];
      return `
        <div class="mpro-card" style="display:flex;align-items:center;gap:10px;cursor:pointer;" data-album-title="${escapeToastHtml(al.title)}">
          <img class="mpro-img" data-char-id="${cover?.id || ""}" src="${resolveImgForOffline(cover?.image || "")}" style="width:48px;height:64px;object-fit:cover;border-radius:8px;flex-shrink:0;" alt="" />
          <div style="flex:1;min-width:0;">
            <b style="font-size:0.88rem;color:#fff;">${al.title}</b>
            <div style="font-size:0.74rem;color:#94a3b8;">${ownedCount}/${al.chars.length} • +50 💎</div>
            <div class="mpro-prog"><div class="mpro-prog-fill" style="width:${Math.round((ownedCount / Math.max(1, al.chars.length)) * 100)}%"></div></div>
          </div>
          <button type="button" class="mpro-btn btn-claim-album" data-al="${escapeToastHtml(al.title)}" ${!done || claimed ? "disabled" : ""}>${claimed ? t("daily_claimed") : done ? t("daily_claim") : `${ownedCount}/${al.chars.length}`}</button>
        </div>`;
    }).join("") || `<div class="empty-state-card">${t("msg_loading_heroes")}</div>`;
    body.appendChild(listWrap);

    listWrap.querySelectorAll("[data-album-title]").forEach((row) => row.addEventListener("click", (e) => {
      if (e.target.closest(".btn-claim-album")) return;
      const al = allAlbums.find((x) => x.title === row.dataset.albumTitle);
      if (al) openAlbumDetailModal(al);
    }));
    listWrap.querySelectorAll(".btn-claim-album").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const title = b.dataset.al;
      if (!title || state.albumsClaimed?.[title]) return;
      state.albumsClaimed[title] = true; state.gems += 50; state.gold += 1500;
      playSfx("win"); flushSaveNow(); updateHud(); renderHubAlbums(body);
    }));
  }

  window._monarchRefreshAlbumsUi = () => {
    const body = document.getElementById("mproBody");
    const activeTab = document.querySelector("#royalHubModal .mpro-tab.active");
    if (body && activeTab?.dataset?.htab === "albums") renderHubAlbums(body);
  };

  function renderHubRanks(body) {
    let html = `<div style="font-weight:900;color:#38bdf8;margin-bottom:8px;">🏅 ${t("hub_ranks")}</div>`;
    TROPHY_RANKS.forEach((r) => {
      if (r.rewardGems <= 0) return;
      const unlocked = state.trophies >= r.min;
      const claimed = Boolean(state.ranksClaimed?.[r.id]);
      html += `<div class="mpro-card" style="display:flex;justify-content:space-between;align-items:center;"><div><b>${r.icon} ${t("rank_" + r.id)}</b> <span style="font-size:0.74rem;color:#94a3b8;">(${r.min} 🏆)</span><div style="font-size:0.75rem;color:#fbbf24;">+${r.rewardGems} 💎</div></div><button type="button" class="mpro-btn btn-claim-rank" data-rid="${r.id}" ${!unlocked || claimed ? "disabled" : ""}>${claimed ? t("daily_claimed") : t("daily_claim")}</button></div>`;
    });
    html += `<div style="font-weight:900;color:#fbbf24;margin:12px 0 8px;">🏆 Collection Milestones</div>`;
    COLLECTION_MILESTONES.forEach((m) => {
      const done = state.inventory.length >= m.need, claimed = Boolean(state.achClaimed?.[m.id]);
      html += `<div class="mpro-card" style="display:flex;justify-content:space-between;align-items:center;"><div><b>${m.need} Cards</b><div style="font-size:0.74rem;color:#fbbf24;">+${m.gems} 💎 +${m.gold} 🪙</div></div><button type="button" class="mpro-btn btn-claim-ach" data-aid="${m.id}" ${!done || claimed ? "disabled" : ""}>${claimed ? t("daily_claimed") : t("daily_claim")}</button></div>`;
    });
    body.innerHTML = html;
    body.querySelectorAll(".btn-claim-rank").forEach((b) => b.addEventListener("click", () => {
      const r = TROPHY_RANKS.find((x) => x.id === b.dataset.rid);
      if (!r || state.ranksClaimed[r.id]) return;
      state.ranksClaimed[r.id] = true; state.gems += r.rewardGems;
      playSfx("win"); flushSaveNow(); updateHud(); renderHubRanks(body);
    }));
    body.querySelectorAll(".btn-claim-ach").forEach((b) => b.addEventListener("click", () => {
      const m = COLLECTION_MILESTONES.find((x) => x.id === b.dataset.aid);
      if (!m || state.achClaimed[m.id]) return;
      state.achClaimed[m.id] = true; state.gems += m.gems; state.gold += m.gold;
      playSfx("win"); flushSaveNow(); updateHud(); renderHubRanks(body);
    }));
  }

  function renderHubInbox(body) {
    const list = state.inboxHistory || [];
    body.innerHTML = list.length
      ? list.map((x) => `<div class="mpro-card" style="font-size:0.8rem;">${x.text}</div>`).join("")
      : `<div class="empty-state-card">📭 Empty</div>`;
  }

  function openRoyalHubModal(startTab = "daily") {
    document.getElementById("royalHubModal")?.remove();
    const modal = document.createElement("div");
    modal.id = "royalHubModal"; modal.className = "mpro-overlay";
    modal.innerHTML = `
      <div class="mpro-box">
        <div class="mpro-head"><h3 style="margin:0;font-size:1.05rem;">${t("hub_title")}</h3><button type="button" class="mpro-close" id="btnCloseHub">✕</button></div>
        <div class="mpro-tabs">
          <button type="button" class="mpro-tab ${startTab === "daily" ? "active" : ""}" data-htab="daily">${t("hub_daily")}</button>
          <button type="button" class="mpro-tab ${startTab === "albums" ? "active" : ""}" data-htab="albums">${t("hub_albums")}</button>
          <button type="button" class="mpro-tab ${startTab === "ranks" ? "active" : ""}" data-htab="ranks">${t("hub_ranks")}</button>
          <button type="button" class="mpro-tab ${startTab === "inbox" ? "active" : ""}" data-htab="inbox">${t("hub_inbox")}</button>
        </div>
        <div id="mproBody" class="mpro-scroll"></div>
      </div>`;
    document.body.appendChild(modal);
    const body = modal.querySelector("#mproBody");
    const renderTab = (tab) => {
      if (tab === "daily") renderHubDaily(body);
      else if (tab === "albums") renderHubAlbums(body);
      else if (tab === "ranks") renderHubRanks(body);
      else renderHubInbox(body);
    };
    renderTab(startTab);
    modal.querySelectorAll(".mpro-tab").forEach((tb) => tb.addEventListener("click", () => {
      modal.querySelectorAll(".mpro-tab").forEach((x) => x.classList.remove("active"));
      tb.classList.add("active"); renderTab(tb.dataset.htab);
    }));
    modal.querySelector("#btnCloseHub").onclick = () => modal.remove();
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  }

  /* =========================================================
     15. الإعدادات، الملف الشخصي، والحماية من ضياع التقدم (Cloud Auth)
  ========================================================= */
  function toSafeArray(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === "object") return Object.values(val).filter(Boolean);
    return [];
  }

  function cleanSettingsModalSections() {
    const modal = document.getElementById("settingsModal");
    if (!modal) return;
    modal.querySelectorAll(".setting-row, hr").forEach((row) => {
      if (row.querySelector("#settingsCatalogCount, #settingsUidText, #settingsShieldText, #settingsNotifRow, #btnEnableNotifSetting, #monarchPhoneNotifRow, #btnTogglePhoneNotif")) row.remove();
    });
    const uidEl = modal.querySelector("#settingsUidText");
    if (uidEl) uidEl.closest(".setting-row")?.remove();
    const catEl = modal.querySelector("#settingsCatalogCount");
    if (catEl) catEl.closest(".setting-row")?.remove();
    const panel = modal.querySelector(".modal-panel, .modal-box");
    const toggle = modal.querySelector("#toggleSfx, #settingSfx");
    if (panel && (toggle || panel.lastElementChild)) {
      const anchor = toggle?.closest(".setting-row") || panel.lastElementChild;
      if (anchor && !document.getElementById("monarchPhoneNotifRow")) {
        const nr = document.createElement("div");
        nr.id = "monarchPhoneNotifRow"; nr.className = "monarch-notif-row";
        nr.innerHTML = `<div><div id="monarchPhoneNotifLbl" style="font-size:0.8rem;font-weight:800;color:#fde047;">${t("set_notif")}</div><div id="monarchPhoneNotifHint" style="font-size:0.7rem;color:#94a3b8;margin-top:2px;"></div></div><button type="button" id="btnTogglePhoneNotif" class="secondary-btn" style="padding:7px 11px;font-size:0.75rem;flex-shrink:0;"></button>`;
        if (toggle?.closest(".setting-row")) anchor.insertAdjacentElement("afterend", nr);
        else panel.appendChild(nr);
        nr.querySelector("#btnTogglePhoneNotif")?.addEventListener("click", async () => {
          state.phoneNotifEnabled = true;
          const res = await requestPhoneNotificationPermission(false);
          saveState(); refreshNotificationSettingUi();
          dispatchSystemPhoneNotification(t("notif_ch_title"), `${t("set_notif")}: ${res.granted ? t("notif_on") : t("notif_live_on")}`, { challengeId: "test_" + Date.now() });
        });
      }
      refreshNotificationSettingUi();
    }
  }

  function renderSettingsProPanel() {
    cleanSettingsModalSections();
    initCloudAccountAuthUi();
  }

  function openProfileModal() {
    ensureStateIntegrity();
    document.getElementById("profileModal")?.remove();
    const modal = document.createElement("div");
    modal.id = "profileModal"; modal.className = "mpro-overlay";
    const curLocTitle = localizeTitle(state.title);
    const unlockedSet = new Set(state.unlockedTitles || []);
    const thumbs = [state.avatar, ...state.inventory.slice(0, 12).map((c) => c.image)].filter(Boolean);
    const uniqThumbs = Array.from(new Set(thumbs)).slice(0, 12);

    modal.innerHTML = `
      <div class="mpro-box">
        <div class="mpro-head"><h3 style="margin:0;font-size:1.05rem;">${t("profile_title")}</h3><button type="button" class="mpro-close" id="btnCloseProf">✕</button></div>
        <div class="mpro-scroll">
          <label style="font-size:0.78rem;color:#94a3b8;">${t("profile_name_lbl")}</label>
          <input id="profNameInp" type="text" maxlength="20" value="${escapeToastHtml(state.name)}" style="width:100%;margin:4px 0 10px;padding:9px 11px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-weight:800;" />
          <label style="font-size:0.78rem;color:#94a3b8;">${t("profile_avatar_lbl")}</label>
          <div style="display:flex;gap:8px;overflow-x:auto;padding:6px 2px 12px;">
            ${uniqThumbs.map((u) => `<img src="${resolveImgForOffline(u)}" data-av="${u}" class="prof-av-pick" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:2px solid ${state.avatar === u ? "#fbbf24" : "#334155"};cursor:pointer;flex-shrink:0;" alt="" />`).join("")}
          </div>
          <label style="font-size:0.78rem;color:#94a3b8;">${t("profile_title_lbl")} ${curLocTitle ? `(${curLocTitle})` : ""}</label>
          <select id="profTitleSel" style="width:100%;margin:4px 0 12px;padding:9px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-weight:800;">
            <option value="">${t("profile_no_title")}</option>
            ${EPIC_TITLES_CATALOG.map((it) => {
              const ok = unlockedSet.has(it.id);
              const nm = `${it.icon} ${it.names[state.lang || "ar"] || it.names.en}`;
              return `<option value="${it.id}" ${!ok ? "disabled" : ""} ${state.title === it.id ? "selected" : ""}>${nm} ${ok ? "✓" : "🔒"}</option>`;
            }).join("")}
          </select>
          <div style="display:grid;gap:6px;margin-bottom:12px;">
            ${EPIC_TITLES_CATALOG.map((it) => {
              const ok = unlockedSet.has(it.id);
              const reqsMet = it.reqs.every((rq) => getTitleStatValue(rq.type) >= rq.target);
              const nm = `${it.icon} ${it.names[state.lang || "ar"] || it.names.en}`;
              return `<div class="mpro-card" style="margin:0;padding:8px;"><div style="display:flex;justify-content:space-between;align-items:center;"><b style="font-size:0.8rem;">${nm}</b>${ok ? `<span style="color:#4ade80;font-size:0.74rem;font-weight:900;">✓</span>` : `<button type="button" class="mpro-btn btn-claim-title" data-tid="${it.id}" ${!reqsMet ? "disabled" : ""} style="padding:4px 8px;font-size:0.72rem;">+${it.rewardGems} 💎</button>`}</div><div style="font-size:0.7rem;color:#94a3b8;margin-top:3px;">${it.reqs.map(formatTitleReqLabel).join(" • ")}</div></div>`;
            }).join("")}
          </div>
          <button type="button" id="btnSaveProf" class="mpro-btn" style="width:100%;padding:10px;">${t("btn_save")}</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#btnCloseProf").onclick = () => modal.remove();
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.querySelectorAll(".prof-av-pick").forEach((im) => im.addEventListener("click", () => {
      state.avatar = im.dataset.av;
      modal.querySelectorAll(".prof-av-pick").forEach((x) => x.style.borderColor = x === im ? "#fbbf24" : "#334155");
    }));
    modal.querySelectorAll(".btn-claim-title").forEach((b) => b.addEventListener("click", () => {
      const it = EPIC_TITLE_MAP.get(b.dataset.tid);
      if (!it || unlockedSet.has(it.id)) return;
      state.unlockedTitles.push(it.id); state.gems += it.rewardGems; state.title = it.id;
      playSfx("win"); flushSaveNow(); updateHud(); openProfileModal();
    }));
    modal.querySelector("#btnSaveProf").addEventListener("click", () => {
      const v = modal.querySelector("#profNameInp").value.trim();
      if (v) state.name = v;
      state.title = modal.querySelector("#profTitleSel").value;
      flushSaveNow(); updateHud(); modal.remove(); showToast(t("msg_saved"));
    });
  }

  function showQuickOnboardingIfFirstTime() {
    if (state.tutorialDone) return;
    const isAr = (state.lang || "ar") === "ar";
    document.getElementById("tutModal")?.remove();
    const modal = document.createElement("div");
    modal.id = "tutModal"; modal.className = "mpro-overlay";
    let step = 1;
    const draw = () => {
      modal.innerHTML = `
        <div class="mpro-box" style="text-align:center;">
          <div style="font-size:2.4rem;margin-bottom:6px;">${step === 1 ? "👑" : step === 2 ? "⚔️" : "🎁"}</div>
          <h3 style="margin:4px 0 8px;color:#fbbf24;">${t(`tut_${step}_t`)}</h3>
          <p style="font-size:0.86rem;line-height:1.55;color:#e2e8f0;margin-bottom:14px;">${t(`tut_${step}_d`)}</p>
          <button type="button" id="btnTutNext" class="mpro-btn" style="width:100%;padding:11px;">${step < 3 ? t("tut_next") : t("tut_done")}</button>
        </div>`;
      modal.querySelector("#btnTutNext").onclick = () => {
        if (step < 3) { step++; draw(); }
        else { state.tutorialDone = true; saveState(); modal.remove(); if (isAr) showToast("👑 أهلاً بك!"); }
      };
    };
    document.body.appendChild(modal);
    draw();
  }

  /* --- استرداد الحساب والنسخ السحابي المحمي (Anti-Wipe Recovery) --- */
  function shouldAutoRecoverRaresOnBoot(inv, uid) {
    if (!uid) return false;
    const safeInv = Array.isArray(inv) ? inv : [];
    const hasHighRare = safeInv.some((c) => c && (c.rarity === "SP" || c.rarity === "UR" || c.rarity === "SSR"));
    if (safeInv.length >= 3 || hasHighRare) return false;
    return true;
  }
  if (typeof globalThis !== "undefined") globalThis.__monarchShouldAutoRecoverOnBoot = shouldAutoRecoverRaresOnBoot;

  function sanitizeCloudState(raw) {
    if (!raw || typeof raw !== "object") return raw;
    return {
      ...raw,
      inventory: toSafeArray(raw.inventory),
      unlockedTitles: toSafeArray(raw.unlockedTitles),
      inboxHistory: toSafeArray(raw.inboxHistory),
      stats: (raw.stats && typeof raw.stats === "object") ? raw.stats : { packs: 0, duels: 0, trivia: 0, pop: 0, shadow: 0 },
      challengeCards: (raw.challengeCards && typeof raw.challengeCards === "object") ? raw.challengeCards : { SP: 0, UR: 0, SSR: 0 },
      shards: (raw.shards && typeof raw.shards === "object") ? raw.shards : {},
      favoritesMap: (raw.favoritesMap && typeof raw.favoritesMap === "object") ? raw.favoritesMap : {},
      daily: (raw.daily && typeof raw.daily === "object") ? raw.daily : state.daily,
      albumsClaimed: (raw.albumsClaimed && typeof raw.albumsClaimed === "object") ? raw.albumsClaimed : {},
      ranksClaimed: (raw.ranksClaimed && typeof raw.ranksClaimed === "object") ? raw.ranksClaimed : {},
      achClaimed: (raw.achClaimed && typeof raw.achClaimed === "object") ? raw.achClaimed : {}
    };
  }

  async function secureUploadProgress(authUser = null) {
    if (!db || !navigator.onLine) return false;
    ensureStateIntegrity();
    const user = authUser || window.firebase?.auth?.()?.currentUser;
    try {
      const payload = { ...state, lastSyncAt: getServerTs() };
      if (state.syncCode) await db.ref(`backups/${state.syncCode}`).set(payload);
      if (user?.uid) await db.ref(`authAccounts/${user.uid}`).set({ ...payload, email: user.email || "", authUid: user.uid });
      return true;
    } catch (_) { return false; }
  }

  async function recoverOwnedLimitedCardsFromServer() {
    if (!db || !navigator.onLine || !state?.uid) return 0;
    try {
      const snap = await db.ref("limitedCards").get();
      if (!snap.exists()) return 0;
      const allLim = snap.val() || {};
      let added = 0;
      Object.entries(allLim).forEach(([cid, reg]) => {
        if (!reg || typeof reg !== "object") return;
        const slots = (reg.owners && typeof reg.owners === "object") ? reg.owners : reg;
        Object.entries(slots).forEach(([slotKey, meta]) => {
          if (!meta || meta.uid !== state.uid) return;
          const slotNum = Number(String(slotKey).replace(/^s/, "")) || 1;
          const exists = state.inventory.some((c) => Number(c.charId || c.id) === Number(cid) && Number(c.serial || 1) === slotNum);
          if (!exists) {
            const cat = characterCatalog.get(Number(cid));
            const rarity = cat?.rarity || meta.rarity || "SSR";
            state.inventory.unshift({
              uidCard: "rec_" + cid + "_" + slotNum, charId: Number(cid),
              name: cat?.name || meta.nameChar || "Legend", anime: cat?.anime || meta.anime || "Anime",
              rarity, image: cat?.image || meta.image || "",
              favorites: cat?.favorites || 0, serial: slotNum, maxCopies: LIMITED_CAPS[rarity] || 10, acquiredAt: meta.lastActiveAt || meta.claimedAt || Date.now()
            });
            added++;
          }
        });
      });
      if (added > 0) { saveState(); updateHud(); }
      return added;
    } catch (_) { return 0; }
  }

  async function pullBestCloudSave(authUser) {
    if (!db || !navigator.onLine || !authUser?.uid) return;
    try {
      const snap = await db.ref(`authAccounts/${authUser.uid}`).get();
      if (!snap.exists()) return;
      const cloud = sanitizeCloudState(snap.val());
      if (Array.isArray(cloud?.inventory) && cloud.inventory.length > state.inventory.length) {
        state = { ...state, ...cloud, uid: cloud.uid || state.uid };
        ensureStateIntegrity(); normalizeAndDedupeInventory(false); flushSaveNow(); updateHud();
        renderInventory(false);
        showToast(`☁️ ✅ (${state.inventory.length})`);
      }
    } catch (_) {}
  }

  function initCloudAccountAuthUi() {
    const modal = document.getElementById("settingsModal");
    if (!modal) return;
    const panel = modal.querySelector(".modal-panel, .modal-box");
    if (!panel) return;
    let box = document.getElementById("cloudAuthBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "cloudAuthBox";
      box.style.cssText = "margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.3);";
      panel.appendChild(box);
    }
    const draw = () => {
      const isAr = (state.lang || "ar") === "ar";
      const curUser = window.firebase?.auth?.()?.currentUser;
      box.innerHTML = `
        <div style="font-size:0.84rem;font-weight:900;color:#38bdf8;margin-bottom:6px;">${t("cloud_title")}</div>
        <div style="font-size:0.74rem;color:#cbd5e1;margin-bottom:6px;">${t("cloud_code")} <b dir="ltr" style="color:#fde047;">${state.syncCode}</b></div>
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <button type="button" id="btnCloudSaveNow" class="mpro-btn" style="flex:1;padding:7px;font-size:0.76rem;">${t("cloud_save")}</button>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <input id="inpRestoreCode" type="text" placeholder="${t("cloud_ph")}" style="flex:1;padding:7px 9px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.76rem;" />
          <button type="button" id="btnRestoreCodeNow" class="secondary-btn" style="padding:7px 10px;font-size:0.76rem;">${t("cloud_restore")}</button>
        </div>
        ${curUser ? `<div style="font-size:0.74rem;color:#4ade80;">✅ ${curUser.email} <button type="button" id="btnAuthLogout" class="secondary-btn" style="padding:3px 8px;font-size:0.7rem;margin-inline-start:6px;">${isAr ? "خروج" : "Logout"}</button></div>`
          : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><input id="inpAuthEmail" type="email" placeholder="Email" style="padding:6px 8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.74rem;" /><input id="inpAuthPass" type="password" placeholder="Password" style="padding:6px 8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.74rem;" /><button type="button" id="btnAuthLogin" class="mpro-btn" style="grid-column:1/-1;padding:6px;font-size:0.75rem;">${isAr ? "ربط / تسجيل دخول الحساب" : "Link / Sign In"}</button></div>`}`;
      box.querySelector("#btnCloudSaveNow")?.addEventListener("click", () => backupAccountToCloud(true));
      box.querySelector("#btnRestoreCodeNow")?.addEventListener("click", () => restoreAccountFromCloud(box.querySelector("#inpRestoreCode")?.value));
      box.querySelector("#btnAuthLogout")?.addEventListener("click", async () => { try { await firebase.auth().signOut(); draw(); } catch (_) {} });
      box.querySelector("#btnAuthLogin")?.addEventListener("click", async () => {
        const em = box.querySelector("#inpAuthEmail")?.value.trim();
        const pw = box.querySelector("#inpAuthPass")?.value;
        if (!em || !pw || !window.firebase?.auth) return;
        try {
          await firebase.auth().signInWithEmailAndPassword(em, pw);
        } catch (_) {
          try { await firebase.auth().createUserWithEmailAndPassword(em, pw); } catch (e2) { return showToast("⚠️ " + (e2?.message || "Auth error")); }
        }
        await pullBestCloudSave(firebase.auth().currentUser);
        await secureUploadProgress(firebase.auth().currentUser);
        draw();
      });
    };
    window._monarchRefreshAuthUi = draw;
    draw();
  }

  /* =========================================================
     16. محرك الصور الأسطورية العميق v6 (تلقائي، متعدد المواقع، أقصى 5 صور ملوّنة)
  ========================================================= */
  const EPIC_ART_CACHE_KEY = "monarch_epic_art_v6";
  const USER_PICKED_ART_KEY = "monarch_user_picked_art_v1";
  let epicArtCache = {};
  let userPickedArtMap = {};
  try { epicArtCache = JSON.parse(localStorage.getItem(EPIC_ART_CACHE_KEY) || "{}"); } catch (_) {}
  try { userPickedArtMap = JSON.parse(localStorage.getItem(USER_PICKED_ART_KEY) || "{}"); } catch (_) {}

  function saveEpicArtCache() {
    try { localStorage.setItem(EPIC_ART_CACHE_KEY, JSON.stringify(epicArtCache)); } catch (_) {}
  }

  function isManualArtLocked(cid) {
    const key = String(cid || "").trim();
    return Boolean(key && userPickedArtMap[key]?.url);
  }

  function saveUserPickedArt(cid, url, idx = 0) {
    const key = String(cid || "").trim();
    if (!key || !url) return;
    userPickedArtMap[key] = { url: upgradeImageUrl(url), idx, at: Date.now() };
    try { localStorage.setItem(USER_PICKED_ART_KEY, JSON.stringify(userPickedArtMap)); } catch (_) {}
  }

  // خرائط التحولات الأخيرة وأفضل ظهور لأشهر الأساطير (تُستخدم للبحث المعمق في Fandom / Booru / AniList / MAL / Kitsu)
  const LATEST_FORM_HINTS = {
    "goku": {
      forms: ["Ultra Instinct", "Mastered Ultra Instinct", "True Ultra Instinct", "Super Saiyan Blue", "Super Saiyan 4", "Super Saiyan God"],
      booruTags: ["son_goku", "son_goku_(ultra_instinct)", "dragon_ball_super", "dragon_ball_daima"],
      fandomQueries: ["Goku Ultra Instinct", "Goku Super Saiyan Blue", "Goku Dragon Ball Super"],
      kitsuQueries: ["Son Goku"]
    },
    "son goku": {
      forms: ["Ultra Instinct", "Mastered Ultra Instinct", "True Ultra Instinct", "Super Saiyan Blue", "Super Saiyan 4", "Super Saiyan God"],
      booruTags: ["son_goku", "son_goku_(ultra_instinct)", "dragon_ball_super"],
      fandomQueries: ["Goku Ultra Instinct", "Goku Super Saiyan Blue", "Goku Dragon Ball Super"],
      kitsuQueries: ["Son Goku"]
    },
    "gokuu son": {
      forms: ["Ultra Instinct", "Mastered Ultra Instinct", "Super Saiyan Blue", "Super Saiyan 4"],
      booruTags: ["son_goku", "son_goku_(ultra_instinct)", "dragon_ball_super"],
      fandomQueries: ["Goku Ultra Instinct", "Goku Super Saiyan Blue"],
      kitsuQueries: ["Son Goku"]
    },
    "vegeta": {
      forms: ["Ultra Ego", "Super Saiyan Blue Evolved", "Super Saiyan God", "Majin Vegeta"],
      booruTags: ["vegeta", "vegeta_(ultra_ego)", "dragon_ball_super"],
      fandomQueries: ["Vegeta Ultra Ego", "Vegeta Super Saiyan Blue Evolved"],
      kitsuQueries: ["Vegeta"]
    },
    "luffy": {
      forms: ["Gear 5", "Gear 4 Snakeman", "Gear 4 Boundman", "Onigashima", "Wano"],
      booruTags: ["monkey_d._luffy", "monkey_d._luffy_(gear_5)", "one_piece"],
      fandomQueries: ["Monkey D. Luffy Gear 5", "Luffy Gear 4 Snakeman", "Luffy Wano"],
      kitsuQueries: ["Monkey D. Luffy"]
    },
    "monkey d. luffy": {
      forms: ["Gear 5", "Gear 4 Snakeman", "Wano", "Egghead"],
      booruTags: ["monkey_d._luffy", "monkey_d._luffy_(gear_5)", "one_piece"],
      fandomQueries: ["Monkey D. Luffy Gear 5", "Luffy Gear 4 Snakeman"],
      kitsuQueries: ["Monkey D. Luffy"]
    },
    "luffy monkey": {
      forms: ["Gear 5", "Gear 4 Snakeman", "Wano"],
      booruTags: ["monkey_d._luffy", "monkey_d._luffy_(gear_5)", "one_piece"],
      fandomQueries: ["Monkey D. Luffy Gear 5", "Luffy Gear 4 Snakeman"],
      kitsuQueries: ["Monkey D. Luffy"]
    },
    "naruto uzumaki": {
      forms: ["Baryon Mode", "Six Paths Sage Mode", "Hokage", "Kurama Link"],
      booruTags: ["uzumaki_naruto", "uzumaki_naruto_(baryon_mode)", "naruto_shippuden"],
      fandomQueries: ["Naruto Baryon Mode", "Naruto Six Paths Sage Mode", "Naruto Hokage"],
      kitsuQueries: ["Naruto Uzumaki"]
    },
    "sasuke uchiha": {
      forms: ["Rinnegan", "Susanoo", "Adult", "Boruto"],
      booruTags: ["uchiha_sasuke", "naruto_shippuden"],
      fandomQueries: ["Sasuke Rinnegan", "Sasuke Adult"],
      kitsuQueries: ["Sasuke Uchiha"]
    },
    "ichigo kurosaki": {
      forms: ["True Bankai", "Horn of Salvation", "Thousand-Year Blood War", "Mugetsu"],
      booruTags: ["kurosaki_ichigo", "bleach_sennen_kessen-hen"],
      fandomQueries: ["Ichigo True Bankai", "Ichigo Horn of Salvation"],
      kitsuQueries: ["Ichigo Kurosaki"]
    },
    "satoru gojo": {
      forms: ["Hollow Purple", "Unlimited Void", "Unsealed", "Shibuya", "Shinjuku"],
      booruTags: ["gojo_satoru", "jujutsu_kaisen"],
      fandomQueries: ["Satoru Gojo Hollow Purple", "Satoru Gojo Shinjuku"],
      kitsuQueries: ["Satoru Gojo"]
    },
    "ryomen sukuna": {
      forms: ["True Form", "Heian Era", "Malevolent Shrine", "Megumi Vessel"],
      booruTags: ["ryoumen_sukuna", "jujutsu_kaisen"],
      fandomQueries: ["Sukuna True Form", "Ryomen Sukuna Shinjuku"],
      kitsuQueries: ["Ryomen Sukuna"]
    },
    "sung jin-woo": {
      forms: ["Shadow Monarch", "Ashborn", "Arise", "Solo Leveling"],
      booruTags: ["sung_jin-woo", "solo_leveling"],
      fandomQueries: ["Sung Jinwoo Shadow Monarch"],
      kitsuQueries: ["Sung Jin-Woo"]
    },
    "rimuru tempest": {
      forms: ["True Demon Lord", "Ultimate Slime", "Raphael"],
      booruTags: ["rimuru_tempest", "tensei_shitara_slime_datta_ken"],
      fandomQueries: ["Rimuru Tempest Demon Lord"],
      kitsuQueries: ["Rimuru Tempest"]
    },
    "roronoa zoro": {
      forms: ["King of Hell", "Enma", "Ashura", "Wano"],
      booruTags: ["roronoa_zoro", "one_piece"],
      fandomQueries: ["Roronoa Zoro King of Hell", "Zoro Wano"],
      kitsuQueries: ["Roronoa Zoro"]
    },
    "saitama": {
      forms: ["Serious Punch", "Cosmic", "One Punch Man"],
      booruTags: ["saitama_(one-punch_man)", "one-punch_man"],
      fandomQueries: ["Saitama Serious Mode"],
      kitsuQueries: ["Saitama"]
    }
  };

  function getCharacterWikiHost(animeName) {
    const low = String(animeName || "").toLowerCase();
    if (/dragon ball/i.test(low)) return "dragonball.fandom.com";
    if (/one piece/i.test(low)) return "onepiece.fandom.com";
    if (/naruto|boruto/i.test(low)) return "naruto.fandom.com";
    if (/bleach/i.test(low)) return "bleach.fandom.com";
    if (/jujutsu/i.test(low)) return "jujutsu-kaisen.fandom.com";
    if (/kimetsu|demon slayer/i.test(low)) return "kimetsu-no-yaiba.fandom.com";
    if (/solo leveling|na honjaman/i.test(low)) return "solo-leveling.fandom.com";
    if (/attack on titan|shingeki/i.test(low)) return "attackontitan.fandom.com";
    if (/hunter x hunter/i.test(low)) return "hunterxhunter.fandom.com";
    if (/hero academia|boku no hero/i.test(low)) return "myheroacademia.fandom.com";
    if (/slime|tensei shitara/i.test(low)) return "tensura.fandom.com";
    if (/chainsaw man/i.test(low)) return "chainsaw-man.fandom.com";
    if (/one-?punch/i.test(low)) return "onepunchman.fandom.com";
    if (/black clover/i.test(low)) return "blackclover.fandom.com";
    if (/re:?zero/i.test(low)) return "rezero.fandom.com";
    if (/overlord/i.test(low)) return "overlordmaruyama.fandom.com";
    if (/jojo/i.test(low)) return "jojowiki.com";
    if (/frieren/i.test(low)) return "frieren.fandom.com";
    const slug = low.replace(/[^a-z0-9]/g, "");
    return slug.length >= 4 ? `${slug}.fandom.com` : "";
  }

  function buildSearchVariants(charObj) {
    const c = enrichCharAliases(charObj) || {};
    const names = [c.name, ...(Array.isArray(c.altNames) ? c.altNames : [])].map((s) => String(s || "").trim()).filter(Boolean);
    const out = new Set();
    names.forEach((n) => {
      out.add(n);
      const parts = n.split(/\s+/).filter(Boolean);
      if (parts.length === 2) out.add(`${parts[1]} ${parts[0]}`);
      out.add(n.replace(/uu/gi, "u").replace(/ou/gi, "o"));
    });
    const key = normRuleTxt(c.name || "");
    if (/goku/.test(key)) { out.add("Son Goku"); out.add("Goku"); out.add("Kakarot"); }
    if (/luffy/.test(key)) { out.add("Monkey D. Luffy"); out.add("Luffy"); }
    if (/naruto/.test(key)) { out.add("Naruto Uzumaki"); }
    if (/jin-?woo|jin-?u seong/.test(key)) { out.add("Sung Jinwoo"); out.add("Sung Jin-Woo"); }
    return Array.from(out).slice(0, 6);
  }

  function buildPortraitSearchPlan(charObj) {
    const c = enrichCharAliases(charObj) || {};
    const norm = normRuleTxt(c.name || "");
    const parts = norm.split(" ").filter(Boolean);
    const rev = parts.length === 2 ? `${parts[1]} ${parts[0]}` : norm;
    const hint = LATEST_FORM_HINTS[norm] || LATEST_FORM_HINTS[rev] || LATEST_FORM_HINTS[parts[0]] || null;
    const variants = buildSearchVariants(c);
    const wikiHost = getCharacterWikiHost(c.anime);
    const baseTag = (variants[0] || norm).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return {
      charObj: c,
      wikiHost,
      safeNameVariants: variants,
      forms: hint?.forms || [],
      booruTags: hint?.booruTags || (baseTag ? [baseTag] : []),
      fandomQueries: hint?.fandomQueries || variants.slice(0, 2),
      kitsuQueries: hint?.kitsuQueries || [c.name || variants[0] || ""]
    };
  }

  function verifyCandidateIdentity(candidateText, charObj) {
    const txt = normRuleTxt(candidateText || "");
    if (!txt) return false;
    const targets = collectCharacterNameTargets(charObj);
    for (let i = 0; i < targets.phrases.length; i++) {
      const ph = normRuleTxt(targets.phrases[i]);
      if (ph && txt.includes(ph)) return true;
    }
    const nonStopTokens = targets.tokens.filter((t0) => t0.length >= 4 && !RULE_STOP_TOKENS.has(t0));
    let matched = 0;
    for (let i = 0; i < nonStopTokens.length; i++) {
      if (new RegExp(`\\b${escapeRegExpSafe(nonStopTokens[i])}\\b`, "i").test(txt)) matched++;
    }
    return nonStopTokens.length >= 2 ? matched >= 1 : matched >= 1;
  }

  const SKETCH_MONOCHROME_RE = /(sketch|lineart|monochrome|greyscale|grayscale|black_and_white|black-and-white|wip|rough|draft|doodle|manga_page|manga_panel|comic|4koma|scan|chibi|sd_style|pixel_art|logo|icon|symbol|flag|emblem|map|banner|wallpaper_wide|concept_art|character_sheet|reference_sheet|traditional_media|graphite|pencil|screentone|model_sheet|settei|rough_sketch|black_white|b&w|proto|early_design|no_color)/i;
  const EPIC_POSITIVE_RE = /(ultra[_ -]?instinct|mui|baryon|gear[_ -]?5|gear[_ -]?4|snakeman|boundman|ultra[_ -]?ego|ssbe|ssb|ssj?4|bankai|horn[_ -]?of[_ -]?salvation|shadow[_ -]?monarch|demon[_ -]?lord|hollow[_ -]?purple|heian|tybw|wano|onigashima|shinjuku|egghead|post[_ -]?timeskip|timeskip|awakened|key[_ -]?visual|official[_ -]?art|promotional|render|portrait|illustration|digital[_ -]?art|colored|highres)/i;
  const EARLY_BORING_RE = /(\bkid\b|\bchild\b|young_|chibi|early_appearance|flashback|chapter_1\b|episode_1\b)/i;

  function scoreEpicUrl(url, charObj, sourceType = "web", extraMeta = {}) {
    const raw = String(url || "").trim();
    if (!raw || !/^https?:\/\//i.test(raw)) return -999;
    const combined = `${raw} ${extraMeta.title || ""} ${extraMeta.tags || ""}`.toLowerCase();
    if (SKETCH_MONOCHROME_RE.test(combined)) return -500;
    if (/\.svg($|\?)/i.test(raw) || /default\.jpg|placeholder|no_image|transparent/i.test(raw)) return -500;

    let score = 0;
    if (sourceType === "danbooru" || sourceType === "safebooru") score += 42;
    else if (sourceType === "fandom") score += 40;
    else if (sourceType === "anilist") score += 28;
    else if (sourceType === "jikan") score += 22;
    else if (sourceType === "kitsu") score += 24;

    if (EPIC_POSITIVE_RE.test(combined)) score += 48;
    if (EARLY_BORING_RE.test(combined)) score -= 24;
    if (extraMeta.formMatched) score += 40;
    if (extraMeta.favCount) score += Math.min(35, Math.round(Number(extraMeta.favCount) / 8));
    const w = Number(extraMeta.width || 0), h = Number(extraMeta.height || 0);
    if (w > 0 && h > 0) {
      if (w / h > 1.25) return -300;
      if (w < 160 || h < 200) return -300;
      if (h >= w && h >= 600) score += 24;
    }
    if (/\.png($|\?)/i.test(raw) || /scale-to-width-down\/(6\d\d|7\d\d|8\d\d|10\d\d)/i.test(raw)) score += 10;
    return score;
  }

  function normalizeArtUrlKey(u) {
    return upgradeImageUrl(u).split("?")[0].replace(/\/revision\/latest.*$/i, "").toLowerCase();
  }

  function filterAndRankGallery(scoredCandidates, canonicalImg = "", maxCount = 5) {
    const cap = Math.max(1, Math.min(5, Number(maxCount) || 5));
    const valid = (Array.isArray(scoredCandidates) ? scoredCandidates : [])
      .filter((c) => c && c.url && Number(c.score) >= 0)
      .sort((a, b) => (b.score || 0) - (a.score || 0));

    const seen = new Set();
    const out = [];
    for (let i = 0; i < valid.length; i++) {
      const clean = upgradeImageUrl(valid[i].url);
      const k = normalizeArtUrlKey(clean);
      if (!clean || !k || seen.has(k)) continue;
      seen.add(k);
      out.push(clean);
      if (out.length >= cap) break;
    }
    if (!out.length && canonicalImg) out.push(upgradeImageUrl(canonicalImg));
    return out;
  }

  function probeImageQuality(url) {
    if (typeof Image === "undefined" || typeof document === "undefined") return Promise.resolve(true);
    return new Promise((resolve) => {
      const im = new Image();
      let settled = false;
      const done = (ok) => { if (!settled) { settled = true; resolve(ok); } };
      const timer = setTimeout(() => done(false), 4500);
      im.crossOrigin = "anonymous";
      im.referrerPolicy = "no-referrer";
      im.onload = () => {
        clearTimeout(timer);
        const w = im.naturalWidth || 0, h = im.naturalHeight || 0;
        if (w < 160 || h < 200 || w / Math.max(1, h) > 1.25) return done(false);
        try {
          const cv = document.createElement("canvas");
          cv.width = 16; cv.height = 16;
          const ctx = cv.getContext("2d");
          ctx.drawImage(im, 0, 0, 16, 16);
          const data = ctx.getImageData(0, 0, 16, 16).data;
          let satSum = 0, whiteCnt = 0;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i + 1], b = data[i + 2];
            const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
            satSum += mx > 0 ? (mx - mn) / mx : 0;
            if (r > 232 && g > 232 && b > 232) whiteCnt++;
          }
          const avgSat = satSum / 256;
          const whiteRatio = whiteCnt / 256;
          if (avgSat < 0.08 && whiteRatio > 0.45) return done(false);
        } catch (_) {
          // في حال منع CORS قراءة البكسلات، تقبل الأبعاد السليمة لأن الفلتر النصي للرسم غير الملون مطبّق مسبقاً
        }
        done(true);
      };
      im.onerror = () => { clearTimeout(timer); done(false); };
      im.src = upgradeImageUrl(url);
    });
  }

  async function fetchJsonWithTimeout(url, opts = {}, timeoutMs = 4500) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, { ...opts, signal: ctrl?.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchFandomPortraits(plan) {
    if (!plan.wikiHost || !navigator.onLine) return [];
    const out = [];
    const queries = Array.from(new Set([...(plan.fandomQueries || []), ...plan.safeNameVariants.slice(0, 2)])).slice(0, 3);
    for (const q of queries) {
      const sJson = await fetchJsonWithTimeout(`https://${plan.wikiHost}/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=3&format=json&origin=*`);
      const hits = sJson?.query?.search || [];
      const titles = [];
      hits.forEach((h) => {
        if (h?.title && verifyCandidateIdentity(h.title, plan.charObj)) {
          titles.push(h.title);
          if (!/Gallery$/i.test(h.title)) {
            titles.push(`${h.title}/Gallery`);
            titles.push(`${h.title}/Image Gallery`);
          }
        }
      });
      if (!titles.length) continue;
      const pJson = await fetchJsonWithTimeout(`https://${plan.wikiHost}/api.php?action=query&titles=${encodeURIComponent(titles.slice(0, 4).join("|"))}&prop=images|pageimages&piprop=original&imlimit=25&format=json&origin=*`);
      const pages = Object.values(pJson?.query?.pages || {});
      const fileTitles = [];
      pages.forEach((pg) => {
        if (pg?.original?.source) {
          out.push({ url: pg.original.source, score: scoreEpicUrl(pg.original.source, plan.charObj, "fandom", { title: pg.title, formMatched: true }) });
        }
        (pg?.images || []).forEach((im) => { if (im?.title && !SKETCH_MONOCHROME_RE.test(im.title)) fileTitles.push(im.title); });
      });
      if (fileTitles.length) {
        const iJson = await fetchJsonWithTimeout(`https://${plan.wikiHost}/api.php?action=query&titles=${encodeURIComponent(fileTitles.slice(0, 14).join("|"))}&prop=imageinfo&iiprop=url|size&format=json&origin=*`);
        const iPages = Object.values(iJson?.query?.pages || {});
        iPages.forEach((ip) => {
          const info = ip?.imageinfo?.[0];
          if (!info?.url) return;
          const formMatched = plan.forms.some((f) => new RegExp(escapeRegExpSafe(f.replace(/\s+/g, "[_ ]")), "i").test(ip.title || info.url));
          const sc = scoreEpicUrl(info.url, plan.charObj, "fandom", { title: ip.title, width: info.width, height: info.height, formMatched });
          if (sc >= 0) out.push({ url: info.url, score: sc });
        });
      }
    }
    return out;
  }

  async function resolveDynamicBooruTags(plan) {
    const tags = [...(plan.booruTags || [])];
    if (tags.length >= 2) return tags.slice(0, 3);
    const tok = (plan.safeNameVariants[0] || plan.charObj.name || "").trim().toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length >= 3).slice(0, 2).join("*");
    if (!tok) return tags;
    const found = await fetchJsonWithTimeout(`https://danbooru.donmai.us/tags.json?search[name_matches]=*${encodeURIComponent(tok)}*&search[category]=4&search[order]=count&limit=4`);
    if (Array.isArray(found)) {
      found.forEach((tg) => {
        if (tg?.name && tg.post_count > 5 && verifyCandidateIdentity(tg.name.replace(/_/g, " "), plan.charObj)) {
          tags.unshift(tg.name);
        }
      });
    }
    return Array.from(new Set(tags)).slice(0, 3);
  }

  async function fetchDanbooruPortraits(plan) {
    if (!navigator.onLine) return [];
    const out = [];
    const booruTags = await resolveDynamicBooruTags(plan);
    for (const tag of booruTags.slice(0, 2)) {
      const qTags = `${tag} rating:general -monochrome -greyscale -sketch -lineart -comic -chibi -traditional_media`;
      const posts = await fetchJsonWithTimeout(`https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(qTags)}&limit=14`);
      if (!Array.isArray(posts)) continue;
      posts.forEach((p) => {
        const url = p?.large_file_url || p?.file_url;
        if (!url || p?.rating !== "g") return;
        const tags = String(p.tag_string || "");
        if (SKETCH_MONOCHROME_RE.test(tags)) return;
        const formMatched = plan.forms.some((f) => new RegExp(escapeRegExpSafe(f.replace(/\s+/g, "[_ ]")), "i").test(tags));
        const sc = scoreEpicUrl(url, plan.charObj, "danbooru", { tags, width: p.image_width, height: p.image_height, favCount: p.fav_count, formMatched });
        if (sc >= 0) out.push({ url, score: sc });
      });
    }
    return out;
  }

  async function fetchSafebooruPortraits(plan) {
    if (!navigator.onLine || !plan.booruTags.length) return [];
    const out = [];
    const tag = plan.booruTags[0];
    const posts = await fetchJsonWithTimeout(`https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&limit=10&tags=${encodeURIComponent(tag + " solo -monochrome -greyscale -sketch -comic")}`);
    if (!Array.isArray(posts)) return out;
    posts.forEach((p) => {
      const url = p?.file_url || (p?.directory && p?.image ? `https://safebooru.org/images/${p.directory}/${p.image}` : "");
      if (!url || SKETCH_MONOCHROME_RE.test(p?.tags || "")) return;
      const formMatched = plan.forms.some((f) => new RegExp(escapeRegExpSafe(f.replace(/\s+/g, "[_ ]")), "i").test(p?.tags || ""));
      const sc = scoreEpicUrl(url, plan.charObj, "safebooru", { tags: p?.tags, width: p?.width, height: p?.height, formMatched });
      if (sc >= 0) out.push({ url, score: sc });
    });
    return out;
  }

  async function fetchAniListFormPortraits(plan) {
    if (!navigator.onLine) return [];
    const out = [];
    const qName = plan.safeNameVariants[0] || plan.charObj.name;
    if (!qName) return out;
    const json = await fetchJsonWithTimeout(ANILIST_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: `query ($s: String) { Page(page: 1, perPage: 8) { characters(search: $s, sort: FAVOURITES_DESC) { id name { full alternative } image { large } media(perPage: 4) { nodes { title { english romaji } } } } } }`,
        variables: { s: qName }
      })
    });
    const list = json?.data?.Page?.characters || [];
    list.forEach((ch) => {
      const url = ch?.image?.large;
      if (!url || /default\.jpg/i.test(url)) return;
      const titles = (ch.media?.nodes || []).map((n) => `${n?.title?.english || ""} ${n?.title?.romaji || ""}`).join(" ");
      const candStr = `${ch.name?.full || ""} ${(ch.name?.alternative || []).join(" ")} ${titles}`;
      if (!verifyCandidateIdentity(candStr, plan.charObj)) return;
      const sc = scoreEpicUrl(url, plan.charObj, "anilist", { favCount: ch.favourites });
      if (sc >= 0) out.push({ url, score: sc });
    });
    return out;
  }

  async function fetchJikanPortraits(plan) {
    if (!navigator.onLine) return [];
    const out = [];
    const qName = plan.safeNameVariants[0] || plan.charObj.name;
    if (!qName) return out;
    const json = await fetchJsonWithTimeout(`https://api.jikan.moe/v4/characters?q=${encodeURIComponent(qName)}&order_by=favorites&sort=desc&limit=4`);
    const list = json?.data || [];
    const match = list.find((it) => verifyCandidateIdentity(`${it.name || ""} ${(it.nicknames || []).join(" ")}`, plan.charObj));
    if (!match?.mal_id) return out;
    const picJson = await fetchJsonWithTimeout(`https://api.jikan.moe/v4/characters/${match.mal_id}/pictures`);
    const pics = picJson?.data || [];
    pics.slice(0, 6).forEach((p) => {
      const url = p?.jpg?.image_url || p?.webp?.image_url;
      const sc = scoreEpicUrl(url, plan.charObj, "jikan", {});
      if (sc >= 0) out.push({ url, score: sc });
    });
    return out;
  }

  async function fetchKitsuPortraits(plan) {
    if (!navigator.onLine || !plan.kitsuQueries.length) return [];
    const out = [];
    const json = await fetchJsonWithTimeout(`https://kitsu.io/api/edge/characters?filter[name]=${encodeURIComponent(plan.kitsuQueries[0])}&page[limit]=5`);
    const rows = json?.data || [];
    rows.forEach((r) => {
      const attr = r?.attributes || {};
      const url = attr?.image?.original || attr?.image?.large;
      if (!url) return;
      if (!verifyCandidateIdentity(`${attr.canonicalName || ""} ${attr.name || ""} ${attr.description || ""}`, plan.charObj)) return;
      const sc = scoreEpicUrl(url, plan.charObj, "kitsu", {});
      if (sc >= 0) out.push({ url, score: sc });
    });
    return out;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchScoreEpicUrl = scoreEpicUrl;
    globalThis.__monarchBuildSearchVariants = buildSearchVariants;
    globalThis.__monarchVerifyCandidateIdentity = verifyCandidateIdentity;
    globalThis.__monarchBuildPortraitSearchPlan = buildPortraitSearchPlan;
    globalThis.__monarchFilterAndRankGallery = filterAndRankGallery;
    globalThis.__monarchIsManualArtLocked = isManualArtLocked;
  }

  function applyChosenPortraitToAllRefs(charObj, url) {
    const clean = upgradeImageUrl(url);
    if (!charObj || !clean) return;
    const cid = Number(charObj.charId || charObj.id);
    charObj.image = clean;
    const cat = characterCatalog.get(cid);
    if (cat) cat.image = clean;
    let invChanged = false;
    state.inventory.forEach((card) => {
      if (Number(card.charId || card.id) === cid && card.image !== clean) {
        card.image = clean; invChanged = true;
      }
    });
    if (cat && state.avatar === cat.canonicalImage) state.avatar = clean;
    if (invChanged) saveState();
    saveCharCache();
    getCachedImageBlob(clean).catch(() => {});
    const resolved = resolveImgForOffline(clean);
    document.querySelectorAll(`img[data-char-id="${cid}"]`).forEach((imgEl) => {
      if (imgEl.id === "shadowImgEl") return;
      imgEl.dataset.idbTried = "";
      imgEl.src = resolved;
    });
    updateHud();
  }

  const inflightArtMap = new Map();
  async function fetchDeepEpicGalleryForChar(rawChar, forceRefresh = false) {
    const cid = Number(rawChar?.charId || rawChar?.id || 0);
    if (!cid) return [];
    const charObj = enrichCharAliases(characterCatalog.get(cid) || rawChar);
    const cached = epicArtCache[String(cid)];
    if (!forceRefresh && cached?.gallery?.length && Date.now() - (cached.at || 0) < 7 * 86400000) {
      return cached.gallery;
    }
    if (inflightArtMap.has(cid)) return inflightArtMap.get(cid);

    const p = (async () => {
      const plan = buildPortraitSearchPlan(charObj);
      const settled = await Promise.allSettled([
        fetchFandomPortraits(plan),
        fetchDanbooruPortraits(plan),
        fetchSafebooruPortraits(plan),
        fetchAniListFormPortraits(plan),
        fetchJikanPortraits(plan),
        fetchKitsuPortraits(plan)
      ]);
      const combined = [];
      settled.forEach((r) => { if (r.status === "fulfilled" && Array.isArray(r.value)) combined.push(...r.value); });
      const topRaw = filterAndRankGallery(combined, charObj.canonicalImage || charObj.image, 8);
      const verified = [];
      for (const u of topRaw) {
        if (verified.length >= 5) break;
        const ok = await probeImageQuality(u);
        if (ok) verified.push(u);
      }
      const canonicalFallback = charObj.canonicalImage || charObj.image;
      const finalGallery = verified.length ? verified.slice(0, 5) : (canonicalFallback ? [upgradeImageUrl(canonicalFallback)] : []);
      if (finalGallery.length) {
        epicArtCache[String(cid)] = { gallery: finalGallery, at: Date.now() };
        saveEpicArtCache();
      }
      return finalGallery;
    })().finally(() => inflightArtMap.delete(cid));

    inflightArtMap.set(cid, p);
    return p;
  }

  window._monarchApplyStoredEpicArtToChar = (charObj) => {
    const cid = String(charObj?.charId || charObj?.id || "");
    if (!cid) return;
    if (userPickedArtMap[cid]?.url) {
      charObj.image = upgradeImageUrl(userPickedArtMap[cid].url);
      return;
    }
    const cached = epicArtCache[cid];
    if (cached?.gallery?.[0]) charObj.image = upgradeImageUrl(cached.gallery[0]);
  };

  window._monarchEnsureAuthenticPortrait = async (charObj) => {
    const cid = Number(charObj?.charId || charObj?.id || 0);
    if (!cid) return "";
    if (isManualArtLocked(cid)) {
      const pickedUrl = userPickedArtMap[String(cid)].url;
      applyChosenPortraitToAllRefs(charObj, pickedUrl);
      return pickedUrl;
    }
    const gallery = await fetchDeepEpicGalleryForChar(charObj, false);
    if (gallery[0] && !isManualArtLocked(cid)) {
      applyChosenPortraitToAllRefs(charObj, gallery[0]);
      return gallery[0];
    }
    return charObj.image || "";
  };

  window._monarchAutoFetchForPull = (cardOrChar) => {
    const cid = Number(cardOrChar?.charId || cardOrChar?.id || 0);
    if (!cid || !navigator.onLine) return;
    if (isManualArtLocked(cid)) return;
    fetchDeepEpicGalleryForChar(cardOrChar, false).then((gallery) => {
      if (gallery[0] && !isManualArtLocked(cid)) applyChosenPortraitToAllRefs(cardOrChar, gallery[0]);
    }).catch(() => {});
  };

  let warmupBusy = false;
  window._monarchWarmupEpicPortraits = async (explicitList = null, opts = {}) => {
    if (warmupBusy || !navigator.onLine) return;
    if (!explicitList && isGameplayBusy()) return;
    warmupBusy = true;
    try {
      const maxTargets = Math.min(24, Number(opts.limit || 16));
      let queue = [];
      if (Array.isArray(explicitList) && explicitList.length) {
        queue = explicitList;
      } else {
        const ownedSorted = [...state.inventory].sort((a, b) => (RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0));
        const topCatalog = Array.from(characterCatalog.values()).filter((c) => ["SP", "UR", "SSR"].includes(c.rarity)).sort((a, b) => (b.favorites || 0) - (a.favorites || 0));
        const seen = new Set();
        [...ownedSorted, ...topCatalog].forEach((c) => {
          const cid = Number(c?.charId || c?.id || 0);
          if (!cid || seen.has(cid) || isManualArtLocked(cid)) return;
          seen.add(cid);
          queue.push(c);
        });
      }
      const targets = queue.slice(0, maxTargets);
      for (let i = 0; i < targets.length; i += 4) {
        if (!navigator.onLine || (!explicitList && isGameplayBusy())) break;
        const batch = targets.slice(i, i + 4);
        await Promise.allSettled(batch.map(async (item) => {
          const cid = Number(item?.charId || item?.id || 0);
          if (!cid || isManualArtLocked(cid)) return;
          const gallery = await fetchDeepEpicGalleryForChar(item, false);
          if (gallery[0] && !isManualArtLocked(cid)) applyChosenPortraitToAllRefs(item, gallery[0]);
        }));
      }
    } catch (_) {} finally { warmupBusy = false; }
  };

  window._monarchSyncEpicBtnLabel = (charObj, btn) => {
    if (!btn) return;
    const cid = String(charObj?.charId || charObj?.id || "");
    const len = Math.min(5, epicArtCache[cid]?.gallery?.length || 0);
    const curUrl = normalizeArtUrlKey(charObj?.image || "");
    const idx = len ? Math.max(0, epicArtCache[cid].gallery.findIndex((u) => normalizeArtUrlKey(u) === curUrl)) : 0;
    btn.textContent = len > 1 ? `${t("btn_epic_art")} (${idx + 1}/${len})` : t("btn_epic_art");
  };

  window._monarchCycleEpicArt = async (charObj, modal, btn) => {
    const cid = Number(charObj?.charId || charObj?.id || 0);
    if (!cid || !btn) return;
    const prevTxt = btn.textContent;
    btn.disabled = true; btn.textContent = t("btn_epic_loading");
    try {
      let gallery = epicArtCache[String(cid)]?.gallery || [];
      if (gallery.length < 2) gallery = await fetchDeepEpicGalleryForChar(charObj, true);
      if (!gallery.length) { showToast("⚠️ No extra art found"); return; }
      const curUrl = normalizeArtUrlKey(charObj.image || "");
      const curIdx = gallery.findIndex((u) => normalizeArtUrlKey(u) === curUrl);
      const nextIdx = (curIdx + 1) % gallery.length;
      const chosenUrl = gallery[nextIdx];
      saveUserPickedArt(cid, chosenUrl, nextIdx);
      applyChosenPortraitToAllRefs(charObj, chosenUrl);
      const imgEl = modal?.querySelector(".dossier-poster, #dossierImg");
      if (imgEl) {
        imgEl.referrerPolicy = "no-referrer";
        imgEl.dataset.origSrc = upgradeImageUrl(chosenUrl);
        imgEl.src = resolveImgForOffline(chosenUrl);
      }
      showToast(`✨ ${charObj.name} (${nextIdx + 1}/${gallery.length})`);
      window._monarchSyncEpicBtnLabel(charObj, btn);
    } catch (_) { btn.textContent = prevTxt; }
    finally { btn.disabled = false; }
  };

  /* =========================================================
     17. التنقل، شاشة البداية، ربط الأحداث، والتشغيل النهائي
  ========================================================= */
  function switchMainTab(targetId) {
    if (targetId !== "viewOnline") {
      stopQuickMatchSearch();
      if (currentRoomRef) leaveCurrentRoom();
    }
    if (targetId !== "viewArena") {
      clearInterval(shuffleTimer); stopPopTimer(); clearInterval(shadowTimerInterval); shadowTimerInterval = null;
    }
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(targetId)?.classList.add("active");
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.target === targetId));
    if (targetId === "viewCards") renderInventory(true);
    if (targetId === "viewCodex") renderCodex();
    if (targetId === "viewShop") renderShop();
    if (targetId === "viewOnline" && typeof window._monarchRefreshOpenRooms === "function") window._monarchRefreshOpenRooms();
  }

  function switchOnlineSubTab(tabName) {
    document.querySelectorAll("[data-online-tab]").forEach((b) => b.classList.toggle("active", b.dataset.onlineTab === tabName));
    document.getElementById("onlineArenaSub")?.classList.toggle("hidden", tabName !== "arena");
    document.getElementById("onlineChallengesSub")?.classList.toggle("hidden", tabName !== "challenges");
    document.getElementById("onlineLeadersSub")?.classList.toggle("hidden", tabName !== "leaders");
    if (tabName === "challenges") renderIncomingChallenges(incomingChallengesCache);
    if (tabName === "leaders") renderLeaderboard(leaderboardPlayersCache);
  }

  function initStartScreenBackground() {
    const bg = document.getElementById("startCollageBg");
    if (!bg) return;
    const all = Array.from(characterCatalog.values());
    if (all.length < 6) return;
    bg.innerHTML = "";
    all.slice(0, 12).forEach((c) => {
      const im = document.createElement("img");
      im.src = resolveImgForOffline(c.image); im.alt = "";
      im.referrerPolicy = "no-referrer";
      bg.appendChild(im);
    });
  }

  let eventsBound = false;
  function bindAllEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const enterGameHandler = () => {
      try { playSfx("click"); } catch (_) {}
      const ss = document.getElementById("startScreen");
      const as = document.getElementById("appShell");
      if (ss) { ss.classList.remove("active"); ss.style.display = "none"; }
      if (as) { as.classList.remove("hidden"); as.style.display = ""; }
      try { updateBgmPlayback(); } catch (_) {}
      try { updateHud(); renderShop(); renderInventory(true); renderCodex(); } catch (_) {}
      try { showQuickOnboardingIfFirstTime(); } catch (_) {}
      if (navigator.onLine) {
        if (characterCatalog.size < 25) ensureRichCatalog().then(() => window._monarchWarmupEpicPortraits?.(null, { limit: 16 }));
        else window._monarchWarmupEpicPortraits?.(null, { limit: 16 });
      }
    };
    document.getElementById("btnStartGame")?.addEventListener("click", enterGameHandler);

    document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => { playSfx("click"); switchMainTab(b.dataset.target); }));

    const openSettingsHandler = () => {
      try { playSfx("click"); } catch (_) {}
      document.getElementById("settingsModal")?.classList.remove("hidden");
      try {
        const nameInp = document.getElementById("inputPlayerName") || document.getElementById("playerNameInput");
        if (nameInp) nameInp.value = state.name;
        const selLang = document.getElementById("selectLang");
        if (selLang) selLang.value = state.lang;
        document.querySelectorAll(".lang-chip").forEach((btn) => btn.classList.toggle("active", btn.dataset.lang === state.lang));
        const bgmCb = document.getElementById("toggleBgm") || document.getElementById("settingBgm");
        if (bgmCb) bgmCb.checked = state.bgmEnabled;
        const sfxCb = document.getElementById("toggleSfx") || document.getElementById("settingSfx");
        if (sfxCb) sfxCb.checked = state.sfxEnabled;
        renderSettingsProPanel();
      } catch (_) {}
    };
    document.querySelectorAll("#btnSettings, #btnOpenSettings").forEach((el) => el.addEventListener("click", openSettingsHandler));

    const closeSettingsHandler = () => document.getElementById("settingsModal")?.classList.add("hidden");
    document.querySelectorAll("#btnCloseSettings, #closeSettings, #settingsModal .modal-close, #settingsModal .close-btn").forEach((el) => el.addEventListener("click", closeSettingsHandler));
    document.getElementById("settingsModal")?.addEventListener("click", (e) => { if (e.target?.id === "settingsModal") closeSettingsHandler(); });

    document.querySelectorAll("#btnSavePlayerName, #btnSaveName").forEach((el) => el.addEventListener("click", () => {
      const inp = document.getElementById("inputPlayerName") || document.getElementById("playerNameInput");
      const nm = inp?.value.trim();
      if (nm) state.name = nm;
      saveState(); updateHud(); showToast(t("msg_saved"));
    }));

    document.getElementById("selectLang")?.addEventListener("change", (e) => { applyLanguage(e.target.value); renderSettingsProPanel(); });
    document.querySelectorAll(".lang-chip").forEach((btn) => btn.addEventListener("click", () => {
      playSfx("click");
      applyLanguage(btn.dataset.lang || "ar");
      renderSettingsProPanel();
    }));

    document.querySelectorAll("#toggleBgm, #settingBgm").forEach((el) => el.addEventListener("change", (e) => {
      state.bgmEnabled = Boolean(e.target.checked); saveState(); updateBgmPlayback();
    }));
    document.querySelectorAll("#toggleSfx, #settingSfx").forEach((el) => el.addEventListener("change", (e) => {
      state.sfxEnabled = Boolean(e.target.checked); saveState();
    }));
    document.querySelectorAll("#btnAudioToggle, #btnAudioQuick").forEach((el) => el.addEventListener("click", () => {
      state.bgmEnabled = !state.bgmEnabled; saveState(); updateBgmPlayback();
    }));

    document.getElementById("hudAvatar")?.addEventListener("click", openProfileModal);
    document.getElementById("hudPlayerName")?.addEventListener("click", openProfileModal);

    const closeCardDossier = () => {
      document.getElementById("cardModal")?.classList.add("hidden");
      document.getElementById("cardDossierModal")?.classList.add("hidden");
    };
    document.querySelectorAll("#btnCloseDossier, #btnCloseCardModal, #closeCardModal, #cardModal .modal-close, #cardModal .close-btn, #cardDossierModal .modal-close").forEach((el) => el.addEventListener("click", closeCardDossier));
    document.getElementById("cardModal")?.addEventListener("click", (e) => { if (e.target?.id === "cardModal") closeCardDossier(); });
    document.getElementById("cardDossierModal")?.addEventListener("click", (e) => { if (e.target?.id === "cardDossierModal") closeCardDossier(); });

    const closeSummonModal = () => document.getElementById("summonModal")?.classList.add("hidden");
    document.querySelectorAll("#btnClaimSummon, #summonModal .modal-close, #summonModal .close-btn").forEach((el) => el.addEventListener("click", closeSummonModal));
    document.getElementById("summonModal")?.addEventListener("click", (e) => { if (e.target?.id === "summonModal") closeSummonModal(); });

    document.querySelectorAll("[data-solo]").forEach((b) => {
      if (b.dataset.solo === "shadow") return;
      b.addEventListener("click", () => {
        playSfx("click");
        document.querySelectorAll("[data-solo]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        document.querySelectorAll(".solo-pane").forEach((p) => p.classList.add("hidden"));
        const m = b.dataset.solo;
        if (m === "shuffle") document.getElementById("soloShufflePane")?.classList.remove("hidden");
        else if (m === "trivia") { document.getElementById("soloTriviaPane")?.classList.remove("hidden"); loadNextTriviaQuestion(); }
        else if (m === "popularity") { document.getElementById("soloPopularityPane")?.classList.remove("hidden"); renderPopularityGame(); }
      });
    });

    document.querySelectorAll("[data-diff]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("[data-diff]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); soloState.difficulty = b.dataset.diff;
    }));
    document.getElementById("btnStartSoloDuel")?.addEventListener("click", startSoloShuffleDuel);

    document.querySelectorAll("[data-tmode]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("[data-tmode]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); triviaState.mode = b.dataset.tmode; loadNextTriviaQuestion();
    }));
    document.getElementById("btnTriviaHint")?.addEventListener("click", useTriviaHint);
    document.getElementById("btnTriviaSkip")?.addEventListener("click", loadNextTriviaQuestion);

    document.querySelectorAll("[data-online-tab]").forEach((b) => b.addEventListener("click", () => { playSfx("click"); switchOnlineSubTab(b.dataset.onlineTab); }));
    document.querySelectorAll(".bet-option").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(".bet-option").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); selectedWagerMode = b.dataset.bet || b.dataset.wager || "safe"; updateOnlineBetControlsUi();
    }));
    document.getElementById("btnCreateRoom")?.addEventListener("click", createOnlineRoom);
    document.getElementById("btnJoinRoom")?.addEventListener("click", () => joinOnlineRoom(document.getElementById("inputRoomCode")?.value));
    document.getElementById("btnLeaveRoom")?.addEventListener("click", leaveCurrentRoom);

    const agreeStakeHandler = async () => {
      if (!db || !currentRoomCode || !currentRole) return;
      await db.ref(`rooms/${currentRoomCode}/${currentRole}/agreed`).set(true);
      const snap = await db.ref(`rooms/${currentRoomCode}`).get();
      const r = snap.val();
      if (r?.p1?.agreed && r?.p2?.agreed) await db.ref(`rooms/${currentRoomCode}/phase`).set("memorize");
    };
    document.querySelectorAll("#btnAgreeStake, #btnAcceptStake").forEach((el) => el.addEventListener("click", agreeStakeHandler));
    document.querySelectorAll("#btnDeclineStake, #btnCancelStake").forEach((el) => el.addEventListener("click", leaveCurrentRoom));

    document.getElementById("invSearchInput")?.addEventListener("input", (e) => { invSearchQuery = e.target.value; renderInventory(true); });
    document.querySelectorAll("#invRarityFilters .r-chip, [data-inv-filter]").forEach((b) => {
      if (b.id === "chipInvFav") return;
      b.addEventListener("click", () => {
        document.querySelectorAll("#invRarityFilters .r-chip, [data-inv-filter]").forEach((x) => { if (x.id !== "chipInvFav") x.classList.remove("active"); });
        b.classList.add("active");
        invFilterRarity = b.dataset.r || b.dataset.invFilter || "ALL";
        renderInventory(true);
      });
    });
    document.querySelectorAll("#invLoadMoreBox button, #btnLoadMoreInv").forEach((el) => el.addEventListener("click", () => {
      invRenderLimit += 30;
      renderInventory(false);
    }));

    document.getElementById("codexSearchInput")?.addEventListener("input", (e) => { codexSearch = e.target.value; codexRenderLimit = 48; renderCodex(); });
    document.querySelectorAll("#codexRarityFilters .r-chip, [data-codex-filter]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("#codexRarityFilters .r-chip, [data-codex-filter]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      codexFilter = b.dataset.cr || b.dataset.codexFilter || "ALL";
      codexRenderLimit = 48;
      renderCodex();
    }));
    document.getElementById("btnLoadMoreRare")?.addEventListener("click", () => runWorldLegendsHunt(true));
  }

  function safeRun(fn) {
    try { fn(); } catch (_) {}
  }

  function bootMonarchApp() {
    if (typeof document === "undefined") return;
    safeRun(loadCaches);
    safeRun(() => bindAllEvents());
    safeRun(() => injectShadowModeUi());
    safeRun(() => injectQuickMatchUi());
    safeRun(() => injectRoyalHubFab());
    safeRun(() => ensureTierSFilterChips());
    safeRun(() => applyLanguage(state.lang || "ar"));
    safeRun(() => initStartScreenBackground());
    safeRun(() => updateHud());
    safeRun(() => renderShop());
    safeRun(() => renderInventory(true));
    safeRun(() => renderCodex());
    safeRun(() => initFirebaseListeners());

    if (navigator.onLine) {
      setTimeout(() => {
        ensureRichCatalog().then(() => {
          ensureZenoFromDragonBallSuper();
          if (shouldAutoRecoverRaresOnBoot(state.inventory, state.uid)) recoverOwnedLimitedCardsFromServer();
          setTimeout(() => window._monarchWarmupEpicPortraits?.(null, { limit: 10 }), 1200);
        });
      }, 450);
    }
  }
  if (typeof globalThis !== "undefined") globalThis.__monarchBootApp = bootMonarchApp;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootMonarchApp);
    else bootMonarchApp();
  }
})();

/* مساعد إجبار الدخول عند انقطاع الإنترنت */
window.forceOfflineEnterApp = function () {
  var ss = document.getElementById("startScreen");
  var as = document.getElementById("appShell");
  if (ss) {
    ss.classList.remove("active");
    ss.style.display = "none";
  }
  if (as) {
    as.classList.remove("hidden");
    as.style.display = "block";
  }
  var toast = document.getElementById("toastBanner");
  if (toast) toast.classList.remove("show");
};
