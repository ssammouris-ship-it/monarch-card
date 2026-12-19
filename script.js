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
  let isRtDbConnected = false;
  let rtDbConnectionInitialized = false;
  let rtDbUiReady = false;
  const getServerNow = () => Date.now() + serverTimeOffset;
  const getServerTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || getServerNow());

  function isRealOnline() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
    if (typeof db !== "undefined" && db) return Boolean(isRtDbConnected);
    return true;
  }

  async function verifyLiveInternetNow() {
    if (!isRealOnline()) return false;
    if (typeof fetch !== "function") return isRealOnline();
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 2400) : null;
    try {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: '{"query":"{__typename}"}',
        cache: "no-store",
        signal: ctrl?.signal
      });
      return Boolean(res && res.status > 0);
    } catch (_) {
      return Boolean(typeof db !== "undefined" && db && isRtDbConnected);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  if (db) {
    db.ref(".info/serverTimeOffset").on("value", (s) => {
      serverTimeOffset = Number(s.val() || 0);
    });
    db.ref(".info/connected").on("value", (s) => {
      rtDbConnectionInitialized = true;
      isRtDbConnected = Boolean(s.val());
      if (rtDbUiReady) {
        if (typeof updateHud === "function") updateHud();
        if (document.getElementById("shopPacksGrid") && typeof renderShop === "function") renderShop();
      }
    });
  }

  /* =========================================================
     2. تنسيقات الواجهة الموحّدة (فائقة الخفة بدون التغبيش الثقيل)
  ========================================================= */
  (function injectUnifiedLiteStyles() {
    if (document.getElementById("monarchUnifiedCss")) return;
    const st = document.createElement("style");
    st.id = "monarchUnifiedCss";
    st.textContent = `
      * { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
      .panel-card { overflow: hidden; max-width: 100%; }
      .inv-card, .codex-card, .pack-card, .mythic-pack-card { contain: layout style; }

      /* خلفية خفيفة ثابتة أثناء التحميل بدون استهلاك معالج الهاتف بحركة لا نهائية */
      @keyframes mShimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      .inv-card img, .codex-card-img, .pop-card img, #triviaMediaBox img, .shadow-img, .mpro-img {
        background-color: #0f172a;
      }
      .inv-card img, .codex-card-img, .dossier-poster, .pop-card img,
      #triviaMediaBox img, .duel-card-inner img, #summonCardStage img,
      .mpro-img, .album-char-thumb img {
        object-fit: cover !important;
        object-position: center 18% !important;
      }
      .epic-gallery-strip {
        display: grid !important; grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
        gap: 7px !important; margin-top: 10px !important; padding: 6px !important;
        width: 100% !important; max-height: 220px !important; overflow-y: auto !important;
        align-content: start !important; box-sizing: border-box !important;
        background: rgba(15, 23, 42, 0.72) !important;
        border: 1px solid rgba(148, 163, 184, 0.16) !important;
        border-radius: 12px !important;
      }
      .epic-thumb-btn {
        position: relative !important; padding: 0 !important; margin: 0 !important;
        width: 100% !important; height: auto !important; min-width: 0 !important;
        aspect-ratio: 3 / 4 !important; border-radius: 9px !important; overflow: hidden !important;
        background: #0f172a !important; border: 2px solid #334155 !important;
        cursor: pointer !important; display: block !important;
        transition: border-color 0.16s ease, transform 0.14s ease, box-shadow 0.16s ease !important;
      }
      .epic-thumb-btn.active {
        border-color: #f59e0b !important; box-shadow: 0 0 10px rgba(245,158,11,0.5) !important;
        transform: translateY(-2px) !important;
      }
      .epic-thumb-btn img {
        width: 100% !important; height: 100% !important; object-fit: cover !important;
        object-position: center 16% !important; display: block !important;
      }
      .epic-thumb-num {
        position: absolute !important; bottom: 3px !important; inset-inline-end: 3px !important;
        padding: 1px 5px !important; border-radius: 5px !important; background: rgba(2,6,23,0.88) !important;
        color: #fde047 !important; font-size: 0.62rem !important; font-weight: 900 !important; line-height: 1.25 !important;
        pointer-events: none !important;
      }
      .epic-thumb-num.orig-tag {
        color: #7dd3fc !important;
      }

      /* لوحة الـ 6 بطاقات */
      .cards-board-6 { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; overflow: hidden; padding: 2px; }
      .duel-slot { width: 100% !important; min-width: 0 !important; max-width: 100% !important; aspect-ratio: 3 / 4.1 !important; will-change: transform; position: relative; z-index: 1; }
      .duel-slot.moving-card { z-index: 10; filter: drop-shadow(0 0 8px rgba(245,197,66,0.5)); }
      .duel-card-inner { width: 100% !important; height: 100% !important; }

      /* تحدي الشعبية */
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

      /* ألغاز + تخمين الظل */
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
        color: #f8fafc; font-size: 0.78rem; font-weight: 800;
        box-shadow: 0 10px 26px rgba(0,0,0,0.55);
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

      /* الحزم الخرافية وكشفها الاحترافي الخفيف */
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

      /* أدوات المركز الملكي، الفرز، عدّاد الضمان، والرتب */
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
      .inv-tools-bar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin: 8px 0; }
      .inv-sort-select { flex: 1; min-width: 135px; padding: 7px 10px; border-radius: 10px; background: #0f172a; border: 1px solid rgba(148,163,184,0.35); color: #f8fafc; font-size: 0.78rem; font-weight: 700; }
      .inv-recycle-btn { padding: 7px 11px; border-radius: 10px; border: 1px solid rgba(56,189,248,0.45); background: rgba(56,189,248,0.14); color: #7dd3fc; font-size: 0.76rem; font-weight: 800; cursor: pointer; white-space: nowrap; }
      .copy-count-badge { position: absolute; bottom: 26px; inset-inline-end: 6px; padding: 2px 6px; border-radius: 999px; background: rgba(2,6,23,0.85); border: 1px solid rgba(251,191,36,0.55); color: #fde047; font-size: 0.66rem; font-weight: 900; }
      .pity-shop-box { grid-column: 1 / -1; background: linear-gradient(145deg, #0f172a, #172554); border: 1px solid rgba(56,189,248,0.38); border-radius: 14px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px; }
      .hud-avatar-mini { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; border: 1.5px solid #f59e0b; vertical-align: middle; margin-inline-end: 4px; }
      .hud-rank-badge { font-size: 0.72rem; margin-inline-end: 3px; }

      /* تحسينات التباعد، اتجاه النصوص، المتجر، وإشعارات السحب + الشريط العلوي */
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
        display: flex; align-items: center; gap: 10px;
        animation: epicPopIn 0.28s ease-out;
      }
      #monarchLivePushBanner .mpush-thumb { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; object-position: top center; border: 1.5px solid #f59e0b; flex-shrink: 0; }
      #monarchLivePushBanner .mpush-meta { flex: 1; min-width: 0; }
      #monarchLivePushBanner .mpush-title { font-size: 0.78rem; font-weight: 900; color: #fde047; margin-bottom: 2px; }
      #monarchLivePushBanner .mpush-body { font-size: 0.74rem; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #monarchLivePushBanner .mpush-act { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .hud-avatar-only { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; object-position: top center; border: 2px solid #f59e0b; display: block; flex-shrink: 0; box-shadow: 0 0 8px rgba(245,158,11,0.35); }
      .hud-avatar-fallback { width: 32px; height: 32px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #1e293b; border: 2px solid #f59e0b; color: #fde047; font-size: 0.95rem; flex-shrink: 0; }
      .inv-card-name, .codex-card-body h4, .codex-card-body .anime-sub, .card-bottom-label, .album-title-ltr {
        direction: ltr; unicode-bidi: isolate;
      }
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
      .monarch-hud-fixed .monarch-hud-actions {
        display: flex !important; align-items: center !important; gap: 4px !important;
        flex-shrink: 0 !important;
      }
      .monarch-hud-fixed #btnSettings,
      .monarch-hud-fixed #btnAudioToggle {
        flex-shrink: 0 !important; position: relative !important; z-index: 4 !important;
      }
      .monarch-hud-fixed #btnProfileHud {
        flex-shrink: 0 !important; display: inline-flex !important; align-items: center !important; gap: 4px !important;
        padding: 3px 7px 3px 3px !important; border-radius: 999px !important;
      }
      .monarch-hud-fixed #hudPlayerName {
        display: inline-flex !important; align-items: center !important; justify-content: center !important;
        flex-shrink: 0 !important; width: auto !important; max-width: none !important; overflow: visible !important;
      }
      @media (max-width: 440px) {
        .monarch-hud-fixed { gap: 3px !important; padding: 5px 6px !important; }
        .monarch-hud-fixed > * { font-size: 0.72rem !important; min-width: 0; }
        .monarch-hud-fixed .monarch-hud-stats > * { padding: 3px 6px !important; font-size: 0.71rem !important; white-space: nowrap !important; }
        .hud-avatar-only, .hud-avatar-fallback { width: 28px; height: 28px; }
        .monarch-hud-fixed #btnSettings,
        .monarch-hud-fixed #btnAudioToggle { min-width: 30px !important; min-height: 30px !important; padding: 4px 6px !important; }
      }
      @media (max-width: 345px) {
        .monarch-hud-fixed { flex-wrap: wrap !important; }
      }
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
     3. القواعد، الحزم، الرتب، والتصنيف الصارم الموحد للأساطير
  ========================================================= */
  const RANK_POWER = { N: 1, C: 2, R: 3, SR: 4, SSR: 5, UR: 6, SP: 7 };
  const RARITY_COLORS = {
    SP: "#ec4899", UR: "#ef4444", SSR: "#f59e0b",
    SR: "#a855f7", R: "#3b82f6", C: "#22c55e", N: "#94a3b8"
  };
  const LIMITED_CAPS = { SP: 1, UR: 3, SSR: 10 };
  const REFUSE_PENALTY = { SP: 1000, UR: 500, SSR: 100 };
  const INACTIVITY_DAYS = { SP: 7, UR: 14, SSR: 30 };
  const DAY_MS = 24 * 60 * 60 * 1000;
  const DUP_GOLD_REWARD = { N: 30, C: 60, R: 130, SR: 280, SSR: 700, UR: 1500, SP: 3000 };
  const RECYCLE_DUST_VALUE = { N: 5, C: 10, R: 22, SR: 50 };
  const PITY_THRESHOLD = 30;

  const TROPHY_RANKS = [
    { id: "bronze_3", tier: "bronze", min: 0, icon: "🥉", rewardGems: 0 },
    { id: "bronze_2", tier: "bronze", min: 120, icon: "🥉", rewardGems: 15 },
    { id: "bronze_1", tier: "bronze", min: 280, icon: "🥉", rewardGems: 25 },
    { id: "silver_3", tier: "silver", min: 500, icon: "🥈", rewardGems: 40 },
    { id: "silver_2", tier: "silver", min: 800, icon: "🥈", rewardGems: 55 },
    { id: "silver_1", tier: "silver", min: 1200, icon: "🥈", rewardGems: 75 },
    { id: "gold_3", tier: "gold", min: 1700, icon: "🥇", rewardGems: 100 },
    { id: "gold_2", tier: "gold", min: 2300, icon: "🥇", rewardGems: 130 },
    { id: "gold_1", tier: "gold", min: 3000, icon: "🥇", rewardGems: 170 },
    { id: "platinum_3", tier: "platinum", min: 3900, icon: "💠", rewardGems: 220 },
    { id: "platinum_2", tier: "platinum", min: 4900, icon: "💠", rewardGems: 280 },
    { id: "platinum_1", tier: "platinum", min: 6100, icon: "💠", rewardGems: 350 },
    { id: "diamond_3", tier: "diamond", min: 7500, icon: "💎", rewardGems: 430 },
    { id: "diamond_2", tier: "diamond", min: 9200, icon: "💎", rewardGems: 520 },
    { id: "diamond_1", tier: "diamond", min: 11200, icon: "💎", rewardGems: 650 },
    { id: "monarch_3", tier: "monarch", min: 13500, icon: "👑", rewardGems: 800 },
    { id: "monarch_2", tier: "monarch", min: 16500, icon: "👑", rewardGems: 1000 },
    { id: "monarch_1", tier: "monarch", min: 20000, icon: "👑", rewardGems: 1500 }
  ];

  const SHOP_PACKS = [
    { id: "pack_N", rarity: "N", gold: 60, gem: 0, rates: { N: 74, C: 21, R: 5 } },
    { id: "pack_C", rarity: "C", gold: 120, gem: 0, rates: { N: 16, C: 62, R: 19, SR: 3 } },
    { id: "pack_R", rarity: "R", gold: 250, gem: 0, rates: { C: 18, R: 62, SR: 19.9, SSR: 0.1 } },
    { id: "pack_SR", rarity: "SR", gold: 500, gem: 3, rates: { R: 22, SR: 77.75, SSR: 0.25 } },
    { id: "pack_SSR", rarity: "SSR", gold: 950, gem: 7, rates: { R: 10, SR: 89.7, SSR: 0.2, UR: 0.1 } },
    { id: "pack_UR", rarity: "UR", gold: 0, gem: 14, rates: { SR: 99.71, SSR: 0.15, UR: 0.14 } },
    { id: "pack_SP", rarity: "SP", gold: 0, gem: 25, rates: { SR: 99.6, SSR: 0.15, UR: 0.15, SP: 0.1 } }
  ];

  const MYTHIC_PACKS = [
    { id: "mythic_ssr", rarity: "SSR", cls: "pack-ssr", gems: 1000, goldReward: 15000 },
    { id: "mythic_ur", rarity: "UR", cls: "pack-ur", gems: 2500, goldReward: 50000 },
    { id: "mythic_sp", rarity: "SP", cls: "pack-sp", gems: 5000, goldReward: 100000 }
  ];

  // قائمة VIP الموحدة والصارمة (تدمج VIP_RULES + EXTRA_LEGENDS + Gokuu Son بدون أي تعارض)
const STRICT_LEGENDS_RULES = [
  // ==================== SP (الأقوى مطلقاً في عالمهم وعالم الأنمي) ====================
  { names: ["zeno", "zen-oh", "whis", "beerus", "son goku", "goku son", "gokuu son", "goku"], anime: /dragon ball/i, rarity: "SP" },
  { names: ["monkey d. luffy", "luffy monkey", "gol d. roger", "edward newgate", "newgate edward", "whitebeard", "shanks", "kaido", "kaidou"], anime: /one piece/i, rarity: "SP" },
  { names: ["madara uchiha", "uchiha madara", "hashirama senju", "senju hashirama", "kaguya otsutsuki", "kaguya ootsutsuki", "naruto uzumaki", "uzumaki naruto"], anime: /naruto|boruto/i, rarity: "SP" },
  { names: ["yhwach", "sosuke aizen", "sousuke aizen", "aizen sousuke", "ichigo kurosaki", "kurosaki ichigo", "genryuusai shigekuni yamamoto", "shigekuni yamamoto-genryuusai"], anime: /bleach/i, rarity: "SP" },
  { names: ["ryomen sukuna", "sukuna", "satoru gojo", "satoru gojou", "gojou satoru"], anime: /jujutsu/i, rarity: "SP" },
  { names: ["meruem", "isaac netero", "netero isaac"], anime: /hunter/i, rarity: "SP" },
  { names: ["yoriichi tsugikuni", "tsugikuni yoriichi", "muzan kibutsuji", "kibutsuji muzan"], anime: /kimetsu|demon slayer/i, rarity: "SP" },
  { names: ["saitama"], anime: /one punch/i, rarity: "SP" },
  { names: ["rimuru tempest", "tempest rimuru"], anime: /slime/i, rarity: "SP" },
  { names: ["sung jin-woo", "jin-woo sung", "jin-u seong", "jinwoo sung"], anime: /solo leveling|ore dake/i, rarity: "SP" },
  { names: ["all might", "toshinori yagi", "all for one"], anime: /hero academia|boku no hero/i, rarity: "SP" },
  { names: ["julius novachrono", "lucius zogratis"], anime: /black clover/i, rarity: "SP" },
  { names: ["father"], anime: /fullmetal|hagane/i, rarity: "SP" },
  { names: ["giorno giovanna", "dio brando"], anime: /jojo/i, rarity: "SP" },
  { names: ["guts", "griffith"], anime: /berserk/i, rarity: "SP" },
  { names: ["gilgamesh"], anime: /fate/i, rarity: "SP" },
  { names: ["ainz ooal gown", "momonga"], anime: /overlord/i, rarity: "SP" },
  { names: ["reinhard van astrea"], anime: /re:zero|rezero/i, rarity: "SP" },
  { names: ["shigeo kageyama", "mob"], anime: /mob psycho/i, rarity: "SP" },
  { names: ["simon"], anime: /gurren lagann/i, rarity: "SP" },
  { names: ["alucard"], anime: /hellsing/i, rarity: "SP" },
  { names: ["sinbad"], anime: /magi/i, rarity: "SP" },
  { names: ["anos voldigoad"], anime: /maou gakuin|demon king/i, rarity: "SP" },
  { names: ["mori jin", "jin mori"], anime: /god of high/i, rarity: "SP" },
  { names: ["escanor", "meliodas"], anime: /nanatsu|seven deadly/i, rarity: "SP" },
  { names: ["yuujirou hanma", "yujiro hanma"], anime: /baki/i, rarity: "SP" },
  { names: ["adam", "zeus"], anime: /shuumatsu|ragnarok|walk/i, rarity: "SP" },
  { names: ["musashi miyamoto", "miyamoto musashi"], anime: /vagabond/i, rarity: "SP" },
  { names: ["wang qi", "ouki", "ou ki"], anime: /kingdom/i, rarity: "SP" },
  { names: ["orsted"], anime: /mushoku/i, rarity: "SP" },

  // ==================== UR (الثاني والثالث من حيث القوة + نخبة القتال الذهني) ====================
  { names: ["vegeta", "broly", "jiren", "goku black", "gokuu black", "vegito", "gogeta"], anime: /dragon ball/i, rarity: "UR" },
  { names: ["marshall d. teach", "blackbeard", "dracule mihawk", "mihawk dracule", "monkey d. garp", "garp monkey", "sakazuki", "akainu", "charlotte linlin", "big mom"], anime: /one piece/i, rarity: "UR" },
  { names: ["sasuke uchiha", "uchiha sasuke", "minato namikaze", "namikaze minato", "obito uchiha", "uchiha obito", "isshiki otsutsuki", "isshiki ootsutsuki"], anime: /naruto|boruto/i, rarity: "UR" },
  { names: ["kenpachi zaraki", "zaraki kenpachi", "kisuke urahara", "urahara kisuke", "shunsui kyouraku", "kyouraku shunsui", "ichibei hyousube"], anime: /bleach/i, rarity: "UR" },
  { names: ["yuuta okkotsu", "yuta okkotsu", "okkotsu yuuta", "kenjaku", "toji fushiguro", "touji fushiguro", "fushiguro touji"], anime: /jujutsu/i, rarity: "UR" },
  { names: ["hisoka morow", "hisoka", "chrollo lucilfer", "ging freecss", "zeno zoldyck", "silva zoldyck"], anime: /hunter/i, rarity: "UR" },
  { names: ["kokushibo", "kokushibou", "gyomei himejima", "himejima gyoumei", "douma", "doma"], anime: /kimetsu|demon slayer/i, rarity: "UR" },
  { names: ["mikasa ackerman", "zeke yeager", "zeke jaeger", "kenny ackerman"], anime: /shingeki|titan/i, rarity: "UR" },
  { names: ["garou", "boros", "blast", "tatsumaki"], anime: /one punch/i, rarity: "UR" },
  { names: ["milim nava", "guy crimson", "veldora tempest", "diablo"], anime: /slime/i, rarity: "UR" },
  { names: ["ashborn", "antares", "thomas andre", "igris", "beru"], anime: /solo leveling|ore dake/i, rarity: "UR" },
  { names: ["tomura shigaraki", "shigaraki tomura", "izuku midoriya", "midoriya izuku"], anime: /hero academia|boku no hero/i, rarity: "UR" },
  { names: ["yami sukehiro", "sukehiro yami", "asta", "mereoleona vermillion"], anime: /black clover/i, rarity: "UR" },
  { names: ["king bradley", "wrath", "roy mustang", "edward elric"], anime: /fullmetal|hagane/i, rarity: "UR" },
  { names: ["jotaro kujo", "joutarou kuujou", "johnny joestar", "funny valentine", "enrico pucci"], anime: /jojo/i, rarity: "UR" },
  { names: ["skull knight", "zodd", "nosferatu zodd"], anime: /berserk/i, rarity: "UR" },
  { names: ["thors snorresson", "thorfinn", "thorfinn karlsefni", "thorkell"], anime: /vinland/i, rarity: "UR" },
  { names: ["li mu", "riboku", "xin li", "li xin", "shin"], anime: /kingdom/i, rarity: "UR" },
  { names: ["saber", "artoria pendragon", "archer", "emiya", "enkidu"], anime: /fate/i, rarity: "UR" },
  { names: ["shalltear bloodfallen", "demiurge", "sebas tian"], anime: /overlord/i, rarity: "UR" },
  { names: ["makima", "denji", "chainsaw man"], anime: /chainsaw/i, rarity: "UR" },
  { names: ["frieren", "himmel", "serie"], anime: /frieren|sousou/i, rarity: "UR" },
  { names: ["ken kaneki", "kaneki ken", "kishou arima", "arima kishou"], anime: /tokyo ghoul/i, rarity: "UR" },
  { names: ["esdeath", "akame"], anime: /akame ga kill/i, rarity: "UR" },
  { names: ["ban", "king", "merlin"], anime: /nanatsu|seven deadly/i, rarity: "UR" },
  { names: ["baki hanma", "hanma baki", "pickle", "musashi miyamoto"], anime: /baki/i, rarity: "UR" },
  { names: ["sesshoumaru", "sesshomaru", "inuyasha"], anime: /inuyasha/i, rarity: "UR" },
  { names: ["yusuke urameshi", "yuusuke urameshi", "hiei", "raizen"], anime: /yu yu|yuu yuu/i, rarity: "UR" },
  { names: ["gintoki sakata", "sakata gintoki", "utsuro", "kamui"], anime: /gintama/i, rarity: "UR" },
  { names: ["chuuya nakahara", "nakahara chuuya", "osamu dazai", "dazai osamu", "fyodor dostoyevsky"], anime: /bungo|bungou/i, rarity: "UR" },
  { names: ["kafka hibino", "hibino kafka", "mina ashiro"], anime: /kaiju|kaijuu/i, rarity: "UR" },
  { names: ["tarou sakamoto", "taro sakamoto", "takamura"], anime: /sakamoto/i, rarity: "UR" },
  { names: ["alucard"], anime: /castlevania/i, rarity: "UR" },
  { names: ["kusuo saiki", "saiki kusuo"], anime: /saiki/i, rarity: "UR" },
  { names: ["thor", "poseidon", "buddha", "shiva", "hades"], anime: /shuumatsu|ragnarok|walk/i, rarity: "UR" },
  // استثناءات القتال الذهني والتنافس القتالي (UR)
  { names: ["lelouch lamperouge", "lelouch vi britannia", "suzaku kururugi"], anime: /code geass/i, rarity: "UR" },
  { names: ["light yagami", "yagami light", "l lawliet", "lawliet l"], anime: /death note/i, rarity: "UR" },
  { names: ["johan liebert", "liebert johan"], anime: /monster/i, rarity: "UR" },
  { names: ["kiyotaka ayanokouji", "ayanokouji kiyotaka", "kiyotaka ayanokoji"], anime: /classroom of the elite|youkoso jitsuryoku/i, rarity: "UR" },
  { names: ["senkuu ishigami", "senku ishigami", "ishigami senkuu"], anime: /dr\.?\s*stone/i, rarity: "UR" },
  { names: ["yuuichi katagiri", "yuichi katagiri", "katagiri yuuichi"], anime: /tomodachi game/i, rarity: "UR" },
  { names: ["rin itoshi", "itoshi rin", "sae itoshi", "itoshi sae", "michael kaiser", "noel noa"], anime: /blue lock/i, rarity: "UR" },
  { names: ["mamoru takamura", "takamura mamoru"], anime: /hajime no ippo/i, rarity: "UR" },

  // ==================== SSR (من الرابع إلى العاشر من حيث القوة) ====================
  { names: ["son gohan", "gohan son", "piccolo", "frieza", "freeza", "cell", "majin buu", "trunks", "future trunks", "hit", "android 17", "no. 17"], anime: /dragon ball/i, rarity: "SSR" },
  { names: ["roronoa zoro", "zoro roronoa", "sanji", "vinsmoke sanji", "trafalgar law", "trafalgar d. water law", "eustass kid", "silvers rayleigh", "katakuri charlotte", "charlotte katakuri", "yamato", "kuzan", "aokiji", "borsalino", "kizaru", "sabo", "marco", "portgas d. ace", "ace portgas", "boa hancock", "jinbe", "king", "ben beckman"], anime: /one piece/i, rarity: "SSR" },
  { names: ["itachi uchiha", "uchiha itachi", "nagato", "pain", "kakashi hatake", "hatake kakashi", "might guy", "maito gai", "jiraiya", "tobirama senju", "hiruzen sarutobi", "orochimaru", "tsunade", "tsunade senju", "gaara", "killer b", "kisame hoshigaki", "shisui uchiha", "kabuto yakushi"], anime: /naruto|boruto/i, rarity: "SSR" },
  { names: ["ulquiorra cifer", "byakuya kuchiki", "kuchiki byakuya", "toshiro hitsugaya", "toushirou hitsugaya", "gin ichimaru", "ichimaru gin", "grimmjow jaegerjaquez", "coyote starrk", "yoruichi shihouin", "retsu unohana", "shinji hirako", "hirako shinji", "renji abarai", "abarai renji", "rukia kuchiki", "uryuu ishida", "jugram haschwalth"], anime: /bleach/i, rarity: "SSR" },
  { names: ["suguru geto", "suguru getou", "getou suguru", "yuki tsukumo", "hajime kashimo", "yuuji itadori", "yuji itadori", "itadori yuuji", "maki zenin", "megumi fushiguro", "fushiguro megumi", "mahito", "jougo", "jogo", "choso", "chousou", "kinji hakari", "kento nanami", "aoi todo", "aoi toudou"], anime: /jujutsu/i, rarity: "SSR" },
  { names: ["killua zoldyck", "zoldyck killua", "gon freecss", "kurapika", "neferpitou", "illumi zoldyck", "feitan portor", "feitan", "kite", "biscuit krueger", "shaiapouf", "menthuthuyoupi", "razor", "uvogin", "morel mackernasey"], anime: /hunter/i, rarity: "SSR" },
  { names: ["akaza", "tanjirou kamado", "tanjiro kamado", "sanemi shinazugawa", "giyuu tomioka", "kyojuro rengoku", "kyoujurou rengoku", "muichiro tokito", "muichirou tokitou", "obanai iguro", "tengen uzui", "zenitsu agatsuma", "inosuke hashibira", "mitsuri kanroji", "shinobu kochou", "shinobu kocho", "nezuko kamado"], anime: /kimetsu|demon slayer/i, rarity: "SSR" },
  { names: ["reiner braun", "annie leonhart", "erwin smith", "armin arlert", "bertholdt hoover", "porco galliard", "hange zoe", "hanji zoe"], anime: /shingeki|titan/i, rarity: "SSR" },
  { names: ["bang", "silver fang", "flashy flash", "atomic samurai", "genos", "metal bat", "onsoku no sonic", "speed-o'-sound sonic", "watchman dog", "darkshine", "king"], anime: /one punch/i, rarity: "SSR" },
  { names: ["benimaru", "shion", "zegion", "ranga", "souei", "hinata sakaguchi", "leon cromwell", "luminous valentine", "carrion"], anime: /slime/i, rarity: "SSR" },
  { names: ["cha hae-in", "hae-in cha", "go gun-hee", "liu zhigang", "hwang dongsoo"], anime: /solo leveling|ore dake/i, rarity: "SSR" },
  { names: ["katsuki bakugou", "bakugou katsuki", "enji todoroki", "todoroki enji", "endeavor", "shouto todoroki", "shoto todoroki", "keigo takami", "hawks", "dabi", "rumi usagiyama", "mirko", "shouta aizawa", "mirio togata", "twice", "himiko toga", "fumikage tokoyami"], anime: /hero academia|boku no hero/i, rarity: "SSR" },
  { names: ["yuno", "yuno grinberryall", "nozel silva", "fuegoleon vermillion", "licht", "nacht faust", "noelle silva", "dante zogratis", "zenon zogratis", "vanica zogratis", "william vangeance", "zora ideale"], anime: /black clover/i, rarity: "SSR" },
  { names: ["scar", "alphonse elric", "greed", "ling yao", "pride", "envy", "lust", "olivier mira armstrong", "alex louis armstrong", "izumi curtis", "riza hawkeye"], anime: /fullmetal|hagane/i, rarity: "SSR" },
  { names: ["josuke higashikata", "jousuke higashikata", "joseph joestar", "yoshikage kira", "diavolo", "jean pierre polnareff", "bruno bucciarati", "jolyne cujoh", "gyro zeppeli", "noriaki kakyoin", "jonathan joestar", "kars", "leone abbacchio"], anime: /jojo/i, rarity: "SSR" },
  { names: ["askeladd", "bjorn", "canute"], anime: /vinland/i, rarity: "SSR" },
  { names: ["qiang lei", "kyoukai", "huan yi", "kanki", "wang jian", "ousen", "yang duanhe", "youtanwa", "meng wu", "moubu"], anime: /kingdom/i, rarity: "SSR" },
  { names: ["cu chulainn", "cú chulainn", "lancer", "karna", "heracles", "berserker", "iskandar", "jeanne d'arc", "mordred", "medusa"], anime: /fate/i, rarity: "SSR" },
  { names: ["albedo", "cocytus", "aura bella fiora", "mare bello fiore", "pandora's actor", "narberal gamma"], anime: /overlord/i, rarity: "SSR" },
  { names: ["aki hayakawa", "power", "kishibe", "reze", "quanxi", "katana man"], anime: /chainsaw/i, rarity: "SSR" },
  { names: ["fern", "stark", "eisen", "flamme", "aura", "macht"], anime: /frieren|sousou/i, rarity: "SSR" },
  { names: ["touka kirishima", "ayato kirishima", "juuzou suzuya", "eto yoshimura", "koutarou amon", "shuu tsukiyama", "renji yomo"], anime: /tokyo ghoul/i, rarity: "SSR" },
  { names: ["tatsumi", "leone", "bulat", "lubbock", "mine", "najenda", "kurome", "wave"], anime: /akame ga kill/i, rarity: "SSR" },
  { names: ["gowther", "diane", "zeldris", "estarossa", "mael", "arthur pendragon"], anime: /nanatsu|seven deadly/i, rarity: "SSR" },
  { names: ["jack hanma", "kaoru hanayama", "doppo orochi", "retsu kaiou", "biscuit oliva", "goki shibukawa"], anime: /baki/i, rarity: "SSR" },
  { names: ["kurama", "kazuma kuwabara", "toguro", "sensui", "genkai"], anime: /yu yu|yuu yuu/i, rarity: "SSR" },
  { names: ["naraku", "kikyou", "kagome higurashi", "miroku", "sango"], anime: /inuyasha/i, rarity: "SSR" },
  { names: ["shinsuke takasugi", "kotarou katsura", "toushirou hijikata", "sougo okita", "kagura", "umibouzu"], anime: /gintama/i, rarity: "SSR" },
  { names: ["ryuunosuke akutagawa", "atsushi nakajima", "yukichi fukuzawa", "ougei mori", "ranpo edogawa", "kyouka izumi", "akiko yosano"], anime: /bungo|bungou/i, rarity: "SSR" },
  { names: ["aladdin", "alibaba saluja", "morgiana", "hakuryuu ren", "judar", "kouen ren"], anime: /magi/i, rarity: "SSR" },
  { names: ["rudeus greyrat", "ruijerd superdia", "eris boreas greyrat", "ghislaine dedoldia", "roxy migurdia"], anime: /mushoku/i, rarity: "SSR" },
  { names: ["soushirou hoshina", "hoshina soushirou", "kikoru shinomiya", "gen narumi", "reno ichikawa"], anime: /kaiju|kaijuu/i, rarity: "SSR" },
  { names: ["yoichi nagumo", "nagumo yoichi", "shin asakura", "shishiba", "osaragi", "kei uzuki"], anime: /sakamoto/i, rarity: "SSR" },
  { names: ["manjirou sano", "mikey", "ken ryuguji", "draken", "izana kurokawa", "baji keisuke"], anime: /tokyo revengers/i, rarity: "SSR" },
  { names: ["sebastian michaelis", "undertaker", "grell sutcliff"], anime: /kuroshitsuji|black butler/i, rarity: "SSR" },
  { names: ["koro-sensei", "karma akabane", "nagisa shiota"], anime: /assassination|ansatsu/i, rarity: "SSR" },
  { names: ["shinei nouzen"], anime: /86/i, rarity: "SSR" },
  { names: ["sasaki kojirou", "jack the ripper", "lu bu", "qin shi huang", "nikola tesla", "beelzebub"], anime: /shuumatsu|ragnarok|walk/i, rarity: "SSR" },
  { names: ["yami yuugi", "yami yugi", "seto kaiba"], anime: /yu-gi-oh|yugioh/i, rarity: "SSR" },
  { names: ["franken stein", "death the kid", "maka albarn", "black star"], anime: /soul eater/i, rarity: "SSR" },
  { names: ["kallen kouzuki", "kallen stadtfeld"], anime: /code geass/i, rarity: "SSR" },
  { names: ["natsu dragneel", "erza scarlet", "gildarts clive", "acnologia", "zeref dragneel", "laxus dreyar", "gray fullbuster"], anime: /fairy tail/i, rarity: "SSR" },
  { names: ["shinra kusakabe", "benimaru shinmon", "arthur boyle", "joker", "sho kusakabe"], anime: /fire force|enen no shouboutai/i, rarity: "SSR" },
  { names: ["rudo", "enjin"], anime: /gachiakuta/i, rarity: "SSR" },
  { names: ["vash the stampede", "nicholas d. wolfwood"], anime: /trigun/i, rarity: "SSR" },
  { names: ["spike spiegel", "vicious"], anime: /cowboy bebop/i, rarity: "SSR" },
  { names: ["kamina", "yoko littner", "lordgenome"], anime: /gurren lagann/i, rarity: "SSR" },
  { names: ["satan jacob", "maou sadao"], anime: /hataraku maou|devil is a part/i, rarity: "SSR" },
  // استثناءات القتال الذهني والتنافس القتالي (SSR)
  { names: ["ryuk", "near", "nate river", "mello"], anime: /death note/i, rarity: "SSR" },
  { names: ["kenzou tenma", "kenzo tenma", "wolfgang grimmer"], anime: /monster/i, rarity: "SSR" },
  { names: ["arisu sakayanagi", "kakeru ryuuen", "rokusuke kouenji"], anime: /classroom of the elite|youkoso jitsuryoku/i, rarity: "SSR" },
  { names: ["tsukasa shishiou", "tsukasa shishio", "ryuusui nanami", "gen asagiri", "kohaku"], anime: /dr\.?\s*stone/i, rarity: "SSR" },
  { names: ["rintarou okabe", "okabe rintarou", "kurisu makise", "makise kurisu"], anime: /steins;?gate/i, rarity: "SSR" },
  { names: ["yoichi isagi", "isagi yoichi", "seishirou nagi", "seishiro nagi", "meguru bachira", "shouei barou", "shoei barou", "ryuusei shidou", "hyouma chigiri", "oliver aiku"], anime: /blue lock/i, rarity: "SSR" },
  { names: ["ippo makunouchi", "makunouchi ippo", "ichirou miyata", "ichiro miyata", "takeshi sendou", "takeshi sendo", "ryou mashiba", "ryo mashiba"], anime: /hajime no ippo/i, rarity: "SSR" }
];

const STRICT_LEGENDS_MAP = new Map();
for (let i = 0; i < STRICT_LEGENDS_RULES.length; i++) {
  const rule = STRICT_LEGENDS_RULES[i];
  for (let j = 0; j < rule.names.length; j++) {
    const key = rule.names[j];
    let bucket = STRICT_LEGENDS_MAP.get(key);
    if (!bucket) { bucket = []; STRICT_LEGENDS_MAP.set(key, bucket); }
    bucket.push(rule);
  }
}

const ALLOWED_EXCEPTION_ANIME_RE = /death note|code geass|monster|classroom of the elite|youkoso jitsuryoku|dr\.?\s*stone|steins;?gate|tomodachi game|blue lock|hajime no ippo|detective conan|meitantei conan|case closed|no guns life|vinland saga|kingdom|berserk|vagabond|hellsing|tokyo ghoul|bungou stray dogs|psycho-pass/i;
const NON_COMBAT_ANIME_RE = /k-on|silent voice|koe no katachi|clannad|toradora|kaguya-sama|horimiya|bocchi|oregairu|fruits basket|your lie in april|shigatsu|hyouka|nichijou|kimi ni todoke|violet evergarden|anohana|haruhi|dress-up|komi|bunny girl|seishun buta|kuroko|haikyuu|slam dunk|aikatsu|real girl|food wars|shokugeki|paradise kiss|oshi no ko|lucky star|love live|idolmaster|nana|beck|given|banana fish|initial d|totoro|spirited away|sen to chihiro|apothecary diaries|kusuriya|spy x family|my dress-up|rent-a-girlfriend|kanojo, okarishimasu|quintessential quintuplets|gotoubun|nisekoi|chuunibyou|tamako|non non biyori|yuru camp|laid-back camp/i;
const CORE_COMBAT_GENRES = ["Action", "Martial Arts", "Mecha"];
const MAGIC_FANTASY_GENRES = ["Fantasy", "Supernatural", "Sci-Fi", "Adventure"];
const COMBAT_STORY_RE = /\b(fight|battle|warrior|sword|demon|curse|magic|power|assassin|hero|villain|saiyan|titan|alchemist|stand|quirk|strongest|vampire|mecha|martial|monster|ninja|shinobi|pirate|shinigami|hunter|slayer|knight|combat|blade|weapon|sorcerer|mage|guild|dungeon|boss|dragon|detective|inspector|cyborg)\b/i;
const MAJOR_ROLE_STORY_RE = /\b(main protagonist|protagonist|demon lord|supreme|emperor|empress|monarch|god of|pillar|hashira|hokage|kage|admiral|yonko|captain|commander|archmage|grandmaster|founder|sovereign|dragon king|s-rank|national level|upper moon|espada|akatsuki|sternritter|archbishop|four knights|ten commandments|seven deadly|king of)\b/i;
const COMBAT_ROLE_STORY_RE = /\b(knight|paladin|wizard|sorcerer|hunter|assassin|swordsman|fighter|warrior|general|lieutenant|inspector|detective|officer|captain|cyborg|android|demon|angel|vampire|martial artist|hero|villain)\b/i;

const BLOCKED_GENRES_SET = new Set(["ecchi", "hentai", "erotica"]);
const BLOCKED_IMMORAL_SERIES_RE = /to love[- ]?ru|high ?school dxd|shinmai maou|testament of sister new devil|kaifuku jutsushi|redo of healer|ishuzoku reviewers|interspecies reviewers|prison school|kangoku gakuen|yosuga no sora|kiss\s*[x×]?\s*sis|seikon no qwaser|valkyrie drive|queen'?s blade|ikkitousen|senran kagura|mahou shoujo ni akogarete|gushing over magical girls|monster musume|peter grill|immoral guild|futoku no guild|isekai meikyuu de harem|harem in the labyrinth|shuumatsu no harem|world'?s end harem|mato seihei|chained soldier|dokyuu hentai|super hxeros|masou gakuen hxh|hybrid x heart|dakara boku wa, h ga dekinai|so, i can'?t play h|aki-sora|overflow|boku no pico|bible black|secret class|sweet guy|silent war|stepmother'?s friends|touch to unlock|what happens inside the dungeon|a wonderful new world|boarding diary|killing stalking|painter of the night|bj alex|sadistic beauty|under the green light|sexercise|lilith'?s cord|circles\b|pornhwa|smut\b/i;
const NON_CHARACTER_NAMES_RE = /^(narrator|storyteller|announcer|prolog(ue)?|epilog(ue)?|recap|extra|villager|citizen|background character|unknown|author|mangaka|voice over)$/i;

function isBlockedFranchiseChar(ch) {
  if (!ch) return false;
  if (ch.isAdult === true || ch.isAdultMedia === true) return true;
  const genres = Array.isArray(ch.genres) ? ch.genres : [];
  if (genres.some((g) => BLOCKED_GENRES_SET.has(String(g || "").trim().toLowerCase()))) return true;
  const anime = String(ch.anime || "").toLowerCase();
  const name = String(ch.name || "").toLowerCase();
  const native = String(ch.nativeName || "");
  if (NON_CHARACTER_NAMES_RE.test(name.trim())) return true;
  if (BLOCKED_IMMORAL_SERIES_RE.test(anime)) return true;
  if (/one[- ]?punch/.test(anime)) return false;
  if (/\bsonic\b/i.test(anime) || /ソニック・ザ・ヘッジホッグ/.test(native)) return true;
  if (/^(sonic the hedgehog|shadow the hedgehog|miles prower|miles "tails" prower|tails the fox|knuckles the echidna|amy rose|dr\.?\s*eggman|ivo robotnik|rouge the bat|cream the rabbit|metal sonic|silver the hedgehog|blaze the cat|big the cat|vector the crocodile|espio the chameleon)$/i.test(name.trim())) {
    return true;
  }
  return false;
}

if (typeof globalThis !== "undefined") {
  globalThis.__monarchIsBlockedFranchise = isBlockedFranchiseChar;
  globalThis.__monarchBlockedImmoralRe = BLOCKED_IMMORAL_SERIES_RE;
}

function matchLegendRule(name, anime) {
  const matchedRules = STRICT_LEGENDS_MAP.get(name);
  if (!matchedRules) return null;
  const isSingleWord = !name.includes(" ");
  for (let i = 0; i < matchedRules.length; i++) {
    const rule = matchedRules[i];
    const animeOk = !rule.anime
      || (!anime && !isSingleWord)
      || (anime && ((rule.anime instanceof RegExp || typeof rule.anime.test === "function") ? rule.anime.test(anime) : anime.includes(rule.anime)));
    if (animeOk) return rule;
  }
  return null;
}

function isAllowedAnimeCharacter(ch) {
  if (!ch || isBlockedFranchiseChar(ch)) return false;
  const name = String(ch.name || "").trim().toLowerCase();
  const anime = String(ch.anime || "").trim().toLowerCase();
  if (matchLegendRule(name, anime)) return true;
  if (ALLOWED_EXCEPTION_ANIME_RE.test(anime)) return true;
  if (NON_COMBAT_ANIME_RE.test(anime)) return false;

  const genres = Array.isArray(ch.genres) ? ch.genres : [];
  const story = String(ch.bioEn || "").toLowerCase();

  if (genres.length > 0) {
    if (genres.some((g) => CORE_COMBAT_GENRES.includes(g))) return true;
    const hasMagicFantasy = genres.some((g) => MAGIC_FANTASY_GENRES.includes(g));
    const hasSoftGenre = genres.includes("Slice of Life") || genres.includes("Music");
    const hasRomance = genres.includes("Romance");
    if (hasMagicFantasy && !hasSoftGenre && (!hasRomance || COMBAT_STORY_RE.test(story))) {
      return true;
    }
    return false;
  }

  return COMBAT_STORY_RE.test(story);
}

function classifyStrictRarity(ch) {
  if (!ch) return "N";
  const name = String(ch.name || "").trim().toLowerCase();
  const anime = String(ch.anime || "").trim().toLowerCase();
  const favs = Number(ch.favorites || ch.favourites || 0);

  const legend = matchLegendRule(name, anime);
  if (legend) return legend.rarity;

  const genres = Array.isArray(ch.genres) ? ch.genres : [];
  const story = String(ch.bioEn || "").toLowerCase();
  const isMajorRole = MAJOR_ROLE_STORY_RE.test(story);
  const isCombatRole = COMBAT_ROLE_STORY_RE.test(story);

  if (ALLOWED_EXCEPTION_ANIME_RE.test(anime)) {
    if (favs >= 12000) return "UR";
    if (favs >= 3500 || isMajorRole) return "SSR";
    if (favs >= 500 || isCombatRole) return "SR";
    if (favs >= 120) return "R";
    if (favs >= 25) return "C";
    return "N";
  }

  if (NON_COMBAT_ANIME_RE.test(anime)) {
    if (favs >= 12000) return "SR";
    if (favs >= 2500) return "R";
    if (favs >= 500) return "C";
    return "N";
  }

  const isCombat =
    genres.some((g) => CORE_COMBAT_GENRES.includes(g) || MAGIC_FANTASY_GENRES.includes(g)) ||
    COMBAT_STORY_RE.test(story);

  if (isCombat) {
    if (favs >= 20000) return "UR";
    if (favs >= 4500) return "SSR";
    if (favs >= 450 || isMajorRole) return "SR";
    if (favs >= 110 || isCombatRole) return "R";
    if (favs >= 25) return "C";
    return "N";
  }

  if (favs >= 9000 || isMajorRole) return "SR";
  if (favs >= 1800 || isCombatRole) return "R";
  if (favs >= 350) return "C";
  return "N";
}

  /* =========================================================
     4. قاموس الترجمة الكامل للغات الأربع (AR / EN / FR / JA)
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
      dup_converted: "♻️ بطاقة مكررة! تم تحويلها إلى ذهب:", codex_more: "🔄 تحميل المزيد من الأساطير",
      codex_searching: "🔍 جاري البحث...", pop_pick_bet: "اختر رهانك (مؤقت 6 ثوانٍ لكل جولة • مضاعفة ×2):",
      pop_low: "مخاطرة خفيفة", pop_mid: "مخاطرة متوسطة", pop_high: "مخاطرة عالية",
      pop_round: "الجولة", pop_pot: "الجائزة", pop_time: "⏱️ الوقت",
      pop_cashout: "💰 سحب الأرباح", pop_double: "🔥 استمرار ×2",
      pop_lost: "💥 خسرت الرهان!", pop_timeout: "⏰ انتهى الوقت! خسرت الرهان", pop_cashed: "✅ تم سحب الأرباح بنجاح!",
      /* الميزات الاحترافية الجديدة */
      ch_cards_title: "⚔️ بطاقات التحدي", ch_cards_use: "تحدّي مالك الآن", ch_cards_empty: "لا تملك بطاقات تحدي من هذا المستوى.",
      ch_cards_no_targets: "لا يوجد ملاك آخرون متاحون حالياً.", ch_cards_converted: "⚔️ اكتمل حد السيرفر! حصلت على بطاقة تحدي:",
      ch_cards_sent: "⚔️ تم إرسال التحدي إلى المالك بنجاح!", ch_cards_refuse_pay: "رفض ودفع", ch_cards_paid: "💎 دفعت الغرامة وحميت بطاقتك.",
      ch_cards_forfeit: "⚠️ لا تملك جواهر كافية! خسرت البطاقة وعادت للمتجر.",
      bulk_title: "🛒 شراء حزم بالجملة", bulk_qty: "عدد الحزم:", bulk_total: "التكلفة:", bulk_buy: "شراء وفتح الكل ⚡",
      bulk_res: "🎉 نتائج فتح الحزم", bulk_ch_gained: "⚔️ بطاقات تحدي مكتسبة:", bulk_ok: "ممتاز ✓",
      pity_lbl: "✨ عدّاد الضمان: بطاقة نادرة مضمونة خلال", pity_pulls: "سحبة", pity_ready: "🔥 السحبة القادمة نادرة مضمونة!",
      dust_lbl: "✨ غبار البطاقات", dust_pack: "حزمة الغبار (100 ✨)", dust_no: "⚠️ تحتاج 100 غبار بطاقات!",
      sort_rarity: "الفرز: الأندر", sort_newest: "الفرز: الأحدث", sort_copies: "الفرز: الأكثر نسخاً", sort_pop: "الفرز: الشعبية", sort_anime: "الفرز: الأنمي",
      recycle_dups: "♻️ تدوير المكرر", recycle_done: "✨ تم تدوير النسخ الفائضة وحصلت على:", recycle_none: "لا توجد نسخ فائضة (N/C/R/SR) للتدوير.",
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
      ch_wait_accept: "⏳ بانتظار قبول الخصم:",
      ch_offline_queued: "📩 تم إرسال التحدي! سيصل الإشعار للخصم فور اتصاله باللعبة.",
      ch_accepted_enter: "⚔️ قبل التحدي! جاري دخول المباراة...",
      ch_declined_opp: "❌ رفض الخصم التحدي.",
      ch_cancelled_by_you: "↩️ تم إلغاء التحدي المرسل.",
      notif_ch_title: "⚔️ لديك تحدٍ جديد!",
      notif_ch_body: "يتحداك على",
      set_notif: "🔔 إشعارات التحديات على الهاتف",
      notif_on: "مفعّلة ✓",
      notif_live_on: "تنبيهات فورية ✓",
      notif_off: "معطّلة",
      notif_enable: "تفعيل الآن",
      notif_denied: "إعادة المحاولة",
      notif_hint_granted: "✅ إشعارات الهاتف والنظام مفعّلة بالكامل عند الاتصال.",
      notif_hint_webview: "✅ التنبيهات المباشرة + الصوت + الاهتزاز تعمل تلقائياً أثناء الاتصال بالإنترنت. (ملاحظة: شريط إشعارات الهاتف الخارجي متوقف من ملف الـ APK نفسه لعدم وجود إذن POST_NOTIFICATIONS في التطبيق، أو يمكنك اللعب عبر المتصفح لتفعيل إشعارات الهاتف الخارجية).",
      notif_hint_denied: "⚠️ الإشعارات الفورية مفعّلة باللعبة؛ لتنبيهات النظام افتح إعدادات التطبيق/المتصفح ← الإشعارات ← سماح.",
      notif_open_ch: "عرض ⚔️",
      codex_show_more: "⬇️ عرض المزيد من النوادر",
      hub_albums_search: "🔍 ابحث عن أنمي أو مانهوا...",
      btn_epic_art: "🖼️ تبديل لأفخم صورة للشخصية",
      btn_epic_loading: "⏳ جارٍ جلب أفخم الصور...",
      btn_refresh_art: "🔄 تحديث والبحث عن صور أفخم",
      btn_refresh_loading: "⏳ جارٍ البحث عن صور أفضل...",
      online_tab_chat: "💬 الدردشة",
      albums_tab_anime: "📺 الأنمي",
      albums_tab_manhwa: "📖 المانهوا",
      albums_manhwa_loading: "⏳ جارٍ استدعاء أشهر أعمال المانهوا...",
      chat_search_ph: "🔍 ابحث عن لاعب بالاسم...",
      chat_search_btn: "بحث",
      chat_search_results: "نتائج البحث عن اللاعبين:",
      chat_saved_title: "💬 المحادثات المحفوظة",
      chat_empty_saved: "لا توجد محادثات محفوظة بعد — ابحث عن لاعب بالاسم أو افتح ملفه لبدء الدردشة!",
      chat_no_results: "لم يتم العثور على لاعب بهذا الاسم.",
      chat_back: "← رجوع",
      chat_send: "إرسال",
      chat_type_ph: "اكتب رسالتك هنا...",
      chat_btn: "💬 محادثة",
      chat_offline_note: "📡 أوفلاين — يمكنك قراءة الرسائل المحفوظة، ويلزم الإنترنت للإرسال.",
      chat_no_msgs: "ابدأ المحادثة بأول رسالة!",
      chat_clear_btn: "🗑️",
      chat_you: "أنت"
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
      pack_R: "Elite Pack", pack_R_desc: "Iconic fighters from hit series", pack_SR: "Captain Pack", pack_SR_desc: "Strong heroes & legends",
      pack_SSR: "Mythic Pack", pack_SSR_desc: "Gateway to global rares", pack_UR: "Ultra Pack", pack_UR_desc: "For rare card hunters",
      pack_SP: "Monarch Pack", pack_SP_desc: "The ultimate royal summon",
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
      dup_converted: "♻️ Duplicate! Converted to Gold:", codex_more: "🔄 Load More Legends",
      codex_searching: "🔍 Searching...", pop_pick_bet: "Pick your wager (6s timer • Double ×2):",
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
      pity_lbl: "✨ Pity Counter: Guaranteed rare in", pity_pulls: "pulls", pity_ready: "🔥 Next pull is a guaranteed rare!",
      dust_lbl: "✨ Card Dust", dust_pack: "Dust Pack (100 ✨)", dust_no: "⚠️ Requires 100 Card Dust!",
      sort_rarity: "Sort: Rarest", sort_newest: "Sort: Newest", sort_copies: "Sort: Most Copies", sort_pop: "Sort: Popularity", sort_anime: "Sort: Anime",
      recycle_dups: "♻️ Recycle Extras", recycle_done: "✨ Recycled extra copies for:", recycle_none: "No extra N/C/R/SR copies to recycle.",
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
      ch_wait_accept: "⏳ Waiting for acceptance:",
      ch_offline_queued: "📩 Challenge sent! Opponent will be notified as soon as they connect.",
      ch_accepted_enter: "⚔️ accepted! Entering duel...",
      ch_declined_opp: "❌ Opponent declined the challenge.",
      ch_cancelled_by_you: "↩️ Challenge cancelled.",
      notif_ch_title: "⚔️ New Challenge Incoming!",
      notif_ch_body: "challenges you for",
      set_notif: "🔔 Phone Challenge Notifications",
      notif_on: "Enabled ✓",
      notif_live_on: "Live Alerts ✓",
      notif_off: "Paused",
      notif_enable: "Enable Now",
      notif_denied: "Retry / Guide",
      notif_hint_granted: "✅ Phone & system challenge notifications are fully enabled while online.",
      notif_hint_webview: "✅ Live heads-up alerts, sound & vibration work automatically while online. (Note: OS tray notifications are locked by the APK wrapper itself without Android POST_NOTIFICATIONS permission, or work via browser).",
      notif_hint_denied: "⚠️ In-game live alerts are active; allow Notifications in your browser/app Settings for OS alerts.",
      notif_open_ch: "View ⚔️",
      codex_show_more: "⬇️ Show More Rares",
      hub_albums_search: "🔍 Search anime or manhwa...",
      btn_epic_art: "🖼️ Switch to More Epic Art",
      btn_epic_loading: "⏳ Fetching epic art...",
      btn_refresh_art: "🔄 Search & Load Better Art",
      btn_refresh_loading: "⏳ Searching for better art...",
      online_tab_chat: "💬 Chat",
      albums_tab_anime: "📺 Anime",
      albums_tab_manhwa: "📖 Manhwa",
      albums_manhwa_loading: "⏳ Loading famous Manhwa...",
      chat_search_ph: "🔍 Search player by name...",
      chat_search_btn: "Search",
      chat_search_results: "Player search results:",
      chat_saved_title: "💬 Saved Chats",
      chat_empty_saved: "No saved chats yet — search a player by name or tap their profile to chat!",
      chat_no_results: "No player found matching that name.",
      chat_back: "← Back",
      chat_send: "Send",
      chat_type_ph: "Type your message...",
      chat_btn: "💬 Chat",
      chat_offline_note: "📡 Offline — you can view saved messages; internet required to send.",
      chat_no_msgs: "Start the conversation with your first message!",
      chat_clear_btn: "🗑️",
      chat_you: "You"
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
      pack_R: "Pack Élite", pack_R_desc: "Combattants célèbres", pack_SR: "Pack Capitaine", pack_SR_desc: "Héros puissants",
      pack_SSR: "Pack Mythique", pack_SSR_desc: "Éditions rares", pack_UR: "Pack Ultra", pack_UR_desc: "Chasseurs de rares",
      pack_SP: "Pack Royal", pack_SP_desc: "Invocation suprême",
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
      dup_converted: "♻️ Double ! Or :", codex_more: "🔄 Charger plus", codex_searching: "🔍 Recherche...",
      pop_pick_bet: "Choisis ta mise (6s • ×2) :", pop_low: "Faible", pop_mid: "Moyen", pop_high: "Haut",
      pop_round: "Manche", pop_pot: "Gains", pop_time: "⏱️ Temps",
      pop_cashout: "💰 Encaisser", pop_double: "🔥 Doubler ×2", pop_lost: "💥 Perdu !", pop_timeout: "⏰ Temps écoulé !", pop_cashed: "✅ Encaissé !",
      ch_cards_title: "⚔️ Cartes de Défi", ch_cards_use: "Défier", ch_cards_empty: "Aucune carte de défi de ce rang.",
      ch_cards_no_targets: "Aucun autre propriétaire disponible.", ch_cards_converted: "⚔️ Limite atteinte ! Carte de défi :",
      ch_cards_sent: "⚔️ Défi envoyé !", ch_cards_refuse_pay: "Refuser & Payer", ch_cards_paid: "💎 Pénalité payée. Carte protégée.",
      ch_cards_forfeit: "⚠️ Gemmes insuffisantes ! Carte retournée en boutique.",
      bulk_title: "🛒 Achat en Gros", bulk_qty: "Quantité :", bulk_total: "Total :", bulk_buy: "Acheter & Ouvrir ⚡",
      bulk_res: "🎉 Résultats", bulk_ch_gained: "⚔️ Cartes de défi :", bulk_ok: "Super ✓",
      pity_lbl: "✨ Garantie : Carte rare dans", pity_pulls: "tirages", pity_ready: "🔥 Prochain tirage rare garanti !",
      dust_lbl: "✨ Poussière", dust_pack: "Pack Poussière (100 ✨)", dust_no: "⚠️ 100 Poussières requises !",
      sort_rarity: "Tri : Rareté", sort_newest: "Tri : Récentes", sort_copies: "Tri : Copies", sort_pop: "Tri : Popularité", sort_anime: "Tri : Anime",
      recycle_dups: "♻️ Recycler Doublons", recycle_done: "✨ Doublons recyclés :", recycle_none: "Aucun doublon N/C/R/SR à recycler.",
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
      profile_title: "👤 Profil du Joueur", profile_name_lbl: "Nom du Joueur :", profile_avatar_lbl: "Choisir l'Avatar :", profile_title_lbl: "Titre Légendaire :", profile_no_title: "Aucun titre",
      lb_online: "🟢 En ligne", lb_offline: "⚫ Hors ligne", lb_sp_cards: "👑 Cartes SP", lb_no_sp: "Aucune carte SP pour l'instant.", lb_trophies: "Trophées", lb_total_cards: "Total Cartes", lb_rare_cards: "Rares", lb_tap_hint: "Appuyer pour voir le profil",
      tut_next: "Suivant →", tut_done: "C'est parti ! 🚀",
      tut_1_t: "👑 Cartes Rares Limitées", tut_1_d: "1 seule copie SP par serveur (#1/1), 3 copies UR et 10 copies SSR !",
      tut_2_t: "⚔️ Cartes de Défi", tut_2_d: "Les doublons au-delà de la limite deviennent des Cartes de Défi pour affronter les propriétaires !",
      tut_3_t: "🎁 Centre Royal & Modes", tut_3_d: "Clique sur la Couronne 👑 pour les missions quotidiennes, albums et défis.",
      ch_wait_accept: "⏳ En attente d'acceptation :",
      ch_offline_queued: "📩 Défi envoyé ! L'adversaire sera notifié dès sa connexion.",
      ch_accepted_enter: "⚔️ a accepté ! Entrée dans le duel...",
      ch_declined_opp: "❌ L'adversaire a refusé le défi.",
      ch_cancelled_by_you: "↩️ Défi annulé.",
      notif_ch_title: "⚔️ Nouveau Défi Reçu !",
      notif_ch_body: "te défie pour",
      set_notif: "🔔 Notifications Mobile des Défis",
      notif_on: "Activées ✓",
      notif_live_on: "Alertes Direct ✓",
      notif_off: "Désactivées",
      notif_enable: "Activer",
      notif_denied: "Réessayer",
      notif_hint_granted: "✅ Notifications système et téléphone activées en ligne.",
      notif_hint_webview: "✅ Alertes directes, son et vibration actifs en ligne. (Note : les notifications système sont bloquées par l'APK sans permission POST_NOTIFICATIONS, ou actives via navigateur).",
      notif_hint_denied: "⚠️ Alertes en jeu actives ; autorisez les notifications dans les réglages du navigateur/app.",
      notif_open_ch: "Voir ⚔️",
      codex_show_more: "⬇️ Afficher Plus",
      hub_albums_search: "🔍 Chercher anime ou manhwa...",
      btn_epic_art: "🖼️ Changer d'image épique",
      btn_epic_loading: "⏳ Recherche d'images...",
      btn_refresh_art: "🔄 Chercher de Meilleures Images",
      btn_refresh_loading: "⏳ Recherche d'images plus épiques...",
      online_tab_chat: "💬 Chat",
      albums_tab_anime: "📺 Anime",
      albums_tab_manhwa: "📖 Manhwa",
      albums_manhwa_loading: "⏳ Chargement des célèbres Manhwa...",
      chat_search_ph: "🔍 Chercher un joueur par nom...",
      chat_search_btn: "Chercher",
      chat_search_results: "Résultats de recherche :",
      chat_saved_title: "💬 Discussions Enregistrées",
      chat_empty_saved: "Aucune discussion enregistrée — recherchez un joueur par nom ou ouvrez son profil !",
      chat_no_results: "Aucun joueur trouvé avec ce nom.",
      chat_back: "← Retour",
      chat_send: "Envoyer",
      chat_type_ph: "Écrivez votre message...",
      chat_btn: "💬 Discuter",
      chat_offline_note: "📡 Hors ligne — lecture locale disponible ; connexion requise pour envoyer.",
      chat_no_msgs: "Commencez la discussion avec un premier message !",
      chat_clear_btn: "🗑️",
      chat_you: "Vous"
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
      pack_R: "エリート", pack_R_desc: "精鋭キャラ", pack_SR: "隊長", pack_SR_desc: "強力キャラ",
      pack_SSR: "神話", pack_SSR_desc: "限定レアへの扉", pack_UR: "ウルトラ", pack_UR_desc: "レアハンター専用",
      pack_SP: "王族", pack_SP_desc: "最高峰の召喚",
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
      dup_converted: "♻️ 重複！ゴールド:", codex_more: "🔄 さらに読み込む", codex_searching: "🔍 検索中...",
      pop_pick_bet: "賭け金を選択 (6秒 • 2倍)：", pop_low: "低", pop_mid: "中", pop_high: "高",
      pop_round: "ラウンド", pop_pot: "賞金", pop_time: "⏱️ 時間",
      pop_cashout: "💰 獲得", pop_double: "🔥 2倍", pop_lost: "💥 没収！", pop_timeout: "⏰ 時間切れ！", pop_cashed: "✅ 獲得！",
      ch_cards_title: "⚔️ チャレンジカード", ch_cards_use: "所有者に挑戦", ch_cards_empty: "このランクのカードはありません。",
      ch_cards_no_targets: "現在挑戦できる所有者がいません。", ch_cards_converted: "⚔️ 上限到達！チャレンジカード獲得:",
      ch_cards_sent: "⚔️ 挑戦を送信しました！", ch_cards_refuse_pay: "拒否して支払う", ch_cards_paid: "💎 ペナルティ支払い完了。",
      ch_cards_forfeit: "⚠️ ジェム不足！カードを失いショップに戻りました。",
      bulk_title: "🛒 まとめ買い", bulk_qty: "パック数:", bulk_total: "合計:", bulk_buy: "購入して一括開封 ⚡",
      bulk_res: "🎉 開封結果", bulk_ch_gained: "⚔️ チャレンジカード:", bulk_ok: "OK ✓",
      pity_lbl: "✨ 天井カウント：レア確定まであと", pity_pulls: "回", pity_ready: "🔥 次回レア確定！",
      dust_lbl: "✨ カードダスト", dust_pack: "ダストパック (100 ✨)", dust_no: "⚠️ 100ダスト必要です！",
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
      lb_online: "🟢 オンライン", lb_offline: "⚫ オフライン", lb_sp_cards: "👑 SPカード", lb_no_sp: "SPカードを所持していません。", lb_trophies: "トロフィー", lb_total_cards: "総カード", lb_rare_cards: "レア", lb_tap_hint: "タップしてプロフィール表示",
      tut_next: "次へ →", tut_done: "プレイ開始！🚀",
      tut_1_t: "👑 サーバー限定レア", tut_1_d: "SPはサーバー全体で1枚(#1/1)、URは3枚、SSRは10枚限定！",
      tut_2_t: "⚔️ チャレンジカード", tut_2_d: "上限超えはチャレンジカードに変換。所有者に決闘を挑めます！",
      tut_3_t: "🎁 ロイヤルハブ＆対戦", tut_3_d: "王冠👑ボタンでデイリー報酬・アルバム・受信箱を確認できます。",
      ch_wait_accept: "⏳ 相手の承諾待ち:",
      ch_offline_queued: "📩 挑戦を送信しました！接続時に相手へ通知が届きます。",
      ch_accepted_enter: "⚔️ 挑戦が承諾されました！対戦を開始します...",
      ch_declined_opp: "❌ 相手が挑戦を辞退しました。",
      ch_cancelled_by_you: "↩️ 挑戦をキャンセルしました。",
      notif_ch_title: "⚔️ 新しい挑戦状が届きました！",
      notif_ch_body: "からの挑戦:",
      set_notif: "🔔 スマホ挑戦通知",
      notif_on: "有効 ✓",
      notif_live_on: "ライブ通知 ✓",
      notif_off: "オフ",
      notif_enable: "有効にする",
      notif_denied: "再試行",
      notif_hint_granted: "✅ オンライン中のスマホ通知が完全に有効です。",
      notif_hint_webview: "✅ オンライン時のライブ通知・音・振動は自動で有効です（端末の外部通知はAPK自体にPOST_NOTIFICATIONS権限がないため制限されます／ブラウザ版では利用可能）。",
      notif_hint_denied: "⚠️ アプリ内ライブ通知は有効です。端末通知はブラウザ/アプリ設定で許可してください。",
      notif_open_ch: "確認 ⚔️",
      codex_show_more: "⬇️ さらに表示",
      hub_albums_search: "🔍 アニメ・漫画を検索...",
      btn_epic_art: "🖼️ 最高ビジュアルに切替",
      btn_epic_loading: "⏳ 画像を検索中...",
      btn_refresh_art: "🔄 より良い画像を検索・更新",
      btn_refresh_loading: "⏳ より良い画像を検索中...",
      online_tab_chat: "💬 チャット",
      albums_tab_anime: "📺 アニメ",
      albums_tab_manhwa: "📖 マンファ",
      albums_manhwa_loading: "⏳ 人気マンファを読み込み中...",
      chat_search_ph: "🔍 プレイヤー名で検索...",
      chat_search_btn: "検索",
      chat_search_results: "検索結果:",
      chat_saved_title: "💬 保存済みチャット",
      chat_empty_saved: "保存済みのチャットはありません。プレイヤー名で検索するかプロフィールから開始できます！",
      chat_no_results: "該当するプレイヤーが見つかりません。",
      chat_back: "← 戻る",
      chat_send: "送信",
      chat_type_ph: "メッセージを入力...",
      chat_btn: "💬 チャット",
      chat_offline_note: "📡 オフライン — 保存された会話は閲覧できます（送信には通信が必要です）。",
      chat_no_msgs: "最初のメッセージを送ってみましょう！",
      chat_clear_btn: "🗑️",
      chat_you: "あなた"
    }
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || I18N.ar[key] || key;
  }

  function pickLang(map) {
    if (!map || typeof map !== "object") return "";
    const lang = (state && state.lang) || "ar";
    return map[lang] || map.en || map.ar || "";
  }
  /* === نهاية الجزء 1 من 8 (الصق الجزء 2 مباشرة هنا) === */
  /* =========================================================
     5. أدوات الأداء السريع، حالة اللاعب، الحفظ المدمج، ومنع التكرار
  ========================================================= */
  const STORAGE_KEY = "monarch_anime_legends_v3";
  const CACHE_CHARS_KEY = "monarch_anilist_cache_v5";
  const CACHE_TRANS_KEY = "monarch_trans_cache_v3";

  const generateUid = () => "usr_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const generateSyncCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    return `MNR-${seg()}-${seg()}`;
  };

  function fmtCompact(num) {
    const v = Number(num || 0);
    if (!Number.isFinite(v)) return "0";
    const a = Math.abs(v);
    if (a >= 1e15) return (v / 1e15).toFixed(1).replace(/\.0$/, "") + "Q";
    if (a >= 1e12) return (v / 1e12).toFixed(1).replace(/\.0$/, "") + "T";
    if (a >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
    if (a >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return String(Math.floor(v));
  }

  function vibrate(pattern) {
    try {
      if (!state.sfxEnabled) return;
      if (navigator.vibrate) navigator.vibrate(pattern || 15);
    } catch (_) {}
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getRankByTrophies(trophies) {
    const tr = Number(trophies || 0);
    let current = TROPHY_RANKS[0];
    for (let i = 0; i < TROPHY_RANKS.length; i++) {
      if (tr >= TROPHY_RANKS[i].min) current = TROPHY_RANKS[i];
    }
    return current;
  }

  let state = {
    uid: generateUid(),
    syncCode: generateSyncCode(),
    name: "البطل الملكي",
    lang: "ar",
    gold: 700,
    gems: 20,
    tickets: 0,
    trophies: 0,
    bgmEnabled: true,
    sfxEnabled: true,
    phoneNotifEnabled: true,
    shieldUntil: 0,
    inventory: [],
    challengeCards: { SP: 0, UR: 0, SSR: 0 },
    pity: 0,
    dust: 0,
    avatar: "",
    title: "",
    unlockedTitles: [],
    daily: { lastStreakDate: "", streak: 0, missionDate: "", progress: {}, claimed: {} },
    albumsClaimed: {},
    ranksClaimed: {},
    achClaimed: {},
    stats: { packs: 0, duels: 0, trivia: 0, shadow: 0, pop: 0 },
    inboxHistory: [],
    tutorialDone: false
  };

  let characterCatalog = new Map();
  let limitedRegistry = {};
  let transCache = {};
  let codexPageCursor = 3;
  let cachedRarityPools = null;
  let cachedPoolSize = 0;

  function ensureStateIntegrity() {
    if (!Array.isArray(state.inventory)) state.inventory = [];
    if (!state.syncCode) state.syncCode = generateSyncCode();
    if (!state.challengeCards || typeof state.challengeCards !== "object") {
      state.challengeCards = { SP: 0, UR: 0, SSR: 0 };
    }
    state.challengeCards.SP = Math.max(0, Number(state.challengeCards.SP || 0));
    state.challengeCards.UR = Math.max(0, Number(state.challengeCards.UR || 0));
    state.challengeCards.SSR = Math.max(0, Number(state.challengeCards.SSR || 0));
    state.pity = Math.max(0, Number(state.pity || 0));
    state.dust = Math.max(0, Number(state.dust || 0));
    if (typeof state.phoneNotifEnabled !== "boolean") state.phoneNotifEnabled = true;
    if (!Array.isArray(state.unlockedTitles)) state.unlockedTitles = [];
    if (!Array.isArray(state.inboxHistory)) state.inboxHistory = [];
    if (!state.daily || typeof state.daily !== "object") {
      state.daily = { lastStreakDate: "", streak: 0, missionDate: "", progress: {}, claimed: {} };
    }
    if (!state.daily.progress) state.daily.progress = {};
    if (!state.daily.claimed) state.daily.claimed = {};
    if (!state.albumsClaimed) state.albumsClaimed = {};
    if (!state.ranksClaimed) state.ranksClaimed = {};
    if (!state.achClaimed) state.achClaimed = {};
    if (!state.titleTrialsClaimed || typeof state.titleTrialsClaimed !== "object") {
      state.titleTrialsClaimed = {};
    }
    state.stats = {
      packs: 0,
      duels: 0,
      trivia: 0,
      shadow: 0,
      pop: 0,
      ...(state.stats && typeof state.stats === "object" ? state.stats : {})
    };

    const resolveEpicId = (raw) => {
      const s = String(raw || "").trim();
      if (!s) return "";
      if (EPIC_TITLE_ID_SET.has(s)) return s;
      const found = EPIC_TITLES_CATALOG.find((it) => Object.values(it.names).includes(s));
      return found ? found.id : "";
    };
    const cleanedTitles = [];
    state.unlockedTitles.forEach((raw) => {
      const eid = resolveEpicId(raw);
      if (eid && !cleanedTitles.includes(eid)) cleanedTitles.push(eid);
    });
    state.unlockedTitles = cleanedTitles;
    state.title = resolveEpicId(state.title);
    if (state.title && !state.unlockedTitles.includes(state.title)) state.title = "";

    const today = getTodayKey();
    if (state.daily.missionDate !== today) {
      state.daily.missionDate = today;
      state.daily.progress = { packs: 0, duels: 0, trivia: 0, shadow: 0 };
      state.daily.claimed = {};
    }
  }

  function trackProgress(key, delta = 1) {
    ensureStateIntegrity();
    state.daily.progress[key] = Number(state.daily.progress[key] || 0) + delta;
    state.stats[key] = Number(state.stats[key] || 0) + delta;
    if (typeof refreshRoyalFabBadge === "function") refreshRoyalFabBadge();
  }

  // دمج المكررات + حماية الندرة من الانخفاض + تحويل فائض النوادر إلى بطاقات تحدي
  let isNormalizingInv = false;
  function normalizeAndDedupeInventory(notifyConversion = false) {
    if (isNormalizingInv) return { SP: 0, UR: 0, SSR: 0 };
    ensureStateIntegrity();
    const list = state.inventory;
    if (!list.length) return { SP: 0, UR: 0, SSR: 0 };

    isNormalizingInv = true;
    const gainedCh = { SP: 0, UR: 0, SSR: 0 };
    try {
      const catByName = new Map();
      characterCatalog.forEach((c) => {
        if (c && c.name) catByName.set(String(c.name).trim().toLowerCase(), c);
      });

      const merged = new Map();
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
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
            obj.maxCopies = null;
            obj.serial = null;
            obj.serials = null;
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
            card.copies = cap;
            card.count = cap;
          }
        } else {
          card.maxCopies = null;
          card.serial = null;
          card.serials = null;
        }
        cleaned.push(card);
      });

      state.inventory = cleaned;
    } finally {
      isNormalizingInv = false;
    }
    return gainedCh;
  }

  /* --- خزنة التخزين أوفلاين على الهاتف (IndexedDB للصور والسير والترجمات) --- */
  const OFFLINE_DB_NAME = "monarch_offline_db_v1";
  const OFFLINE_DB_VER = 1;
  const MAX_OFFLINE_IMG_CACHE = 2600;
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
      } catch (_) {
        resolve(null);
      }
    });
    return offlineDbPromise;
  }

  async function idbGet(storeName, key) {
    const idb = await openOfflineDb();
    if (!idb) return null;
    return new Promise((resolve) => {
      try {
        const tx = idb.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function idbGetAll(storeName) {
    const idb = await openOfflineDb();
    if (!idb) return [];
    return new Promise((resolve) => {
      try {
        const tx = idb.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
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
      const tx = idb.transaction("images", "readwrite");
      const store = tx.objectStore("images");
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
      if (rec && rec.blob && rec.blob.size > 0) {
        if (!offlineBlobUrlMap.has(clean)) {
          try { offlineBlobUrlMap.set(clean, URL.createObjectURL(rec.blob)); } catch (_) {}
        }
        return rec.blob;
      }
      if (!navigator.onLine || typeof fetch !== "function") return null;
      const fetchBlobCandidate = async (fetchUrl, timeoutMs = 6500) => {
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
        try {
          const res = await fetch(fetchUrl, { mode: "cors", referrerPolicy: "no-referrer", signal: ctrl?.signal });
          if (!res || !res.ok) return null;
          const blob = await res.blob();
          if (blob && blob.size > 1000 && (!blob.type || /^image\//i.test(blob.type))) return blob;
          return null;
        } catch (_) {
          return null;
        } finally {
          if (timer) clearTimeout(timer);
        }
      };
      try {
        let blob = await fetchBlobCandidate(clean, 6500);
        if (!blob && /^https?:\/\//i.test(clean) && !/wsrv\.nl|images\.weserv\.nl/i.test(clean)) {
          const proxyUrl = `https://wsrv.nl/?url=${encodeURIComponent(clean)}&w=750&output=webp`;
          blob = await fetchBlobCandidate(proxyUrl, 6000);
        }
        if (blob) {
          await saveImageBlobToVault(clean, blob);
          return blob;
        }
      } catch (_) {}
      return null;
    })().finally(() => {
      offlineBlobPromiseMap.delete(clean);
    });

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
      const tx = idb.transaction("catalog", "readwrite");
      const store = tx.objectStore("catalog");
      for (let i = 0; i < items.length; i++) {
        const c = items[i];
        if (c && c.id) {
          store.put({
            ...c,
            image: upgradeImageUrl(c.image),
            origImage: c.origImage ? upgradeImageUrl(c.origImage) : undefined,
            epicGallery: Array.isArray(c.epicGallery) ? c.epicGallery.slice(0, 60).map(upgradeImageUrl).filter(Boolean) : undefined,
            bioEn: String(c.bioEn || "").slice(0, 420)
          });
        }
      }
    } catch (_) {}
  }

  async function saveTransKeyToVault(k, v) {
    const idb = await openOfflineDb();
    if (!idb || !k || !v) return;
    try {
      const tx = idb.transaction("trans", "readwrite");
      tx.objectStore("trans").put({ k, v });
    } catch (_) {}
  }

  function warmOfflineImageCache() {
    if (offlineWarmupStarted || !isRealOnline()) return;
    offlineWarmupStarted = true;
    const targets = [];
    const seen = new Set();
    const pushUrl = (u) => {
      const clean = upgradeImageUrl(u);
      if (!clean || /^blob:|^data:/i.test(clean) || seen.has(clean)) return;
      seen.add(clean);
      targets.push(clean);
    };
    const pushActiveImageOnly = (c) => {
      if (!c) return;
      pushUrl(c.image);
    };
    if (state.avatar) pushUrl(state.avatar);
    state.inventory.slice(0, 45).forEach((c) => {
      pushActiveImageOnly(c);
      const cat = characterCatalog.get(Number(c?.charId || c?.id));
      if (cat && cat.image !== c?.image) pushActiveImageOnly(cat);
    });
    const topCat = Array.from(characterCatalog.values())
      .sort((a, b) => ((RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0)) || ((b.favorites || 0) - (a.favorites || 0)))
      .slice(0, 12);
    topCat.forEach(pushActiveImageOnly);

    let idx = 0;
    const runNext = async () => {
      if (!isRealOnline()) { offlineWarmupStarted = false; return; }
      while (idx < targets.length) {
        if (document.hidden || isGameplayBusy() || document.querySelector(".mpro-overlay")) {
          setTimeout(runNext, 6000);
          return;
        }
        const url = targets[idx++];
        if (!offlineBlobUrlMap.has(url)) {
          await getCachedImageBlob(url).catch(() => {});
          await new Promise((r) => setTimeout(r, 450));
        }
      }
      offlineWarmupStarted = false;
    };
    setTimeout(runNext, 5500);
  }

  async function hydrateFromOfflineVault() {
    try {
      const [catItems, transItems, imgItems] = await Promise.all([
        idbGetAll("catalog"),
        idbGetAll("trans"),
        idbGetAll("images")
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
        if (isBlockedFranchiseChar(c)) {
          staleVaultIds.push(c.id);
          return;
        }
        const prev = characterCatalog.get(Number(c.id));
        if (!prev) {
          if (registerCharacter(c, false)) newCatalog++;
        } else {
          if (c.bioEn && c.bioEn.length > (prev.bioEn || "").length) prev.bioEn = c.bioEn;
          if (Array.isArray(c.altNames) && c.altNames.length && (!prev.altNames || !prev.altNames.length)) prev.altNames = c.altNames;
          if (c.origImage && !prev.origImage) prev.origImage = upgradeImageUrl(c.origImage);
          if (Array.isArray(c.epicGallery) && c.epicGallery.length && c.image) {
            prev.epicGallery = c.epicGallery;
            prev.image = upgradeImageUrl(c.image);
          }
        }
      });
      if (staleVaultIds.length) {
        const idbDel = await openOfflineDb();
        if (idbDel) {
          try {
            const txDel = idbDel.transaction("catalog", "readwrite");
            const stDel = txDel.objectStore("catalog");
            staleVaultIds.forEach((sid) => stDel.delete(sid));
          } catch (_) {}
        }
      }
      if (newCatalog > 0 || imgItems.length > 0) {
        cachedRarityPools = null;
        if (typeof updateHud === "function") updateHud();
        if (document.getElementById("viewCards")?.classList.contains("active") && typeof renderInventory === "function") renderInventory(false);
        if (document.getElementById("viewCodex")?.classList.contains("active") && typeof renderCodex === "function") renderCodex();
        if (typeof window._monarchRefreshAlbumsUi === "function") window._monarchRefreshAlbumsUi();
      }
    } catch (_) {}
  }

  // استبدال تلقائي لأي صورة تفشل أوفلاين بالنسخة المحفوظة في الهاتف داخل IndexedDB
  document.addEventListener("error", (e) => {
    const el = e.target;
    if (!el || el.tagName !== "IMG") return;
    const orig = el.dataset?.origSrc || el.getAttribute("src") || "";
    const clean = upgradeImageUrl(orig);
    if (!clean || /^blob:|^data:/i.test(clean) || el.dataset?.idbTried === "1") return;
    el.dataset.idbTried = "1";
    const cached = offlineBlobUrlMap.get(clean);
    if (cached) {
      el.src = cached;
      return;
    }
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
      if (saved && typeof saved === "object") {
        state = { ...state, ...saved };
      }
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
    window.addEventListener("online", () => {
      warmOfflineImageCache();
    });
  }

  // حفظ مدمج وسريع (Debounce 200ms) لمنع أي تجمّد على الهواتف
  let saveDebounceTimer = null;
  let saveDirty = false;

  function flushSaveNow() {
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }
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
    if (charCacheTimer) {
      clearTimeout(charCacheTimer);
      charCacheTimer = null;
    }
    charCacheDirty = false;
    const arr = Array.from(characterCatalog.values());
    try {
      localStorage.setItem(CACHE_CHARS_KEY, JSON.stringify(arr));
      localStorage.setItem("monarch_anilist_cursor_v1", String(codexPageCursor));
    } catch (_) {
      try {
        const compact = arr.map((c) => ({
          ...c, bioEn: c.bioEn ? c.bioEn.slice(0, 260) : ""
        }));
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
    if (cachedRarityPools && cachedPoolSize === characterCatalog.size && characterCatalog.size > 0) {
      return cachedRarityPools;
    }
    const pools = { SP: [], UR: [], SSR: [], SR: [], R: [], C: [], N: [] };
    characterCatalog.forEach((c) => {
      if (c && pools[c.rarity]) pools[c.rarity].push(c);
    });
    cachedRarityPools = pools;
    cachedPoolSize = characterCatalog.size;
    return pools;
  }
    /* =========================================================
     6. جلب الشخصيات القتالية من AniList + سقف ذكي + إيقاف الجلب أثناء اللعب
  ========================================================= */
  const ANILIST_ENDPOINT = "https://graphql.anilist.co";
  const MAX_CATALOG_SIZE = 4500;
  const CURSOR_KEY = "monarch_anilist_cursor_v2";
  let suppressAutoEpicQueue = false;

  function isGameplayBusy() {
    try {
      if (typeof soloState !== "undefined" && soloState && soloState.active && soloState.phase !== "idle" && soloState.phase !== "result") return true;
      if (typeof popBetState !== "undefined" && popBetState && popBetState.phase === "playing") return true;
      if (typeof shadowTimerInterval !== "undefined" && shadowTimerInterval !== null) return true;
      if (typeof currentRoomCode !== "undefined" && currentRoomCode !== null) return true;
      if (document.getElementById("mythicOpenOverlay")) return true;
    } catch (_) {}
    return false;
  }

  function trimCatalogToCap() {
    if (characterCatalog.size <= MAX_CATALOG_SIZE) return;
    const all = Array.from(characterCatalog.values());
    all.sort((a, b) => {
      const aLim = LIMITED_CAPS[a.rarity] ? 1 : 0;
      const bLim = LIMITED_CAPS[b.rarity] ? 1 : 0;
      if (aLim !== bLim) return bLim - aLim;
      return Number(b.favorites || 0) - Number(a.favorites || 0);
    });
    const kept = all.slice(0, MAX_CATALOG_SIZE);
    characterCatalog.clear();
    for (let i = 0; i < kept.length; i++) {
      characterCatalog.set(kept[i].id, kept[i]);
    }
    cachedRarityPools = null;
  }

  function cleanDescription(raw) {
    if (!raw) return "";
    return raw
      .replace(/~!([\s\S]*?)!~/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~`#>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 420);
  }

  function makeFallbackSvg(name, rarity) {
    const safe = encodeURIComponent((name || "Hero").slice(0, 14));
    const r = encodeURIComponent(rarity || "R");
    return `data:image/svg+xml;charset=utf-8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='420'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%231b2345'/><stop offset='100%25' stop-color='%230b0f1e'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g)'/><text x='50%25' y='46%25' fill='%23f5c542' font-size='42' font-weight='bold' text-anchor='middle'>${r}</text><text x='50%25' y='58%25' fill='%23ffffff' font-size='20' text-anchor='middle'>${safe}</text></svg>`;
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
      if (score > bestScore) {
        bestScore = score;
        best = m;
      }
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

  function registerCharacter(raw, shouldSave = true, skipAutoEpic = false) {
    const id = Number(raw.id);
    const imgUrl = upgradeImageUrl(raw.image);
    if (!id || !imgUrl || imgUrl.includes("default.jpg")) return null;
    const prev = characterCatalog.get(id);
    const wasNew = !prev;
    const preservedEpic = (prev?.epicGallery?.length && prev?.image) ? prev.image : imgUrl;
    const incomingBio = String(raw.bioEn || "").trim();
    const prevBio = String(prev?.bioEn || "").trim();
    const bestBio = (incomingBio && (!prevBio || (incomingBio.length > prevBio.length && !/is a character from/i.test(incomingBio))))
      ? incomingBio
      : (prevBio || `${raw.name || "Hero"} is a character from ${raw.anime || "anime"}.`);

    const rawGallery = Array.isArray(raw.epicGallery) ? raw.epicGallery.map(upgradeImageUrl).filter(Boolean).slice(0, 60) : undefined;
    const prevGallery = Array.isArray(prev?.epicGallery) && prev.epicGallery.length ? prev.epicGallery : undefined;
    const rawOrig = raw.origImage ? upgradeImageUrl(raw.origImage) : "";
    const resolvedOrig = prev?.origImage
      || (/anilist\.co/i.test(rawOrig) ? rawOrig : (/anilist\.co/i.test(imgUrl) ? imgUrl : (rawOrig || imgUrl)));
    const obj = {
      id,
      name: raw.name || prev?.name || "Anime Hero",
      nativeName: raw.nativeName || prev?.nativeName || "",
      altNames: (Array.isArray(raw.altNames) && raw.altNames.length) ? raw.altNames : (prev?.altNames || []),
      anime: (raw.anime && raw.anime !== "Anime Legend") ? raw.anime : (prev?.anime || "Anime Legend"),
      genres: (Array.isArray(raw.genres) && raw.genres.length) ? raw.genres : (prev?.genres || []),
      isAdult: Boolean(raw.isAdult || raw.isAdultMedia),
      favorites: Math.max(Number(raw.favorites || raw.favourites || 0), Number(prev?.favorites || 0)),
      image: preservedEpic,
      origImage: resolvedOrig,
      epicGallery: prevGallery || rawGallery,
      bioEn: bestBio.slice(0, 420)
    };
    if (isBlockedFranchiseChar(obj)) return null;
    if (!raw.allowAlbumImport && typeof isAllowedAnimeCharacter === "function" && !isAllowedAnimeCharacter(obj)) return null;
    obj.rarity = classifyStrictRarity(obj);
    const prevSuppress = suppressAutoEpicQueue;
    if (skipAutoEpic) suppressAutoEpicQueue = true;
    try {
      characterCatalog.set(id, obj);
    } finally {
      suppressAutoEpicQueue = prevSuppress;
    }
    if (shouldSave) saveCharCache();
    scheduleAlbumsAutoRefresh();
    if (wasNew && !skipAutoEpic && !suppressAutoEpicQueue && typeof window._monarchQueueNewCharEpic === "function") {
      window._monarchQueueNewCharEpic(obj);
    }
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
              nodes { type format isAdult episodes chapters title { romaji english } genres }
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
      if (node?.isAdult) return;
      const animeTitle = node?.title?.english || node?.title?.romaji || "Anime Legend";
      registerCharacter({
        id: item.id,
        name: item.name?.full,
        nativeName: item.name?.native || "",
        altNames: Array.isArray(item.name?.alternative) ? item.name.alternative.filter(Boolean).slice(0, 6) : [],
        anime: animeTitle,
        genres: node?.genres || [],
        isAdult: Boolean(node?.isAdult),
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
    const saved = Number(localStorage.getItem(CURSOR_KEY)) || 1;
    return Math.max(1, saved);
  }

  async function loadNextCatalogBatch(showNotice = false) {
    if (isFetchingAniList || !navigator.onLine) return 0;
    if (!showNotice && isGameplayBusy()) return 0;

    const cap = showNotice ? MAX_CATALOG_SIZE + 500 : MAX_CATALOG_SIZE;
    if (characterCatalog.size >= cap) {
      if (showNotice && typeof showToast === "function") {
        showToast(`✅ ${characterCatalog.size} / ${cap}`);
      }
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
        if (typeof updateHud === "function") updateHud();
        if (document.getElementById("viewCodex")?.classList.contains("active") && typeof renderCodex === "function") {
          renderCodex();
        }
      }
      if (showNotice && typeof showToast === "function") {
        showToast(added > 0 ? `+${added} (${characterCatalog.size})` : "⏳ ...");
      }
    } catch (_) {} finally {
      isFetchingAniList = false;
    }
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
      if (typeof initStartScreenBackground === "function") initStartScreenBackground();
      if (typeof updateHud === "function") updateHud();
      if (document.getElementById("viewCodex")?.classList.contains("active") && typeof renderCodex === "function") {
        renderCodex();
      }
    } catch (_) {} finally {
      isFetchingAniList = false;
    }
  }

  /* =========================================================
     7. الترجمة الفورية للسيرة والتلميحات
  ========================================================= */
  const INSTANT_BIO_DICT = {
    "satoru gojo": {
      ar: "أقوى ساحر جوجوتسو في عصره، يمتلك عيني الستة وتقنية اللامحدود وتوسع نطاق الفراغ اللامتناهي.",
      fr: "Le plus puissant exorciste de son époque, possesseur des Six Yeux, du Pouvoir de l'Infini et de la Sphère de l'Espace Infini.",
      ja: "現代最強の呪術師。六眼と無下限呪術、領域展開『無量空処』を操る。"
    },
    "satoru gojou": {
      ar: "أقوى ساحر جوجوتسو في عصره، يمتلك عيني الستة وتقنية اللامحدود وتوسع نطاق الفراغ اللامتناهي.",
      fr: "Le plus puissant exorciste de son époque, possesseur des Six Yeux, du Pouvoir de l'Infini et de la Sphère de l'Espace Infini.",
      ja: "現代最強の呪術師。六眼と無下限呪術、領域展開『無量空処』を操る。"
    },
    "ryomen sukuna": {
      ar: "ملك اللعنات الأسطوري، يُعرف بقوته التدميرية الهائلة ومهارته القتالية المطلقة.",
      fr: "Le légendaire Roi des Fléaux, redouté pour sa puissance destructrice écrasante et son Territoire Malveillant.",
      ja: "伝説の『呪いの王』。圧倒的な破壊力と領域展開『伏魔御厨子』を誇る。"
    },
    "sung jin-woo": {
      ar: "ملك الظلال الذي ارتقى من أضعف صياد إلى قوة لا تُقهر قادر على إحياء جيش من الظلال.",
      fr: "Le Monarque des Ombres, passé du chasseur le plus faible à une force invincible capable de relever une armée d'ombres.",
      ja: "最弱のハンターから無敵の『影の君主』へと覚醒し、影の軍団を率いる。"
    },
    "jin-u seong": {
      ar: "ملك الظلال الذي ارتقى من أضعف صياد إلى قوة لا تُقهر قادر على إحياء جيش من الظلال.",
      fr: "Le Monarque des Ombres, passé du chasseur le plus faible à une force invincible capable de relever une armée d'ombres.",
      ja: "最弱のハンターから無敵の『影の君主』へと覚醒し、影の軍団を率いる。"
    },
    "son goku": {
      ar: "مقاتل سايان نشأ على الأرض ويعشق تحدي الأقوى باستمرار حتى وصوله للغريزة الفائقة.",
      fr: "Guerrier Saiyan élevé sur Terre qui repousse sans cesse ses limites jusqu'à maîtriser l'Ultra Instinct.",
      ja: "地球で育ったサイヤ人の戦士。常に強敵との戦いを求め、ついに『身勝手の極意』へと到達した。"
    },
    "gokuu son": {
      ar: "مقاتل سايان نشأ على الأرض ويعشق تحدي الأقوى باستمرار حتى وصوله للغريزة الفائقة.",
      fr: "Guerrier Saiyan élevé sur Terre qui repousse sans cesse ses limites jusqu'à maîtriser l'Ultra Instinct.",
      ja: "地球で育ったサイヤ人の戦士。常に強敵との戦いを求め、ついに『身勝手の極意』へと到達した。"
    },
    "monkey d. luffy": {
      ar: "قبطان قراصنة قبعة القش الساعي ليصبح ملك القراصنة بقدرة فاكهة المطاط والتحول الخامس.",
      fr: "Capitaine de l'équipage du Chapeau de Paille rêvant de devenir le Roi des Pirates avec le Gear 5.",
      ja: "海賊王を目指して大海原を駆け抜ける麦わらの一味の船長。ゴムゴムの実とギア5の力を持つ。"
    },
    "luffy monkey": {
      ar: "قبطان قراصنة قبعة القش الساعي ليصبح ملك القراصنة بقدرة فاكهة المطاط والتحول الخامس.",
      fr: "Capitaine de l'équipage du Chapeau de Paille rêvant de devenir le Roi des Pirates avec le Gear 5.",
      ja: "海賊王を目指して大海原を駆け抜ける麦わらの一味の船長。ゴムゴムの実とギア5の力を持つ。"
    },
    "tanjirou kamado": {
      ar: "صياد شياطين رحيم القلب يتقن تنفس الماء وتنفس الشمس، ويقاتل لإنقاذ أخته نيزوكو وإعادتها إلى إنسانة.",
      fr: "Pourfendeur au grand cœur maîtrisant le Souffle de l'Eau et du Soleil pour rendre forme humaine à Nezuko.",
      ja: "優しい心を持つ鬼殺隊士。水の呼吸とヒノカミ神楽を使い、妹・禰豆子を人間に戻すため戦う。"
    },
    "tanjiro kamado": {
      ar: "صياد شياطين رحيم القلب يتقن تنفس الماء وتنفس الشمس، ويقاتل لإنقاذ أخته نيزوكو وإعادتها إلى إنسانة.",
      fr: "Pourfendeur au grand cœur maîtrisant le Souffle de l'Eau et du Soleil pour rendre forme humaine à Nezuko.",
      ja: "優しい心を持つ鬼殺隊士。水の呼吸とヒノカミ神楽を使い、妹・禰豆子を人間に戻すため戦う。"
    },
    "naruto uzumaki": {
      ar: "نينجا من قرية كونوها يحمل ثعلب الذيول التسعة كوراما وحقق حلمه بأن يصبح الهوكاغي السابع.",
      fr: "Ninja de Konoha porteur du démon renard à neuf queues Kurama, devenu le Septième Hokage.",
      ja: "九尾の狐・九喇嘛を宿す木ノ葉隠れの忍。仲間との絆を胸に七代目火影となった。"
    },
    "ichigo kurosaki": {
      ar: "شينيغامي بديل يحمل نصل زانغيتسو ويحمي عالم الأحياء والأرواح بقوى الشينيغامي والهولو والكوينسي.",
      fr: "Shinigami remplaçant maniant Zangetsu pour protéger les vivants et les âmes.",
      ja: "斬月を振るう死神代行。現世と屍魂界を守るため死神・虚・滅却師の力で戦う。"
    },
    "arthur leywin": {
      ar: "ملك سابق تُجسّد في عالم السحر، يمتلك قوة قلب العالم (Realmheart) ويتحكم بالأثير والنصل الروحي.",
      fr: "Ancien roi réincarné dans un monde de magie, maniant Realmheart et l'Éther.",
      ja: "前世の王が魔法世界へ転生した少年。神域の力とエーテルを操る。"
    },
    "kallavan": {
      ar: "من ذوي الرتب العالية في برج الإله، وكان قائد الفيلق الرابع في جيش الملك زاهارد.",
      fr: "Haut-Rang de la Tour de Dieu et ancien commandant du 4e corps d'armée de Jahad.",
      ja: "ザハード軍第4軍団長を務めた神之塔のハイランカー。"
    }
  };

  function isValidTranslationForLang(tr, sourceEn, lang) {
    if (!tr || typeof tr !== "string") return false;
    const clean = tr.trim();
    if (!clean || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE/i.test(clean)) return false;
    const normStr = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u3040-\u30ff\u4e00-\u9fff]+/g, "");
    if (normStr(clean) === normStr(sourceEn)) return false;
    if (lang === "ar" && !/[\u0600-\u06FF]/.test(clean)) return false;
    if (lang === "ja" && !/[\u3040-\u30FF\u4E00-\u9FFF]/.test(clean)) return false;
    return true;
  }

  function cleanTrimAtWord(str, maxLen = 340) {
    const s = String(str || "").replace(/\s+/g, " ").trim();
    if (s.length <= maxLen) return s;
    const cut = s.slice(0, maxLen);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-]+$/, "").trim();
  }

  async function getTranslatedText(cacheKey, textEn) {
    const lang = state.lang || "ar";
    const clippedEn = cleanTrimAtWord(textEn, 360);
    if (lang === "en" || !clippedEn) return clippedEn;
    const fullKey = `${cacheKey}_${lang}`;
    if (isValidTranslationForLang(transCache[fullKey], clippedEn, lang)) return transCache[fullKey];
    const idbHit = await idbGet("trans", fullKey).catch(() => null);
    if (idbHit && isValidTranslationForLang(idbHit.v, clippedEn, lang)) {
      transCache[fullKey] = idbHit.v;
      return idbHit.v;
    }
    if (!navigator.onLine) return "";

    const tl = lang;
    // 1) Google Translate CORS endpoint (أسرع وأكثر ثباتاً لجميع اللغات)
    try {
      const gRes = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t&q=${encodeURIComponent(clippedEn)}`);
      if (gRes.ok) {
        const gData = await gRes.json();
        const tr = Array.isArray(gData?.[0]) ? gData[0].map((seg) => seg?.[0] || "").join("").trim() : "";
        if (isValidTranslationForLang(tr, clippedEn, lang)) {
          transCache[fullKey] = tr;
          saveTransKeyToVault(fullKey, tr);
          try { localStorage.setItem(CACHE_TRANS_KEY, JSON.stringify(transCache)); } catch (_) {}
          return tr;
        }
      }
    } catch (_) {}

    // 2) Google Chrome Translate fallback
    try {
      const cRes = await fetch(`https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=${tl}&q=${encodeURIComponent(clippedEn)}`);
      if (cRes.ok) {
        const cData = await cRes.json();
        const tr = Array.isArray(cData) ? (Array.isArray(cData[0]) ? String(cData[0][0] || "") : String(cData[0] || "")) : "";
        if (isValidTranslationForLang(tr, clippedEn, lang)) {
          transCache[fullKey] = tr;
          saveTransKeyToVault(fullKey, tr);
          try { localStorage.setItem(CACHE_TRANS_KEY, JSON.stringify(transCache)); } catch (_) {}
          return tr;
        }
      }
    } catch (_) {}

    // 3) MyMemory fallback
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clippedEn)}&langpair=en|${lang}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const tr = data?.responseData?.translatedText || "";
        if (isValidTranslationForLang(tr, clippedEn, lang)) {
          transCache[fullKey] = tr;
          saveTransKeyToVault(fullKey, tr);
          try { localStorage.setItem(CACHE_TRANS_KEY, JSON.stringify(transCache)); } catch (_) {}
          return tr;
        }
      }
    } catch (_) {}

    return "";
  }

  function hashBioText(str) {
    let h = 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return (h >>> 0).toString(36);
  }

  const TRIVIA_STOP_WORDS = new Set([
    "the", "of", "and", "from", "san", "kun", "chan", "sama", "dono", "von", "van", "del", "der", "den", "la", "le", "el", "al",
    "no", "ni", "wa", "wo", "de", "son", "portgas", "monkey", "donquixote", "charlotte", "vinsmoke", "trafalgar"
  ]);

  function escapeRegExpSafe(str) {
    return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function enrichCharAliases(charObj) {
    if (!charObj) return charObj;
    const cid = Number(charObj.charId || charObj.id || 0);
    const cat = cid && typeof characterCatalog !== "undefined" ? characterCatalog.get(cid) : null;
    if (!cat || cat === charObj) return charObj;
    return {
      ...cat,
      ...charObj,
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
    // التعامل مع تكرار مقطع مثل Jagasaki / Jagasasaki
    if (low.length >= 6) {
      for (let i = 2; i < low.length - 3; i++) {
        const pair = low.slice(i, i + 2);
        if (/^[a-z]{2}$/.test(pair)) {
          set.add(low.slice(0, i + 2) + pair + low.slice(i + 2));
        }
      }
    }
    return Array.from(set).filter((v) => v.length >= 3);
  }

  function collectCharacterNameTargets(charObj) {
    const c = enrichCharAliases(charObj) || {};
    const rawNames = [c.name, ...(Array.isArray(c.altNames) ? c.altNames : [])]
      .map((s) => String(s || "").trim())
      .filter(Boolean);
    const nativeParts = String(c.nativeName || "")
      .split(/[・\s()（）「」]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);

    const phrases = new Set();
    const tokens = new Set();
    const firstLastPairs = [];

    rawNames.forEach((full) => {
      if (full.length >= 2) phrases.add(full);
      const cleaned = full.replace(/[()[\]"'«»]/g, " ");
      const words = cleaned.split(/[\s,./\-]+/).map((w) => w.trim()).filter(Boolean);
      const sigWords = words.filter((w) => w.length >= 3 && !TRIVIA_STOP_WORDS.has(w.toLowerCase()));
      if (words.length >= 2) {
        const f = words[0];
        const l = words[words.length - 1];
        if (f.length >= 3 && l.length >= 3) {
          firstLastPairs.push([f, l]);
        }
      }
      sigWords.forEach((w) => {
        expandRomanizedVariants(w).forEach((v) => tokens.add(v));
      });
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
    } catch (_) {
      return null;
    }
  }

  function maskCharacterNamePreTranslation(rawEn, charObj, placeholder = "this character") {
    let txt = String(rawEn || "").trim();
    if (!txt) return "";
    const targets = collectCharacterNameTargets(charObj);
    const poss = placeholder === "???" ? "???" : (placeholder === "this character" ? "their" : `${placeholder}'s`);

    targets.firstLastPairs.forEach(([f, l]) => {
      const fEsc = escapeRegExpSafe(f);
      const lEsc = escapeRegExpSafe(l);
      const midRx = "(?:\\s+[A-Z][\\w'’\\-]+){0,3}\\s+";
      const reFL = new RegExp(`\\b${fEsc}${midRx}${lEsc}(?:'s|’s)?\\b`, "gi");
      const reLF = new RegExp(`\\b${lEsc}${midRx}${fEsc}(?:'s|’s)?\\b`, "gi");
      txt = txt.replace(reFL, (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
      txt = txt.replace(reLF, (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
    });

    targets.phrases.forEach((ph) => {
      const esc = escapeRegExpSafe(ph);
      const re = new RegExp(`\\b${esc}(?:'s|’s)?\\b`, "gi");
      txt = txt.replace(re, (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
    });

    targets.tokens.forEach((tok) => {
      const esc = escapeRegExpSafe(tok);
      const re = new RegExp(`\\b${esc}(?:'s|’s)?\\b`, "gi");
      txt = txt.replace(re, (m) => (m.endsWith("'s") || m.endsWith("’s") ? poss : placeholder));
    });

    targets.nativeParts.forEach((np) => {
      txt = txt.split(np).join(placeholder);
    });

    const phEsc = escapeRegExpSafe(placeholder);
    txt = txt.replace(new RegExp(`(${phEsc})(?:,?\\s*(?:also\\s+)?(?:known\\s+as|nicknamed|called|aliased)\\s+${phEsc})+`, "gi"), placeholder);
    txt = txt.replace(new RegExp(`(?:${phEsc}\\s*){2,}`, "gi"), `${placeholder} `).replace(/\s+/g, " ").trim();
    return txt;
  }

  function maskCharacterNameInText(text, charObj) {
    let out = String(text || "").trim();
    if (!out) return "";
    const targets = collectCharacterNameTargets(charObj);

    targets.firstLastPairs.forEach(([f, l]) => {
      const fEsc = escapeRegExpSafe(f);
      const lEsc = escapeRegExpSafe(l);
      out = out.replace(new RegExp(`\\b${fEsc}(?:\\s+[\\w'’\\-]+){0,3}\\s+${lEsc}(?:'s|’s)?\\b`, "gi"), "???");
      out = out.replace(new RegExp(`\\b${lEsc}(?:\\s+[\\w'’\\-]+){0,3}\\s+${fEsc}(?:'s|’s)?\\b`, "gi"), "???");
    });

    targets.phrases.forEach((ph) => {
      out = out.replace(new RegExp(`\\b${escapeRegExpSafe(ph)}(?:'s|’s)?\\b`, "gi"), "???");
    });

    targets.tokens.forEach((tok) => {
      out = out.replace(new RegExp(`\\b${escapeRegExpSafe(tok)}(?:'s|’s)?\\b`, "gi"), "???");
    });

    targets.nativeParts.forEach((np) => {
      out = out.split(np).join("???");
    });

    // إخفاء التعريب الصوتي للأسماء في النصوص المترجمة (مثل ليشت / تودوروكي / جاغاساكي)
    targets.tokens.forEach((tok) => {
      const arRx = buildArabicPhoneticRegex(tok);
      if (arRx) {
        out = out.replace(arRx, (_, lead) => `${lead || ""}???`);
      }
    });

    // إخفاء أي كلمة بين توكنين تم إخفاؤهما سابقاً مثل "??? جيكلاند ???"
    out = out.replace(/\?\?\?\s+[\u0600-\u06FFA-Za-z'’\-]{2,18}\s+\?\?\?/g, "???");
    out = out.replace(/(?:\?\?\?[\s،,]*){2,}/g, "??? ").replace(/\s+/g, " ").trim();
    return out;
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
        if (nd.image?.large) cur.image = upgradeImageUrl(nd.image.large);
        if (node) {
          cur.anime = node.title?.english || node.title?.romaji || cur.anime;
          if (Array.isArray(node.genres) && node.genres.length) cur.genres = node.genres;
        }
        saveCharCache();
      }
      return richBio;
    } catch (_) {
      return "";
    }
  }

  async function getTranslatedBio(charObj) {
    const lang = state.lang || "ar";
    const keyName = String(charObj?.name || "").toLowerCase().trim();
    const animeLow = String(charObj?.anime || "").toLowerCase().trim();
    if (keyName === "x" && /to be hero/i.test(animeLow)) {
      return pickLang({
        ar: "البطل الغامض المصنّف رقم 1 في عالم To Be Hero X؛ يمتلك قدرة أسطورية على التلاعب بالأبعاد والواقع بفرقعة أصابعه ولم يُهزم قط.",
        en: "The mysterious undefeated #1 hero of To Be Hero X, capable of bending dimensions and reality with a snap of his fingers.",
        fr: "Le mystérieux héros n°1 invaincu de To Be Hero X, capable de manipuler les dimensions et la réalité d'un claquement de doigts.",
        ja: "『To Be Hero X』で無敗のランキング1位を誇る謎のヒーロー。指を鳴らすだけで次元と現実を操る伝説の力を持つ。"
      });
    }
    if (lang !== "en" && INSTANT_BIO_DICT[keyName]?.[lang]) {
      return INSTANT_BIO_DICT[keyName][lang];
    }
    const rawBio = cleanTrimAtWord(charObj?.bioEn || `${charObj?.name || "Hero"} from ${charObj?.anime || "Anime"}.`, 360);
    if (lang === "en") return rawBio;
    const translated = await Promise.race([
      getTranslatedText(`bio_${charObj?.id || 0}_${hashBioText(rawBio)}`, rawBio),
      new Promise((resolve) => setTimeout(() => resolve(""), 4800))
    ]);
    if (translated && translated.trim()) return translated;
    const iconic = ICONIC_CLUES.find((x) => x.re.test(charObj?.name || ""));
    if (iconic) {
      if (lang === "ar" && iconic.clueAr) return iconic.clueAr;
      if (iconic.clues?.[lang]) return iconic.clues[lang];
    }
    return rawBio;
  }

  async function getTranslatedBioForTrivia(charObj) {
    const lang = state.lang || "ar";
    const rich = enrichCharAliases(charObj);
    const keyName = String(rich?.name || "").toLowerCase().trim();
    const animeLow = String(rich?.anime || "").toLowerCase().trim();
    if (keyName === "x" && /to be hero/i.test(animeLow)) {
      const xTxt = pickLang({
        ar: "بطل غامض مصنّف رقم 1 في عالم To Be Hero X؛ يمتلك قدرة أسطورية على التلاعب بالأبعاد والواقع بفرقعة أصابعه ولم يُهزم قط.",
        en: "The mysterious undefeated #1 hero of To Be Hero X, capable of bending dimensions and reality with a snap of his fingers.",
        fr: "Le mystérieux héros n°1 invaincu de To Be Hero X, capable de manipuler les dimensions et la réalité d'un claquement de doigts.",
        ja: "『To Be Hero X』で無敗のランキング1位を誇る謎のヒーロー。指を鳴らすだけで次元と現実を操る伝説の力を持つ。"
      });
      return maskCharacterNameInText(xTxt, rich);
    }
    if (lang !== "en" && INSTANT_BIO_DICT[keyName]?.[lang]) {
      return maskCharacterNameInText(INSTANT_BIO_DICT[keyName][lang], rich);
    }
    const rawBio = rich?.bioEn || `Character from ${rich?.anime || "Anime"}.`;
    const preMasked = cleanTrimAtWord(maskCharacterNamePreTranslation(rawBio, rich, lang === "en" ? "???" : "this character"), 350);
    if (lang === "en") return maskCharacterNameInText(preMasked, rich);

    let tr = "";
    try {
      tr = await Promise.race([
        getTranslatedText(`tbio3_${rich?.id || 0}_${hashBioText(preMasked)}`, preMasked),
        new Promise((resolve) => setTimeout(() => resolve(""), 4800))
      ]);
    } catch (_) {}

    if (tr && isValidTranslationForLang(tr, preMasked, lang)) {
      return maskCharacterNameInText(tr, rich);
    }

    // بديل فوري بلغة اللاعب المختارة كي لا يظهر نص إنجليزي أبداً في الألغاز
    const iconic = ICONIC_CLUES.find((x) => x.re.test(rich?.name || ""));
    if (iconic) {
      const locClue = (iconic.clues && iconic.clues[lang]) || (lang === "ar" ? iconic.clueAr : (lang === "en" ? iconic.clueEn : ""));
      if (locClue) return maskCharacterNameInText(locClue, rich);
    }
    const fallbackLocalized = pickLang({
      ar: `شخصية بارزة من عالم ${rich?.anime || "الأنمي"} بتصنيف ${rich?.rarity || "مميز"} تمتلك تاريخاً وقدرات قتالية فريدة.`,
      en: preMasked,
      fr: `Personnage majeur de ${rich?.anime || "l'anime"} (${rich?.rarity || "Elite"}) doté d'une histoire et de pouvoirs uniques.`,
      ja: `『${rich?.anime || "アニメ"}』に登場する${rich?.rarity || ""}ランクの主要キャラクター。独自の能力と物語を持つ。`
    });
    return maskCharacterNameInText(fallbackLocalized, rich);
  }
  if (typeof globalThis !== "undefined") {
    globalThis.__monarchGetTranslatedText = getTranslatedText;
    globalThis.__monarchGetTranslatedBio = getTranslatedBio;
    globalThis.__monarchGetTranslatedBioForTrivia = getTranslatedBioForTrivia;
  }

  const EPIC_TITLES_CATALOG = [
    {
      id: "pirate_king",
      icon: "🏴‍☠️",
      names: { ar: "ملك القراصنة", en: "Pirate King", fr: "Roi des Pirates", ja: "海賊王" },
      rewardGems: 100,
      reqs: [
        { type: "cards", target: 40 },
        { type: "duels", target: 10 },
        { type: "trophies", target: 300 }
      ]
    },
    {
      id: "sword_saint",
      icon: "⚔️",
      names: { ar: "قديس السيوف", en: "Sword Saint", fr: "Saint de l'Épée", ja: "剣聖" },
      rewardGems: 150,
      reqs: [
        { type: "shadow", target: 15 },
        { type: "trivia", target: 15 },
        { type: "ssrPlus", target: 5 }
      ]
    },
    {
      id: "shadow_monarch",
      icon: "🌑",
      names: { ar: "ملك الظلال", en: "Shadow Monarch", fr: "Monarque des Ombres", ja: "影の君主" },
      rewardGems: 220,
      reqs: [
        { type: "shadow", target: 25 },
        { type: "packs", target: 40 },
        { type: "trophies", target: 800 }
      ]
    },
    {
      id: "soul_reaper",
      icon: "💀",
      names: { ar: "قائد الشينيغامي", en: "Captain of Reapers", fr: "Capitaine des Faucheurs", ja: "死神隊長" },
      rewardGems: 300,
      reqs: [
        { type: "cards", target: 120 },
        { type: "pop", target: 25 },
        { type: "urPlus", target: 8 }
      ]
    },
    {
      id: "phantom_emperor",
      icon: "👁️",
      names: { ar: "إمبراطور الأوهام", en: "Phantom Emperor", fr: "Empereur Fantôme", ja: "幻影皇帝" },
      rewardGems: 400,
      reqs: [
        { type: "trivia", target: 45 },
        { type: "duels", target: 30 },
        { type: "albums", target: 2 }
      ]
    },
    {
      id: "demon_overlord",
      icon: "😈",
      names: { ar: "ملك الشياطين", en: "Demon Overlord", fr: "Seigneur Démon", ja: "魔王" },
      rewardGems: 550,
      reqs: [
        { type: "packs", target: 100 },
        { type: "cards", target: 220 },
        { type: "trophies", target: 1800 }
      ]
    },
    {
      id: "crimson_pillar",
      icon: "🔥",
      names: { ar: "الهاشيرا القرمزي", en: "Crimson Pillar", fr: "Pilier Cramoisi", ja: "紅蓮の柱" },
      rewardGems: 750,
      reqs: [
        { type: "shadow", target: 50 },
        { type: "pop", target: 40 },
        { type: "spOwned", target: 3 }
      ]
    },
    {
      id: "god_of_destruction",
      icon: "💥",
      names: { ar: "حاكم الدمار", en: "God of Destruction", fr: "Dieu de la Destruction", ja: "破壊神" },
      rewardGems: 1000,
      reqs: [
        { type: "duels", target: 60 },
        { type: "cards", target: 350 },
        { type: "trophies", target: 3500 },
        { type: "spOwned", target: 5 }
      ]
    },
    {
      id: "void_sorcerer",
      icon: "♾️",
      names: { ar: "ساحر اللانهاية", en: "Sorcerer of Infinity", fr: "Sorcier de l'Infini", ja: "無限の呪術師" },
      rewardGems: 1400,
      reqs: [
        { type: "trivia", target: 100 },
        { type: "shadow", target: 80 },
        { type: "albums", target: 5 },
        { type: "trophies", target: 6000 }
      ]
    },
    {
      id: "supreme_omni_king",
      icon: "👑",
      names: { ar: "الحاكم الأعلى للأكوان", en: "Supreme Omni-King", fr: "Roi Suprême des Univers", ja: "全宇宙の頂点" },
      rewardGems: 2500,
      reqs: [
        { type: "cards", target: 500 },
        { type: "spOwned", target: 10 },
        { type: "duels", target: 100 },
        { type: "trophies", target: 10000 }
      ]
    }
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
      if (Object.values(it.names).includes(raw)) {
        return `${it.icon} ${it.names[lang] || it.names.en}`;
      }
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
    { re: /itachi/i, icon: "🐦‍⬛", clueEn: "Crows, Tsukuyomi, Amaterasu & Susanoo", clueAr: "الغربان، التسوكويومي، الأماتيراس والـسوسانو." },
    { re: /kakashi/i, icon: "📖", clueEn: "Copy Ninja, Masked Face, Raikiri & Kamui", clueAr: "النينجا الناسخ، القناع، رايكيري وتقنية الكاموي." },
    { re: /levi/i, icon: "🗡️", clueEn: "ODM Gear, Dual Blades & Humanity's Strongest Soldier", clueAr: "عدة المناورة، النصلان المزدوجان وأقوى جندي للبشرية." },
    { re: /eren/i, icon: "⚡", clueEn: "Attack Titan, Founding Titan & Rumbling", clueAr: "العملاق المهاجم، العملاق المؤسس ودكّ الأرض." },
    { re: /jin-?woo|jin-u/i, icon: "🌑", clueEn: "Twin Daggers, 'Arise' Command & Shadow Monarch Army", clueAr: "الخنجران التوأم، أمر «انهض» وجيش ملك الظلال." },
    { re: /saitama/i, icon: "🥊", clueEn: "Yellow Suit, Red Gloves & One Punch", clueAr: "البدلة الصفراء، القفازات الحمراء واللكمة الواحدة القاضية." },
    { re: /light yagami/i, icon: "📓", clueEn: "Black Notebook that kills anyone whose name is written in it", clueAr: "مفكرة سوداء تقتل كل من يُكتب اسمه فيها." },
    { re: /ichigo/i, icon: "🗡️", clueEn: "Zangetsu, Bankai, Getsuga Tenshou & Soul Reaper", clueAr: "زانغيتسو، البانكاي، غيتسوغا تينشو وحاصد الأرواح." },
    { re: /ulquiorra/i, icon: "🦇", clueEn: "4th Espada, Lanza del Relámpago & Segunda Etapa", clueAr: "الإسبادا الرابع، رمح البرق والتحول الثاني (Segunda Etapa)." },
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
    const lang = state.lang || "ar";
    const iconic = ICONIC_CLUES.find((x) => x.re.test(ch.name || ""));
    if (iconic) {
      return {
        icon: iconic.icon,
        textEn: maskCharacterNamePreTranslation(iconic.clueEn, ch, "this character"),
        textAr: maskCharacterNameInText(iconic.clueAr, ch),
        textLocal: lang === "ar" ? maskCharacterNameInText(iconic.clueAr, ch) : (iconic.clues?.[lang] ? maskCharacterNameInText(iconic.clues[lang], ch) : null)
      };
    }
    const bio = (ch.bioEn || "").trim();
    const sentences = bio.split(/(?<=[.!?])\s+/).filter((s) => s.length > 18);
    const chosen = sentences[0] || "";
    if (!chosen) {
      return {
        icon: "✨",
        textEn: `Notable ${ch.rarity || ""} character from ${ch.anime || "Anime"}.`,
        textAr: `شخصية بارزة بتصنيف ${ch.rarity || ""} من أنمي ${ch.anime || "الأنمي"}.`,
        textLocal: pickLang({
          ar: `شخصية بارزة بتصنيف ${ch.rarity || ""} من أنمي ${ch.anime || "الأنمي"}.`,
          en: `Notable ${ch.rarity || ""} character from ${ch.anime || "Anime"}.`,
          fr: `Personnage remarquable de rang ${ch.rarity || ""} de ${ch.anime || "l'anime"}.`,
          ja: `『${ch.anime || "アニメ"}』に登場する${ch.rarity || ""}ランクの実力者。`
        }),
        isTemplate: true
      };
    }
    const maskedPre = cleanTrimAtWord(maskCharacterNamePreTranslation(chosen, ch, "this character"), 180);
    return { icon: "✨", textEn: maskedPre, textAr: null, textLocal: lang === "en" ? maskedPre : null };
  }
  /* === نهاية الجزء 2 من 8 (الصق الجزء 3 مباشرة هنا) === */
  /* =========================================================
     8. الصوت، الاهتزاز، الإشعارات، اللغات، والمزامنة السحابية الكاملة
  ========================================================= */
  let toastTimer = null;
  let toastAnimTimer = null;
  let toastSeq = 0;
  let incomingChallengesCache = [];
  let leaderboardPlayersCache = [];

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
    let dragging = false;
    let startX = 0;
    let lastDx = 0;
    let startAt = 0;

    const getX = (ev) => (ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.changedTouches && ev.changedTouches[0] ? ev.changedTouches[0].clientX : ev.clientX);

    const onStart = (ev) => {
      if (!el.classList.contains("show")) return;
      dragging = true;
      startX = getX(ev);
      lastDx = 0;
      startAt = Date.now();
      clearTimeout(toastTimer);
      el.style.transition = "none";
      el.style.cursor = "grabbing";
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
      dragging = false;
      el.style.cursor = "grab";
      const elapsed = Date.now() - startAt;
      if (Math.abs(lastDx) >= 42) {
        dismissToastNow(lastDx);
      } else if (Math.abs(lastDx) < 8 && elapsed < 320) {
        dismissToastNow(0);
      } else {
        el.style.transition = "translate 0.18s ease, opacity 0.18s ease";
        el.style.translate = "0px 0px";
        el.style.opacity = "";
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
    clearTimeout(toastTimer);
    clearTimeout(toastAnimTimer);
    el.style.transition = "";
    el.style.translate = "0px 0px";
    el.style.opacity = "";
    el.style.pointerEvents = "";
    el.style.direction = (state.lang || "ar") === "ar" ? "rtl" : "ltr";
    const safe = escapeToastHtml(msg).replace(/([+-]\d[\d.,KMB]*)/g, '<span class="ltr-num">$1</span>');
    el.innerHTML = safe;
    el.classList.add("show");
    toastTimer = setTimeout(() => {
      if (toastSeq === mySeq) dismissToastNow(0);
    }, 2100);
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
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.06);
          gain.gain.setValueAtTime(0.001, now + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.06 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.06 + 0.32);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.35);
        });
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        if (type === "win") {
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.25);
        } else {
          osc.frequency.setValueAtTime(440, now);
          gain.gain.setValueAtTime(0.04, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.08);
        }
      }
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 800);
    } catch (_) {}
  }
  let bgmCtx = null;
  let bgmBuffer = null;
  let bgmSource = null;
  let bgmLoading = false;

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
        const arr = await res.arrayBuffer();
        bgmBuffer = await bgmCtx.decodeAudioData(arr);
        bgmLoading = false;
      }

      if (!state.bgmEnabled || bgmSource) return;
      const srcNode = bgmCtx.createBufferSource();
      const gainNode = bgmCtx.createGain();
      srcNode.buffer = bgmBuffer;
      srcNode.loop = true;
      gainNode.gain.value = 0.35;
      srcNode.connect(gainNode);
      gainNode.connect(bgmCtx.destination);
      srcNode.start(0);
      bgmSource = srcNode;
    } catch (_) {
      bgmLoading = false;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!bgmCtx) return;
    if (document.hidden) bgmCtx.suspend().catch(() => {});
    else if (state.bgmEnabled) bgmCtx.resume().catch(() => {});
  });

  

  function applyLanguage(lang) {
    state.lang = I18N[lang] ? lang : "ar";
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll(".lang-chip").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
    saveState();
    updateHud();
    renderShop();
    renderInventory(false);
    renderCodex();
    renderIncomingChallenges(incomingChallengesCache);
    renderLeaderboard(leaderboardPlayersCache);
    populateMyStakeCardsRow();
    if (typeof updateShadowTabText === "function") updateShadowTabText();
    if (typeof updateTriviaHintBtn === "function") updateTriviaHintBtn();
    if (typeof currentTriviaAnswer !== "undefined" && currentTriviaAnswer) refreshTriviaView(++triviaRunId);
    const soloStatEl = document.getElementById("soloShuffleStatus");
    if (soloStatEl && typeof soloState !== "undefined" && !soloState.active) {
      soloStatEl.textContent = t("shuffle_ready");
    }
    if (typeof popBetState !== "undefined" && typeof renderPopularityGame === "function") {
      if (popBetState.phase !== "playing") {
        renderPopularityGame();
      } else {
        const popTimeLbl = document.querySelector("#popTimerHead span:first-child");
        if (popTimeLbl) popTimeLbl.textContent = t("pop_time");
      }
    }
    const qmBtn = document.getElementById("btnQuickMatch");
    if (qmBtn) {
      qmBtn.textContent = (typeof quickMatchQueueCode !== "undefined" && quickMatchQueueCode)
        ? t("btn_cancel_qm")
        : t("btn_quick_match");
    }
    const qmStatus = document.getElementById("quickMatchStatus");
    if (qmStatus && typeof quickMatchQueueCode !== "undefined" && quickMatchQueueCode) {
      qmStatus.textContent = `⏳ ${t("lbl_room_code")}: ${quickMatchQueueCode} — ${t("msg_waiting_opp")}`;
    }
    const notifLbl = document.getElementById("monarchPhoneNotifLbl");
    if (notifLbl) notifLbl.textContent = t("set_notif");
    if (typeof cleanSettingsModalSections === "function" && !document.getElementById("settingsModal")?.classList.contains("hidden")) {
      cleanSettingsModalSections();
    }
    if (typeof refreshNotificationSettingUi === "function") refreshNotificationSettingUi();
    if (document.getElementById("outgoingChallengeBanner") && activeOutgoingInfo) {
      renderOutgoingChallengeBanner(activeOutgoingInfo, activeOutgoingCleanup);
    }
    if (document.getElementById("profileModal") && typeof openProfileModal === "function") {
      openProfileModal();
    }
    if (document.getElementById("chCardsModal") && typeof openChallengeCardsModal === "function") {
      openChallengeCardsModal();
    }
    if (typeof lastOnlineRoomSnapshot !== "undefined" && lastOnlineRoomSnapshot && typeof currentRoomCode !== "undefined" && currentRoomCode && !document.getElementById("activeDuelBox")?.classList.contains("hidden")) {
      renderOnlineRoomState(lastOnlineRoomSnapshot);
    }
    if (typeof window._monarchRefreshCardDossier === "function") window._monarchRefreshCardDossier();
    if (typeof window._monarchRefreshAuthUi === "function") window._monarchRefreshAuthUi();
    if (typeof window._monarchRefreshPromoUi === "function") window._monarchRefreshPromoUi();
    if (typeof window._monarchRefreshInviteUi === "function") window._monarchRefreshInviteUi();
    if (typeof window._monarchRefreshMarketUi === "function") window._monarchRefreshMarketUi();
    if (typeof window._monarchRefreshMegaBtn === "function") window._monarchRefreshMegaBtn();
    if (typeof window._monarchRefreshDarkBtn === "function") window._monarchRefreshDarkBtn();
    if (typeof window._monarchRefreshWorldCodexBtn === "function") window._monarchRefreshWorldCodexBtn();
    if (typeof window._monarchRefreshOpenRooms === "function") window._monarchRefreshOpenRooms();
    if (typeof window._monarchRefreshDeepFooter === "function") window._monarchRefreshDeepFooter();
    if (typeof window._monarchRefreshLbProfile === "function") window._monarchRefreshLbProfile();
    if (typeof window._monarchRefreshChatUi === "function") window._monarchRefreshChatUi();
    const hub = document.getElementById("royalHubModal");
    if (hub) {
      const activeH = hub.querySelector(".mpro-tab.active")?.dataset?.htab || "daily";
      openRoyalHubModal(activeH);
    }
  }
  if (typeof globalThis !== "undefined") {
    globalThis.__monarchPickLang = pickLang;
    globalThis.__monarchApplyLanguage = applyLanguage;
  }

  function isValidOwner(ow) {
    return Boolean(
      ow && typeof ow === "object" && ow.uid &&
      typeof ow.name === "string" && ow.name.trim() &&
      ow.name.trim().toLowerCase() !== "undefined"
    );
  }

  function getCleanOwnersForChar(cid, maxCopies) {
    const map = new Map();
    const remote = limitedRegistry[cid]?.owners || {};
    const now = Date.now();
    const ch = characterCatalog.get(Number(cid));
    const maxIdleMs = (INACTIVITY_DAYS[ch?.rarity] || 30) * DAY_MS;

    Object.entries(remote).forEach(([slot, ow]) => {
      if (!isValidOwner(ow)) return;
      const slotNum = Number(slot);
      if (slotNum < 1 || slotNum > maxCopies) return;
      // تجاهل الملاك الخاملين بعد تجاوز مدة الحماية
      if (ow.lastActiveAt && ow.uid !== state.uid && now - ow.lastActiveAt > maxIdleMs) return;
      map.set(String(slotNum), ow);
    });

    state.inventory.forEach((c) => {
      if (Number(c.charId) === Number(cid) && LIMITED_CAPS[c.rarity]) {
        const already = Array.from(map.values()).some((o) => o.uid === state.uid);
        if (!already) {
          let s = Number(c.serial) || 1;
          while (map.has(String(s)) && s < maxCopies) s++;
          c.serial = s;
          c.maxCopies = maxCopies;
          map.set(String(s), {
            uid: state.uid,
            name: state.name,
            claimedAt: c.acquiredAt || now,
            lastActiveAt: now
          });
        }
      }
    });
    return map;
  }

  // المزامنة السحابية التلقائية للملف الشخصي والنوادر
    let lastLimitedSyncAt = 0;
  async function syncPlayerToCloud(forceLimited = false) {
    if (!db || !navigator.onLine) return;
    const now = Date.now();
    const rankObj = getRankByTrophies(state.trophies);
    const spCount = state.inventory.filter((c) => c.rarity === "SP").length;
    const rareCount = state.inventory.filter((c) => LIMITED_CAPS[c.rarity]).length;

    const spCardsPayload = state.inventory
      .filter((c) => c && c.rarity === "SP")
      .slice(0, 40)
      .map((c) => ({
        id: Number(c.charId || c.id || 0),
        name: c.name || "",
        anime: c.anime || "",
        image: c.image || "",
        serial: Number(c.serial || 1)
      }));

    db.ref(`players/${state.uid}`).update({
      uid: state.uid,
      name: state.name,
      trophies: Number(state.trophies || 0),
      spCount,
      rareCount,
      totalCards: state.inventory.length,
      avatar: state.avatar || "",
      title: state.title || "",
      rankIcon: rankObj.icon,
      rankId: rankObj.id,
      spCards: spCardsPayload,
      shieldUntil: state.shieldUntil || 0,
      lastActive: getServerTs()

    }).catch(() => {});

    if (!forceLimited && now - lastLimitedSyncAt < 120000) return;
    lastLimitedSyncAt = now;

    for (let i = 0; i < state.inventory.length; i++) {
      const card = state.inventory[i];
      const max = LIMITED_CAPS[card.rarity];
      if (!max || !card.charId) continue;
      const slot = card.rarity === "SP" ? 1 : (card.serial || 1);
      db.ref(`limitedCards/${card.charId}/owners/${slot}`).transaction((cur) => {
        if (cur && cur.uid && cur.uid !== state.uid) return;
        return {
          uid: state.uid,
          name: state.name,
          claimedAt: (cur && cur.uid === state.uid && cur.claimedAt) ? cur.claimedAt : (card.acquiredAt || now),
          lastActiveAt: now
        };
      }).catch(() => {});
    }
  }


  // حفظ واسترجاع كامل الحساب عبر كود المزامنة السحابية (MNR-XXXX-XXXX)
  async function backupAccountToCloud(showMessage = true) {
    if (!db || !navigator.onLine) {
      if (showMessage) showToast(t("msg_offline"));
      return false;
    }
    ensureStateIntegrity();
    try {
      const cleanPayload = JSON.parse(JSON.stringify({
        ...state,
        backedUpAt: Date.now()
      }));
      await db.ref(`cloudBackups/${state.syncCode}`).set(cleanPayload);
      if (showMessage) showToast(`☁️ ${t("msg_saved")} (${state.syncCode})`);
      return true;
    } catch (_) {
      if (showMessage) showToast("⚠️ Backup error");
      return false;
    }
  }

  async function restoreAccountFromCloud(codeRaw) {
    const code = String(codeRaw || "").trim().toUpperCase();
    if (!/^MNR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
      return showToast("⚠️ MNR-XXXX-XXXX");
    }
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
      updateHud();
      renderInventory(true);
      renderCodex();
      populateMyStakeCardsRow();
      showToast(`✅ ${t("msg_saved")}`);
    } catch (_) {
      showToast("⚠️ Restore failed!");
    }
  }

  // إضافة سجل لصندوق الوارد
  function pushInboxLog(text) {
    ensureStateIntegrity();
    state.inboxHistory.unshift({ text, at: Date.now() });
    if (state.inboxHistory.length > 20) state.inboxHistory.length = 20;
    saveState();
  }
  // إرسال تحدي باستخدام بطاقة التحدي (SP / UR / SSR) مع حماية كاملة من الضياع
  async function sendChallengeCardAttack(rarity, specificTarget = null) {
    ensureStateIntegrity();
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    if ((state.challengeCards[rarity] || 0) <= 0) return showToast(t("ch_cards_empty"));

    // 1) جلب قائمة اللاعبين المتصلين حالياً (آخر نشاط أقل من 60 ثانية)
    const onlineUids = new Set();
    try {
      const playersSnap = await db.ref("players").get();
      if (playersSnap.exists()) {
       const now = getServerNow();
        playersSnap.forEach((child) => {
         const p = child.val();
        if (p && p.uid && p.lastActive && (now - Number(p.lastActive) < 120000)) {
         onlineUids.add(p.uid);
          }
        });
      }
    } catch (_) {}

    let target = specificTarget;
    if (target) {
      // إذا اخترت لاعباً محدداً من السجل وهو غير متصل -> نرفض بدون خصم البطاقة
      if (!onlineUids.has(target.uid)) {
        return showToast(pickLang({
          ar: "⚠️ هذا اللاعب غير متصل حالياً! لم يتم خصم بطاقة التحدي.",
          en: "⚠️ This player is currently offline! Challenge card was not used.",
          fr: "⚠️ Ce joueur est actuellement hors ligne ! Carte défi non consommée.",
          ja: "⚠️ このプレイヤーは現在オフラインです！挑戦カードは消費されませんでした。"
        }));
      }
    } else {
      // اختيار مالك متصل فقط من بين ملاك هذه الرتبة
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
      if (!candidates.length) {
        return showToast(pickLang({
          ar: "⚠️ لا يوجد مالك متصل حالياً لهذه الرتبة! لم يتم خصم بطاقة التحدي.",
          en: "⚠️ No online owner for this tier right now! Challenge card not used.",
          fr: "⚠️ Aucun propriétaire en ligne pour ce rang ! Carte défi non consommée.",
          ja: "⚠️ このランクのオンライン所有者がいません！挑戦カードは消費されませんでした。"
        }));
      }
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }

    requestPhoneNotificationPermission(true);

    let targetIsOnline = false;
    try {
      const pSnap = await db.ref(`players/${target.uid}/lastActive`).get();
      if (pSnap.exists()) {
        const nowTs = typeof getServerNow === "function" ? getServerNow() : Date.now();
        targetIsOnline = (nowTs - Number(pSnap.val() || 0)) < 120000;
      }
    } catch (_) {}

    if (characterCatalog.size < 6) await ensureRichCatalog();
    const roomCode = String(Math.floor(1000 + Math.random() * 9000));
    const boardCards = pickSixUniqueRarityCards().map((c) => ({
      id: c.id, name: c.name, image: c.image, rarity: c.rarity
    }));

    const expiresAt = Date.now() + 90000;
    const challengeId = "chc_" + Date.now();
    await db.ref(`duels/${roomCode}`).set({
      code: roomCode,
      duelType: "challenge_card",
      challengeTier: rarity,
      targetCharId: target.charId,
      targetSlot: target.slot,
      goldStake: 0,
      gemsStake: 0,
      status: "waiting",
      turn: "p1",
      cards: boardCards,
      picked: ["", "", "", "", "", ""],
      p1: { uid: state.uid, name: state.name, consent: true, stakeCard: null },
      p2: null,
      createdAt: Date.now(),
      expiresAt
    });

    await db.ref(`challenges/${target.uid}/${challengeId}`).set({
      id: challengeId,
      kind: "challenge_card",
      fromUid: state.uid,
      fromName: state.name,
      charId: target.charId,
      charName: target.charName,
      rarity,
      slot: target.slot,
      penaltyGems: REFUSE_PENALTY[rarity] || 100,
      roomCode,
      status: "pending",
      createdAt: Date.now(),
      expiresAt
    });

    state.challengeCards[rarity] = Math.max(0, state.challengeCards[rarity] - 1);
    pushInboxLog(`⚔️ ${target.charName} (${rarity}) → ${target.name}`);
    flushSaveNow();
    updateHud();

    startOutgoingChallengeWatcher({
      database: db,
      roomCode,
      targetUid: target.uid,
      targetName: target.name,
      challengeId,
      kind: "challenge_card",
      timeoutMs: 90000,
      onDeclineOrCancel: async (reason) => {
        if (reason !== "declined") {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
          flushSaveNow();
          updateHud();
        }
      }
    });
    showToast(targetIsOnline ? `${t("ch_wait_accept")} ${target.name} (#${roomCode})` : t("ch_offline_queued"));
  }
  /* --- نظام الإشعارات الفورية على الهاتف وانتظار قبول التحدي --- */
  const NOTIFIED_CH_KEY = "monarch_notified_ch_v1";
  const OUTGOING_CH_KEY = "monarch_outgoing_ch_v1";
  let notifiedChallengeIds = new Set();
  try {
    const savedN = JSON.parse(localStorage.getItem(NOTIFIED_CH_KEY) || "[]");
    if (Array.isArray(savedN)) notifiedChallengeIds = new Set(savedN.slice(-60));
  } catch (_) {}

  function persistNotifiedIds() {
    try {
      localStorage.setItem(NOTIFIED_CH_KEY, JSON.stringify(Array.from(notifiedChallengeIds).slice(-60)));
    } catch (_) {}
  }

  function hasNativeNotifBridge() {
    try {
      return Boolean(
        window.Capacitor?.Plugins?.LocalNotifications ||
        window.Capacitor?.Plugins?.PushNotifications ||
        window.cordova?.plugins?.notification?.local ||
        (window.Android && typeof window.Android.showNotification === "function") ||
        (window.AndroidInterface && typeof window.AndroidInterface.showNotification === "function") ||
        (window.NativeBridge && typeof window.NativeBridge.showNotification === "function") ||
        (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === "function")
      );
    } catch (_) {
      return false;
    }
  }

  function getNotifPermissionState() {
    if (hasNativeNotifBridge()) return "native";
    if (typeof Notification === "undefined") return "unsupported";
    return Notification.permission || "default";
  }

  async function requestPhoneNotificationPermission(silent = true) {
    try {
      try {
        const capLocal = window.Capacitor?.Plugins?.LocalNotifications;
        if (capLocal && typeof capLocal.requestPermissions === "function") {
          const r = await capLocal.requestPermissions();
          if (r?.display === "granted") {
            state.phoneNotifEnabled = true;
            refreshNotificationSettingUi();
            return "granted";
          }
        }
      } catch (_) {}
      try {
        if (window.Android && typeof window.Android.requestNotificationPermission === "function") {
          window.Android.requestNotificationPermission();
        } else if (window.AndroidInterface && typeof window.AndroidInterface.requestNotificationPermission === "function") {
          window.AndroidInterface.requestNotificationPermission();
        }
      } catch (_) {}

      if (hasNativeNotifBridge()) {
        state.phoneNotifEnabled = true;
        refreshNotificationSettingUi();
        return "granted";
      }
      if (typeof Notification === "undefined") {
        if (!silent) {
          state.phoneNotifEnabled = true;
          if (typeof saveState === "function") saveState();
        }
        refreshNotificationSettingUi();
        return "unsupported";
      }
      if (Notification.permission === "default") {
        const res = await Notification.requestPermission();
        if (res === "granted") state.phoneNotifEnabled = true;
        refreshNotificationSettingUi();
        return res;
      }
      refreshNotificationSettingUi();
      return Notification.permission;
    } catch (_) {
      refreshNotificationSettingUi();
      return silent ? "default" : "unsupported";
    }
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
      const safeTitle = escapeToastHtml(title || t("notif_ch_title"));
      const safeBody = escapeToastHtml(body || "");
      const thumbHtml = iconUrl
        ? `<img class="mpush-thumb" referrerpolicy="no-referrer" src="${resolveImgForOffline(iconUrl)}" alt="" onerror="this.style.display='none'" />`
        : `<div class="mpush-thumb" style="display:flex;align-items:center;justify-content:center;background:#1e293b;font-size:1.1rem;">🔔</div>`;

      const canViewChallenge = Boolean(ch && ch.roomCode);
      banner.innerHTML = `
        ${thumbHtml}
        <div class="mpush-meta">
          <div class="mpush-title">${safeTitle}</div>
          <div class="mpush-body">${safeBody}</div>
        </div>
        <div class="mpush-act">
          ${canViewChallenge ? `<button type="button" class="mpro-btn mpush-view" style="padding:6px 10px;font-size:0.74rem;">${t("notif_open_ch")}</button>` : ""}
          <button type="button" class="mpro-close mpush-close" aria-label="Close" style="font-size:1rem;padding:4px 6px;">✕</button>
        </div>
      `;
      banner.querySelector(".mpush-close")?.addEventListener("click", () => banner.remove());
      banner.querySelector(".mpush-view")?.addEventListener("click", () => {
        banner.remove();
        switchMainTab("viewOnline");
        switchOnlineSubTab("challenges");
      });
      document.body.appendChild(banner);
      livePushTimer = setTimeout(() => banner.remove(), 7500);
    } catch (_) {}
  }

  function dispatchSystemPhoneNotification(title, body, ch) {
    if (state.phoneNotifEnabled === false) return false;
    let deliveredNativeOrOs = false;
    const iconUrl = (ch?.charId && characterCatalog.get(Number(ch.charId))?.image) || state.avatar || undefined;

    try {
      const capLocal = window.Capacitor?.Plugins?.LocalNotifications;
      if (capLocal && typeof capLocal.schedule === "function") {
        capLocal.schedule({
          notifications: [{
            id: Math.floor(Date.now() % 2147483000),
            title,
            body,
            extra: ch || {}
          }]
        }).catch(() => {});
        deliveredNativeOrOs = true;
      }
    } catch (_) {}

    try {
      const corLocal = window.cordova?.plugins?.notification?.local;
      if (corLocal && typeof corLocal.schedule === "function") {
        corLocal.schedule({ id: Math.floor(Date.now() % 999999), title, text: body, foreground: true });
        deliveredNativeOrOs = true;
      }
    } catch (_) {}

    try {
      const payloadJson = JSON.stringify({
        type: "challenge",
        id: ch?.id || "",
        roomCode: ch?.roomCode || "",
        fromName: ch?.fromName || "",
        charName: ch?.charName || ""
      });
      const bridges = [window.Android, window.AndroidInterface, window.NativeBridge];
      for (let i = 0; i < bridges.length; i++) {
        const br = bridges[i];
        if (!br) continue;
        if (typeof br.showNotification === "function") { br.showNotification(title, body, payloadJson); deliveredNativeOrOs = true; break; }
        if (typeof br.notify === "function") { br.notify(title, body); deliveredNativeOrOs = true; break; }
        if (typeof br.sendNotification === "function") { br.sendNotification(title, body); deliveredNativeOrOs = true; break; }
        if (typeof br.postNotification === "function") { br.postNotification(title, body); deliveredNativeOrOs = true; break; }
      }
      if (!deliveredNativeOrOs && window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === "function") {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "LOCAL_NOTIFICATION", title, body, data: ch || {} }));
        deliveredNativeOrOs = true;
      }
    } catch (_) {}

    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const opts = {
          body,
          tag: `monarch_ch_${ch?.id || Date.now()}`,
          renotify: true,
          ...(iconUrl ? { icon: iconUrl } : {})
        };
        if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistration === "function") {
          navigator.serviceWorker.getRegistration().then((reg) => {
            if (reg && typeof reg.showNotification === "function") {
              return reg.showNotification(title, opts);
            }
            const n = new Notification(title, opts);
            n.onclick = () => {
              try { window.focus(); } catch (_) {}
              switchMainTab("viewOnline");
              switchOnlineSubTab("challenges");
            };
          }).catch(() => {
            try { new Notification(title, opts); } catch (_) {}
          });
          deliveredNativeOrOs = true;
        } else {
          const n = new Notification(title, opts);
          n.onclick = () => {
            try { window.focus(); } catch (_) {}
            switchMainTab("viewOnline");
            switchOnlineSubTab("challenges");
          };
          deliveredNativeOrOs = true;
        }
      }
    } catch (_) {}

    showLiveHeadsUpPush(title, body, ch);
    return deliveredNativeOrOs;
  }

  function notifyIncomingChallenges(pendingList) {
    if (!Array.isArray(pendingList) || !pendingList.length) return;
    let newlyArrived = 0;
    pendingList.forEach((ch) => {
      if (!ch || !ch.id || notifiedChallengeIds.has(ch.id)) return;
      notifiedChallengeIds.add(ch.id);
      newlyArrived++;
      const title = t("notif_ch_title");
      const body = `${ch.fromName || "Player"} ${t("notif_ch_body")} ${ch.charName || ""} (${ch.rarity || ""} #${ch.slot || 1})`;
      pushInboxLog(`⚔️ ${ch.fromName || "Player"} → ${ch.charName || ""}`);
      if (state.phoneNotifEnabled !== false) {
        dispatchSystemPhoneNotification(title, body, ch);
      }
    });
    if (newlyArrived > 0) {
      persistNotifiedIds();
      if (state.phoneNotifEnabled !== false) {
        if (typeof playSfx === "function") playSfx("summon");
        vibrate([140, 60, 140]);
      }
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

    if (!liveOn) {
      btn.textContent = t("notif_off");
      btn.style.background = "#334155";
    } else if (perm === "granted" || perm === "native") {
      btn.textContent = t("notif_on");
      btn.style.background = "";
    } else if (perm === "denied") {
      btn.textContent = t("notif_live_on");
      btn.style.background = "linear-gradient(135deg,#0284c7,#2563eb)";
    } else if (perm === "unsupported") {
      btn.textContent = t("notif_live_on");
      btn.style.background = "linear-gradient(135deg,#0284c7,#2563eb)";
    } else {
      btn.textContent = t("notif_enable");
      btn.style.background = "linear-gradient(135deg,#f59e0b,#d97706)";
    }

    if (hint) {
      if (!liveOn) {
        hint.textContent = "";
      } else if (perm === "granted" || perm === "native") {
        hint.textContent = t("notif_hint_granted");
        hint.style.color = "#4ade80";
      } else if (perm === "denied") {
        hint.textContent = t("notif_hint_denied");
        hint.style.color = "#fbbf24";
      } else if (perm === "unsupported") {
        hint.textContent = t("notif_hint_webview");
        hint.style.color = "#7dd3fc";
      } else {
        hint.textContent = "";
      }
    }
  }

  function processIncomingChallengesList(rawObj) {
    const list = Object.values(rawObj || {}).filter((c) => c && c.status === "pending");
    incomingChallengesCache = list;
    const badge = document.getElementById("incomingBadge");
    const dot = document.getElementById("navOnlineDot");
    if (badge) {
      badge.textContent = list.length;
      badge.classList.toggle("hidden", list.length === 0);
    }
    if (dot) dot.classList.toggle("hidden", list.length === 0);
    renderIncomingChallenges(list);
    if (typeof refreshRoyalFabBadge === "function") refreshRoyalFabBadge();
    notifyIncomingChallenges(list);
    return list;
  }

  let activeOutgoingRefRoom = null;
  let activeOutgoingRefCh = null;
  let activeOutgoingCode = null;
  let activeOutgoingCleanup = null;
  let activeOutgoingTimeout = null;
  let activeOutgoingInfo = null;

  function clearOutgoingChallengeUiAndListeners() {
    if (activeOutgoingRefRoom) { activeOutgoingRefRoom.off(); activeOutgoingRefRoom = null; }
    if (activeOutgoingRefCh) { activeOutgoingRefCh.off(); activeOutgoingRefCh = null; }
    if (activeOutgoingTimeout) { clearTimeout(activeOutgoingTimeout); activeOutgoingTimeout = null; }
    activeOutgoingCode = null;
    activeOutgoingCleanup = null;
    activeOutgoingInfo = null;
    try { localStorage.removeItem(OUTGOING_CH_KEY); } catch (_) {}
    document.getElementById("outgoingChallengeBanner")?.remove();
  }

  function shouldAutoEnterDuelFromChallenge(chStatus, roomVal) {
    if (chStatus === "accepted") return true;
    if (roomVal && roomVal.p2 && roomVal.p2.uid) return true;
    if (roomVal && roomVal.status && roomVal.status !== "waiting") return true;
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
    banner.querySelector(".och-cancel-btn").onclick = () => {
      if (typeof onCancel === "function") onCancel();
    };
    document.body.appendChild(banner);
  }

  function startOutgoingChallengeWatcher(opts) {
    const { database, roomCode, targetUid, targetName, challengeId, kind, timeoutMs = 0, expiresAt: fixedExpiry = 0, onDeclineOrCancel } = opts;
    if (!database || !roomCode) return;
    clearOutgoingChallengeUiAndListeners();
    activeOutgoingCode = roomCode;
    const expiryTs = fixedExpiry || (timeoutMs > 0 ? Date.now() + timeoutMs : 0);
    activeOutgoingInfo = { roomCode, targetUid, targetName, challengeId, kind, expiresAt: expiryTs };
    try {
      localStorage.setItem(OUTGOING_CH_KEY, JSON.stringify(activeOutgoingInfo));
    } catch (_) {}

    let settled = false;
    const cancelSelf = async (reasonMsg, reasonKey = "cancelled") => {
      if (settled) return;
      settled = true;
      clearOutgoingChallengeUiAndListeners();
      if (challengeId && targetUid) {
        await database.ref(`challenges/${targetUid}/${challengeId}`).remove().catch(() => {});
      }
      await database.ref(`duels/${roomCode}`).remove().catch(() => {});
      if (typeof onDeclineOrCancel === "function") await onDeclineOrCancel(reasonKey);
      if (reasonMsg) showToast(reasonMsg);
    };
    activeOutgoingCleanup = () => cancelSelf(t("ch_cancelled_by_you"), "cancelled");

    renderOutgoingChallengeBanner(activeOutgoingInfo, activeOutgoingCleanup);

    if (expiryTs > 0) {
      const waitMs = Math.max(1200, expiryTs - Date.now());
      activeOutgoingTimeout = setTimeout(() => {
        cancelSelf(t("ch_declined_opp"), "timeout");
      }, waitMs);
    }

    const enterMatchNow = () => {
      if (settled) return;
      settled = true;
      clearOutgoingChallengeUiAndListeners();
      showToast(`⚔️ ${targetName} ${t("ch_accepted_enter")}`);
      switchMainTab("viewOnline");
      switchOnlineSubTab("lobby");
      attachToRoom(roomCode, "p1");
    };

    const roomRef = database.ref(`duels/${roomCode}`);
    activeOutgoingRefRoom = roomRef;
    roomRef.on("value", (snap) => {
      if (settled) return;
      if (!snap.exists()) {
        settled = true;
        clearOutgoingChallengeUiAndListeners();
        return;
      }
      const rVal = snap.val();
      if (shouldAutoEnterDuelFromChallenge(null, rVal)) {
        enterMatchNow();
      }
    });

    if (challengeId && targetUid) {
      const chRef = database.ref(`challenges/${targetUid}/${challengeId}`);
      activeOutgoingRefCh = chRef;
      chRef.on("value", async (snap) => {
        if (settled) return;
        const val = snap.exists() ? snap.val() : null;
        if (!val) return;
        if (shouldAutoEnterDuelFromChallenge(val.status, null)) {
          enterMatchNow();
        } else if (val.status === "declined") {
          settled = true;
          clearOutgoingChallengeUiAndListeners();
          await database.ref(`challenges/${targetUid}/${challengeId}`).remove().catch(() => {});
          await database.ref(`duels/${roomCode}`).remove().catch(() => {});
          if (typeof onDeclineOrCancel === "function") await onDeclineOrCancel("declined");
          showToast(t("ch_declined_opp"));
        }
      });
    }
  }

  async function resumePendingOutgoingChallenge(database = null) {
    const rt = database || (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);
    if (!rt || !navigator.onLine || activeOutgoingCode) return;
    try {
      const saved = JSON.parse(localStorage.getItem(OUTGOING_CH_KEY) || "null");
      if (!saved || !saved.roomCode) return;
      if (saved.expiresAt && Date.now() >= Number(saved.expiresAt)) {
        localStorage.removeItem(OUTGOING_CH_KEY);
        return;
      }
      const rSnap = await rt.ref(`duels/${saved.roomCode}`).get();
      if (!rSnap.exists()) {
        localStorage.removeItem(OUTGOING_CH_KEY);
        return;
      }
      const rVal = rSnap.val();
      if (shouldAutoEnterDuelFromChallenge(null, rVal)) {
        localStorage.removeItem(OUTGOING_CH_KEY);
        switchMainTab("viewOnline");
        switchOnlineSubTab("lobby");
        attachToRoom(saved.roomCode, "p1");
        return;
      }
      startOutgoingChallengeWatcher({
        database: rt,
        roomCode: saved.roomCode,
        targetUid: saved.targetUid,
        targetName: saved.targetName,
        challengeId: saved.challengeId,
        kind: saved.kind,
        expiresAt: Number(saved.expiresAt || 0)
      });
    } catch (_) {}
  }

  async function acceptIncomingChallenge(ch, database = null) {
    const rt = database || (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);
    if (!ch || !ch.roomCode) return;
    document.getElementById("optionalChModal")?.remove();
    document.getElementById("mandatoryChModal")?.remove();
    document.getElementById("royalHubModal")?.remove();
    if (rt && ch.id && state?.uid) {
      await rt.ref(`challenges/${state.uid}/${ch.id}/status`).set("accepted").catch(() => {});
    }
    const inp = document.getElementById("inputRoomCode");
    if (inp) inp.value = ch.roomCode;
    switchMainTab("viewOnline");
    switchOnlineSubTab("lobby");
    joinOnlineRoom(ch.roomCode);
  }

  // رفض التحدي: دفع غرامة الجواهر لحماية البطاقة أو إرسال إشعار الرفض للمتحدي
  async function handleChallengeDecline(ch) {
    const rt = (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);
    if (!rt || !ch) return;
    if (ch.kind === "challenge_card") {
      const penalty = Number(ch.penaltyGems || REFUSE_PENALTY[ch.rarity] || 100);
      if (state.gems >= penalty) {
        state.gems -= penalty;
        pushInboxLog(`💎 -${penalty} | ${ch.charName}`);
        showToast(`${t("ch_cards_paid")} (-${penalty} 💎)`);
      } else {
        state.inventory = state.inventory.filter(
          (c) => !(Number(c.charId) === Number(ch.charId) && Number(c.serial || 1) === Number(ch.slot || 1))
        );
        await rt.ref(`limitedCards/${ch.charId}/owners/${ch.slot}`).remove().catch(() => {});
        pushInboxLog(`💔 ${ch.charName} (${ch.rarity})`);
        showToast(t("ch_cards_forfeit"));
      }
      flushSaveNow();
      updateHud();
      renderInventory(true);
      renderCodex();
    }
    await rt.ref(`challenges/${state.uid}/${ch.id}`).update({ status: "declined" }).catch(() => {});
    if (ch.roomCode) await rt.ref(`duels/${ch.roomCode}`).remove().catch(() => {});
    setTimeout(() => {
      rt?.ref(`challenges/${state.uid}/${ch.id}`).remove().catch(() => {});
    }, 3500);
  }

  let activeChallengesDbRef = null;
  function bindIncomingChallengesListener(database = null) {
    const rt = database || (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);
    if (!rt || !state?.uid) return;
    if (activeChallengesDbRef) activeChallengesDbRef.off("value");
    activeChallengesDbRef = rt.ref(`challenges/${state.uid}`);
    activeChallengesDbRef.on("value", (snap) => {
      processIncomingChallengesList(snap.val());
    });
  }

  function initFirebaseListeners() {
    if (!db) return;
    rtDbUiReady = true;
    let codexSyncTimer = null;
    db.ref("limitedCards").on("value", (snap) => {
      limitedRegistry = snap.val() || {};
      if (document.getElementById("viewCodex")?.classList.contains("active")) {
        clearTimeout(codexSyncTimer);
        codexSyncTimer = setTimeout(renderCodex, 250);
      }
    });

    bindIncomingChallengesListener(db);

    // لوحة المتصدرين العالمية Top 50
    db.ref("players").orderByChild("trophies").limitToLast(50).on("value", (snap) => {
      const players = [];
      snap.forEach((child) => {
        const v = child.val();
        if (v && v.name) players.push(v);
      });
      leaderboardPlayersCache = players;
      renderLeaderboard(players);
    });
  }


  /* === نهاية الجزء 3 من 8 (الصق الجزء 4 مباشرة هنا) === */
  /* =========================================================
     9. الشريط العلوي المطور، نافذة بطاقات التحدي، المخزون (فرز + تدوير)، وملف البطاقة
  ========================================================= */
  let invRenderLimit = 30;
  let invFilterRarity = "ALL";
  let invSearchQuery = "";
  let invSortMode = "rarity";
  let leaderboardSortMode = "trophies";

  function updateHud() {
    ensureStateIntegrity();
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const rankObj = getRankByTrophies(state.trophies);
    const totalCh =
      Number(state.challengeCards.SP || 0) +
      Number(state.challengeCards.UR || 0) +
      Number(state.challengeCards.SSR || 0);

    // عرض صورة البروفايل فقط في الشريط العلوي بدون اسم المستخدم لتنظيم المساحة
    const hudNameEl = document.getElementById("hudPlayerName");
    const settingsBtn = document.getElementById("btnSettings");
    const audioBtn = document.getElementById("btnAudioToggle");
    const goldEl = document.getElementById("goldCount");
    if (hudNameEl) {
      const avSrc = state.avatar || state.inventory[0]?.image || "";
      const safeAv = resolveImgForOffline(avSrc);
      hudNameEl.innerHTML = avSrc
        ? `<img class="hud-avatar-only" src="${safeAv}" data-orig-src="${upgradeImageUrl(avSrc)}" alt="" />`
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
      if (statsWrap && statsWrap !== hudBar && !statsWrap.contains(settingsBtn)) {
        statsWrap.classList.add("monarch-hud-stats");
      }
      const actWrap = settingsBtn?.parentElement;
      if (actWrap && actWrap !== hudBar && (!audioBtn || actWrap.contains(audioBtn)) && (!goldEl || !actWrap.contains(goldEl))) {
        actWrap.classList.add("monarch-hud-actions");
      }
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
        if (db && navigator.onLine && !document.hidden) {
          
       db.ref(`players/${state.uid}/lastActive`).set(getServerTs()).catch(() => {});

        }
      }, 25000);
    }

    // ربط النقر على عدّاد بطاقات التحدي في الشريط العلوي بنافذة بطاقات التحدي
    const ticketEl = document.getElementById("ticketCount");
    const ticketPill = ticketEl?.closest("button, div, span");
    if (ticketPill && !ticketPill.dataset.chModalBound) {
      ticketPill.dataset.chModalBound = "1";
      ticketPill.style.cursor = "pointer";
      ticketPill.addEventListener("click", (e) => {
        e.stopPropagation();
        openChallengeCardsModal();
      });
    }

    const inp = document.getElementById("inputPlayerName");
    if (inp && document.activeElement !== inp) inp.value = state.name;
    document.getElementById("netDot")?.classList.toggle("offline", !isRealOnline());

    const shieldActive = state.shieldUntil && state.shieldUntil > Date.now();
    setTxt("settingsShield", shieldActive ? `${Math.ceil((state.shieldUntil - Date.now()) / 3600000)}h` : t("msg_shield_off"));
    if (typeof refreshRoyalFabBadge === "function") refreshRoyalFabBadge();
  }

  function openChallengeCardsModal() {
    ensureStateIntegrity();
    document.getElementById("chCardsModal")?.remove();

    const tiers = [
      { key: "SP", color: "#ec4899", bg: "rgba(236,72,153,0.16)", penalty: REFUSE_PENALTY.SP },
      { key: "UR", color: "#ef4444", bg: "rgba(239,68,68,0.16)", penalty: REFUSE_PENALTY.UR },
      { key: "SSR", color: "#f59e0b", bg: "rgba(245,158,11,0.16)", penalty: REFUSE_PENALTY.SSR }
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
                  <div style="font-size:0.72rem;color:#cbd5e1;">${t("ch_cards_refuse_pay")}: <b>${tr.penalty} 💎</b></div>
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
      btn.addEventListener("click", () => {
        const tier = btn.dataset.useCh;
        overlay.remove();
        sendChallengeCardAttack(tier);
      });
    });
  }

  // شريط أدوات المخزون: الفرز المتعدد + زر تدوير النسخ الفائضة إلى غبار بطاقات
  function ensureInvToolsUi() {
    const grid = document.getElementById("invGrid");
    if (!grid || !grid.parentElement) return;
    let bar = document.getElementById("invProToolsBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "invProToolsBar";
      bar.className = "inv-tools-bar";
      grid.parentElement.insertBefore(bar, grid);
    }

    bar.innerHTML = `
      <select id="invSortSelect" class="inv-sort-select">
        <option value="rarity" ${invSortMode === "rarity" ? "selected" : ""}>${t("sort_rarity")}</option>
        <option value="newest" ${invSortMode === "newest" ? "selected" : ""}>${t("sort_newest")}</option>
        <option value="copies" ${invSortMode === "copies" ? "selected" : ""}>${t("sort_copies")}</option>
        <option value="pop" ${invSortMode === "pop" ? "selected" : ""}>${t("sort_pop")}</option>
        <option value="anime" ${invSortMode === "anime" ? "selected" : ""}>${t("sort_anime")}</option>
      </select>
      <button type="button" id="btnRecycleExtras" class="inv-recycle-btn">${t("recycle_dups")} (${fmtCompact(state.dust)} ✨)</button>
    `;

    bar.querySelector("#invSortSelect").addEventListener("change", (e) => {
      invSortMode = e.target.value;
      playSfx("click");
      renderInventory(true);
    });
    bar.querySelector("#btnRecycleExtras").addEventListener("click", recycleExtraDuplicates);
  }

  function recycleExtraDuplicates() {
    ensureStateIntegrity();
    let totalDust = 0;
    let totalGold = 0;
    let recycledCount = 0;

    state.inventory.forEach((c) => {
      if (LIMITED_CAPS[c.rarity]) return;
      const copies = Math.max(1, Number(c.copies || c.count || 1));
      if (copies > 1) {
        const extra = copies - 1;
        totalDust += extra * (RECYCLE_DUST_VALUE[c.rarity] || 5);
        totalGold += extra * Math.floor((DUP_GOLD_REWARD[c.rarity] || 30) * 0.5);
        c.copies = 1;
        c.count = 1;
        recycledCount += extra;
      }
    });

    if (recycledCount === 0) return showToast(t("recycle_none"));

    state.dust += totalDust;
    state.gold += totalGold;
    flushSaveNow();
    updateHud();
    renderInventory(false);
    renderShop();
    playSfx("win");
    showToast(`${t("recycle_done")} +${totalDust} ✨ | +${fmtCompact(totalGold)} 🪙`);
  }

  function renderInventory(resetLimit = false) {
    if (resetLimit) invRenderLimit = 30;
    const grid = document.getElementById("invGrid");
    const loadMoreBox = document.getElementById("invLoadMoreBox");
    if (!grid) return;

    ensureInvToolsUi();

    const sorted = [...state.inventory].sort((a, b) => {
      if (invSortMode === "newest") return Number(b.acquiredAt || 0) - Number(a.acquiredAt || 0);
      if (invSortMode === "copies") return Number(b.copies || 1) - Number(a.copies || 1);
      if (invSortMode === "pop") return Number(b.favorites || 0) - Number(a.favorites || 0);
      if (invSortMode === "anime") return String(a.anime || "").localeCompare(String(b.anime || ""));
      return (RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0) || (Number(b.favorites || 0) - Number(a.favorites || 0));
    });

    const q = invSearchQuery.trim().toLowerCase();
    const filtered = sorted.filter((c) => {
      const matchR = invFilterRarity === "ALL" || c.rarity === invFilterRarity;
      return matchR && (!q || String(c.name || "").toLowerCase().includes(q) || String(c.anime || "").toLowerCase().includes(q));
    });

    const slice = filtered.slice(0, invRenderLimit);
    grid.innerHTML = "";
    if (slice.length === 0) {
      grid.innerHTML = `<p class="muted-text" style="grid-column:1/-1;text-align:center;padding:24px;">${t("msg_no_cards")}</p>`;
      loadMoreBox?.classList.add("hidden");
      return;
    }

    const frag = document.createDocumentFragment();
    slice.forEach((card) => {
      const div = document.createElement("div");
      div.className = "inv-card";
      const serialHtml = card.serial ? `<span class="serial-tag">#${card.serial}/${card.maxCopies}</span>` : "";
      const copies = Math.max(1, Number(card.copies || card.count || 1));
      const copyHtml = !card.serial && copies > 1 ? `<span class="copy-count-badge">×${copies}</span>` : "";
      const fallback = makeFallbackSvg(card.name, card.rarity);
      const cardImgSrc = resolveImgForOffline(card.image);
      div.innerHTML = `
        <img referrerpolicy="no-referrer" src="${cardImgSrc}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" />
        <div class="inv-card-top">
          <span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span>
          ${serialHtml}
        </div>
        ${copyHtml}
        <div class="inv-card-name">${card.name}</div>
      `;
      div.addEventListener("click", () => openCardDossierModal(card, true));
      frag.appendChild(div);
    });
    grid.appendChild(frag);
    loadMoreBox?.classList.toggle("hidden", filtered.length <= invRenderLimit);
  }

  let dossierOpenSeq = 0;
  let lastDossierArgs = null;
  window._monarchRefreshCardDossier = () => {
    const modal = document.getElementById("cardModal");
    if (modal && !modal.classList.contains("hidden") && lastDossierArgs) {
      openCardDossierModal(lastDossierArgs.cardOrChar, lastDossierArgs.isOwnedCard);
    }
  };
  async function openCardDossierModal(cardOrChar, isOwnedCard = false) {
    const modal = document.getElementById("cardModal");
    const body = document.getElementById("cardModalBody");
    if (!modal || !body) return;

    lastDossierArgs = { cardOrChar, isOwnedCard };
    const mySeq = ++dossierOpenSeq;
    const cid = Number(cardOrChar.charId || cardOrChar.id);
    const catalogChar = characterCatalog.get(cid) || cardOrChar;
    const rarity = classifyStrictRarity(catalogChar) || catalogChar.rarity || cardOrChar.rarity || "R";
    if (catalogChar && catalogChar.rarity !== rarity) catalogChar.rarity = rarity;
    const isLimited = Boolean(LIMITED_CAPS[rarity]);
    const maxCopies = LIMITED_CAPS[rarity] || null;

    if (isOwnedCard && cardOrChar) {
      if (cardOrChar.rarity !== rarity) {
        cardOrChar.rarity = rarity;
        if (isLimited) {
          cardOrChar.maxCopies = maxCopies;
          cardOrChar.serial = Math.min(maxCopies, Math.max(1, Number(cardOrChar.serial) || 1));
        } else {
          cardOrChar.maxCopies = null;
          cardOrChar.serial = null;
          cardOrChar.serials = null;
        }
        flushSaveNow();
      } else if (!isLimited && (cardOrChar.serial != null || cardOrChar.maxCopies != null)) {
        cardOrChar.serial = null;
        cardOrChar.serials = null;
        cardOrChar.maxCopies = null;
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

    let footerActionHtml = `<button id="btnCycleEpicArt" type="button" class="secondary-btn full-w" style="margin-top:8px;border-color:rgba(168,85,247,0.45);">${t("btn_epic_art")}</button>`;
    if (isOwnedCard) {
      footerActionHtml += `<button id="btnSetCardAvatar" class="secondary-btn full-w" style="margin-top:8px;border-color:rgba(245,197,66,0.45);">🖼️ ${t("profile_avatar")}</button>`;
    }
    if (isOwnedCard && !isLimited) {
      const sellVal = (RANK_POWER[rarity] || 1) * 18;
      const dustVal = RECYCLE_DUST_VALUE[rarity] || 5;
      footerActionHtml += `<button id="btnRecycleCard" class="secondary-btn full-w" style="margin-top:8px;">${t("btn_recycle")} ${sellVal} 🪙 + ${dustVal} ✨</button>`;
    } else if (isOwnedCard && isLimited) {
      footerActionHtml += `<p class="status-badge" style="display:block;text-align:center;margin-top:10px;">${t("msg_protected")}</p>`;
    }

    const dossierImgSrc = resolveImgForOffline(catalogChar.image);
    body.innerHTML = `
      <div class="dossier-hero">
        <img class="dossier-poster" referrerpolicy="no-referrer" src="${dossierImgSrc}" data-orig-src="${upgradeImageUrl(catalogChar.image)}" alt="${catalogChar.name}" onerror="this.onerror=null;this.src='${fallback}'" />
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
      <div id="epicGalleryStrip" class="epic-gallery-strip" style="display:none;"></div>
      <div class="field-label">${t("lbl_bio")}</div>
      <div id="dossierBioText" class="dossier-lore-box">${t("msg_loading_bio")}</div>
      ${ownersSectionHtml}
      ${footerActionHtml}
    `;

    body.querySelectorAll(".btn-dossier-ch").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendDirectChallenge(Number(btn.dataset.cid), Number(btn.dataset.slot), btn.dataset.ouid, btn.dataset.oname);
        modal.classList.add("hidden");
      });
    });

    body.querySelectorAll(".btn-dossier-chcard").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendChallengeCardAttack(rarity, {
          charId: Number(btn.dataset.cid),
          charName: catalogChar.name,
          rarity,
          slot: Number(btn.dataset.slot),
          uid: btn.dataset.ouid,
          name: btn.dataset.oname
        });
        modal.classList.add("hidden");
      });
    });

    const cycleBtn = document.getElementById("btnCycleEpicArt");
    if (cycleBtn) {
      if (typeof window._monarchSyncEpicBtnLabel === "function") window._monarchSyncEpicBtnLabel(catalogChar, cycleBtn);
      if (typeof window._monarchRenderEpicStrip === "function") window._monarchRenderEpicStrip(catalogChar, modal, cycleBtn);
      if (typeof window._monarchFetchVerifiedEpicGallery === "function" && navigator.onLine) {
        window._monarchFetchVerifiedEpicGallery(catalogChar, false).then(async (gal) => {
          if (mySeq !== dossierOpenSeq || modal.classList.contains("hidden")) return;
          if (Array.isArray(gal) && gal.length) {
            if (typeof window._monarchShouldAutoApplyBestEpic === "function" && window._monarchShouldAutoApplyBestEpic(cid, true) && typeof window._monarchApplyChosenEpic === "function") {
              await window._monarchApplyChosenEpic(cid, gal[0], gal, false);
              if (mySeq !== dossierOpenSeq || modal.classList.contains("hidden")) return;
              const posterEl = modal.querySelector(".dossier-poster");
              if (posterEl) {
                posterEl.referrerPolicy = "no-referrer";
                posterEl.dataset.origSrc = upgradeImageUrl(gal[0]);
                posterEl.src = resolveImgForOffline(gal[0]);
              }
            } else if (typeof window._monarchMarkCharSettled === "function") {
              window._monarchMarkCharSettled(cid);
            }
            if (typeof window._monarchRenderEpicStrip === "function") {
              window._monarchRenderEpicStrip(catalogChar, modal, document.getElementById("btnCycleEpicArt"));
            }
            if (typeof window._monarchSyncEpicBtnLabel === "function") {
              window._monarchSyncEpicBtnLabel(catalogChar, document.getElementById("btnCycleEpicArt"));
            }
          }
        }).catch(() => {});
      }
      cycleBtn.addEventListener("click", async () => {
        if (typeof window._monarchCycleEpicArt === "function") {
          await window._monarchCycleEpicArt(catalogChar, modal, cycleBtn);
        }
      });
    }

    document.getElementById("btnSetCardAvatar")?.addEventListener("click", () => {
      state.avatar = catalogChar.image || "";
      flushSaveNow();
      updateHud();
      showToast(`🖼️ ${t("msg_saved")}`);
    });

    document.getElementById("btnRecycleCard")?.addEventListener("click", () => {
      const idx = state.inventory.findIndex((x) => x.uidCard === cardOrChar.uidCard || Number(x.charId) === cid);
      if (idx !== -1) {
        const sellVal = (RANK_POWER[rarity] || 1) * 18;
        const dustVal = RECYCLE_DUST_VALUE[rarity] || 5;
        const target = state.inventory[idx];
        const copies = Math.max(1, Number(target.copies || target.count || 1));
        if (copies > 1) {
          target.copies = copies - 1;
          target.count = target.copies;
        } else {
          state.inventory.splice(idx, 1);
        }
        state.gold += sellVal;
        state.dust += dustVal;
        flushSaveNow();
        updateHud();
        renderInventory(false);
        renderShop();
        modal.classList.add("hidden");
        showToast(`+${sellVal} 🪙 | +${dustVal} ✨`);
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
     10. سجل النوادر، التحديات المباشرة، ولوحة المتصدرين العالمية Top 50
  ========================================================= */
  let codexFilter = "ALL";
  let codexSearch = "";
  let codexRenderLimit = 48;

  function renderCodex() {
    const grid = document.getElementById("codexGrid");
    const counterEl = document.getElementById("codexDiscoveredCount");
    if (!grid) return;

    const allLegends = Array.from(characterCatalog.values())
      .filter((ch) => ch && LIMITED_CAPS[ch.rarity])
      .sort((a, b) => (RANK_POWER[b.rarity] - RANK_POWER[a.rarity]) || ((b.favorites || 0) - (a.favorites || 0)));

    if (counterEl) {
      const pill = counterEl.parentElement;
      if (pill && pill !== document.body && !pill.id?.includes("viewCodex") && !pill.classList?.contains("panel-card") && !pill.querySelector("h1,h2,h3,input,#codexGrid")) {
        pill.style.display = "none";
      } else {
        counterEl.style.display = "none";
      }
    }
    const q = (codexSearch || "").trim().toLowerCase();
    const filtered = allLegends.filter(
      (c) => (codexFilter === "ALL" || c.rarity === codexFilter) &&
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
      const codexImgSrc = resolveImgForOffline(ch.image);
      const card = document.createElement("div");
      card.className = `codex-card tier-${ch.rarity}`;
      card.innerHTML = `
        <img class="codex-card-img" referrerpolicy="no-referrer" src="${codexImgSrc}" data-orig-src="${upgradeImageUrl(ch.image)}" alt="${ch.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" />
        <div class="inv-card-top">
          <span class="card-rarity-pill r-${ch.rarity}">${ch.rarity}</span>
          <span class="serial-tag">${freeCount}/${max}</span>
        </div>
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
      document.getElementById("btnCodexShowMore")?.addEventListener("click", () => {
        codexRenderLimit += 48;
        renderCodex();
      });
    }

    const moreWrap = document.createElement("div");
    moreWrap.className = "codex-load-more";
    moreWrap.innerHTML = `<button id="btnCodexMoreLive" class="secondary-btn full-w">${t("codex_more")}</button>`;
    grid.appendChild(moreWrap);

    document.getElementById("btnCodexMoreLive")?.addEventListener("click", async (e) => {
      e.target.disabled = true;
      e.target.textContent = t("codex_searching");
      await loadNextCatalogBatch(true);
      e.target.disabled = false;
      e.target.textContent = t("codex_more");
    });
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
      if (pSnap.exists()) {
        const nowTs = typeof getServerNow === "function" ? getServerNow() : Date.now();
        targetIsOnline = (nowTs - Number(pSnap.val() || 0)) < 120000;
      }
    } catch (_) {}

    if (characterCatalog.size < 6) await ensureRichCatalog();
    const roomCode = String(Math.floor(1000 + Math.random() * 9000));
    const boardCards = pickSixUniqueRarityCards().map((c) => ({
      id: c.id, name: c.name, image: c.image, rarity: c.rarity
    }));

    await db.ref(`duels/${roomCode}`).set({
      code: roomCode,
      duelType: "stake_card",
      goldStake: 0,
      gemsStake: 0,
      status: "waiting",
      turn: "p1",
      cards: boardCards,
      picked: ["", "", "", "", "", ""],
      p1: { uid: state.uid, name: state.name, consent: true, stakeCard: myMatchingCard },
      p2: null,
      createdAt: Date.now()
    });

    const challengeId = "ch_" + Date.now();
    await db.ref(`challenges/${targetUid}/${challengeId}`).set({
      id: challengeId,
      kind: "direct_stake",
      fromUid: state.uid,
      fromName: state.name,
      charId,
      charName: ch.name,
      rarity: ch.rarity,
      slot,
      roomCode,
      status: "pending",
      createdAt: Date.now()
    });

    pushInboxLog(`⚔️ ${ch.name} → ${targetName} (${roomCode})`);
    startOutgoingChallengeWatcher({
      database: db,
      roomCode,
      targetUid,
      targetName,
      challengeId,
      kind: "direct_stake"
    });
    showToast(targetIsOnline ? `${t("ch_wait_accept")} ${targetName} (#${roomCode})` : t("ch_offline_queued"));
  }

  function renderIncomingChallenges(list) {
    const box = document.getElementById("challengesList");
    if (!box) return;
    if (!list.length) {
      box.innerHTML = `<div class="empty-state-card">${pickLang({
        ar: "📭 لا توجد تحديات واردة حالياً.<br/>يمكنك تحدي ملاك البطاقات النادرة من تبويب <b>النوادر</b> أو بدء مواجهة من <b>ساحة 1 ضد 1</b>.",
        en: "📭 No incoming challenges yet.<br/>Challenge owners from the <b>Rare Codex</b> or start a match in <b>1v1 Arena</b>.",
        fr: "📭 Aucun défi entrant pour le moment.<br/>Défiez les propriétaires depuis le <b>Codex Rares</b> ou lancez un match en <b>Arène 1v1</b>.",
        ja: "📭 受信中の挑戦はありません。<br/><b>レア図鑑</b>から所有者に挑戦するか、<b>1v1アリーナ</b>で対戦を開始できます。"
      })}</div>`;
      return;
    }
    box.innerHTML = "";
    list.forEach((ch) => {
      const div = document.createElement("div");
      div.className = "codex-item";
      const isChCard = ch.kind === "challenge_card";
      const penTxt = isChCard ? ` (${t("ch_cards_refuse_pay")}: <span class="ltr-num">${ch.penaltyGems || REFUSE_PENALTY[ch.rarity] || 100}</span> 💎)` : "";
      div.innerHTML = `
        <div class="codex-meta">
          <h4>⚔️ ${ch.fromName}</h4>
          <p class="muted-text"><b>${ch.charName} (<span class="ltr-num">${ch.rarity} #${ch.slot}</span>)</b>${penTxt}</p>
        </div>
        <div class="row-gap">
          <button class="primary-btn btn-accept-ch">${t("btn_accept")}</button>
          <button class="danger-btn-sm btn-reject-ch">${isChCard ? `💎 ${ch.penaltyGems || REFUSE_PENALTY[ch.rarity]}` : t("btn_reject")}</button>
        </div>
      `;
      div.querySelector(".btn-accept-ch").addEventListener("click", () => acceptIncomingChallenge(ch, db));
      div.querySelector(".btn-reject-ch").addEventListener("click", () => handleChallengeDecline(ch));
      box.appendChild(div);
    });
  }

  function resolvePlayerSpCards(player) {
    const out = [];
    const seenIds = new Set();
    const seenNames = new Set();
    const regObj = (typeof limitedRegistry === "object" && limitedRegistry) ? limitedRegistry : {};
    const hasRegistryData = Object.keys(regObj).length > 0;

    const getSingleSpWinnerUid = (cid) => {
      const reg = regObj[cid] || regObj[String(cid)];
      const owners = reg?.owners;
      if (!owners || typeof owners !== "object") return "";
      const valid = [];
      Object.entries(owners).forEach(([slotKey, ow]) => {
        if (!ow || !ow.uid || !ow.name) return;
        valid.push({
          slot: Number(slotKey) || 1,
          uid: ow.uid,
          claimedAt: Number(ow.claimedAt || 0) || Number.MAX_SAFE_INTEGER
        });
      });
      if (!valid.length) return "";
      valid.sort((a, b) => (a.claimedAt - b.claimedAt) || (a.slot - b.slot));
      return valid[0].uid;
    };

    const pushSp = (entry) => {
      if (!entry) return;
      const cid = Number(entry.charId || entry.id || 0);
      const cat = cid ? characterCatalog.get(cid) : null;
      const name = String(entry.name || cat?.name || "").trim();
      const image = entry.image || cat?.image || "";
      if (!name && !cid) return;
      const normNm = name.toLowerCase().replace(/\s+/g, " ");
      if (cid && seenIds.has(cid)) return;
      if (normNm && seenNames.has(normNm)) return;

      // عند وجود سجل السيرفر، يُعتمد المالك الوحيد الأقدم فقط لكل بطاقة SP لمنع أي تكرار أو رقم تسلسلي خاطئ
      if (hasRegistryData && cid && player?.uid) {
        const winnerUid = getSingleSpWinnerUid(cid);
        if (winnerUid && winnerUid !== player.uid) return;
      }

      if (cid) seenIds.add(cid);
      if (normNm) seenNames.add(normNm);
      out.push({
        id: cid,
        name: name || "SP Legend",
        anime: entry.anime || cat?.anime || "",
        image,
        serial: 1
      });
    };

    // الأولوية الأولى: سجل السيرفر الحقيقي (limitedRegistry) لضمان مالك واحد فقط لكل بطاقة SP
    if (player?.uid && hasRegistryData) {
      Object.entries(regObj).forEach(([cidStr, reg]) => {
        const cid = Number(cidStr);
        if (!cid || !reg?.owners) return;
        const winnerUid = getSingleSpWinnerUid(cid);
        if (winnerUid !== player.uid) return;
        const cat = characterCatalog.get(cid);
        if (cat && cat.rarity === "SP") {
          pushSp({ id: cid, name: cat.name, anime: cat.anime, image: cat.image, serial: 1 });
        } else {
          const cachedMeta = Array.isArray(player?.spCards)
            ? player.spCards.find((x) => Number(x?.charId || x?.id || 0) === cid)
            : null;
          if (cachedMeta) pushSp({ ...cachedMeta, id: cid, serial: 1 });
        }
      });
    }

    if (player && player.uid === state.uid) {
      state.inventory.filter((c) => c && c.rarity === "SP").forEach(pushSp);
    }
    if (Array.isArray(player?.spCards)) {
      player.spCards.forEach(pushSp);
    }
    return out;
  }

  function isLeaderboardPlayerOnline(player) {
    if (!player) return false;
    if (player.uid === state.uid) return true;
    const la = Number(player.lastActive || 0);
    if (!la) return false;
    const now = typeof getServerNow === "function" ? getServerNow() : Date.now();
    return (now - la) < 120000;
  }

  function openLeaderboardPlayerModal(initialPlayer) {
    if (!initialPlayer) return;
    document.getElementById("lbPlayerModal")?.remove();

    let playerData = { ...initialPlayer };
    const overlay = document.createElement("div");
    overlay.id = "lbPlayerModal";
    overlay.className = "mpro-overlay";
    overlay.style.zIndex = "10065";
    document.body.appendChild(overlay);

    const escHtml = (val) => String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    const draw = () => {
      const online = isLeaderboardPlayerOnline(playerData);
      const rk = (playerData.rankId && TROPHY_RANKS.find((r) => r.id === playerData.rankId)) || getRankByTrophies(playerData.trophies || 0);
      const locTitle = playerData.title ? localizeTitle(playerData.title) : "";
      const spList = resolvePlayerSpCards(playerData);
      const avSrc = playerData.avatar || spList[0]?.image || "";
      const canChat = Boolean(playerData.uid && playerData.uid !== state.uid);

      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:420px;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${playerData.uid === state.uid ? "★ " : ""}${escHtml(playerData.name || "Player")}</h3>
            <button type="button" class="mpro-close" id="btnCloseLbModal">✕</button>
          </div>
          <div class="mpro-scroll">
            <div class="mpro-card" style="display:flex;align-items:center;gap:12px;border-color:${online ? "rgba(34,197,94,0.5)" : "rgba(148,163,184,0.28)"};">
              ${avSrc
                ? `<img referrerpolicy="no-referrer" src="${resolveImgForOffline(avSrc)}" data-orig-src="${upgradeImageUrl(avSrc)}" alt="" style="width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:top center;border:2.5px solid #f59e0b;flex-shrink:0;" />`
                : `<div class="hud-avatar-fallback" style="width:62px;height:62px;font-size:1.5rem;">👤</div>`}
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                  <span style="font-size:0.74rem;font-weight:800;padding:2px 8px;border-radius:999px;background:${online ? "rgba(34,197,94,0.16)" : "rgba(100,116,139,0.2)"};color:${online ? "#4ade80" : "#94a3b8"};border:1px solid ${online ? "rgba(34,197,94,0.45)" : "rgba(148,163,184,0.3)"};">${online ? t("lb_online") : t("lb_offline")}</span>
                  ${canChat ? `<button type="button" id="btnLbOpenChat" class="mpro-btn" style="padding:5px 10px;font-size:0.75rem;background:linear-gradient(135deg,#0284c7,#2563eb);border:1px solid rgba(56,189,248,0.55);">${t("chat_btn")}</button>` : ""}
                </div>
                <div style="font-size:0.84rem;font-weight:800;color:#fbbf24;margin-top:5px;">${rk.icon} ${t("rank_" + rk.id)}</div>
                <div style="font-size:0.78rem;color:#cbd5e1;margin-top:2px;">🏷️ ${escHtml(locTitle) || t("profile_no_title")}</div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">
              <div class="mpro-card" style="margin:0;text-align:center;">
                <div style="font-size:0.7rem;color:#94a3b8;">${t("lb_trophies")}</div>
                <div style="font-weight:900;font-size:0.95rem;color:#fde047;margin-top:2px;">🏆 <span class="ltr-num">${fmtCompact(playerData.trophies || 0)}</span></div>
              </div>
              <div class="mpro-card" style="margin:0;text-align:center;">
                <div style="font-size:0.7rem;color:#94a3b8;">${t("lb_total_cards")}</div>
                <div style="font-weight:900;font-size:0.95rem;color:#38bdf8;margin-top:2px;">🎴 <span class="ltr-num">${fmtCompact(playerData.totalCards || 0)}</span></div>
              </div>
              <div class="mpro-card" style="margin:0;text-align:center;">
                <div style="font-size:0.7rem;color:#94a3b8;">${t("lb_rare_cards")}</div>
                <div style="font-weight:900;font-size:0.95rem;color:#f472b6;margin-top:2px;">👑 <span class="ltr-num">${fmtCompact(playerData.rareCount || 0)}</span></div>
              </div>
            </div>

            <div style="font-weight:900;font-size:0.84rem;color:#f472b6;margin:4px 2px 8px;">${t("lb_sp_cards")} (<span class="ltr-num">${spList.length}</span>)</div>
            ${
              spList.length
                ? `<div class="album-char-grid">
                    ${spList.map((c) => {
                      const fb = makeFallbackSvg(c.name, "SP");
                      const spImg = c.image ? resolveImgForOffline(c.image) : fb;
                      return `
                        <div class="album-char-card" style="border-color:rgba(236,72,153,0.6);">
                          <div class="album-char-thumb">
                            <img referrerpolicy="no-referrer" src="${spImg}" data-orig-src="${upgradeImageUrl(c.image || "")}" alt="" onerror="this.onerror=null;this.src='${fb}'" />
                            <span class="album-char-badge" style="border-color:#ec4899;color:#f472b6;">SP #1/1</span>
                          </div>
                          <div class="album-char-name">${escHtml(c.name)}</div>
                        </div>`;
                    }).join("")}
                  </div>`
                : `<div class="empty-state-card">${t("lb_no_sp")}</div>`
            }
          </div>
        </div>
      `;

      overlay.querySelector("#btnLbOpenChat")?.addEventListener("click", () => {
        window._monarchRefreshLbProfile = null;
        overlay.remove();
        if (typeof window._monarchOpenChatWithPeer === "function") {
          window._monarchOpenChatWithPeer({
            uid: playerData.uid,
            name: playerData.name || "Player",
            avatar: avSrc
          });
        }
      });

      overlay.querySelector("#btnCloseLbModal").onclick = () => {
        window._monarchRefreshLbProfile = null;
        overlay.remove();
      };
      overlay.onclick = (e) => {
        if (e.target === overlay) {
          window._monarchRefreshLbProfile = null;
          overlay.remove();
        }
      };
    };

    window._monarchRefreshLbProfile = draw;
    draw();

    if (db && navigator.onLine && playerData.uid) {
      db.ref(`players/${playerData.uid}`).get().then((snap) => {
        if (snap.exists() && document.getElementById("lbPlayerModal")) {
          playerData = { ...playerData, ...(snap.val() || {}) };
          draw();
        }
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
      fr: { top: "🏆 Top 50", sp: "👑 Rares (SP)", cards: "🎴 Total Cartes", empty: "🏆 Aucun joueur classé actif pour le moment." },
      ja: { top: "🏆 トップ50", sp: "👑 レア (SP)", cards: "🎴 総カード数", empty: "🏆 ランキングプレイヤーはまだいません。" }
    }[lang] || { top: "🏆 Top 50", sp: "👑 Rares (SP)", cards: "🎴 Total Cards", empty: "🏆 No active ranked players yet." };
    const rawList = [...(players || leaderboardPlayersCache || [])];
    const list = rawList.filter((p) => {
      if (!p || !p.name) return false;
      if (p.uid === state.uid) return true;
      const trophies = Number(p.trophies || 0);
      const totalCards = Number(p.totalCards || 0);
      const rareCount = Number(p.rareCount || 0);
      if (trophies <= 0 && totalCards <= 0 && rareCount <= 0) return false;
      return true;
    });

    const sortTabsHtml = `
      <div class="mpro-tabs" style="margin-bottom:10px;">
        <button type="button" class="mpro-tab${leaderboardSortMode === "trophies" ? " active" : ""}" data-lsort="trophies">${LL.top}</button>
        <button type="button" class="mpro-tab${leaderboardSortMode === "sp" ? " active" : ""}" data-lsort="sp">${LL.sp}</button>
        <button type="button" class="mpro-tab${leaderboardSortMode === "cards" ? " active" : ""}" data-lsort="cards">${LL.cards}</button>
      </div>
    `;

    list.sort((a, b) => {
      if (leaderboardSortMode === "sp") return (b.spCount || b.rareCount || 0) - (a.spCount || a.rareCount || 0);
      if (leaderboardSortMode === "cards") return (b.totalCards || 0) - (a.totalCards || 0);
      return (b.trophies || 0) - (a.trophies || 0);
    });

    const displayed = list.slice(0, 50);
    if (!displayed.length) {
      box.innerHTML = sortTabsHtml + `<div class="empty-state-card">${LL.empty}</div>`;
    } else {
      box.innerHTML =
        sortTabsHtml +
        displayed.map((p, idx) => {
          const rkObj = (p.rankId && TROPHY_RANKS.find((r) => r.id === p.rankId)) || getRankByTrophies(p.trophies || 0);
          const rk = p.rankIcon || rkObj.icon;
          const online = isLeaderboardPlayerOnline(p);
          const av = p.avatar ? `<img class="hud-avatar-mini" referrerpolicy="no-referrer" src="${resolveImgForOffline(p.avatar)}" data-orig-src="${upgradeImageUrl(p.avatar)}" alt="" />` : "";
          const locTitle = p.title ? localizeTitle(p.title) : "";
          const badgeVal =
            leaderboardSortMode === "sp"
              ? `👑 <span class="ltr-num">${p.spCount || p.rareCount || 0}</span> SP`
              : leaderboardSortMode === "cards"
              ? `🎴 <span class="ltr-num">${p.totalCards || 0}</span>`
              : `🏆 <span class="ltr-num">${fmtCompact(p.trophies || 0)}</span>`;
          return `
            <div class="codex-item lb-player-row" data-lb-idx="${idx}" title="${t("lb_tap_hint")}">
              <b class="ltr-num" style="font-size:1rem;color:var(--gold);width:32px;text-align:center;">#${idx + 1}</b>
              <div class="codex-meta">
                <h4><span class="lb-online-dot ${online ? "on" : "off"}"></span>${av}${rk} ${p.uid === state.uid ? "★ " + p.name : p.name}</h4>
                <p class="muted-text">${locTitle ? `🏷️ ${locTitle} • ` : ""}👑 <span class="ltr-num">${p.rareCount || 0}</span></p>
              </div>
              <span class="status-badge">${badgeVal}</span>
            </div>
          `;
        }).join("");
    }

    box.querySelectorAll("[data-lsort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        leaderboardSortMode = btn.dataset.lsort;
        renderLeaderboard(leaderboardPlayersCache);
      });
    });

    box.querySelectorAll("[data-lb-idx]").forEach((row) => {
      row.addEventListener("click", () => {
        const p = displayed[Number(row.dataset.lbIdx)];
        if (p) openLeaderboardPlayerModal(p);
      });
    });
  }
  /* === نهاية الجزء 4 من 8 (الصق الجزء 5 مباشرة هنا) === */
  /* =========================================================
     11. المتجر الكامل: عدّاد الضمان (Pity) + حزمة الغبار + الجملة السريعة + الحزم الخرافية
  ========================================================= */
  function rollRarity(rates) {
    const entries = Object.entries(rates);
    let rand = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
    for (let i = 0; i < entries.length; i++) {
      rand -= entries[i][1];
      if (rand <= 0) return entries[i][0];
    }
    return entries[0][0];
  }

  function pickCharForRarity(targetRarity) {
    const pools = getCachedPoolsByRarity();
    let pool = pools[targetRarity];
    if (pool && pool.length) return pool[Math.floor(Math.random() * pool.length)];

    const fallbackOrder = targetRarity === "SP"
      ? ["SP", "UR", "SSR", "SR", "R", "C", "N"]
      : ["SR", "R", "C", "N", "SSR", "UR"];
    for (let i = 0; i < fallbackOrder.length; i++) {
      const p = pools[fallbackOrder[i]];
      if (p && p.length) return p[Math.floor(Math.random() * p.length)];
    }
    const all = Array.from(characterCatalog.values()).filter((c) => targetRarity === "SP" || c.rarity !== "SP");
    return all.length ? all[Math.floor(Math.random() * all.length)] : null;
  }

  // إضافة بطاقة واحدة للمخزون بدقة (تحفظ النسخ للتدوير للعادية، وتحوّل فائض النوادر لبطاقات تحدي)
  function grantPulledCharacter(chosen, forcedRarity = null) {
    ensureStateIntegrity();
    const rarity = forcedRarity || chosen.rarity || "N";
    const maxCopies = LIMITED_CAPS[rarity] || null;
    const normName = String(chosen.name || "").trim().toLowerCase();

    const existing = state.inventory.find(
      (c) => Number(c.charId) === Number(chosen.id) || String(c.name || "").trim().toLowerCase() === normName
    );

    // 1) إذا كانت بطاقة نادرة محدودة عالمياً (SP / UR / SSR)
    if (maxCopies) {
      if (existing) {
        const curCopies = Math.max(1, Number(existing.copies || existing.count || 1));
        if (curCopies >= maxCopies) {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
          return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
        }
        existing.copies = curCopies + 1;
        existing.count = existing.copies;
        return { card: existing, rarity, status: "copy", serial: existing.serial || 1, maxCopies };
      }

      const owners = getCleanOwnersForChar(chosen.id, maxCopies);
      let freeSlot = null;
      for (let s = 1; s <= maxCopies; s++) {
        if (!owners.has(String(s))) { freeSlot = s; break; }
      }

      // اكتمال حد السيرفر -> تتحول تلقائياً إلى بطاقة تحدي
      if (!freeSlot) {
        state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
      }

      const newLimited = {
        uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        charId: chosen.id,
        name: chosen.name,
        nativeName: chosen.nativeName || "",
        altNames: Array.isArray(chosen.altNames) ? chosen.altNames : [],
        anime: chosen.anime || "Anime Legend",
        genres: Array.isArray(chosen.genres) ? chosen.genres : [],
        image: chosen.image,
        bioEn: chosen.bioEn || "",
        favorites: Number(chosen.favorites || 0),
        rarity,
        serial: freeSlot,
        maxCopies,
        copies: 1,
        count: 1,
        acquiredAt: Date.now()
      };
      state.inventory.push(newLimited);
      if (typeof window._monarchQueueNewCharEpic === "function") {
        window._monarchQueueNewCharEpic(chosen);
      }
      if (db && navigator.onLine) {
        const safeSlot = rarity === "SP" ? 1 : freeSlot;
        db.ref(`limitedCards/${chosen.id}/owners/${safeSlot}`).transaction((cur) => {
          if (cur && cur.uid && cur.uid !== state.uid) return;
          return {
            uid: state.uid, name: state.name, claimedAt: newLimited.acquiredAt, lastActiveAt: newLimited.acquiredAt
          };
        }).catch(() => {});
      }

      return { card: newLimited, rarity, status: "new", serial: freeSlot, maxCopies };
    }

    // 2) البطاقات العادية (N / C / R / SR): تدمج النسخ للاستفادة من زر "تدوير المكرر" + ذهب فوري خفيف
    if (existing) {
      existing.copies = Math.max(1, Number(existing.copies || existing.count || 1)) + 1;
      existing.count = existing.copies;
      const smallGold = Math.floor((DUP_GOLD_REWARD[rarity] || 30) * 0.5);
      state.gold += smallGold;
      return { card: existing, rarity, status: "duplicate", bonusGold: smallGold };
    }

    const newRegular = {
      uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      charId: chosen.id,
      name: chosen.name,
      nativeName: chosen.nativeName || "",
      altNames: Array.isArray(chosen.altNames) ? chosen.altNames : [],
      anime: chosen.anime || "Anime Legend",
      genres: Array.isArray(chosen.genres) ? chosen.genres : [],
      image: chosen.image,
      bioEn: chosen.bioEn || "",
      favorites: Number(chosen.favorites || 0),
      rarity,
      serial: null,
      maxCopies: null,
      copies: 1,
      count: 1,
      acquiredAt: Date.now()
    };
    state.inventory.push(newRegular);
    if (typeof window._monarchQueueNewCharEpic === "function") {
      window._monarchQueueNewCharEpic(chosen);
    }
    return { card: newRegular, rarity, status: "new" };
  }

  // سحب بطاقة واحدة بنسب الحزمة المباشرة (بدون عدّاد ضمان وبدون SP خارج حزمة 25 جوهرة / 5000 جوهرة)
  function rollAndGrantFromPack(pack) {
    let rolledRarity = rollRarity(pack.rates);
    if (pack.id !== "pack_SP" && rolledRarity === "SP") {
      rolledRarity = "UR";
    }

    const chosen = pickCharForRarity(rolledRarity);
    if (!chosen) return null;
    return grantPulledCharacter(chosen, rolledRarity);
  }

  function isOnlineRequiredPack(pack) {
    if (!pack || typeof pack !== "object") return false;
    const pid = String(pack.id || "").toLowerCase();
    if (pid.startsWith("mythic_")) return true;
    return MYTHIC_PACKS.some((m) => m.id === pack.id);
  }

  function getPackOnlineOnlyToast() {
    return pickLang({
      ar: "📡 يلزم الاتصال بالإنترنت لشراء الحزم المضمونة (SSR / UR / SP)",
      en: "📡 Internet connection is required to buy Guaranteed Packs (SSR / UR / SP)",
      fr: "📡 Connexion Internet requise pour acheter les packs garantis (SSR / UR / SP)",
      ja: "📡 確定パック（SSR / UR / SP）の購入にはインターネット接続が必要です"
    });
  }

  function getPackOnlineOnlyLabel() {
    return pickLang({
      ar: "📡 متصل بالإنترنت فقط",
      en: "📡 Online Only",
      fr: "📡 En ligne uniquement",
      ja: "📡 オンライン限定"
    });
  }

  // واجهة اختيار عدد الحزم للشراء بالجملة (للحزم العادية فقط — متاحة بدون إنترنت)
  function openBulkPackModal(pack, currency) {
    document.getElementById("bulkPackModal")?.remove();
    const unitPrice = currency === "gem" ? pack.gem : pack.gold;
    const icon = currency === "gem" ? "💎" : "🪙";
    let qty = 1;

    const modal = document.createElement("div");
    modal.id = "bulkPackModal";
    modal.className = "mpro-overlay";

    const draw = () => {
      const totalCost = unitPrice * qty;
      modal.innerHTML = `
        <div class="mpro-box" style="max-width:360px;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#38bdf8;">
              <span class="card-rarity-pill r-${pack.rarity}" style="margin:0;">${pack.rarity}</span> ${t(pack.id)}
            </h3>
            <button type="button" class="mpro-close" id="bClose">✕</button>
          </div>
          <div style="font-size:0.82rem;color:#cbd5e1;margin-bottom:8px;">${t("bulk_qty")}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            <button type="button" id="bMinus" style="width:40px;height:40px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:1.2rem;font-weight:800;cursor:pointer;">-</button>
            <input id="bQtyInp" type="number" min="1" max="50" value="${qty}" style="flex:1;height:40px;text-align:center;border-radius:10px;border:1px solid #38bdf8;background:#020617;color:#fff;font-size:1.05rem;font-weight:900;" />
            <button type="button" id="bPlus" style="width:40px;height:40px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:1.2rem;font-weight:800;cursor:pointer;">+</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px;">
            ${[1, 5, 10, 20, 50].map((n) => `
              <button type="button" data-q="${n}" style="padding:7px 4px;border-radius:8px;border:1px solid ${qty === n ? "#f59e0b" : "#334155"};background:${qty === n ? "rgba(245,158,11,0.22)" : "#1e293b"};color:#fff;font-weight:800;font-size:0.8rem;cursor:pointer;">×${n}</button>
            `).join("")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:#1e293b;margin-bottom:12px;">
            <span style="font-size:0.84rem;color:#cbd5e1;">${t("bulk_total")}</span>
            <span style="font-size:1rem;font-weight:900;color:#fbbf24;direction:ltr;">${fmtCompact(totalCost)} ${icon}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;">
            <button type="button" id="bCancel" style="padding:10px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-weight:700;cursor:pointer;">${t("btn_cancel")}</button>
            <button type="button" id="bGo" style="padding:10px;border-radius:10px;border:none;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-weight:800;cursor:pointer;">${t("bulk_buy")}</button>
          </div>
        </div>
      `;

      modal.querySelector("#bClose").onclick = () => modal.remove();
      modal.querySelector("#bCancel").onclick = () => modal.remove();
      modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
      modal.querySelector("#bMinus").onclick = () => { qty = Math.max(1, qty - 1); draw(); };
      modal.querySelector("#bPlus").onclick = () => { qty = Math.min(50, qty + 1); draw(); };
      modal.querySelector("#bQtyInp").onchange = (ev) => {
        qty = Math.max(1, Math.min(50, Number(ev.target.value) || 1));
        draw();
      };
      modal.querySelectorAll("[data-q]").forEach((b) => {
        b.onclick = () => { qty = Number(b.dataset.q); draw(); };
      });
      modal.querySelector("#bGo").onclick = () => {
        modal.remove();
        executeRegularPackPurchase(pack.id, currency, qty);
      };
    };

    document.body.appendChild(modal);
    draw();
  }

  // تنفيذ شراء حزمة واحدة أو عدة حزم دفعة واحدة بسرعة فورية (بدون أي تأخير أو تكرار حفظ)
  async function executeRegularPackPurchase(packId, currency, qty = 1) {
    const pack = SHOP_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    if (characterCatalog.size < 25) await ensureRichCatalog();
    if (!characterCatalog.size) return showToast(t("msg_loading_heroes"));

    const unitCost = currency === "gem" ? pack.gem : pack.gold;
    const totalCost = unitCost * qty;

    if (currency === "gold") {
      if (state.gold < totalCost) return showToast(t("msg_no_gold"));
      state.gold -= totalCost;
    } else {
      if (state.gems < totalCost) return showToast(t("msg_no_gems"));
      state.gems -= totalCost;
    }

    const summaryMap = new Map();
    const chGained = { SP: 0, UR: 0, SSR: 0 };
    let bonusGoldTotal = 0;
    let lastSingleOutcome = null;

    for (let i = 0; i < qty; i++) {
      const res = rollAndGrantFromPack(pack);
      if (!res) continue;
      lastSingleOutcome = res;
      if (res.bonusGold) bonusGoldTotal += res.bonusGold;
      if (res.status === "challenge_card") chGained[res.rarity] += 1;

      const k = String(res.card.name || res.card.id).trim().toLowerCase();
      const entry = summaryMap.get(k);
      if (entry) {
        entry.count += 1;
        if (res.status === "challenge_card") entry.chCount += 1;
      } else {
        summaryMap.set(k, {
          card: res.card,
          rarity: res.rarity,
          count: 1,
          chCount: res.status === "challenge_card" ? 1 : 0
        });
      }
    }
    trackProgress("packs", qty);
    saveState();
    updateHud();
    renderShop();


    if (qty === 1 && lastSingleOutcome) {
      const o = lastSingleOutcome;
      if (o.status === "challenge_card") {
        playSfx("summon");
        showSummonReveal(o.card, `${t("ch_cards_converted")} +1 ${o.rarity}`);
      } else if (o.status === "duplicate") {
        playSfx("win");
        showSummonReveal(o.card, `${t("dup_converted")} +${o.bonusGold} 🪙 (×${o.card.copies})`);
      } else {
        showSummonReveal(o.card, o.serial ? `👑 #${o.serial}/${o.maxCopies}` : o.card.anime);
      }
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
    modal.id = "bulkResultsModal";
    modal.className = "mpro-overlay";
    modal.innerHTML = `
      <div class="mpro-box" style="border-color:rgba(251,191,36,0.5);">
        <div class="mpro-head">
          <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${t("bulk_res")} (×${totalPacks})</h3>
          <button type="button" class="mpro-close" id="bResX">✕</button>
        </div>
        ${bonusGold > 0 ? `<div style="padding:6px 10px;border-radius:10px;background:rgba(251,191,36,0.16);color:#fde047;font-size:0.78rem;text-align:center;margin-bottom:6px;">🪙 +${fmtCompact(bonusGold)}</div>` : ""}
        ${chParts.length ? `<div style="padding:6px 10px;border-radius:10px;background:rgba(239,68,68,0.18);color:#fca5a5;font-size:0.8rem;text-align:center;margin-bottom:8px;">${t("bulk_ch_gained")} <b>${chParts.join(" | ")}</b></div>` : ""}
        <div class="mpro-scroll" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px 2px;">
          ${items.map((it) => {
            const col = RARITY_COLORS[it.rarity] || "#94a3b8";
            const fb = makeFallbackSvg(it.card.name, it.rarity);
            const leftBadge = it.chCount > 0
              ? `<span style="position:absolute;top:4px;left:4px;padding:2px 5px;border-radius:6px;background:rgba(239,68,68,0.92);color:#fff;font-size:0.62rem;font-weight:900;">⚔️×${it.chCount}</span>`
              : it.count > 1
              ? `<span style="position:absolute;top:4px;left:4px;padding:2px 5px;border-radius:6px;background:rgba(0,0,0,0.78);color:#fbbf24;font-size:0.65rem;font-weight:900;">×${it.count}</span>`
              : "";
            return `
              <div style="position:relative;border-radius:10px;overflow:hidden;border:1.5px solid ${col};background:#1e293b;">
                <span style="position:absolute;top:4px;right:4px;padding:2px 5px;border-radius:6px;background:${col};color:#fff;font-size:0.64rem;font-weight:900;">${it.rarity}</span>
                ${leftBadge}
                <img class="mpro-img" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${resolveImgForOffline(it.card.image || "")}" data-orig-src="${upgradeImageUrl(it.card.image || "")}" alt="${it.card.name || ""}" onerror="this.onerror=null;this.src='${fb}'" style="width:100%;height:92px;object-fit:cover;display:block;" />
                <div style="padding:4px;font-size:0.7rem;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.card.name || ""}</div>
              </div>
            `;
          }).join("")}
        </div>
        <button type="button" id="bResOk" class="mpro-btn" style="margin-top:10px;width:100%;padding:10px;font-size:0.9rem;">${t("bulk_ok")}</button>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector("#bResX").onclick = () => modal.remove();
    modal.querySelector("#bResOk").onclick = () => modal.remove();
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  }

  // حزمة غبار البطاقات (بدون SP نهائياً)
  async function openDustPack() {
    ensureStateIntegrity();
    if (state.dust < 100) return showToast(t("dust_no"));
    if (characterCatalog.size < 25) await ensureRichCatalog();

    state.dust -= 100;
    const rolled = rollRarity({ SR: 71, SSR: 20, UR: 9 });
    const chosen = pickCharForRarity(rolled);
    if (!chosen) return;

    const outcome = grantPulledCharacter(chosen, rolled);
    trackProgress("packs", 1);
    saveState();
    updateHud();
    renderShop();

    const note = outcome.status === "challenge_card"
      ? `${t("ch_cards_converted")} +1 ${rolled}`
      : outcome.serial ? `👑 #${outcome.serial}/${outcome.maxCopies}` : chosen.anime;
    showSummonReveal(outcome.card, note);
  }

  // الحزم الخرافية المضمونة (تعمل بالإنترنت الحقيقي فقط — مع فحص فوري لمنع الشراء أوفلاين حتى داخل تطبيقات WebView)
  async function openMythicPack(pack) {
    if (!isRealOnline()) {
      renderShop();
      return showToast(getPackOnlineOnlyToast());
    }
    const liveOk = await verifyLiveInternetNow();
    if (!liveOk) {
      isRtDbConnected = false;
      renderShop();
      return showToast(getPackOnlineOnlyToast());
    }
    if (state.gems < pack.gems) return showToast(`${t("msg_no_gems")} (${pack.gems} 💎)`);
    if (characterCatalog.size < 25) await ensureRichCatalog();

    const chosen = pickCharForRarity(pack.rarity);
    if (!chosen) return showToast(t("msg_loading_heroes"));

    state.gems -= pack.gems;
    state.gold += pack.goldReward;
    const outcome = grantPulledCharacter(chosen, pack.rarity);
    trackProgress("packs", 1);
    saveState();
    updateHud();
    playSfx("summon");

    const titleTxt = t(pack.id + "_t");
    const col = RARITY_COLORS[pack.rarity] || "#f59e0b";
    const fb = makeFallbackSvg(outcome.card.name, pack.rarity);

    document.getElementById("mythicOpenOverlay")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "mythicOpenOverlay";
    overlay.innerHTML = `<div class="pack-shaking">🎁</div><h2 style="color:#fff;margin-top:14px;font-size:1.1rem;">${titleTxt}</h2>`;
    document.body.appendChild(overlay);

    setTimeout(() => {
      if (!document.body.contains(overlay)) return;
      const badgeTxt = outcome.status === "challenge_card"
        ? `⚔️ +1 ${pack.rarity}`
        : `${pack.rarity} #${outcome.serial || 1}/${LIMITED_CAPS[pack.rarity] || 10}`;
      const subNote = outcome.status === "challenge_card"
        ? `<p style="color:#fca5a5;font-size:0.82rem;margin:4px 0;">${t("ch_cards_converted")} +1 ${pack.rarity}</p>`
        : "";

      overlay.innerHTML = `
        <div class="mythic-reveal-card" style="border:2px solid ${col};box-shadow:0 0 34px ${col}88;">
          <span class="mythic-badge" style="background:${col};margin-bottom:10px;">${badgeTxt}</span>
          <img class="mpro-img" referrerpolicy="no-referrer" src="${resolveImgForOffline(outcome.card.image)}" data-orig-src="${upgradeImageUrl(outcome.card.image)}" alt="${outcome.card.name}" onerror="this.onerror=null;this.src='${fb}'" style="width:100%;height:240px;object-fit:cover;border-radius:12px;margin-bottom:10px;border:1px solid ${col}66;" />
          <h3 style="color:#fff;margin:6px 0;font-size:1.15rem;">${outcome.card.name}</h3>
          <p style="color:#94a3b8;font-size:0.8rem;margin:2px 0;">${outcome.card.anime || ""}</p>
          ${subNote}
          <p style="color:#fbbf24;font-weight:900;font-size:1rem;margin:8px 0;">+${pack.goldReward.toLocaleString()} 🪙</p>
          <button id="btnCloseMythicOverlay" class="primary-btn" style="width:100%;margin-top:8px;">${t("btn_claim")}</button>
        </div>
      `;
      document.getElementById("btnCloseMythicOverlay")?.addEventListener("click", () => overlay.remove());
    }, 750);
  }

  function renderShop() {
    const grid = document.getElementById("shopPacksGrid");
    if (!grid) return;
    ensureStateIntegrity();
    grid.innerHTML = "";

    // 1) حزمة غبار البطاقات
    const pityBox = document.createElement("div");
    pityBox.className = "pity-shop-box";
    pityBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span style="font-size:0.82rem;color:#7dd3fc;font-weight:800;">${t("dust_lbl")}: <b>${fmtCompact(state.dust)} ✨</b></span>
        <button type="button" id="btnBuyDustPack" class="mpro-btn" ${state.dust < 100 ? "disabled" : ""}>${t("dust_pack")}</button>
      </div>
    `;
    grid.appendChild(pityBox);
    pityBox.querySelector("#btnBuyDustPack")?.addEventListener("click", openDustPack);

    // 2) الحزم الأساسية السبع (تعمل بشكل طبيعي حتى بدون إنترنت)
    const isOnlineNow = isRealOnline();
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
        </div>
      `;
      card.querySelectorAll(".buy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          openBulkPackModal(pack, btn.dataset.curr);
        });
      });
      grid.appendChild(card);
    });

    // 3) الحزم الخرافية المضمونة الثلاث (تعمل بالإنترنت فقط)
    MYTHIC_PACKS.forEach((pack) => {
      const needsOnline = isOnlineRequiredPack(pack);
      const lockedOffline = needsOnline && !isOnlineNow;
      const card = document.createElement("div");
      card.className = `mythic-pack-card ${pack.cls}` + (lockedOffline ? " pack-offline-locked" : "");
      if (lockedOffline) card.style.opacity = "0.62";
      card.innerHTML = `
        <div>
          <span class="mythic-badge">${pack.rarity} ${t("mythic_badge_gur")}</span>
          <h3 style="color:#fff;margin:8px 0 4px;">${t(pack.id + "_t")}</h3>
          <p style="color:#cbd5e1;font-size:13px;margin:0;">${t(pack.id + "_d")}</p>
          ${lockedOffline ? `<div style="font-size:0.74rem;color:#fde047;font-weight:800;margin-top:6px;">${getPackOnlineOnlyLabel()}</div>` : ""}
        </div>
        <button type="button" class="primary-btn" style="width:100%;margin-top:8px;" ${lockedOffline ? "disabled" : ""}>${lockedOffline ? getPackOnlineOnlyLabel() : `${t("mythic_buy")} ${pack.gems.toLocaleString()} 💎`}</button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (needsOnline && !isRealOnline()) return showToast(getPackOnlineOnlyToast());
        openMythicPack(pack);
      });
      grid.appendChild(card);
    });
  }

  function showSummonReveal(card, noteText) {
    playSfx("summon");
    const modal = document.getElementById("summonModal");
    const stage = document.getElementById("summonCardStage");
    if (!modal || !stage) return;
    const fallback = makeFallbackSvg(card.name, card.rarity);
    document.getElementById("summonHeadline").textContent = `✨ ${card.rarity} — ${card.name}`;
    document.getElementById("summonNote").textContent = noteText;
    const serialHtml = card.serial ? `<span class="serial-tag">#${card.serial}/${card.maxCopies}</span>` : "";
    stage.innerHTML = `
      <img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" onerror="this.onerror=null;this.src='${fallback}'" />
      <div class="inv-card-top"><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span>${serialHtml}</div>
      <div class="inv-card-name">${card.name}</div>
    `;
    modal.classList.remove("hidden");
  }
  /* === نهاية الجزء 5 من 8 (الصق الجزء 6 مباشرة هنا) === */
  /* =========================================================
     12. الأطوار الفردية: نزال الـ 6 بطاقات + الألغاز + الشعبية + تخمين الظل واللقطة المقربة
  ========================================================= */
  let soloDiff = "normal";
  let soloState = { active: false, phase: "idle", cards: [], picked: [], turn: "player" };
  let soloRunId = 0;

  // اختيار 6 بطاقات بندرات مختلفة بسرعة فائقة من الفهرس المخزّن مسبقاً
  function pickSixUniqueRarityCards() {
    const pools = getCachedPoolsByRarity();
    const rarities = ["N", "C", "R", "SR", "SSR", "UR", "SP"].sort(() => Math.random() - 0.5);
    const chosen = [];
    for (let i = 0; i < rarities.length; i++) {
      if (chosen.length === 6) break;
      const bucket = pools[rarities[i]];
      if (bucket && bucket.length) {
        chosen.push(bucket[Math.floor(Math.random() * bucket.length)]);
      }
    }
    if (chosen.length < 6 && characterCatalog.size >= 6) {
      const all = Array.from(characterCatalog.values());
      const usedIds = new Set(chosen.map((c) => c.id));
      while (chosen.length < 6) {
        const pick = all[Math.floor(Math.random() * all.length)];
        if (pick && !usedIds.has(pick.id)) {
          usedIds.add(pick.id);
          chosen.push(pick);
        }
      }
    }
    return chosen.sort(() => Math.random() - 0.5);
  }

  async function animateRealCardSwap(idxA, idxB, durationMs) {
    const board = document.getElementById("soloBoard");
    const slots = board?.querySelectorAll(".duel-slot");
    const elA = slots?.[idxA];
    const elB = slots?.[idxB];
    if (!elA || !elB) return;

    const rA = elA.getBoundingClientRect();
    const rB = elB.getBoundingClientRect();
    const dx = rB.left - rA.left;
    const dy = rB.top - rA.top;

    elA.classList.add("moving-card");
    elB.classList.add("moving-card");
    elA.style.transition = `transform ${durationMs}ms ease`;
    elB.style.transition = `transform ${durationMs}ms ease`;
    elA.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
    elB.style.transform = `translate(${-dx}px, ${-dy}px) scale(1.03)`;
    playSfx("click");
    await new Promise((r) => setTimeout(r, durationMs + 25));

    [soloState.cards[idxA], soloState.cards[idxB]] = [soloState.cards[idxB], soloState.cards[idxA]];
    elA.style.transition = "none";
    elB.style.transition = "none";
    elA.style.transform = "";
    elB.style.transform = "";
    elA.classList.remove("moving-card");
    elB.classList.remove("moving-card");
  }

  async function startSoloShuffleDuel() {
    let sixCards = pickSixUniqueRarityCards();
    if (sixCards.length < 6) {
      await ensureRichCatalog();
      sixCards = pickSixUniqueRarityCards();
      if (sixCards.length < 6) return showToast(t("msg_loading_heroes"));
    }
    const runId = ++soloRunId;
    soloState = { active: true, phase: "preview", cards: sixCards, picked: Array(6).fill(null), turn: "player" };
    const cfg = soloDiff === "legendary"
      ? { preview: 1900, swaps: 12, speed: 165 }
      : soloDiff === "hard"
      ? { preview: 2300, swaps: 8, speed: 260 }
      : { preview: 2800, swaps: 5, speed: 410 };

    const statusEl = document.getElementById("soloShuffleStatus");
    if (statusEl) statusEl.textContent = t("msg_memorize");
    renderSoloBoard(true);
    await new Promise((r) => setTimeout(r, cfg.preview));
    if (runId !== soloRunId) return;

    soloState.phase = "shuffling";
    if (statusEl) statusEl.textContent = t("msg_shuffling");
    renderSoloBoard(false);
    await new Promise((r) => setTimeout(r, 240));

    for (let i = 0; i < cfg.swaps; i++) {
      if (runId !== soloRunId) return;
      const a = Math.floor(Math.random() * 6);
      let b = Math.floor(Math.random() * 6);
      while (b === a) b = Math.floor(Math.random() * 6);
      await animateRealCardSwap(a, b, cfg.speed);
    }
    if (runId !== soloRunId) return;

    soloState.phase = "picking";
    soloState.turn = "player";
    if (statusEl) statusEl.textContent = t("msg_your_turn");
    renderSoloBoard(false);
  }

  function renderSoloBoard(revealAll) {
    const board = document.getElementById("soloBoard");
    if (!board) return;
    board.innerHTML = "";

    const pEl = document.getElementById("soloPlayerPicks");
    const bEl = document.getElementById("soloBotPicks");
    if (pEl) pEl.textContent = `${soloState.picked.filter((x) => x === "player").length}/3`;
    if (bEl) bEl.textContent = `${soloState.picked.filter((x) => x === "bot").length}/3`;

    const frag = document.createDocumentFragment();
    soloState.cards.forEach((card, idx) => {
      const owner = soloState.picked[idx];
      const showFace = revealAll || owner !== null || soloState.phase === "result";
      const slot = document.createElement("div");
      slot.className = "duel-slot";
      const borderCls = owner === "player" ? " picked-me" : owner === "bot" ? " picked-opp" : "";
      const fallback = makeFallbackSvg(card.name, card.rarity);
      slot.innerHTML = showFace
        ? `<div class="duel-card-inner${borderCls}"><img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" /><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span><div class="card-bottom-label">${card.name}</div></div>`
        : `<div class="duel-card-inner face-down"></div>`;
      slot.addEventListener("click", () => handleSoloCardClick(idx));
      frag.appendChild(slot);
    });
    board.appendChild(frag);
  }

  function handleSoloCardClick(idx) {
    if (soloState.phase !== "picking" || soloState.turn !== "player" || soloState.picked[idx] !== null) return;
    playSfx("click");
    soloState.picked[idx] = "player";
    const myCount = soloState.picked.filter((x) => x === "player").length;
    const botCount = soloState.picked.filter((x) => x === "bot").length;
    renderSoloBoard(false);

    if (myCount + botCount === 6) return finishSoloShuffleDuel();
    if (myCount === 1 && botCount === 0) { soloState.turn = "bot"; botPickCards(2); }
    else if (myCount === 3 && botCount === 2) { soloState.turn = "bot"; botPickCards(1); }
  }

  function botPickCards(count) {
    const statusEl = document.getElementById("soloShuffleStatus");
    if (statusEl) statusEl.textContent = t("msg_opp_turn");
    let left = count;
    const step = () => {
      const free = soloState.picked.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
      if (!free.length || left <= 0) {
        if (soloState.picked.filter((x) => x !== null).length === 6) return finishSoloShuffleDuel();
        soloState.turn = "player";
        if (statusEl) statusEl.textContent = t("msg_your_turn");
        return;
      }
      soloState.picked[free[Math.floor(Math.random() * free.length)]] = "bot";
      left--;
      renderSoloBoard(false);
      setTimeout(step, 400);
    };
    setTimeout(step, 400);
  }

  function finishSoloShuffleDuel() {
    soloState.phase = "result";
    renderSoloBoard(true);
    let pScore = 0;
    let bScore = 0;
    soloState.cards.forEach((c, i) => {
      const pwr = RANK_POWER[c.rarity] || 1;
      if (soloState.picked[i] === "player") pScore += pwr;
      else bScore += pwr;
    });

    const gemReward = soloDiff === "legendary" ? 4 : soloDiff === "hard" ? 3 : 2;
    const goldReward = soloDiff === "legendary" ? 350 : soloDiff === "hard" ? 220 : 150;
    const statusEl = document.getElementById("soloShuffleStatus");

    if (pScore >= bScore) {
      state.gold += goldReward;
      state.gems += gemReward;
      trackProgress("duels", 1);
      saveState();
      updateHud();
      playSfx("win");
      if (statusEl) statusEl.textContent = `${t("msg_win")} (${pScore} - ${bScore})`;
      showToast(`${t("msg_win")} +${goldReward} 🪙 | +${gemReward} 💎`);
    } else {
      if (statusEl) statusEl.textContent = `${t("msg_lose")} (${pScore} - ${bScore})`;
      showToast(t("msg_lose"));
    }
  }

    /* --- مساعد تحميل الصور السريع + كاش قائمة الكتالوج بدون تجميد --- */
  let cachedCatalogArr = [];
  let cachedCatalogArrSize = -1;

  function getCatalogArrayFast() {
    if (cachedCatalogArrSize !== characterCatalog.size) {
      cachedCatalogArr = Array.from(characterCatalog.values());
      cachedCatalogArrSize = characterCatalog.size;
    }
    return cachedCatalogArr;
  }

  function preloadImageSafe(url, timeoutMs = 4500) {
    const clean = upgradeImageUrl(url);
    if (!clean) return Promise.resolve(false);
    if (offlineBlobUrlMap.has(clean)) return Promise.resolve(true);

    return getCachedImageBlob(clean).then((blob) => {
      if (blob && blob.size > 0) return true;
      return new Promise((resolve) => {
        let finished = false;
        const done = (ok) => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          resolve(ok);
        };
        const timer = setTimeout(() => done(false), timeoutMs);
        const img = new Image();
        if (!/^blob:|^data:/i.test(clean)) img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => done(true);
        img.onerror = () => {
          if (img.crossOrigin) {
            const img2 = new Image();
            img2.decoding = "async";
            img2.onload = () => done(true);
            img2.onerror = () => done(false);
            img2.src = clean;
          } else {
            done(false);
          }
        };
        img.src = clean;
      });
    });
  }

  /* --- ألغاز الأنمي (حذف تدريجي + تحميل مسبق للصور بدون تعليق) --- */
  let triviaMode = "image";
  let triviaStreak = 0;
  let currentTriviaAnswer = null;
  const HINT_COSTS = [50, 100, 150];
  let triviaHintCount = 0;
  let triviaRunId = 0;
  let triviaNextTimer = null;

  function updateTriviaHintBtn() {
    const btn = document.getElementById("btnTrivia5050");
    if (!btn) return;
    if (triviaHintCount >= HINT_COSTS.length) {
      btn.disabled = true;
      btn.textContent = "✂️ 0";
    } else {
      btn.disabled = false;
      const cost = HINT_COSTS[triviaHintCount];
      const lang = state.lang || "ar";
      btn.textContent = lang === "ar" ? `✂️ حذف إجابة • ${cost} 🪙`
        : lang === "fr" ? `✂️ Retirer 1 (${cost} 🪙)`
        : lang === "ja" ? `✂️ 1択削除 (${cost} 🪙)`
        : `✂️ Remove 1 (${cost} 🪙)`;
    }
  }

  function useTriviaHint() {
    if (!currentTriviaAnswer || triviaHintCount >= HINT_COSTS.length) return;
    const cost = HINT_COSTS[triviaHintCount];
    if (state.gold < cost) return showToast(`${t("msg_no_gold")} (${cost} 🪙)`);

    const wrongBtns = Array.from(document.querySelectorAll("#triviaOptions .opt-btn"))
      .filter((b) => Number(b.dataset.id) !== Number(currentTriviaAnswer.id) && !b.disabled && !b.classList.contains("eliminated"));
    if (!wrongBtns.length) return;

    const victim = wrongBtns[Math.floor(Math.random() * wrongBtns.length)];
    victim.disabled = true;
    victim.classList.add("eliminated");
    victim.style.opacity = "0.25";
    victim.style.textDecoration = "line-through";
    state.gold -= cost;
    triviaHintCount++;
    saveState();
    updateHud();
    playSfx("click");
    updateTriviaHintBtn();
  }

  async function refreshTriviaView(runId = triviaRunId) {
    if (!currentTriviaAnswer) return;
    const mediaBox = document.getElementById("triviaMediaBox");
    const promptEl = document.getElementById("triviaPrompt");
    if (!mediaBox || !promptEl) return;

    const target = currentTriviaAnswer;
    const fb = makeFallbackSvg(target.name, target.rarity);
    const isAr = (state.lang || "ar") === "ar";

    if (triviaMode === "image") {
      promptEl.textContent = "⏳ ...";
      mediaBox.innerHTML = `<div class="clue-card-box"><div class="clue-emblem">⏳</div></div>`;
      const optBtns = document.querySelectorAll("#triviaOptions .opt-btn");
      optBtns.forEach((b) => { b.disabled = true; });

      await preloadImageSafe(target.image, 4500);
      if (runId !== triviaRunId) return;

      promptEl.textContent = t("trivia_who");
      mediaBox.innerHTML = `<img id="triviaImg" referrerpolicy="no-referrer" src="${resolveImgForOffline(target.image)}" data-orig-src="${upgradeImageUrl(target.image)}" alt="Quiz" decoding="async" onerror="this.onerror=null;this.src='${fb}'" />`;
      document.querySelectorAll("#triviaOptions .opt-btn").forEach((b) => {
        if (!b.classList.contains("eliminated")) b.disabled = false;
      });
    } else if (triviaMode === "silhouette") {
      promptEl.textContent = t("trivia_clue");
      const richTarget = enrichCharAliases(target);
      const clue = buildDynamicClueEn(richTarget);
      if (clue.textLocal) {
        mediaBox.innerHTML = `
          <div class="clue-card-box">
            <div class="clue-emblem">${clue.icon}</div>
            <div class="clue-tags"><span class="clue-tag">🎬 <span class="ltr-num">${richTarget.anime}</span></span><span class="clue-tag">⭐ ${richTarget.rarity}</span></div>
            <p id="clueTranslatedText" class="trivia-lore">« ${clue.textLocal} »</p>
          </div>`;
        return;
      }
      mediaBox.innerHTML = `
        <div class="clue-card-box">
          <div class="clue-emblem">${clue.icon}</div>
          <div class="clue-tags"><span class="clue-tag">🎬 <span class="ltr-num">${richTarget.anime}</span></span><span class="clue-tag">⭐ ${richTarget.rarity}</span></div>
          <p id="clueTranslatedText" class="trivia-lore">${t("msg_loading_bio")}</p>
        </div>`;
      let trClue = "";
      try {
        trClue = await Promise.race([
          getTranslatedText(`tclue3_${richTarget.id}_${hashBioText(clue.textEn)}`, clue.textEn),
          new Promise((resolve) => setTimeout(() => resolve(""), 4200))
        ]);
      } catch (_) {}
      if (runId !== triviaRunId) return;
      const clueEl = document.getElementById("clueTranslatedText");
      if (clueEl) {
        const langNow = state.lang || "ar";
        const localizedFallback = pickLang({
          ar: `شخصية بارزة من عالم ${richTarget.anime || "الأنمي"} بتصنيف ${richTarget.rarity || "مميز"}.`,
          en: clue.textEn,
          fr: `Personnage majeur de ${richTarget.anime || "l'anime"} (${richTarget.rarity || ""}).`,
          ja: `『${richTarget.anime || "アニメ"}』に登場する${richTarget.rarity || ""}ランクのキャラクター。`
        });
        const rawClueTxt = (trClue && trClue.trim()) ? trClue.trim() : localizedFallback;
        const finalTxt = maskCharacterNameInText(rawClueTxt, richTarget);
        const looksEnglish = langNow === "en" || (/[a-zA-Z]{4,}/.test(finalTxt) && !/[\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF]/.test(finalTxt));
        if (looksEnglish && langNow !== "ar") clueEl.setAttribute("dir", "ltr");
        else if (langNow === "ar" && /[\u0600-\u06FF]/.test(finalTxt)) clueEl.removeAttribute("dir");
        clueEl.textContent = `« ${finalTxt} »`;
      }
    } else {
      promptEl.textContent = t("trivia_lore");
      mediaBox.innerHTML = `<p id="triviaLoreText" class="trivia-lore">${t("msg_loading_bio")}</p>`;
      const richTarget = enrichCharAliases(target);
      let masked = pickLang({
        ar: `شخصية من أنمي ${richTarget.anime || "الأنمي"} (${richTarget.rarity || ""})`,
        en: `${richTarget.anime || "Anime"} (${richTarget.rarity || ""})`,
        fr: `Personnage de ${richTarget.anime || "l'anime"} (${richTarget.rarity || ""})`,
        ja: `『${richTarget.anime || "アニメ"}』(${richTarget.rarity || ""})`
      });
      try {
        const resBio = await getTranslatedBioForTrivia(richTarget);
        if (resBio && resBio.trim()) masked = resBio.trim();
      } catch (_) {}
      if (runId !== triviaRunId) return;
      const loreEl = document.getElementById("triviaLoreText");
      if (loreEl) {
        const langNow = state.lang || "ar";
        const looksEnglish = langNow === "en" || (/[a-zA-Z]{4,}/.test(masked) && !/[\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF]/.test(masked));
        if (looksEnglish && langNow !== "ar") loreEl.setAttribute("dir", "ltr");
        else if (langNow === "ar" && /[\u0600-\u06FF]/.test(masked)) loreEl.removeAttribute("dir");
        loreEl.textContent = `« ${masked} »`;
      }
    }
  }

  function pickRandomDistinctChars(count, minFav = 0) {
    const all = getCatalogArrayFast();
    if (all.length < count) return [];
    const chosen = [];
    const used = new Set();
    let tries = 0;
    while (chosen.length < count && tries < 250) {
      tries++;
      const c = all[Math.floor(Math.random() * all.length)];
      if (!c || used.has(c.id)) continue;
      if (minFav > 0 && Number(c.favorites || 0) < minFav && tries < 120) continue;
      used.add(c.id);
      chosen.push(c);
    }
    return chosen;
  }

  async function loadNextTriviaQuestion() {
    if (triviaNextTimer) { clearTimeout(triviaNextTimer); triviaNextTimer = null; }
    if (characterCatalog.size < 4) {
      await ensureRichCatalog();
      if (characterCatalog.size < 4) return;
    }
    const choices = pickRandomDistinctChars(4, 0);
    if (choices.length < 4) return;

    const runId = ++triviaRunId;
    currentTriviaAnswer = choices[0];
    triviaHintCount = 0;
    updateTriviaHintBtn();

    const options = [...choices].sort(() => Math.random() - 0.5);
    const optBox = document.getElementById("triviaOptions");
    if (!optBox) return;
    optBox.innerHTML = "";
    options.forEach((opt) => {
      const b = document.createElement("button");
      b.className = "opt-btn";
      b.textContent = opt.name;
      b.dataset.id = opt.id;
      b.addEventListener("click", () => handleTriviaAnswer(b, opt.id === currentTriviaAnswer.id));
      optBox.appendChild(b);
    });
    await refreshTriviaView(runId);
  }

  function handleTriviaAnswer(btn, isCorrect) {
    if (triviaNextTimer) { clearTimeout(triviaNextTimer); triviaNextTimer = null; }
    document.querySelectorAll("#triviaOptions .opt-btn").forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.id) === currentTriviaAnswer.id) b.classList.add("correct");
    });
    if (isCorrect) {
      triviaStreak++;
      state.gold += 120;
      if (triviaStreak % 3 === 0) state.gems += 1;
      trackProgress("trivia", 1);
      saveState();
      updateHud();
      playSfx("win");
      showToast("✅ +120 🪙" + (triviaStreak % 3 === 0 ? " | +1 💎" : ""));
    } else {
      btn.classList.add("wrong");
      triviaStreak = 0;
      showToast(`❌ ${currentTriviaAnswer.name}`);
    }
    const streakEl = document.getElementById("triviaStreak");
    if (streakEl) streakEl.textContent = triviaStreak;
    triviaNextTimer = setTimeout(() => {
      triviaNextTimer = null;
      if (document.getElementById("soloTriviaPane")?.classList.contains("active")) {
        loadNextTriviaQuestion();
      }
    }, 1250);
  }

  /* --- تحدي الشعبية (انتظار تحميل الصورتين قبل بدء العدّاد) --- */
  let popBetState = { phase: "bet", imagesReady: false, baseBet: 0, pot: 0, round: 0, pair: [] };
  let popTimerInterval = null;
  let popNextTimer = null;
  let popRunId = 0;

  function stopPopTimer() {
    if (popTimerInterval) {
      clearInterval(popTimerInterval);
      popTimerInterval = null;
    }
    if (popNextTimer) {
      clearTimeout(popNextTimer);
      popNextTimer = null;
    }
  }

  function startPopTimer() {
    stopPopTimer();
    const startedAt = Date.now();
    popTimerInterval = setInterval(() => {
      if (popBetState.phase !== "playing" || !popBetState.imagesReady) return stopPopTimer();
      const left = Math.max(0, 6000 - (Date.now() - startedAt));
      const fill = document.getElementById("popTimerFill");
      const txt = document.getElementById("popTimerText");
      const head = document.getElementById("popTimerHead");
      if (fill) {
        fill.style.width = (left / 6000) * 100 + "%";
        fill.classList.toggle("danger", left <= 2000);
      }
      if (head) head.classList.toggle("danger", left <= 2000);
      if (txt) txt.textContent = (left / 1000).toFixed(1) + "s";
      if (left <= 0) {
        stopPopTimer();
        popBetState.phase = "lost";
        showToast(t("pop_timeout"));
        renderPopularityGame();
        popNextTimer = setTimeout(() => {
          popNextTimer = null;
          popBetState.phase = "bet";
          renderPopularityGame();
        }, 1500);
      }
    }, 100);
  }

  async function startPopRoundWithPreload() {
    stopPopTimer();
    const runId = ++popRunId;
    popBetState.imagesReady = false;
    renderPopularityGame();

    const p0 = popBetState.pair[0]?.image || "";
    const p1 = popBetState.pair[1]?.image || "";
    await Promise.all([preloadImageSafe(p0, 4500), preloadImageSafe(p1, 4500)]);

    if (runId !== popRunId || popBetState.phase !== "playing") return;
    if (!document.getElementById("soloPopPane")?.classList.contains("active")) return;

    popBetState.imagesReady = true;
    renderPopularityGame();
    startPopTimer();
  }

  function pickDifficultyScaledPair(round) {
    const sample = pickRandomDistinctChars(40, 1);
    if (sample.length < 2) return [];
    const maxRatio = round <= 1 ? 4.5 : round === 2 ? 2.1 : 1.4;
    const minRatio = round <= 1 ? 1.7 : 1.05;

    for (let i = 0; i < 60; i++) {
      const a = sample[Math.floor(Math.random() * sample.length)];
      const b = sample[Math.floor(Math.random() * sample.length)];
      if (!a || !b || a.id === b.id || a.favorites === b.favorites) continue;
      const ratio = Math.max(a.favorites, b.favorites) / Math.max(1, Math.min(a.favorites, b.favorites));
      if (ratio >= minRatio && ratio <= maxRatio) return Math.random() < 0.5 ? [a, b] : [b, a];
    }
    return sample.slice(0, 2);
  }

  function renderPopularityGame() {
    const box = document.getElementById("popDuelContainer");
    if (!box) return;
    box.innerHTML = "";

    if (popBetState.phase === "bet") {
      stopPopTimer();
      popRunId++;
      box.innerHTML = `
        <div class="pop-bet-panel" style="grid-column:1/-1;">
          <p class="muted-text">${t("pop_pick_bet")}</p>
          <div class="pop-bets-row">
            <button class="pop-bet-btn" data-bet="50"><span>50 🪙</span><small>${t("pop_low")}</small></button>
            <button class="pop-bet-btn" data-bet="150"><span>150 🪙</span><small>${t("pop_mid")}</small></button>
            <button class="pop-bet-btn" data-bet="400"><span>400 🪙</span><small>${t("pop_high")}</small></button>
          </div>
        </div>`;
      box.querySelectorAll(".pop-bet-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const bet = Number(btn.dataset.bet);
          if (state.gold < bet) return showToast(t("msg_no_gold"));
          if (characterCatalog.size < 10) await ensureRichCatalog();
          const pair = pickDifficultyScaledPair(1);
          if (pair.length < 2) return showToast(t("msg_loading_heroes"));
          state.gold -= bet;
          saveState();
          updateHud();
          popBetState = { phase: "playing", imagesReady: false, baseBet: bet, pot: bet * 2, round: 1, pair };
          playSfx("click");
          startPopRoundWithPreload();
        });
      });
      return;
    }

    const hud = document.createElement("div");
    hud.className = "pop-hud-bar";
    hud.style.gridColumn = "1 / -1";
    hud.innerHTML = `<span>${t("pop_round")}: <b>#${popBetState.round}</b></span><span>${t("pop_pot")}: <b style="color:var(--gold);">${fmtCompact(popBetState.pot)} 🪙</b></span>`;
    box.appendChild(hud);

    if (popBetState.phase === "playing") {
      const tw = document.createElement("div");
      tw.className = "pop-timer-wrap";
      const timeLbl = popBetState.imagesReady ? "6.0s" : "⏳ ...";
      tw.innerHTML = `<div id="popTimerHead" class="pop-timer-head"><span>${t("pop_time")}</span><span id="popTimerText">${timeLbl}</span></div><div class="pop-timer-track"><div id="popTimerFill" class="pop-timer-fill"></div></div>`;
      box.appendChild(tw);
    }

    const reveal = popBetState.phase === "decision" || popBetState.phase === "lost";
    const maxFav = Math.max(popBetState.pair[0]?.favorites || 0, popBetState.pair[1]?.favorites || 0);

    popBetState.pair.forEach((ch, idx) => {
      const other = popBetState.pair[1 - idx];
      const fallback = makeFallbackSvg(ch.name, ch.rarity);
      const card = document.createElement("div");
      card.className = "pop-card" + (reveal ? (ch.favorites >= maxFav ? " win-hl" : " lose-hl") : "");
      if (popBetState.phase === "playing" && !popBetState.imagesReady) {
        card.style.opacity = "0.65";
        card.style.pointerEvents = "none";
      }
      card.innerHTML = `${reveal ? `<div class="pop-fav-badge">❤️ ${ch.favorites.toLocaleString()}</div>` : ""}<img referrerpolicy="no-referrer" src="${resolveImgForOffline(ch.image)}" data-orig-src="${upgradeImageUrl(ch.image)}" alt="${ch.name}" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" /><div class="pop-card-info"><h4>${ch.name}</h4><p class="muted-text">${ch.anime}</p></div>`;
      if (popBetState.phase === "playing" && popBetState.imagesReady) {
        card.addEventListener("click", () => {
          stopPopTimer();
          if (ch.favorites >= other.favorites) {
            popBetState.phase = "decision";
            trackProgress("shadow", 1);
            state.stats.pop = Number(state.stats.pop || 0) + 1;
            playSfx("win");
            renderPopularityGame();
          } else {
            popBetState.phase = "lost";
            showToast(t("pop_lost"));
            renderPopularityGame();
            popNextTimer = setTimeout(() => {
              popNextTimer = null;
              popBetState.phase = "bet";
              renderPopularityGame();
            }, 1500);
          }
        });
      }
      box.appendChild(card);
    });

    if (popBetState.phase === "decision") {
      const dec = document.createElement("div");
      dec.className = "pop-decision-box";
      dec.style.gridColumn = "1 / -1";
      const bonusGems = popBetState.round >= 2 ? popBetState.round - 1 : 0;
      dec.innerHTML = `<button id="btnPopCashout" class="btn-cashout">${t("pop_cashout")} (+${fmtCompact(popBetState.pot)} 🪙)</button><button id="btnPopDouble" class="btn-double">${t("pop_double")} (${fmtCompact(popBetState.pot * 2)} 🪙)</button>`;
      box.appendChild(dec);

      document.getElementById("btnPopCashout").addEventListener("click", () => {
        state.gold += popBetState.pot;
        if (bonusGems > 0) state.gems += bonusGems;
        saveState();
        updateHud();
        playSfx("win");
        showToast(t("pop_cashed"));
        popBetState.phase = "bet";
        renderPopularityGame();
      });

      document.getElementById("btnPopDouble").addEventListener("click", () => {
        popBetState.round++;
        popBetState.pot *= 2;
        popBetState.phase = "playing";
        popBetState.pair = pickDifficultyScaledPair(popBetState.round);
        playSfx("click");
        startPopRoundWithPreload();
      });
    }
  }

  /* --- طور تخمين الظل بتظليم الصورة الأصلية بسلاسة بدون تشويه البكسلات --- */
  let shadowMode = "silhouette";
  let shadowStreak = 0;
  let currentShadowAnswer = null;
  let shadowTimerInterval = null;
  let shadowNextTimer = null;
  let shadowRunId = 0;
  let shadowLocked = false;

  function stopShadowTimer() {
    if (shadowTimerInterval) {
      clearInterval(shadowTimerInterval);
      shadowTimerInterval = null;
    }
    if (shadowNextTimer) {
      clearTimeout(shadowNextTimer);
      shadowNextTimer = null;
    }
  }

  function updateShadowTabText() {
    const btn = document.getElementById("btnSubTabShadow");
    if (btn) btn.textContent = t("solo_shadow");
    const h = document.getElementById("shadowTitleTxt");
    if (h) h.textContent = t("shadow_title");
    const bSil = document.getElementById("btnShadowSil");
    if (bSil) bSil.textContent = t("shadow_mode_sil");
    const bZoom = document.getElementById("btnShadowZoom");
    if (bZoom) bZoom.textContent = t("shadow_mode_zoom");
    const q = document.getElementById("shadowPromptTxt");
    if (q) q.textContent = shadowMode === "zoom" ? t("shadow_q_zoom") : t("shadow_q");
  }

  function revealShadowPortrait() {
    const img = document.getElementById("shadowStageImg");
    if (!img) return;
    img.classList.remove("masked", "masked-fallback", "zoomed");
    const orig = img.dataset.revealSrc || currentShadowAnswer?.image;
    if (orig && img.src !== orig) {
      img.src = orig;
    }
  }

  function injectShadowModeUi() {
    const arena = document.getElementById("viewArena");
    if (!arena) return;

    const firstSubTab = arena.querySelector(".sub-tab");
    if (firstSubTab && !document.getElementById("btnSubTabShadow")) {
      const btn = document.createElement("button");
      btn.id = "btnSubTabShadow";
      btn.type = "button";
      btn.className = "sub-tab";
      btn.dataset.solo = "shadow";
      btn.textContent = t("solo_shadow");
      firstSubTab.parentElement.appendChild(btn);
    }

    const popPane = document.getElementById("soloPopPane");
    if (popPane && !document.getElementById("soloShadowPane")) {
      const pane = document.createElement("div");
      pane.id = "soloShadowPane";
      pane.className = "solo-pane panel-card";
      pane.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 id="shadowTitleTxt" style="margin:0;font-size:1rem;">${t("shadow_title")}</h3>
          <span class="status-badge">🔥 <span id="shadowStreakVal">0</span></span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
          <button type="button" id="btnShadowSil" class="mpro-tab active" style="text-align:center;">${t("shadow_mode_sil")}</button>
          <button type="button" id="btnShadowZoom" class="mpro-tab" style="text-align:center;">${t("shadow_mode_zoom")}</button>
        </div>
        <div class="pop-timer-wrap" style="margin-bottom:8px;">
          <div id="shadowTimerHead" class="pop-timer-head"><span>${t("pop_time")}</span><span id="shadowTimerText">8.0s</span></div>
          <div class="pop-timer-track"><div id="shadowTimerFill" class="pop-timer-fill"></div></div>
        </div>
        <p id="shadowPromptTxt" class="muted-text" style="text-align:center;margin:4px 0 6px;">${t("shadow_q")}</p>
        <div class="shadow-stage"><img id="shadowStageImg" class="shadow-img masked" src="" alt="Shadow" /></div>
        <div id="shadowOptions" class="options-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"></div>
      `;
      popPane.insertAdjacentElement("afterend", pane);

      pane.querySelector("#btnShadowSil").addEventListener("click", () => {
        shadowMode = "silhouette";
        pane.querySelector("#btnShadowSil").classList.add("active");
        pane.querySelector("#btnShadowZoom").classList.remove("active");
        loadNextShadowQuestion();
      });
      pane.querySelector("#btnShadowZoom").addEventListener("click", () => {
        shadowMode = "zoom";
        pane.querySelector("#btnShadowZoom").classList.add("active");
        pane.querySelector("#btnShadowSil").classList.remove("active");
        loadNextShadowQuestion();
      });
    }
  }

  function startShadowTimer() {
    stopShadowTimer();
    const startedAt = Date.now();
    shadowTimerInterval = setInterval(() => {
      if (shadowLocked) return stopShadowTimer();
      const left = Math.max(0, 8000 - (Date.now() - startedAt));
      const fill = document.getElementById("shadowTimerFill");
      const txt = document.getElementById("shadowTimerText");
      const head = document.getElementById("shadowTimerHead");
      if (fill) {
        fill.style.width = (left / 8000) * 100 + "%";
        fill.classList.toggle("danger", left <= 2500);
      }
      if (head) head.classList.toggle("danger", left <= 2500);
      if (txt) txt.textContent = (left / 1000).toFixed(1) + "s";

      if (left <= 0) {
        stopShadowTimer();
        shadowLocked = true;
        shadowStreak = 0;
        revealShadowPortrait();
        document.querySelectorAll("#shadowOptions .opt-btn").forEach((b) => {
          b.disabled = true;
          if (currentShadowAnswer && Number(b.dataset.id) === currentShadowAnswer.id) b.classList.add("correct");
        });
        const sv = document.getElementById("shadowStreakVal");
        if (sv) sv.textContent = "0";
        showToast(`${t("shadow_timeout")} (${currentShadowAnswer?.name || ""})`);
        shadowNextTimer = setTimeout(() => {
          shadowNextTimer = null;
          if (document.getElementById("soloShadowPane")?.classList.contains("active")) {
            loadNextShadowQuestion();
          }
        }, 1450);
      }
    }, 100);
  }

  async function loadNextShadowQuestion() {
    stopShadowTimer();
    if (characterCatalog.size < 4) {
      await ensureRichCatalog();
      if (characterCatalog.size < 4) return;
    }
    const choices = pickRandomDistinctChars(4, 500);
    if (choices.length < 4) return;

    const runId = ++shadowRunId;
    currentShadowAnswer = choices[0];
    shadowLocked = true;
    updateShadowTabText();

    const img = document.getElementById("shadowStageImg");
    const optBox = document.getElementById("shadowOptions");
    const fill = document.getElementById("shadowTimerFill");
    const txt = document.getElementById("shadowTimerText");
    const head = document.getElementById("shadowTimerHead");
    if (!img || !optBox) return;

    if (fill) { fill.style.width = "100%"; fill.classList.remove("danger"); }
    if (head) head.classList.remove("danger");
    if (txt) txt.textContent = "⏳ ...";

    img.className = "shadow-img " + (shadowMode === "zoom" ? "zoomed" : "masked");
    img.dataset.revealSrc = currentShadowAnswer.image;
    img.src = "";

    const options = [...choices].sort(() => Math.random() - 0.5);
    optBox.innerHTML = "";
    options.forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt-btn";
      b.textContent = opt.name;
      b.dataset.id = opt.id;
      b.disabled = true;
      b.addEventListener("click", () => handleShadowPick(b, opt.id === currentShadowAnswer.id));
      optBox.appendChild(b);
    });

    const fb = makeFallbackSvg(currentShadowAnswer.name, currentShadowAnswer.rarity);
    const displaySrc = resolveImgForOffline ? resolveImgForOffline(currentShadowAnswer.image) : currentShadowAnswer.image;
    await preloadImageSafe(currentShadowAnswer.image, 4500);
    if (runId !== shadowRunId || !document.getElementById("soloShadowPane")?.classList.contains("active")) return;

    img.className = "shadow-img " + (shadowMode === "zoom" ? "zoomed" : "masked");
    img.onerror = () => { img.onerror = null; img.src = fb; };
    img.src = displaySrc;
    optBox.querySelectorAll(".opt-btn").forEach((b) => { b.disabled = false; });
    if (txt) txt.textContent = "8.0s";

    shadowLocked = false;
    startShadowTimer();
  }

  function handleShadowPick(btn, isCorrect) {
    if (shadowLocked) return;
    shadowLocked = true;
    stopShadowTimer();

    revealShadowPortrait();

    document.querySelectorAll("#shadowOptions .opt-btn").forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.id) === currentShadowAnswer.id) b.classList.add("correct");
    });

    if (isCorrect) {
      shadowStreak++;
      const goldWin = 140;
      state.gold += goldWin;
      const bonusGem = shadowStreak % 3 === 0 ? 1 : 0;
      if (bonusGem) state.gems += bonusGem;
      trackProgress("shadow", 1);
      saveState();
      updateHud();
      playSfx("win");
      showToast(`✅ +${goldWin} 🪙${bonusGem ? " | +1 💎" : ""}`);
    } else {
      btn.classList.add("wrong");
      shadowStreak = 0;
      showToast(`❌ ${currentShadowAnswer.name}`);
    }

    const sv = document.getElementById("shadowStreakVal");
    if (sv) sv.textContent = String(shadowStreak);

    shadowNextTimer = setTimeout(() => {
      shadowNextTimer = null;
      if (document.getElementById("soloShadowPane")?.classList.contains("active")) {
        loadNextShadowQuestion();
      }
    }, 1350);
  }


  /* === نهاية الجزء 6 من 8 (الصق الجزء 7 مباشرة هنا) === */
  /* =========================================================
     13. النزالات أونلاين 1v1 + نقل الملكية في Firebase + البحث التلقائي (Quick Match)
  ========================================================= */
  let selectedDuelMode = "safe";
  let selectedGemsStake = 30;
  let selectedStakeCardUid = "";
  let currentRoomCode = null;
  let currentRole = null;
  let roomListenerRef = null;
  let onlinePreviewStartedFor = null;
  let activeShuffleInterval = null;
  let activePreviewTimer = null;
  let ensureFaceUpInterval = null;
  let rewardedRooms = new Set();

  let quickMatchTimer = null;
  let quickMatchQueueCode = null;
  let quickMatchPollRef = null;

  window.selectGemsStake = function (val, btn) {
    selectedGemsStake = val;
    document.querySelectorAll("[data-gem-stake]").forEach((b) => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
  };

  function populateMyStakeCardsRow() {
    const row = document.getElementById("myStakeCardsRow");
    if (!row) return;
    const rares = state.inventory.filter((c) => LIMITED_CAPS[c.rarity]);
    if (!rares.length) {
      selectedStakeCardUid = "";
      row.innerHTML = `<p class="muted-text" style="padding:6px;">${t("msg_no_rares_stake")}</p>`;
      return;
    }
    if (!rares.some((c) => c.uidCard === selectedStakeCardUid)) selectedStakeCardUid = rares[0].uidCard;
    row.innerHTML = "";
    rares.forEach((c) => {
      const item = document.createElement("div");
      item.className = "stake-mini-card" + (c.uidCard === selectedStakeCardUid ? " selected" : "");
      item.innerHTML = `<img referrerpolicy="no-referrer" src="${resolveImgForOffline(c.image)}" data-orig-src="${upgradeImageUrl(c.image)}" alt="${c.name}" decoding="async" /><span>${c.rarity} #${c.serial || 1}</span><span>${c.name}</span>`;
      item.addEventListener("click", () => {
        selectedStakeCardUid = c.uidCard;
        playSfx("click");
        populateMyStakeCardsRow();
      });
      row.appendChild(item);
    });
  }

  function openManualStakePicker(reqRarity, onSelect) {
    document.getElementById("manualStakeOverlay")?.remove();
    const matching = state.inventory.filter((c) => c.rarity === reqRarity);
    if (!matching.length) return showToast(`⚠️ ${reqRarity} — ${t("msg_no_rares_stake")}`);

    const overlay = document.createElement("div");
    overlay.id = "manualStakeOverlay";
    overlay.className = "mpro-overlay";
    overlay.innerHTML = `
      <div class="mpro-box" style="max-width:360px;border-color:#f59e0b;">
        <div class="mpro-head">
          <h3 style="margin:0;font-size:1rem;color:#fbbf24;">🔥 ${t("lbl_pick_stake")} (${reqRarity})</h3>
          <button type="button" class="mpro-close" id="btnCancelManualStakeX">✕</button>
        </div>
        <div id="manualStakeGrid" class="mpro-scroll" style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:4px 0;"></div>
        <button id="btnCancelManualStake" type="button" class="secondary-btn full-w" style="margin-top:10px;">${t("btn_cancel")}</button>
      </div>
    `;
    document.body.appendChild(overlay);

    const grid = overlay.querySelector("#manualStakeGrid");
    matching.forEach((card) => {
      const el = document.createElement("div");
      el.style.cssText = "background:#1e293b;border:1px solid #334155;border-radius:12px;padding:8px;text-align:center;cursor:pointer;";
      el.innerHTML = `
        <img class="mpro-img" referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" style="width:100%;height:115px;object-fit:cover;border-radius:8px;" />
        <div style="color:#fff;font-size:0.78rem;font-weight:800;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${card.name}</div>
        <div style="color:#fbbf24;font-size:0.72rem;">#${card.serial || 1}</div>
      `;
      el.addEventListener("click", () => {
        overlay.remove();
        onSelect(card);
      });
      grid.appendChild(el);
    });

    overlay.querySelector("#btnCancelManualStake").onclick = () => overlay.remove();
    overlay.querySelector("#btnCancelManualStakeX").onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  }

  async function createOnlineRoom() {
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    if (characterCatalog.size < 6) await ensureRichCatalog();

    const duelType = selectedDuelMode;
    const goldStake = duelType === "safe"
      ? Math.max(0, Math.floor(Number(document.getElementById("inputGoldStake")?.value) || 0))
      : 0;
    const gemsStake = duelType === "stake_gems" ? selectedGemsStake : 0;
    let stakeCard = null;

    if (duelType === "safe" && goldStake > 0 && state.gold < goldStake) return showToast(t("msg_no_gold"));
    if (duelType === "stake_gems" && state.gems < gemsStake) return showToast(t("msg_no_gems"));
    if (duelType === "stake_card") {
      stakeCard = state.inventory.find((c) => c.uidCard === selectedStakeCardUid) || null;
      if (!stakeCard) return showToast(t("msg_no_rares_stake"));
    }

    const code = String(Math.floor(1000 + Math.random() * 9000));
    const boardCards = pickSixUniqueRarityCards().map((c) => ({
      id: c.id, name: c.name, image: c.image, rarity: c.rarity
    }));

    await db.ref(`duels/${code}`).set({
      code,
      duelType,
      goldStake,
      gemsStake,
      status: "waiting",
      turn: "p1",
      cards: boardCards,
      picked: ["", "", "", "", "", ""],
      p1: { uid: state.uid, name: state.name, consent: false, stakeCard },
      p2: null,
      createdAt: Date.now()
    });
    attachToRoom(code, "p1");
    showToast(`✅ ${t("lbl_room_code")}: ${code}`);
  }

  async function joinOnlineRoom(codeInput) {
    const code = String(codeInput || document.getElementById("inputRoomCode")?.value || "").trim();
    if (!/^\d{4}$/.test(code)) return showToast("⚠️ 4-digit code!");
    if (!db || !navigator.onLine) return showToast(t("msg_offline"));

    const snap = await db.ref(`duels/${code}`).get();
    if (!snap.exists()) return showToast("❌ Room not found!");
    const room = snap.val();
    if (room.p1?.uid === state.uid) { attachToRoom(code, "p1"); return; }
    if (room.p2 && room.p2.uid !== state.uid) return showToast("⚠️ Room full!");

    const reqGold = Number(room.goldStake) || 0;
    const reqGems = Number(room.gemsStake) || 30;
    if (room.duelType === "safe" && reqGold > 0 && state.gold < reqGold) return showToast(t("msg_no_gold"));
    if (room.duelType === "stake_gems" && state.gems < reqGems) return showToast(t("msg_no_gems"));

    const proceedJoin = async (p2StakeCard, forceStartPreview = false) => {
      const needsConsent = !forceStartPreview && (room.duelType !== "safe" || reqGold > 0);
      await db.ref(`duels/${code}`).update({
        status: needsConsent ? "consent" : "preview",
        p2: { uid: state.uid, name: state.name, consent: !needsConsent, stakeCard: p2StakeCard }
      });
      attachToRoom(code, "p2");
    };

    // نزال بطاقة التحدي: المدافع يراهن تلقائياً ببطاقته المستهدفة ويدخل مباشرة للمعاينة
    if (room.duelType === "challenge_card") {
      const defendedCard =
        state.inventory.find(
          (c) => Number(c.charId) === Number(room.targetCharId) && Number(c.serial || 1) === Number(room.targetSlot || 1)
        ) ||
        state.inventory.find((c) => Number(c.charId) === Number(room.targetCharId)) ||
        null;
      await proceedJoin(defendedCard, true);
      return;
    }

    if (room.duelType === "stake_card") {
      const reqR = room.p1?.stakeCard?.rarity || "SSR";
      openManualStakePicker(reqR, (chosenCard) => proceedJoin(chosenCard, false));
    } else {
      await proceedJoin(null, false);
    }
  }

  function attachToRoom(code, role) {
    leaveCurrentRoom(false);
    currentRoomCode = code;
    currentRole = role;
    onlinePreviewStartedFor = null;
    document.getElementById("roomSetupBox")?.classList.add("hidden");
    document.getElementById("activeDuelBox")?.classList.remove("hidden");
    const codeEl = document.getElementById("activeRoomCode");
    if (codeEl) codeEl.textContent = code;

    roomListenerRef = db.ref(`duels/${code}`);
    roomListenerRef.on("value", (snap) => {
      if (!snap.exists()) { leaveCurrentRoom(false); return; }
      renderOnlineRoomState(snap.val());
    });
  }

  function leaveCurrentRoom(removeFromDb = true) {
    stopQuickMatchSearch(false);
    if (activePreviewTimer) { clearInterval(activePreviewTimer); activePreviewTimer = null; }
    if (activeShuffleInterval) { clearInterval(activeShuffleInterval); activeShuffleInterval = null; }
    if (ensureFaceUpInterval) { clearInterval(ensureFaceUpInterval); ensureFaceUpInterval = null; }
    if (roomListenerRef) { roomListenerRef.off(); roomListenerRef = null; }
    if (removeFromDb && currentRoomCode && db) db.ref(`duels/${currentRoomCode}`).remove().catch(() => {});
    currentRoomCode = null;
    currentRole = null;
    onlinePreviewStartedFor = null;
    document.getElementById("activeDuelBox")?.classList.add("hidden");
    document.getElementById("roomSetupBox")?.classList.remove("hidden");
  }

  function startOnlineVisibleShuffle(room) {
    if (onlinePreviewStartedFor === room.code) return;
    onlinePreviewStartedFor = room.code;
    if (activePreviewTimer) clearInterval(activePreviewTimer);
    if (activeShuffleInterval) clearInterval(activeShuffleInterval);
    if (ensureFaceUpInterval) clearInterval(ensureFaceUpInterval);

    const statusBanner = document.getElementById("onlineDuelStatus");
    renderOnlineBoard(room, true);
    let previewLeft = 10;
    if (statusBanner) statusBanner.textContent = `👀 ${t("msg_memorize")} (${previewLeft}s)`;

    // ضمان بقاء البطاقات مكشوفة طوال الـ 10 ثوانٍ للمضيف والضيف معاً
    ensureFaceUpInterval = setInterval(() => {
      if (previewLeft <= 0 || currentRoomCode !== room.code) {
        clearInterval(ensureFaceUpInterval);
        ensureFaceUpInterval = null;
        return;
      }
      if (document.querySelector("#onlineBoard .face-down")) {
        renderOnlineBoard(room, true);
      }
    }, 450);

    activePreviewTimer = setInterval(() => {
      previewLeft--;
      if (previewLeft > 0) {
        if (statusBanner) statusBanner.textContent = `👀 ${t("msg_memorize")} (${previewLeft}s)`;
      } else {
        clearInterval(activePreviewTimer);
        activePreviewTimer = null;
        if (ensureFaceUpInterval) { clearInterval(ensureFaceUpInterval); ensureFaceUpInterval = null; }
        renderOnlineBoard(room, false);

        let secondsLeft = 15;
        let cardsOrder = [...(room.cards || [])];
        let seed = Number(room.code) || 1234;
        const nextRand = () => {
          seed = (seed * 9301 + 49297) % 233280;
          return seed / 233280;
        };

        const doFastSwap = () => {
          const board = document.getElementById("onlineBoard");
          if (!board || board.children.length < 6) return;
          const i = Math.floor(nextRand() * 6);
          let j = Math.floor(nextRand() * 6);
          if (i === j) j = (i + 1) % 6;
          [cardsOrder[i], cardsOrder[j]] = [cardsOrder[j], cardsOrder[i]];

          const elA = board.children[i];
          const elB = board.children[j];
          const rA = elA.getBoundingClientRect();
          const rB = elB.getBoundingClientRect();
          const dx = rB.left - rA.left;
          const dy = rB.top - rA.top;

          elA.style.transition = "transform 0.15s ease";
          elB.style.transition = "transform 0.15s ease";
          elA.style.transform = `translate(${dx}px, ${dy}px)`;
          elB.style.transform = `translate(${-dx}px, ${-dy}px)`;
          setTimeout(() => {
            elA.style.transition = "none";
            elB.style.transition = "none";
            elA.style.transform = "";
            elB.style.transform = "";
          }, 160);
        };

        if (statusBanner) statusBanner.textContent = `⚡ ${t("msg_shuffling")} (${secondsLeft}s)`;
        let tick = 0;
        activeShuffleInterval = setInterval(async () => {
          tick++;
          doFastSwap();
          if (tick % 5 === 0) {
            secondsLeft--;
            if (statusBanner) statusBanner.textContent = `⚡ ${t("msg_shuffling")} (${secondsLeft}s)`;
          }
          if (secondsLeft <= 0) {
            clearInterval(activeShuffleInterval);
            activeShuffleInterval = null;
            if (currentRole === "p1" && db) {
              await db.ref(`duels/${room.code}`).update({ cards: cardsOrder, status: "playing", turn: "p1" });
            }
          }
        }, 200);
      }
    }, 1000);
  }

  let lastOnlineRoomSnapshot = null;
  function renderOnlineRoomState(room) {
    lastOnlineRoomSnapshot = room || null;
    const p1Lbl = document.getElementById("p1NameLabel");
    const p2Lbl = document.getElementById("p2NameLabel");
    if (p1Lbl) p1Lbl.textContent = room.p1?.name || "P1";
    if (p2Lbl) p2Lbl.textContent = room.p2?.name || t("msg_waiting_opp");

    const modeTags = {
      safe: "🛡️ " + t("mode_safe_title"),
      stake_gems: "💎 " + t("mode_gems_title"),
      stake_card: "🔥 " + t("mode_card_title"),
      challenge_card: `🎟️ ${t("ch_cards_title")} (${room.challengeTier || ""})`
    };
    const tagEl = document.getElementById("activeDuelModeTag");
    if (tagEl) tagEl.textContent = modeTags[room.duelType] || "⚔️";

    const stakeText =
      room.duelType === "stake_gems"
        ? `${room.gemsStake || 30} 💎`
        : room.duelType === "safe" && room.goldStake > 0
        ? `${fmtCompact(room.goldStake)} 🪙`
        : room.duelType === "challenge_card"
        ? `🎟️ ${room.challengeTier || ""}`
        : "✓";

    const p1S = document.getElementById("p1StakeLabel");
    const p2S = document.getElementById("p2StakeLabel");
    if (p1S) p1S.textContent = room.p1?.stakeCard ? `${room.p1.stakeCard.name} (${room.p1.stakeCard.rarity})` : stakeText;
    if (p2S) p2S.textContent = room.p2 ? (room.p2.stakeCard ? `${room.p2.stakeCard.name} (${room.p2.stakeCard.rarity})` : stakeText) : "---";

    const consentBar = document.getElementById("mutualConsentBar");
    const statusBanner = document.getElementById("onlineDuelStatus");

    if (room.status === "waiting") {
      onlinePreviewStartedFor = null;
      consentBar?.classList.add("hidden");
      if (statusBanner) statusBanner.textContent = `${t("lbl_room_code")}: ${room.code} — ${t("msg_waiting_opp")}`;
      renderOnlineBoard(room, false);
      return;
    }

    if (room.status === "consent") {
      onlinePreviewStartedFor = null;
      consentBar?.classList.remove("hidden");
      if (statusBanner) statusBanner.textContent = t("consent_warn");
      if (room.p1?.consent && room.p2?.consent && currentRole === "p1" && db) {
        db.ref(`duels/${room.code}/status`).set("preview");
      }
      renderOnlineBoard(room, false);
      return;
    }

    consentBar?.classList.add("hidden");
    if (room.status === "preview") {
      startOnlineVisibleShuffle(room);
      return;
    }
    if (room.status === "playing") {
      if (statusBanner) statusBanner.textContent = room.turn === currentRole ? t("msg_your_turn") : t("msg_opp_turn");
      renderOnlineBoard(room, false);
      return;
    }
    if (room.status === "finished") {
      renderOnlineBoard(room, true);
      finalizeOnlineMatchRewards(room);
    }
  }

  function renderOnlineBoard(room, revealAll) {
    const board = document.getElementById("onlineBoard");
    if (!board) return;
    board.innerHTML = "";
    const pickedArr = room.picked || ["", "", "", "", "", ""];
    const frag = document.createDocumentFragment();

    (room.cards || []).forEach((card, idx) => {
      const owner = pickedArr[idx] || "";
      const showFace = revealAll || owner !== "";
      const slot = document.createElement("div");
      slot.className = "duel-slot";
      const borderCls = owner === currentRole ? " picked-me" : owner !== "" ? " picked-opp" : "";
      const fallback = makeFallbackSvg(card.name, card.rarity);
      slot.innerHTML = showFace
        ? `<div class="duel-card-inner${borderCls}"><img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" /><span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span><div class="card-bottom-label">${card.name}</div></div>`
        : `<div class="duel-card-inner face-down"></div>`;
      slot.addEventListener("click", () => handleOnlineCardPick(room, idx));
      frag.appendChild(slot);
    });
    board.appendChild(frag);
  }

  async function handleOnlineCardPick(room, idx) {
    if (room.status !== "playing" || room.turn !== currentRole || !db) return;
    const picked = [...(room.picked || ["", "", "", "", "", ""])];
    if (picked[idx]) return;
    playSfx("click");
    picked[idx] = currentRole;

    const p1c = picked.filter((x) => x === "p1").length;
    const p2c = picked.filter((x) => x === "p2").length;
    if (p1c + p2c === 6) {
      await db.ref(`duels/${room.code}`).update({ picked, status: "finished" });
      return;
    }

    let nextTurn = room.turn;
    if (p1c === 1 && p2c === 0) nextTurn = "p2";
    else if (p1c === 1 && p2c === 2) nextTurn = "p1";
    else if (p1c === 3 && p2c === 2) nextTurn = "p2";
    await db.ref(`duels/${room.code}`).update({ picked, turn: nextTurn });
  }

  async function finalizeOnlineMatchRewards(room) {
    if (rewardedRooms.has(room.code)) return;
    rewardedRooms.add(room.code);

    const picked = room.picked || [];
    let p1Score = 0;
    let p2Score = 0;
    (room.cards || []).forEach((c, i) => {
      const p = RANK_POWER[c.rarity] || 1;
      if (picked[i] === "p1") p1Score += p;
      else if (picked[i] === "p2") p2Score += p;
    });

    const winnerRole = p1Score >= p2Score ? "p1" : "p2";
    const iWon = winnerRole === currentRole;
    const statusBanner = document.getElementById("onlineDuelStatus");
    const gStake = Number(room.goldStake) || 0;
    const gemStake = Number(room.gemsStake) || 30;
    const oppName = currentRole === "p1" ? room.p2?.name || "P2" : room.p1?.name || "P1";

    if (iWon) {
      state.trophies += 25;
      state.gold += 300 + (room.duelType === "safe" ? gStake : 0);
      state.gems += 5;
      trackProgress("duels", 1);

      if (room.duelType === "stake_gems") {
        state.gems += gemStake;
      } else if (room.duelType === "stake_card" || (room.duelType === "challenge_card" && currentRole === "p1")) {
        const wonCard = currentRole === "p1" ? room.p2?.stakeCard : room.p1?.stakeCard;
        if (wonCard) {
          wonCard.acquiredAt = Date.now();
          state.inventory.push(wonCard);
          state.shieldUntil = Date.now() + DAY_MS;
          if (db && navigator.onLine && wonCard.charId && wonCard.serial) {
            const winSlot = wonCard.rarity === "SP" ? 1 : wonCard.serial;
            wonCard.serial = winSlot;
            await db.ref(`limitedCards/${wonCard.charId}/owners/${winSlot}`).set({
              uid: state.uid,
              name: state.name,
              claimedAt: Date.now(),
              lastActiveAt: Date.now()
            }).catch(() => {});
          }
          showToast(`👑 +${wonCard.name}`);
        }
      } else if (room.duelType === "challenge_card" && currentRole === "p2") {
        // المدافع نجح في حماية بطاقته النادرة
        state.gems += 20;
        state.shieldUntil = Date.now() + DAY_MS;
      }

      pushInboxLog(`🏆 ${t("msg_win")} vs ${oppName} (${p1Score}-${p2Score})`);
      playSfx("win");
      if (statusBanner) statusBanner.textContent = `${t("msg_win")} (${p1Score} - ${p2Score}) +25 🏆`;
    } else {
      state.trophies = Math.max(0, state.trophies - 10);
      if (room.duelType === "safe" && gStake > 0) {
        state.gold = Math.max(0, state.gold - gStake);
      } else if (room.duelType === "stake_gems") {
        state.gems = Math.max(0, state.gems - gemStake);
      } else if (room.duelType === "stake_card" || (room.duelType === "challenge_card" && currentRole === "p2")) {
        const lostCard = currentRole === "p1" ? room.p1?.stakeCard : room.p2?.stakeCard;
        if (lostCard) {
          state.inventory = state.inventory.filter(
            (c) => c.uidCard !== lostCard.uidCard && !(Number(c.charId) === Number(lostCard.charId) && Number(c.serial || 1) === Number(lostCard.serial || 1))
          );
          if (db && navigator.onLine && lostCard.charId && lostCard.serial) {
            const snap = await db.ref(`limitedCards/${lostCard.charId}/owners/${lostCard.serial}`).get();
            if (snap.exists() && snap.val()?.uid === state.uid) {
              await db.ref(`limitedCards/${lostCard.charId}/owners/${lostCard.serial}`).remove().catch(() => {});
            }
          }
        }
      }
      pushInboxLog(`❌ ${t("msg_lose")} vs ${oppName} (${p1Score}-${p2Score})`);
      if (statusBanner) statusBanner.textContent = `${t("msg_lose")} (${p1Score} - ${p2Score})`;
    }

    normalizeAndDedupeInventory(false);
    flushSaveNow();
    updateHud();
    renderInventory(true);
    renderCodex();
    populateMyStakeCardsRow();
  }

  /* --- البحث التلقائي السريع (Quick Match) بمهلة 35 ثانية --- */
  function injectQuickMatchUi() {
    const createBtn = document.getElementById("btnCreateRoom");
    if (!createBtn || document.getElementById("btnQuickMatch")) return;

    const wrap = document.createElement("div");
    wrap.id = "quickMatchWrap";
    wrap.style.cssText = "margin-top:10px;display:flex;flex-direction:column;gap:8px;";

    const btn = document.createElement("button");
    btn.id = "btnQuickMatch";
    btn.type = "button";
    btn.className = "secondary-btn full-w";
    btn.setAttribute("data-i18n", "btn_quick_match");
    btn.style.cssText = "border-color:rgba(56,189,248,0.55);background:linear-gradient(135deg,#0f2942,#163859);color:#e0f2fe;font-weight:800;";
    btn.textContent = t("btn_quick_match");

    const statusEl = document.createElement("div");
    statusEl.id = "quickMatchStatus";
    statusEl.className = "muted-text hidden";
    statusEl.style.cssText = "text-align:center;font-size:0.82rem;padding:8px;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.3);";

    wrap.appendChild(btn);
    wrap.appendChild(statusEl);
    createBtn.insertAdjacentElement("afterend", wrap);

    btn.addEventListener("click", startOrCancelQuickMatch);
  }

  function stopQuickMatchSearch(removeQueueRoom = true) {
    if (quickMatchTimer) { clearTimeout(quickMatchTimer); quickMatchTimer = null; }
    if (quickMatchPollRef) { quickMatchPollRef.off(); quickMatchPollRef = null; }
    if (removeQueueRoom && quickMatchQueueCode && db) {
      db.ref(`duels/${quickMatchQueueCode}`).remove().catch(() => {});
    }
    quickMatchQueueCode = null;

    const btn = document.getElementById("btnQuickMatch");
    const statusEl = document.getElementById("quickMatchStatus");
    if (btn) btn.textContent = t("btn_quick_match");
    if (statusEl) {
      statusEl.classList.add("hidden");
      statusEl.textContent = "";
    }
  }

  async function startOrCancelQuickMatch() {
    if (quickMatchQueueCode) {
      stopQuickMatchSearch(true);
      showToast("✖️");
      return;
    }

    if (!db || !navigator.onLine) return showToast(t("msg_offline"));
    if (characterCatalog.size < 6) {
      await ensureRichCatalog();
      if (characterCatalog.size < 6) return showToast(t("msg_loading_heroes"));
    }

    const mode = selectedDuelMode || "safe";
    const goldStake = mode === "safe"
      ? Math.max(0, Math.floor(Number(document.getElementById("inputGoldStake")?.value) || 0))
      : 0;
    const gemsStake = mode === "stake_gems" ? (selectedGemsStake || 30) : 0;

    if (mode === "safe" && goldStake > 0 && state.gold < goldStake) return showToast(t("msg_no_gold"));
    if (mode === "stake_gems" && state.gems < gemsStake) return showToast(t("msg_no_gems"));

    const btn = document.getElementById("btnQuickMatch");
    const statusEl = document.getElementById("quickMatchStatus");
    if (btn) btn.textContent = t("btn_cancel_qm");
    if (statusEl) {
      statusEl.classList.remove("hidden");
      statusEl.textContent = `🔎 ${t("msg_waiting_opp")}`;
    }

    try {
      const snap = await db.ref("duels").limitToLast(25).get();
      let matchedRoom = null;

      if (snap.exists()) {
        snap.forEach((child) => {
          const r = child.val();
          if (!r || matchedRoom) return;
          const isOpen = r.status === "waiting" && !r.p2 && r.p1?.uid !== state.uid;
          const sameMode = (r.duelType || "safe") === mode;
          const sameGold = mode !== "safe" || Number(r.goldStake || 0) === goldStake;
          const sameGems = mode !== "stake_gems" || Number(r.gemsStake || 30) === gemsStake;
          if (isOpen && sameMode && sameGold && sameGems) matchedRoom = r;
        });
      }

      if (matchedRoom) {
        stopQuickMatchSearch(false);
        const inp = document.getElementById("inputRoomCode");
        if (inp) inp.value = matchedRoom.code;
        await joinOnlineRoom(matchedRoom.code);
        return;
      }

      const code = String(Math.floor(1000 + Math.random() * 9000));
      const boardCards = pickSixUniqueRarityCards().map((c) => ({
        id: c.id, name: c.name, image: c.image, rarity: c.rarity
      }));
      const stakeCard = mode === "stake_card"
        ? (state.inventory.find((c) => c.uidCard === selectedStakeCardUid) || null)
        : null;
      if (mode === "stake_card" && !stakeCard) {
        stopQuickMatchSearch(false);
        return showToast(t("msg_no_rares_stake"));
      }

      await db.ref(`duels/${code}`).set({
        code,
        duelType: mode,
        goldStake,
        gemsStake,
        isQuickMatch: true,
        status: "waiting",
        turn: "p1",
        cards: boardCards,
        picked: ["", "", "", "", "", ""],
        p1: { uid: state.uid, name: state.name, consent: false, stakeCard },
        p2: null,
        createdAt: Date.now()
      });

      quickMatchQueueCode = code;
      if (statusEl) statusEl.textContent = `⏳ ${t("lbl_room_code")}: ${code} — ${t("msg_waiting_opp")}`;

      quickMatchPollRef = db.ref(`duels/${code}/p2`);
      quickMatchPollRef.on("value", (p2Snap) => {
        if (!quickMatchQueueCode || code !== quickMatchQueueCode) return;
        if (p2Snap.exists() && p2Snap.val()?.uid) {
          const joinedCode = quickMatchQueueCode;
          stopQuickMatchSearch(false);
          attachToRoom(joinedCode, "p1");
        }
      });

      quickMatchTimer = setTimeout(() => {
        if (quickMatchQueueCode === code) {
          stopQuickMatchSearch(true);
          showToast("⌛ 35s — " + t("msg_waiting_opp"));
        }
      }, 35000);
    } catch (_) {
      stopQuickMatchSearch(true);
      showToast("⚠️ Quick Match error");
    }
  }
  /* === نهاية الجزء 7 من 8 (الصق الجزء 8 مباشرة هنا) === */
  /* =========================================================
     14. المركز الملكي (المهام اليومية + الألبومات + الرتب والإنجازات + صندوق الوارد)
  ========================================================= */
  const DAILY_STREAK_REWARDS = [
    { day: 1, gold: 250, gems: 5, dust: 15 },
    { day: 2, gold: 400, gems: 8, dust: 20 },
    { day: 3, gold: 650, gems: 12, dust: 25 },
    { day: 4, gold: 900, gems: 18, dust: 35 },
    { day: 5, gold: 1300, gems: 25, dust: 45 },
    { day: 6, gold: 1800, gems: 35, dust: 60 },
    { day: 7, gold: 5000, gems: 150, dust: 250 }
  ];

  const DAILY_MISSIONS = [
    { id: "m_packs", stat: "packs", target: 5, gold: 400, gems: 10, dust: 20 },
    { id: "m_duels", stat: "duels", target: 3, gold: 500, gems: 15, dust: 25 },
    { id: "m_trivia", stat: "trivia", target: 5, gold: 450, gems: 12, dust: 20 },
    { id: "m_shadow", stat: "shadow", target: 3, gold: 450, gems: 12, dust: 20 }
  ];

  const COLLECTION_MILESTONES = [
    { id: "col_25", target: 25, gems: 25, gold: 500 },
    { id: "col_50", target: 50, gems: 60, gold: 1200 },
    { id: "col_100", target: 100, gems: 140, gold: 3000 },
    { id: "col_250", target: 250, gems: 320, gold: 8000 },
    { id: "col_500", target: 500, gems: 700, gold: 20000 }
  ];

  function unlockTitle(titleId) {
    if (!titleId || !EPIC_TITLE_ID_SET.has(titleId)) return;
    ensureStateIntegrity();
    if (!state.unlockedTitles.includes(titleId)) {
      state.unlockedTitles.push(titleId);
    }
  }

  function normalizeAlbumSeries(raw) {
    const s = String(raw || "").trim();
    if (!s || s === "Anime Legend") return "";
    const low = s.toLowerCase();
    if (/^one piece\b/.test(low)) return "One Piece";
    if (/\bdragon\s*ball\b|super dragon ball heroes|\bsdbh\b|xenoverse/.test(low)) return "Dragon Ball";
    if (/^naruto\b|^boruto\b/.test(low)) return "Naruto";
    if (/^bleach\b/.test(low)) return "Bleach";
    if (/^jujutsu kaisen\b/.test(low)) return "Jujutsu Kaisen";
    if (/^kimetsu no yaiba\b|demon slayer/.test(low)) return "Demon Slayer";
    if (/^shingeki no kyojin\b|attack on titan/.test(low)) return "Attack on Titan";
    if (/^hunter\s*[x×]\s*hunter\b/.test(low)) return "Hunter x Hunter";
    if (/^boku no hero academia\b|my hero academia/.test(low)) return "My Hero Academia";
    if (/^solo leveling\b|ore dake level up|na honjaman level up/.test(low)) return "Solo Leveling";
    if (/^omniscient reader|jeonjijeok dokja/.test(low)) return "Omniscient Reader's Viewpoint";
    if (/^tower of god\b|kami no to|sinui tap/.test(low)) return "Tower of God";
    if (/^the god of high school\b|god of high school/.test(low)) return "The God of High School";
    if (/^noblesse\b/.test(low)) return "Noblesse";
    if (/^the beginning after the end\b/.test(low)) return "The Beginning After the End";
    if (/^eleceed\b/.test(low)) return "Eleceed";
    if (/^legend of the northern blade\b|northern blade|bukgeom/.test(low)) return "Legend of the Northern Blade";
    if (/^lookism\b|oemojisangjuui/.test(low)) return "Lookism";
    if (/^nano machine\b|nano mageok/.test(low)) return "Nano Machine";
    if (/^return of the blossoming blade\b|return of the mount hua sect\b|hwasan gwihwan/.test(low)) return "Return of the Blossoming Blade";
    if (/^sss-class (revival|suicide) hunter\b/.test(low)) return "SSS-Class Revival Hunter";
    if (/^trash of the count'?s family\b|lout of count'?s family/.test(low)) return "Trash of the Count's Family";
    if (/^overgeared\b|temppal/.test(low)) return "Overgeared";
    if (/^pick me up\b/.test(low)) return "Pick Me Up";
    if (/^tales of demons? and gods?\b|yaoshenji|yao shen ji/.test(low)) return "Tales of Demons and Gods";
    if (/^(the )?daily life of the immortal king\b|xian wang de richang/.test(low)) return "The Daily Life of the Immortal King";
    if (/^swordmaster'?s youngest son\b/.test(low)) return "Swordmaster's Youngest Son";
    if (/^revenge of the (iron[- ]blooded sword hound|baskerville bloodhound)\b/.test(low)) return "Revenge of the Iron-Blooded Sword Hound";
    if (/^reaper of the drifting moon\b/.test(low)) return "Reaper of the Drifting Moon";
    if (/^chronicles of the heavenly demon\b/.test(low)) return "Chronicles of the Heavenly Demon";
    if (/^doom breaker\b|reincarnation of the suicidal battle god/.test(low)) return "Doom Breaker";
    if (/^the world after the (fall|end)\b/.test(low)) return "The World After the Fall";
    if (/^murim login\b/.test(low)) return "Murim Login";
    if (/^(the )?(demonic|magic) emperor\b|mo huang da guan jia/.test(low)) return "Demonic Emperor";
    if (/^martial peak\b|wu lian dian feng/.test(low)) return "Martial Peak";
    if (/^battle through the heavens\b|doupo cangqiong/.test(low)) return "Battle Through the Heavens";
    if (/^yuan zun\b/.test(low)) return "Yuan Zun";
    if (/^(teenage mercenary|mercenary enrollment)\b/.test(low)) return "Teenage Mercenary";
    if (/^the boxer\b/.test(low)) return "The Boxer";
    if (/^unordinary\b/.test(low)) return "Unordinary";
    if (/^hardcore leveling warrior\b|yeollep jeonsa/.test(low)) return "Hardcore Leveling Warrior";
    if (/^jungle juice\b/.test(low)) return "Jungle Juice";
    if (/^(second life ranker|ranker who lives a second time)\b/.test(low)) return "Second Life Ranker";
    if (/^tomb raider king\b/.test(low)) return "Tomb Raider King";
    if (/^damn reincarnation\b/.test(low)) return "Damn Reincarnation";
    if (/^infinite mage\b/.test(low)) return "Infinite Mage";
    if (/^a returner'?s magic should be special\b/.test(low)) return "A Returner's Magic Should Be Special";
    if (/^the breaker\b/.test(low)) return "The Breaker";
    if (/^latna saga\b|survival story of a sword king/.test(low)) return "Latna Saga";
    if (/^soul land\b|douluo dalu/.test(low)) return "Soul Land";
    if (/^(viral hit|how to fight)\b/.test(low)) return "Viral Hit";
    if (/^manager kim\b/.test(low)) return "Manager Kim";
    if (/^sweet home\b/.test(low)) return "Sweet Home";
    if (/^leveling with the gods\b/.test(low)) return "Leveling With the Gods";
    if (/^star[- ]embracing swordmaster\b/.test(low)) return "Star-Embracing Swordmaster";
    if (/^black clover\b/.test(low)) return "Black Clover";
    if (/^chainsaw man\b/.test(low)) return "Chainsaw Man";
    if (/^one[- ]?punch man\b|wanpanman/.test(low)) return "One-Punch Man";
    if (/^tokyo ghoul\b/.test(low)) return "Tokyo Ghoul";
    if (/^fullmetal alchemist\b|hagane no renkinjutsushi/.test(low)) return "Fullmetal Alchemist";
    if (/^death note\b/.test(low)) return "Death Note";
    if (/^jojo('s| no)? (bizarre|kimyou)/.test(low)) return "JoJo's Bizarre Adventure";
    if (/^fate\//.test(low)) return "Fate Series";
    if (/^detective conan\b|meitantei conan/.test(low)) return "Detective Conan";
    if (/^magic kaito\b/.test(low)) return "Magic Kaito 1412";
    if (/^yu-?gi-?oh\b/.test(low)) return "Yu-Gi-Oh!";
    if (/^fairy tail\b/.test(low)) return "Fairy Tail";
    if (/^gintama\b/.test(low)) return "Gintama";
    if (/^re:zero\b/.test(low)) return "Re:Zero";
    if (/^sword art online\b/.test(low)) return "Sword Art Online";
    if (/^tensei shitara slime\b/.test(low)) return "Reincarnated as a Slime";
    if (/^frieren\b|sousou no frieren/.test(low)) return "Frieren: Beyond Journey's End";
    if (/^blue lock\b/.test(low)) return "Blue Lock";
    if (/^sakamoto days\b/.test(low)) return "Sakamoto Days";
    if (/^kaijuu? no\.?\s*8\b|kaijuu 8-gou/.test(low)) return "Kaiju No. 8";
    if (/^dan\s*da\s*dan\b/.test(low)) return "DAN DA DAN";
    if (/^kagurabachi\b/.test(low)) return "Kagurabachi";
    if (/^vinland saga\b/.test(low)) return "Vinland Saga";
    if (/^kingdom\b/.test(low)) return "Kingdom";
    if (/^monster\b/.test(low)) return "Monster";
    if (/^code geass\b/.test(low)) return "Code Geass";
    if (/^hellsing\b/.test(low)) return "Hellsing";
    if (/^mob psycho 100\b/.test(low)) return "Mob Psycho 100";
    if (/^tengen toppa gurren lagann\b|gurren lagann/.test(low)) return "Gurren Lagann";
    if (/^neon genesis evangelion\b|shinseiki evangelion/.test(low)) return "Evangelion";
    if (/^overlord\b/.test(low)) return "Overlord";
    if (/^kage no jitsuryokusha\b|the eminence in shadow/.test(low)) return "The Eminence in Shadow";
    if (/^baki\b|grappler baki/.test(low)) return "Baki";
    if (/^vagabond\b/.test(low)) return "Vagabond";
    if (/^berserk\b/.test(low)) return "Berserk";
    if (/^shuumatsu no valkyrie\b|record of ragnarok/.test(low)) return "Record of Ragnarok";
    if (/^nanatsu no taizai\b|seven deadly sins|mokushiroku no yonkishi/.test(low)) return "The Seven Deadly Sins";
    if (/^mushoku tensei\b/.test(low)) return "Mushoku Tensei";
    if (/^enen no shou?boutai\b|fire force/.test(low)) return "Fire Force";
    if (/^to be hero\b/.test(low)) return "To Be Hero X";
    if (/^danganronpa\b/.test(low)) return "Danganronpa";
    if (/^jigokuraku\b|hell'?s paradise/.test(low)) return "Hell's Paradise";
    if (/^lunar legend tsukihime\b|shingetsutan tsukihime\b|\btsukihime\b/.test(low)) return "Tsukihime";
    if (/^sk8\b/.test(low)) return "SK8 the Infinity";
    if (/^dorohedoro\b/.test(low)) return "Dorohedoro";
    return s
      .replace(/:\s*(Season|Part|Cour|Arc|Final Season|The Animation|Movie).*$/i, "")
      .replace(/\s+(Season|Part)\s+\d+.*$/i, "")
      .replace(/\s+\d+(nd|rd|th)\s+Season.*$/i, "")
      .trim();
  }

  const FAMOUS_MANHWA_TITLES_SET = new Set([
    "Solo Leveling",
    "Omniscient Reader's Viewpoint",
    "Tower of God",
    "The God of High School",
    "Noblesse",
    "The Beginning After the End",
    "Eleceed",
    "Legend of the Northern Blade",
    "Lookism",
    "Nano Machine",
    "Return of the Blossoming Blade",
    "SSS-Class Revival Hunter",
    "Trash of the Count's Family",
    "Overgeared",
    "Pick Me Up",
    "Tales of Demons and Gods",
    "Swordmaster's Youngest Son",
    "Revenge of the Iron-Blooded Sword Hound",
    "Reaper of the Drifting Moon",
    "Chronicles of the Heavenly Demon",
    "Doom Breaker",
    "The World After the Fall",
    "Murim Login",
    "Demonic Emperor",
    "Martial Peak",
    "Battle Through the Heavens",
    "Yuan Zun",
    "Teenage Mercenary",
    "The Boxer",
    "Unordinary",
    "Hardcore Leveling Warrior",
    "Jungle Juice",
    "Second Life Ranker",
    "Tomb Raider King",
    "Damn Reincarnation",
    "Infinite Mage",
    "A Returner's Magic Should Be Special",
    "The Breaker",
    "Latna Saga",
    "Soul Land",
    "Viral Hit",
    "Manager Kim",
    "Sweet Home",
    "Leveling With the Gods",
    "Star-Embracing Swordmaster"
  ]);

  function isManhwaSeries(seriesName, sampleChars = null) {
    const norm = normalizeAlbumSeries(seriesName);
    if (!norm) return false;
    if (norm === "Dragon Ball" || norm === "The Daily Life of the Immortal King" || norm === "To Be Hero X") return false;
    if (FAMOUS_MANHWA_TITLES_SET.has(norm)) return true;
    if (norm === "Wind Breaker") {
      return Array.isArray(sampleChars) && sampleChars.some((c) => /jay jo|ja-hyeon|minu yoon|vinny hong|dom kang|shelly scott/i.test(String(c?.name || "")));
    }
    if (Array.isArray(sampleChars) && sampleChars.length) {
      const koreanSignal = sampleChars.some((c) => /[\uAC00-\uD7AF]/.test(String(c?.nativeName || c?.rawChar?.nativeName || "")));
      if (koreanSignal) return true;
    }
    return false;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchNormalizeAlbumSeries = normalizeAlbumSeries;
    globalThis.__monarchIsManhwaSeries = isManhwaSeries;
  }

  const fetchedAlbumSeriesSet = new Set();
  const albumSeriesInflights = new Map();
  let testServerMarketCardsOverride = null;
  let hydratedServerLimitedOnce = false;

  function getAllGameAndServerSources() {
    const market = Array.isArray(testServerMarketCardsOverride)
      ? testServerMarketCardsOverride
      : (typeof window !== "undefined" && typeof window._monarchGetServerMarketCards === "function"
          ? (window._monarchGetServerMarketCards() || [])
          : []);
    return {
      market: Array.isArray(market) ? market : []
    };
  }

  async function hydrateMissingServerLimitedChars() {
    if (hydratedServerLimitedOnce || !isRealOnline()) return 0;
    const reg = (typeof limitedRegistry === "object" && limitedRegistry) ? limitedRegistry : {};
    const missingIds = Object.keys(reg)
      .map(Number)
      .filter((cid) => cid > 0 && !characterCatalog.has(cid))
      .slice(0, 45);
    if (!missingIds.length || typeof fetch !== "function") return 0;
    hydratedServerLimitedOnce = true;
    try {
      const q = `query ($ids: [Int]) {
        Page(page: 1, perPage: 45) {
          characters(id_in: $ids) {
            id name { full native alternative } image { large } description(asHtml: false) favourites
            media(sort: POPULARITY_DESC, perPage: 5) { nodes { type format episodes chapters title { romaji english } genres } }
          }
        }
      }`;
      const res = await fetch(ANILIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query: q, variables: { ids: missingIds } })
      });
      if (!res.ok) return 0;
      const json = await res.json();
      const nodes = json?.data?.Page?.characters || [];
      let added = 0;
      nodes.forEach((item) => {
        const img = upgradeImageUrl(item?.image?.large || "");
        if (!item?.id || !img || img.includes("default.jpg")) return;
        const mNode = pickPrimaryMediaNode(item.media?.nodes || []);
        const animeTitle = mNode?.title?.english || mNode?.title?.romaji || "Anime Legend";
        const regObj = registerCharacter({
          id: item.id,
          name: item.name?.full,
          nativeName: item.name?.native || "",
          altNames: Array.isArray(item.name?.alternative) ? item.name.alternative.filter(Boolean).slice(0, 6) : [],
          anime: animeTitle,
          genres: mNode?.genres || [],
          favorites: item.favourites || 0,
          image: img,
          bioEn: cleanDescription(item.description) || `${item.name?.full} from ${animeTitle}.`
        }, false, true);
        if (regObj) added++;
      });
      if (added > 0) saveCharCache();
      return added;
    } catch (_) {
      return 0;
    }
  }

  async function fetchFullAlbumSeriesFromServer(seriesName, force = false) {
    const cleanSeries = String(seriesName || "").trim();
    if (!cleanSeries || !isRealOnline() || typeof fetch !== "function") return 0;
    const normTarget = normalizeAlbumSeries(cleanSeries);
    if (!normTarget) return 0;
    if (!force && fetchedAlbumSeriesSet.has(normTarget)) return 0;
    if (albumSeriesInflights.has(normTarget)) return albumSeriesInflights.get(normTarget);

    const job = (async () => {
      try {
        const query = `
          query ($search: String) {
            Page(page: 1, perPage: 8) {
              media(search: $search, sort: POPULARITY_DESC) {
                id
                type
                format
                isAdult
                title { romaji english }
                genres
                c1: characters(sort: FAVOURITES_DESC, page: 1, perPage: 25) {
                  nodes { id name { full native alternative } image { large } description(asHtml: false) favourites }
                }
                c2: characters(sort: FAVOURITES_DESC, page: 2, perPage: 25) {
                  nodes { id name { full native alternative } image { large } description(asHtml: false) favourites }
                }
              }
            }
          }
        `;
        const searchTerms = normTarget === "Dragon Ball"
          ? ["Dragon Ball", "Dragon Ball Super", "Super Dragon Ball Heroes", "Dragon Ball GT", "Dragon Ball Daima"]
          : [cleanSeries];

        const before = characterCatalog.size;

        for (let tIdx = 0; tIdx < searchTerms.length; tIdx++) {
          const term = searchTerms[tIdx];
          const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), 5500) : null;
          let json = null;
          try {
            const res = await fetch(ANILIST_ENDPOINT, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ query, variables: { search: term } }),
              signal: ctrl?.signal
            });
            if (!res.ok) continue;
            json = await res.json();
          } catch (_) {
            continue;
          } finally {
            if (timer) clearTimeout(timer);
          }

          const medias = (json?.data?.Page?.media || []).filter((m) => {
            if (!m || m.format === "MUSIC" || m.format === "PV") return false;
            if (m.isAdult === true) return false;
            const gList = Array.isArray(m.genres) ? m.genres : [];
            if (gList.some((g) => BLOCKED_GENRES_SET.has(String(g || "").trim().toLowerCase()))) return false;
            const rawT = `${m?.title?.english || ""} ${m?.title?.romaji || ""}`;
            if (BLOCKED_IMMORAL_SERIES_RE.test(rawT)) return false;
            return true;
          });
          const exactMedias = medias.filter((m) => {
            const tEng = normalizeAlbumSeries(m?.title?.english || "");
            const tRom = normalizeAlbumSeries(m?.title?.romaji || "");
            return tEng === normTarget || tRom === normTarget;
          });
          const pickedMedias = exactMedias.length ? exactMedias : medias.slice(0, 1);

          pickedMedias.forEach((m) => {
            const animeTitle = m?.title?.english || m?.title?.romaji || term;
            const genres = Array.isArray(m?.genres) ? m.genres : [];
            const charsList = [
              ...(Array.isArray(m?.c1?.nodes) ? m.c1.nodes : []),
              ...(Array.isArray(m?.c2?.nodes) ? m.c2.nodes : [])
            ];
            charsList.forEach((nd) => {
              const img = upgradeImageUrl(nd?.image?.large || "");
              if (!nd?.id || !img || img.includes("default.jpg")) return;
              const prev = characterCatalog.get(Number(nd.id));
              const useAnime = (normTarget === "Dragon Ball")
                ? "Dragon Ball"
                : ((prev && normalizeAlbumSeries(prev.anime) === normTarget) ? prev.anime : (exactMedias.length ? normTarget : (animeTitle || term)));
              registerCharacter({
                id: nd.id,
                name: nd.name?.full,
                nativeName: nd.name?.native || "",
                altNames: Array.isArray(nd.name?.alternative) ? nd.name.alternative.filter(Boolean).slice(0, 6) : [],
                anime: useAnime,
                genres,
                isAdult: Boolean(m.isAdult),
                favorites: nd.favourites || 0,
                image: img,
                bioEn: cleanDescription(nd.description) || `${nd.name?.full} from ${useAnime}.`,
                allowAlbumImport: true
              }, false, true);
            });
          });
        }

        // جلب إضافي لشخصيات العالم الموازي والأكوان في Dragon Ball إذا لزم
        if (normTarget === "Dragon Ball") {
          const parallelQ = `
            query ($a: String, $b: String, $c: String, $d: String) {
              p0: Page(page: 1, perPage: 8) { characters(search: $a) { id name { full native alternative } image { large } description(asHtml: false) favourites } }
              p1: Page(page: 1, perPage: 8) { characters(search: $b) { id name { full native alternative } image { large } description(asHtml: false) favourites } }
              p2: Page(page: 1, perPage: 8) { characters(search: $c) { id name { full native alternative } image { large } description(asHtml: false) favourites } }
              p3: Page(page: 1, perPage: 8) { characters(search: $d) { id name { full native alternative } image { large } description(asHtml: false) favourites } }
            }
          `;
          try {
            const pCtrl = typeof AbortController !== "undefined" ? new AbortController() : null;
            const pTimer = pCtrl ? setTimeout(() => pCtrl.abort(), 5000) : null;
            const pRes = await fetch(ANILIST_ENDPOINT, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ query: parallelQ, variables: { a: "Xeno", b: "Aeos", c: "Chronoa", d: "Paikuhan" } }),
              signal: pCtrl?.signal
            });
            if (pTimer) clearTimeout(pTimer);
            if (pRes.ok) {
              const pJson = await pRes.json();
              ["p0", "p1", "p2", "p3"].forEach((pk) => {
                (pJson?.data?.[pk]?.characters || []).forEach((nd) => {
                  const img = upgradeImageUrl(nd?.image?.large || "");
                  const nm = String(nd?.name?.full || "");
                  if (!nd?.id || !img || img.includes("default.jpg")) return;
                  if (!/goku|vegeta|gohan|trunks|gotenks|gogeta|vegetto|bardock|broly|aeos|chronoa|fu|fyuu|paikuhan|cumber|hearts|oob|uub|moro|granolah/i.test(nm)) return;
                  registerCharacter({
                    id: nd.id,
                    name: nm,
                    nativeName: nd.name?.native || "",
                    altNames: Array.isArray(nd.name?.alternative) ? nd.name.alternative.filter(Boolean).slice(0, 6) : [],
                    anime: "Dragon Ball",
                    genres: ["Action", "Adventure", "Fantasy"],
                    favorites: nd.favourites || 0,
                    image: img,
                    bioEn: cleanDescription(nd.description) || `${nm} from Dragon Ball.`,
                    allowAlbumImport: true
                  }, false, true);
                });
              });
            }
          } catch (_) {}
        }

        fetchedAlbumSeriesSet.add(normTarget);
        const added = Math.max(0, characterCatalog.size - before);
        if (added > 0) saveCharCache();
        return added;
      } catch (_) {
        return 0;
      } finally {
        albumSeriesInflights.delete(normTarget);
      }
    })();

    albumSeriesInflights.set(normTarget, job);
    return job;
  }

  function isDistinctiveAlbumChar(ch) {
    const r = String(ch?.rarity || "N");
    if (r === "SP" || r === "UR" || r === "SSR" || r === "SR") return true;
    return Number(ch?.favorites || 0) >= 180;
  }

  function getAlbumCharactersForSeries(seriesName) {
    const targetSeries = normalizeAlbumSeries(seriesName) || seriesName;
    const allMap = new Map();
    const pushChar = (ch) => {
      if (!ch || isBlockedFranchiseChar(ch)) return;
      if (normalizeAlbumSeries(ch.anime) !== targetSeries) return;
      const cid = Number(ch.charId || ch.id || 0);
      const normNm = String(ch.name || "").trim().toLowerCase();
      const key = cid ? `id_${cid}` : `nm_${normNm}`;
      const rawImg = upgradeImageUrl(ch.image || "");
      if (!allMap.has(key)) {
        allMap.set(key, {
          id: cid || ch.id,
          name: ch.name || "Hero",
          nativeName: ch.nativeName || "",
          image: resolveImgForOffline(rawImg),
          rawImage: rawImg,
          rarity: ch.rarity || "N",
          favorites: Number(ch.favorites || 0),
          rawChar: ch
        });
      }
    };
    characterCatalog.forEach(pushChar);
    state.inventory.forEach(pushChar);
    const { market } = getAllGameAndServerSources();
    market.forEach(pushChar);

    return Array.from(allMap.values()).sort((a, b) => (
      ((RANK_POWER[b.rarity] || 1) - (RANK_POWER[a.rarity] || 1)) ||
      (Number(b.favorites || 0) - Number(a.favorites || 0))
    ));
  }

  function buildAnimeAlbumsList() {
    const ownedIds = new Set(state.inventory.map((c) => Number(c.charId || c.id)));
    const ownedNames = new Set(state.inventory.map((c) => String(c.name || "").trim().toLowerCase()));
    const seriesBuckets = new Map();

    const collectSeries = (ch) => {
      if (!ch || isBlockedFranchiseChar(ch)) return;
      const series = normalizeAlbumSeries(ch?.anime);
      if (!series) return;
      if (!seriesBuckets.has(series)) seriesBuckets.set(series, true);
    };
    characterCatalog.forEach(collectSeries);
    state.inventory.forEach(collectSeries);
    const { market } = getAllGameAndServerSources();
    market.forEach(collectSeries);

    const result = [];
    seriesBuckets.forEach((_, series) => {
      const chars = getAlbumCharactersForSeries(series);
      if (chars.length < 1) return;
      let owned = 0;
      let topFav = -1;
      let bestCoverScore = -1;
      let cover = chars[0]?.image || "";
      let coverRaw = chars[0]?.rawImage || "";
      chars.forEach((c) => {
        const isOwned = ownedIds.has(Number(c.id)) || ownedNames.has(String(c.name || "").trim().toLowerCase());
        if (isOwned) owned++;
        const fav = Number(c.favorites || 0);
        if (fav > topFav) topFav = fav;
        const coverScore = (RANK_POWER[c.rarity] || 1) * 100000 + fav;
        if (coverScore > bestCoverScore && (c.rawImage || c.image)) {
          bestCoverScore = coverScore;
          cover = c.image;
          coverRaw = c.rawImage || c.image;
        }
      });
      result.push({
        anime: series,
        category: isManhwaSeries(series, chars) ? "manhwa" : "anime",
        total: chars.length,
        owned,
        topFav,
        cover,
        coverRaw,
        chars
      });
    });

    return result
      .sort((a, b) => (b.owned / b.total - a.owned / a.total) || (b.total - a.total) || (b.topFav - a.topFav));
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchSplitAlbumsByCategory = () => {
      const all = buildAnimeAlbumsList();
      return {
        anime: all.filter((al) => al.category === "anime"),
        manhwa: all.filter((al) => al.category === "manhwa")
      };
    };
  }

  function countHubNotifications() {
    ensureStateIntegrity();
    let count = 0;
    const today = getTodayKey();

    if (state.daily.lastStreakDate !== today) count++;
    DAILY_MISSIONS.forEach((m) => {
      const val = Number(state.daily.progress[m.stat] || 0);
      if (val >= m.target && !state.daily.claimed[m.id]) count++;
    });
    TROPHY_RANKS.forEach((rk) => {
      if (rk.rewardGems > 0 && state.trophies >= rk.min && !state.ranksClaimed[rk.id]) count++;
    });
    COLLECTION_MILESTONES.forEach((cm) => {
      if (state.inventory.length >= cm.target && !state.achClaimed[cm.id]) count++;
    });
    for (let i = 0; i < EPIC_TITLES_CATALOG.length; i++) {
      const item = EPIC_TITLES_CATALOG[i];
      const prevOk = i === 0 || Boolean(state.titleTrialsClaimed?.[EPIC_TITLES_CATALOG[i - 1].id]);
      if (prevOk && !state.titleTrialsClaimed?.[item.id]) {
        const allMet = item.reqs.every((r) => getTitleStatValue(r.type) >= r.target);
        if (allMet) count++;
      }
    }
    count += incomingChallengesCache.length;
    return count;
  }

  function refreshRoyalFabBadge() {
    const dot = document.getElementById("royalFabDot");
    if (!dot) return;
    const n = countHubNotifications();
    dot.textContent = n > 99 ? "99+" : String(n);
    dot.style.display = n > 0 ? "flex" : "none";
  }

  function injectRoyalHubFab() {
    if (document.getElementById("royalFabBtn")) return;
    const btn = document.createElement("button");
    btn.id = "royalFabBtn";
    btn.type = "button";
    btn.className = "mpro-fab";
    btn.innerHTML = `<span>👑</span><span id="royalFabDot" class="mpro-fab-dot" style="display:none;">0</span>`;
    btn.addEventListener("click", () => {
      playSfx("click");
      openRoyalHubModal("daily");
    });
    document.body.appendChild(btn);
    refreshRoyalFabBadge();
  }

  function openRoyalHubModal(initialTab = "daily") {
    ensureStateIntegrity();
    document.getElementById("royalHubModal")?.remove();
    let activeTab = initialTab;

    const overlay = document.createElement("div");
    overlay.id = "royalHubModal";
    overlay.className = "mpro-overlay";
    document.body.appendChild(overlay);

    const draw = () => {
      const inboxCount = incomingChallengesCache.length;
      overlay.innerHTML = `
        <div class="mpro-box">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${t("hub_title")}</h3>
            <button type="button" class="mpro-close" id="btnCloseRoyalHub">✕</button>
          </div>
          <div class="mpro-tabs">
            <button type="button" class="mpro-tab${activeTab === "daily" ? " active" : ""}" data-htab="daily">${t("hub_daily")}</button>
            <button type="button" class="mpro-tab${activeTab === "albums" ? " active" : ""}" data-htab="albums">${t("hub_albums")}</button>
            <button type="button" class="mpro-tab${activeTab === "ranks" ? " active" : ""}" data-htab="ranks">${t("hub_ranks")}</button>
            <button type="button" class="mpro-tab${activeTab === "inbox" ? " active" : ""}" data-htab="inbox">${t("hub_inbox")}${inboxCount ? ` (${inboxCount})` : ""}</button>
          </div>
          <div class="mpro-scroll" id="royalHubBody"></div>
        </div>
      `;

      overlay.querySelector("#btnCloseRoyalHub").onclick = () => overlay.remove();
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
      overlay.querySelectorAll("[data-htab]").forEach((b) => {
        b.onclick = () => { activeTab = b.dataset.htab; draw(); };
      });

      const body = overlay.querySelector("#royalHubBody");
      if (activeTab === "daily") renderHubDaily(body, draw);
      else if (activeTab === "albums") renderHubAlbums(body, draw);
      else if (activeTab === "ranks") renderHubRanks(body, draw);
      else renderHubInbox(body, draw);
      refreshRoyalFabBadge();
    };

    draw();
  }

  function renderHubDaily(body, redraw) {
    const today = getTodayKey();
    const canClaimToday = state.daily.lastStreakDate !== today;
    const currentDay = Math.min(7, (Number(state.daily.streak || 0) % 7) + (canClaimToday ? 1 : 0)) || 1;
    const claimedDays = canClaimToday ? (Number(state.daily.streak || 0) % 7) : ((Number(state.daily.streak || 0) - 1) % 7) + 1;

    const streakHtml = `
      <div class="mpro-card" style="border-color:rgba(245,158,11,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <b style="color:#fbbf24;font-size:0.88rem;">${t("daily_streak")}</b>
          <button type="button" id="btnClaimDailyStreak" class="mpro-btn" ${canClaimToday ? "" : "disabled"}>
            ${canClaimToday ? `${t("daily_claim")} (D${currentDay})` : t("daily_claimed")}
          </button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;">
          ${DAILY_STREAK_REWARDS.map((r) => {
            const done = r.day <= claimedDays;
            const isNext = canClaimToday && r.day === currentDay;
            return `
              <div style="text-align:center;padding:5px 2px;border-radius:8px;font-size:0.66rem;border:1px solid ${isNext ? "#fbbf24" : done ? "#22c55e" : "#334155"};background:${done ? "rgba(34,197,94,0.18)" : isNext ? "rgba(245,158,11,0.22)" : "#0f172a"};">
                <div style="font-weight:900;color:${done ? "#4ade80" : "#fff"};">D${r.day}</div>
                <div style="color:#38bdf8;">${r.gems}💎</div>
                ${r.chCard ? `<div style="color:#f472b6;">⚔️</div>` : `<div style="color:#fbbf24;">${fmtCompact(r.gold)}</div>`}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    const missionsHtml = DAILY_MISSIONS.map((m) => {
      const cur = Math.min(m.target, Number(state.daily.progress[m.stat] || 0));
      const pct = Math.round((cur / m.target) * 100);
      const claimed = Boolean(state.daily.claimed[m.id]);
      const ready = cur >= m.target && !claimed;
      return `
        <div class="mpro-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-weight:800;font-size:0.84rem;">${t(m.id)}</div>
              <div style="font-size:0.72rem;color:#94a3b8;margin-top:2px;">
                <span class="ltr-num">+${m.gold}</span> 🪙 | <span class="ltr-num">+${m.gems}</span> 💎 | <span class="ltr-num">+${m.dust}</span> ✨ <span class="ltr-num">(${cur}/${m.target})</span>
              </div>
            </div>
            <button type="button" class="mpro-btn" data-mclaim="${m.id}" ${ready ? "" : "disabled"}>
              ${claimed ? t("daily_claimed") : t("daily_claim")}
            </button>
          </div>
          <div class="mpro-bar-track"><div class="mpro-bar-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join("");

    body.innerHTML = streakHtml + missionsHtml;

    body.querySelector("#btnClaimDailyStreak")?.addEventListener("click", () => {
      if (state.daily.lastStreakDate === today) return;
      const rw = DAILY_STREAK_REWARDS[currentDay - 1] || DAILY_STREAK_REWARDS[0];
      state.daily.lastStreakDate = today;
      state.daily.streak = Number(state.daily.streak || 0) + 1;
      state.gold += rw.gold;
      state.gems += rw.gems;
      state.dust += rw.dust;
      if (rw.chCard) state.challengeCards[rw.chCard] = Number(state.challengeCards[rw.chCard] || 0) + 1;
      flushSaveNow();
      updateHud();
      renderShop();
      playSfx("win");
      showToast(`🎁 +${rw.gold} 🪙 | +${rw.gems} 💎${rw.chCard ? ` | +1 ${rw.chCard} ⚔️` : ""}`);
      redraw();
    });

    body.querySelectorAll("[data-mclaim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = DAILY_MISSIONS.find((x) => x.id === btn.dataset.mclaim);
        if (!m || state.daily.claimed[m.id]) return;
        if (Number(state.daily.progress[m.stat] || 0) < m.target) return;
        state.daily.claimed[m.id] = true;
        state.gold += m.gold;
        state.gems += m.gems;
        state.dust += m.dust;
        flushSaveNow();
        updateHud();
        renderShop();
        playSfx("win");
        showToast(`✅ +${m.gold} 🪙 | +${m.gems} 💎 | +${m.dust} ✨`);
        redraw();
      });
    });
  }

  let hubAlbumQuery = "";
  let hubAlbumCategory = "anime";
  let activeHubAlbumsBody = null;
  let activeHubAlbumsRedraw = null;

  function renderHubAlbumsListOnly() {
    const body = activeHubAlbumsBody;
    const listWrap = body?.querySelector("#hubAlbumsListWrap");
    if (!listWrap) return;
    const allAlbums = buildAnimeAlbumsList();
    const animeAlbums = allAlbums.filter((al) => al.category !== "manhwa");
    const manhwaAlbums = allAlbums.filter((al) => al.category === "manhwa");

    const btnAn = body.querySelector("#btnAlbumCatAnime");
    const btnMh = body.querySelector("#btnAlbumCatManhwa");
    if (btnAn) {
      btnAn.textContent = `${t("albums_tab_anime")} (${animeAlbums.length})`;
      btnAn.classList.toggle("active", hubAlbumCategory === "anime");
    }
    if (btnMh) {
      btnMh.textContent = `${t("albums_tab_manhwa")} (${manhwaAlbums.length})`;
      btnMh.classList.toggle("active", hubAlbumCategory === "manhwa");
    }

    const albums = hubAlbumCategory === "manhwa" ? manhwaAlbums : animeAlbums;
    const q = (hubAlbumQuery || "").trim().toLowerCase();
    const filtered = q ? albums.filter((al) => al.anime.toLowerCase().includes(q)) : albums;

    if (!filtered.length) {
      const ld = hubAlbumCategory === "manhwa"
        ? t("albums_manhwa_loading")
        : ({ ar: "⏳ جاري التحميل أو لا توجد نتائج...", en: "⏳ Loading or no matches...", fr: "⏳ Chargement...", ja: "⏳ 読み込み中..." }[state.lang || "ar"] || "⏳ Loading...");
      listWrap.innerHTML = `<p class="muted-text" style="text-align:center;padding:24px;">${ld}</p>`;
      return;
    }

    listWrap.innerHTML = filtered.map((al) => {
      const pct = Math.round((al.owned / al.total) * 100);
      const claimed = Boolean(state.albumsClaimed[al.anime]);
      const rewardGems = Math.min(350, Math.max(30, al.total * 7));
      const ready = al.owned >= al.total && !claimed;
      const fb = makeFallbackSvg(al.anime, "SR");
      return `
        <div class="mpro-card" style="display:flex;align-items:center;gap:11px;cursor:pointer;">
          <img class="mpro-img" src="${al.cover}" data-orig-src="${al.coverRaw || al.cover}" alt="" onerror="this.onerror=null;this.src='${fb}'" style="width:58px;height:76px;object-fit:cover;object-position:top center;border-radius:10px;flex-shrink:0;border:1.5px solid rgba(251,191,36,0.35);" />
          <div style="flex:1;min-width:0;">
            <div class="album-title-ltr" style="font-weight:800;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${al.anime}</div>
            <div style="font-size:0.73rem;color:#94a3b8;margin-top:2px;"><span class="ltr-num">${al.owned}/${al.total} (${pct}%)</span> • 💎 <span class="ltr-num">+${rewardGems}</span></div>
            <div class="mpro-bar-track"><div class="mpro-bar-fill" style="width:${pct}%;"></div></div>
          </div>
          <button type="button" class="mpro-btn" data-alclaim="${encodeURIComponent(al.anime)}" data-algems="${rewardGems}" ${ready ? "" : "disabled"}>
            ${claimed ? t("daily_claimed") : t("daily_claim")}
          </button>
        </div>
      `;
    }).join("");

    listWrap.querySelectorAll("[data-alclaim]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const animeName = decodeURIComponent(btn.dataset.alclaim);
        const gems = Number(btn.dataset.algems || 30);
        if (state.albumsClaimed[animeName]) return;
        state.albumsClaimed[animeName] = true;
        state.gems += gems;
        flushSaveNow();
        updateHud();
        playSfx("win");
        showToast(`📚 +${gems} 💎`);
        if (typeof activeHubAlbumsRedraw === "function") activeHubAlbumsRedraw();
      });
    });

    if (typeof window._monarchAttachAlbumCardClicks === "function") {
      window._monarchAttachAlbumCardClicks(listWrap);
    }
  }

  function renderHubAlbums(body, redraw) {
    activeHubAlbumsBody = body;
    activeHubAlbumsRedraw = redraw;
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <button type="button" id="btnAlbumCatAnime" class="mpro-tab${hubAlbumCategory === "anime" ? " active" : ""}" style="text-align:center;">${t("albums_tab_anime")}</button>
        <button type="button" id="btnAlbumCatManhwa" class="mpro-tab${hubAlbumCategory === "manhwa" ? " active" : ""}" style="text-align:center;">${t("albums_tab_manhwa")}</button>
      </div>
      <div style="margin-bottom:10px;">
        <input type="text" id="hubAlbumSearch" placeholder="${t("hub_albums_search")}" value="${hubAlbumQuery.replace(/"/g, "&quot;")}" style="width:100%;padding:8px 12px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.84rem;" />
      </div>
      <div id="hubAlbumsListWrap"></div>
    `;
    body.querySelector("#btnAlbumCatAnime")?.addEventListener("click", () => {
      hubAlbumCategory = "anime";
      renderHubAlbumsListOnly();
    });
    body.querySelector("#btnAlbumCatManhwa")?.addEventListener("click", () => {
      hubAlbumCategory = "manhwa";
      renderHubAlbumsListOnly();
      if (isRealOnline() && typeof window._monarchEnsureFamousManhwaSeeded === "function") {
        window._monarchEnsureFamousManhwaSeeded();
      }
    });
    body.querySelector("#hubAlbumSearch")?.addEventListener("input", (e) => {
      hubAlbumQuery = e.target.value;
      renderHubAlbumsListOnly();
    });
    renderHubAlbumsListOnly();
    if (isRealOnline() && typeof window._monarchEnsureFamousManhwaSeeded === "function") {
      window._monarchEnsureFamousManhwaSeeded();
    }
  }

  window._monarchRefreshAlbumsUi = () => {
    const hub = document.getElementById("royalHubModal");
    if (!hub) return;
    const activeTabBtn = hub.querySelector(".mpro-tab.active");
    if (activeTabBtn?.dataset?.htab === "albums") renderHubAlbumsListOnly();
  };

  function renderHubRanks(body, redraw) {
    ensureStateIntegrity();
    const lang = state.lang || "ar";
    const curRank = getRankByTrophies(state.trophies);
    const curIdx = TROPHY_RANKS.findIndex((r) => r.id === curRank.id);
    const nextRank = curIdx >= 0 && curIdx + 1 < TROPHY_RANKS.length ? TROPHY_RANKS[curIdx + 1] : null;
    const rankPct = nextRank
      ? Math.min(100, Math.max(0, Math.round(((state.trophies - curRank.min) / Math.max(1, nextRank.min - curRank.min)) * 100)))
      : 100;

    const LBL = {
      ar: {
        curRank: "الرتبة الحالية", nextIn: "المرحلة التالية", maxRank: "أعلى رتبة!",
        epicSec: "👑 اختبارات الألقاب الأسطورية (مهام متتالية)",
        lockedPrev: "🔒 افتح اللقب السابق أولاً",
        ranksSec: "🏅 مراحل الرتب التنافسية",
        achSec: "🎴 إنجازات المجموعة",
        cardsFmt: (n) => `جمع ${n} بطاقة`
      },
      en: {
        curRank: "Current Rank", nextIn: "Next Stage", maxRank: "Max Rank!",
        epicSec: "👑 Epic Title Trials (Sequential Quests)",
        lockedPrev: "🔒 Unlock previous title first",
        ranksSec: "🏅 Competitive Rank Stages",
        achSec: "🎴 Collection Milestones",
        cardsFmt: (n) => `Collect ${n} Cards`
      },
      fr: {
        curRank: "Rang Actuel", nextIn: "Étape Suivante", maxRank: "Rang Max !",
        epicSec: "👑 Épreuves des Titres Épiques (Séquentielles)",
        lockedPrev: "🔒 Débloquez le titre précédent",
        ranksSec: "🏅 Paliers de Rang",
        achSec: "🎴 Paliers de Collection",
        cardsFmt: (n) => `Collecter ${n} Cartes`
      },
      ja: {
        curRank: "現在のランク", nextIn: "次の段階", maxRank: "最高ランク！",
        epicSec: "👑 伝説の称号試練 (連続クエスト)",
        lockedPrev: "🔒 前の称号を先に解放",
        ranksSec: "🏅 ランク段階",
        achSec: "🎴 コレクション達成",
        cardsFmt: (n) => `${n}枚収集`
      }
    }[lang] || {
      curRank: "Current Rank", nextIn: "Next Stage", maxRank: "Max Rank!",
      epicSec: "👑 Epic Title Trials (Sequential Quests)",
      lockedPrev: "🔒 Unlock previous title first",
      ranksSec: "🏅 Competitive Rank Stages",
      achSec: "🎴 Collection Milestones",
      cardsFmt: (n) => `Collect ${n} Cards`
    };

    const summaryCard = `
      <div class="mpro-card" style="border-color:rgba(245,158,11,0.5);background:linear-gradient(145deg,#172554,#0f172a);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:0.72rem;color:#94a3b8;">${LBL.curRank}</div>
            <div style="font-weight:900;font-size:1rem;color:#fde047;">${curRank.icon} ${t("rank_" + curRank.id)}</div>
          </div>
          <div style="text-align:end;font-size:0.76rem;color:#cbd5e1;">
            🏆 <span class="ltr-num">${fmtCompact(state.trophies)}</span>
            ${nextRank ? `<div style="color:#38bdf8;font-size:0.7rem;">${LBL.nextIn}: ${t("rank_" + nextRank.id)} (${nextRank.min})</div>` : `<div style="color:#4ade80;font-size:0.7rem;">${LBL.maxRank}</div>`}
          </div>
        </div>
        <div class="mpro-bar-track"><div class="mpro-bar-fill" style="width:${rankPct}%;"></div></div>
      </div>
    `;

    const titleTrialCards = EPIC_TITLES_CATALOG.map((item, idx) => {
      const prevOk = idx === 0 || Boolean(state.titleTrialsClaimed[EPIC_TITLES_CATALOG[idx - 1].id]);
      const claimed = Boolean(state.titleTrialsClaimed[item.id]);
      const allMet = item.reqs.every((r) => getTitleStatValue(r.type) >= r.target);
      const ready = prevOk && allMet && !claimed;
      const pctSum = item.reqs.reduce((acc, r) => acc + Math.min(1, getTitleStatValue(r.type) / Math.max(1, r.target)), 0);
      const avgPct = Math.round((pctSum / item.reqs.length) * 100);
      const reqLines = item.reqs.map((r) => {
        const ok = getTitleStatValue(r.type) >= r.target;
        return `<div style="display:flex;justify-content:space-between;font-size:0.73rem;color:${ok ? "#4ade80" : "#cbd5e1"};margin-top:2px;"><span>${ok ? "✅" : "⏳"} ${formatTitleReqLabel(r)}</span></div>`;
      }).join("");

      return `
        <div class="mpro-card" style="opacity:${prevOk || claimed ? "1" : "0.62"};border-color:${claimed ? "#22c55e" : ready ? "#fbbf24" : "rgba(148,163,184,0.22)"};">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:900;font-size:0.88rem;color:#fde047;">${item.icon} ${item.names[lang] || item.names.en}</div>
              <div style="font-size:0.71rem;color:#38bdf8;margin-top:2px;">💎 <span class="ltr-num">+${item.rewardGems}</span></div>
              ${!prevOk && !claimed ? `<div style="font-size:0.71rem;color:#fca5a5;margin-top:3px;">${LBL.lockedPrev}</div>` : reqLines}
            </div>
            <button type="button" class="mpro-btn" data-tclaim="${item.id}" ${ready ? "" : "disabled"}>
              ${claimed ? t("daily_claimed") : t("daily_claim")}
            </button>
          </div>
          <div class="mpro-bar-track"><div class="mpro-bar-fill" style="width:${claimed ? 100 : avgPct}%;"></div></div>
        </div>
      `;
    }).join("");

    const rankCards = TROPHY_RANKS.map((rk) => {
      const unlocked = state.trophies >= rk.min;
      const claimed = Boolean(state.ranksClaimed[rk.id]);
      const ready = unlocked && rk.rewardGems > 0 && !claimed;
      return `
        <div class="mpro-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-color:${curRank.id === rk.id ? "#fbbf24" : "rgba(148,163,184,0.22)"};">
          <div>
            <div style="font-weight:900;font-size:0.86rem;">${rk.icon} ${t("rank_" + rk.id)}</div>
            <div style="font-size:0.72rem;color:#94a3b8;">🏆 <span class="ltr-num">${rk.min}</span> ${rk.rewardGems ? `• 💎 <span class="ltr-num">+${rk.rewardGems}</span>` : ""}</div>
          </div>
          ${
            rk.rewardGems > 0
              ? `<button type="button" class="mpro-btn" data-rkclaim="${rk.id}" ${ready ? "" : "disabled"}>${claimed ? t("daily_claimed") : t("daily_claim")}</button>`
              : `<span class="status-badge">✓</span>`
          }
        </div>
      `;
    }).join("");

    const achCards = COLLECTION_MILESTONES.map((cm) => {
      const cur = Math.min(cm.target, state.inventory.length);
      const pct = Math.round((cur / cm.target) * 100);
      const claimed = Boolean(state.achClaimed[cm.id]);
      const ready = state.inventory.length >= cm.target && !claimed;
      return `
        <div class="mpro-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-weight:800;font-size:0.84rem;">🎴 ${LBL.cardsFmt(cm.target)}</div>
              <div style="font-size:0.72rem;color:#94a3b8;"><span class="ltr-num">+${cm.gems}</span> 💎 | <span class="ltr-num">+${fmtCompact(cm.gold)}</span> 🪙 <span class="ltr-num">(${cur}/${cm.target})</span></div>
            </div>
            <button type="button" class="mpro-btn" data-achclaim="${cm.id}" ${ready ? "" : "disabled"}>
              ${claimed ? t("daily_claimed") : t("daily_claim")}
            </button>
          </div>
          <div class="mpro-bar-track"><div class="mpro-bar-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join("");

    body.innerHTML = `
      ${summaryCard}
      <div style="font-weight:900;font-size:0.82rem;color:#fbbf24;margin:10px 2px 6px;">${LBL.epicSec}</div>
      ${titleTrialCards}
      <div style="font-weight:900;font-size:0.82rem;color:#38bdf8;margin:12px 2px 6px;">${LBL.ranksSec}</div>
      ${rankCards}
      <div style="font-weight:900;font-size:0.82rem;color:#a855f7;margin:12px 2px 6px;">${LBL.achSec}</div>
      ${achCards}
    `;

    body.querySelectorAll("[data-tclaim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = EPIC_TITLES_CATALOG.findIndex((x) => x.id === btn.dataset.tclaim);
        if (idx < 0) return;
        const item = EPIC_TITLES_CATALOG[idx];
        const prevOk = idx === 0 || Boolean(state.titleTrialsClaimed[EPIC_TITLES_CATALOG[idx - 1].id]);
        if (!prevOk || state.titleTrialsClaimed[item.id]) return;
        if (!item.reqs.every((r) => getTitleStatValue(r.type) >= r.target)) return;
        state.titleTrialsClaimed[item.id] = true;
        state.gems += item.rewardGems;
        unlockTitle(item.id);
        if (!state.title) state.title = item.id;
        flushSaveNow();
        updateHud();
        syncPlayerToCloud();
        playSfx("win");
        showToast(`${item.icon} ${item.names[lang] || item.names.en} (+${item.rewardGems} 💎)`);
        redraw();
      });
    });

    body.querySelectorAll("[data-rkclaim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rk = TROPHY_RANKS.find((x) => x.id === btn.dataset.rkclaim);
        if (!rk || state.trophies < rk.min || state.ranksClaimed[rk.id]) return;
        state.ranksClaimed[rk.id] = true;
        state.gems += rk.rewardGems;
        flushSaveNow();
        updateHud();
        playSfx("win");
        showToast(`${rk.icon} +${rk.rewardGems} 💎`);
        redraw();
      });
    });

    body.querySelectorAll("[data-achclaim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cm = COLLECTION_MILESTONES.find((x) => x.id === btn.dataset.achclaim);
        if (!cm || state.inventory.length < cm.target || state.achClaimed[cm.id]) return;
        state.achClaimed[cm.id] = true;
        state.gems += cm.gems;
        state.gold += cm.gold;
        flushSaveNow();
        updateHud();
        playSfx("win");
        showToast(`🏅 +${cm.gems} 💎 | +${fmtCompact(cm.gold)} 🪙`);
        redraw();
      });
    });
  }

  function renderHubInbox(body, redraw) {
    const pendingHtml = incomingChallengesCache.length
      ? incomingChallengesCache.map((ch, idx) => {
          const isChCard = ch.kind === "challenge_card";
          const pen = ch.penaltyGems || REFUSE_PENALTY[ch.rarity] || 100;
          return `
            <div class="mpro-card" style="border-color:rgba(239,68,68,0.5);">
              <div style="font-weight:800;font-size:0.86rem;color:#fca5a5;">⚔️ ${ch.fromName}</div>
              <div style="font-size:0.78rem;color:#fff;margin:4px 0;">${ch.charName} (${ch.rarity} #${ch.slot})</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
                <button type="button" class="mpro-btn" data-inb-acc="${idx}">${t("btn_accept")}</button>
                <button type="button" class="danger-btn-sm" data-inb-dec="${idx}">${isChCard ? `${t("ch_cards_refuse_pay")} ${pen}💎` : t("btn_reject")}</button>
              </div>
            </div>
          `;
        }).join("")
      : `<div class="mpro-card" style="text-align:center;color:#94a3b8;font-size:0.82rem;">🔔 0</div>`;

    const historyHtml = (state.inboxHistory || []).slice(0, 12).map((h) => `
      <div class="mpro-card" style="padding:8px 10px;font-size:0.76rem;display:flex;justify-content:space-between;gap:8px;">
        <span>${h.text}</span>
        <span style="color:#64748b;white-space:nowrap;">${new Date(h.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
    `).join("");

    body.innerHTML = pendingHtml + historyHtml;

    body.querySelectorAll("[data-inb-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = incomingChallengesCache[Number(btn.dataset.inbAcc)];
        if (ch) acceptIncomingChallenge(ch, db);
      });
    });

    body.querySelectorAll("[data-inb-dec]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ch = incomingChallengesCache[Number(btn.dataset.inbDec)];
        if (!ch) return;
        await handleChallengeDecline(ch);
        redraw();
      });
    });
  }

  /* =========================================================
     15. لوحة المزامنة السحابية والبروفايل داخل الإعدادات + الجولة التعريفية السريعة
  ========================================================= */
  function cleanSettingsModalSections() {
    const modal = document.getElementById("settingsModal");
    if (!modal) return;
    document.getElementById("settingsCloudProfilePanel")?.remove();

    const nameInp = document.getElementById("inputPlayerName");
    const nameGroup = nameInp?.closest(".form-group, .setting-row, .settings-row, .input-group, .modal-section") || nameInp?.parentElement;
    if (nameGroup && nameGroup !== modal) {
      const grand = nameGroup.parentElement;
      if (grand && grand.querySelector("[data-i18n='set_name']") && !grand.querySelector("#cloudAuthBox") && !grand.querySelector(".lang-chip")) {
        grand.classList.add("monarch-hide-in-settings");
      } else {
        nameGroup.classList.add("monarch-hide-in-settings");
      }
    }
    const nameLbl = modal.querySelector("[data-i18n='set_name']");
    if (nameLbl) {
      const lblRow = nameLbl.closest(".form-group, .setting-row, .settings-row, .modal-section") || nameLbl.parentElement;
      if (lblRow && lblRow !== modal && !lblRow.querySelector("#cloudAuthBox") && !lblRow.querySelector(".lang-chip") && !lblRow.querySelector("#chkBgm")) {
        lblRow.classList.add("monarch-hide-in-settings");
      } else {
        nameLbl.classList.add("monarch-hide-in-settings");
      }
    }

    modal.querySelectorAll(".info-box").forEach((b) => b.classList.add("monarch-hide-in-settings"));

    let notifRow = document.getElementById("monarchPhoneNotifRow");
    const targetBox = modal.querySelector(".modal-body, .modal-card, .modal-content") || modal;
    if (!notifRow && targetBox) {
      notifRow = document.createElement("div");
      notifRow.id = "monarchPhoneNotifRow";
      notifRow.className = "mpro-card";
      notifRow.style.cssText = "display:flex;flex-direction:column;gap:6px;margin-top:10px;padding:10px 12px;";
      notifRow.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <span id="monarchPhoneNotifLbl" style="font-size:0.84rem;font-weight:800;color:#e2e8f0;">${t("set_notif")}</span>
          <button type="button" id="btnTogglePhoneNotif" class="mpro-btn" style="font-size:0.78rem;padding:7px 12px;white-space:nowrap;"></button>
        </div>
        <div id="monarchPhoneNotifHint" style="font-size:0.72rem;line-height:1.45;color:#7dd3fc;"></div>
      `;
      const anchor = document.getElementById("cloudAuthBox") || modal.querySelector("#chkSfx")?.closest(".form-group, .setting-row, .settings-row, .modal-section");
      if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(notifRow, anchor.nextSibling);
      else targetBox.appendChild(notifRow);

      notifRow.querySelector("#btnTogglePhoneNotif")?.addEventListener("click", async () => {
        const permBefore = getNotifPermissionState();
        if (permBefore === "default") {
          const res = await requestPhoneNotificationPermission(false);
          state.phoneNotifEnabled = true;
          flushSaveNow();
          refreshNotificationSettingUi();
          playSfx("summon");
          vibrate([80, 40, 80]);
          const msg = res === "granted" ? t("notif_hint_granted") : res === "denied" ? t("notif_hint_denied") : t("notif_hint_webview");
          showToast(msg);
          dispatchSystemPhoneNotification(t("app_title"), t("notif_on"), { id: "test_" + Date.now() });
          return;
        }
        if (permBefore === "unsupported" && state.phoneNotifEnabled !== false) {
          state.phoneNotifEnabled = false;
        } else if (permBefore === "denied" && state.phoneNotifEnabled !== false) {
          await requestPhoneNotificationPermission(false);
          state.phoneNotifEnabled = true;
        } else {
          state.phoneNotifEnabled = state.phoneNotifEnabled === false;
        }
        flushSaveNow();
        refreshNotificationSettingUi();
        if (state.phoneNotifEnabled !== false) {
          playSfx("summon");
          vibrate([80, 40, 80]);
          const hintTxt = (permBefore === "granted" || permBefore === "native") ? t("notif_hint_granted") : permBefore === "denied" ? t("notif_hint_denied") : t("notif_hint_webview");
          showToast(hintTxt);
          dispatchSystemPhoneNotification(t("app_title"), t("notif_on"), { id: "test_" + Date.now() });
        } else {
          showToast(`🔕 ${t("notif_off")}`);
        }
      });
    }
    refreshNotificationSettingUi();
  }

  function renderSettingsProPanel() {
    cleanSettingsModalSections();
  }

  function getOwnedProfileAvatars() {
    const avatarsSeen = new Set();
    const avatars = [];
    (Array.isArray(state.inventory) ? state.inventory : []).forEach((c) => {
      if (!c || isBlockedFranchiseChar(c)) return;
      const cid = Number(c.charId || c.id || 0);
      const cat = cid ? characterCatalog.get(cid) : null;
      const rawImg = upgradeImageUrl(cat?.image || c.image || "");
      if (!rawImg || rawImg.includes("default.jpg")) return;
      const key = typeof canonicalImgKey === "function" ? (canonicalImgKey(rawImg) || rawImg) : rawImg;
      if (avatarsSeen.has(key)) return;
      avatarsSeen.add(key);
      avatars.push({
        ...c,
        image: rawImg,
        rarity: cat?.rarity || c.rarity || "N",
        favorites: Number(cat?.favorites || c.favorites || 0)
      });
    });
    avatars.sort((a, b) => ((RANK_POWER[b.rarity] || 1) - (RANK_POWER[a.rarity] || 1)) || (b.favorites - a.favorites));
    return avatars;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__monarchGetOwnedProfileAvatars = getOwnedProfileAvatars;
  }

  function openProfileModal() {
    ensureStateIntegrity();
    document.getElementById("profileModal")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "profileModal";
    overlay.className = "mpro-overlay";
    overlay.style.zIndex = "10045";
    document.body.appendChild(overlay);

    const draw = () => {
      const rk = getRankByTrophies(state.trophies);
      const titles = ["", ...(state.unlockedTitles || [])];
      const avatars = getOwnedProfileAvatars();
      const curKey = state.avatar && typeof canonicalImgKey === "function" ? (canonicalImgKey(state.avatar) || state.avatar) : state.avatar;
      const matchedOwned = avatars.find((a) => {
        const ak = typeof canonicalImgKey === "function" ? (canonicalImgKey(a.image) || a.image) : a.image;
        return a.image === state.avatar || (curKey && ak === curKey);
      });
      const curAv = matchedOwned ? matchedOwned.image : (avatars[0]?.image || "");
      if (state.avatar !== curAv) {
        state.avatar = curAv;
        flushSaveNow();
        updateHud();
      }
      const curTitleText = state.title ? localizeTitle(state.title) : t("profile_no_title");

      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:410px;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${t("profile_title")}</h3>
            <button type="button" class="mpro-close" id="btnCloseProfileModal">✕</button>
          </div>
          <div class="mpro-scroll">
            <div class="mpro-card" style="display:flex;align-items:center;gap:12px;border-color:rgba(245,158,11,0.38);">
              ${curAv
                ? `<img src="${resolveImgForOffline(curAv)}" data-orig-src="${upgradeImageUrl(curAv)}" alt="" style="width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:top center;border:2.5px solid #f59e0b;flex-shrink:0;" />`
                : `<div class="hud-avatar-fallback" style="width:62px;height:62px;font-size:1.5rem;">👤</div>`}
              <div style="min-width:0;flex:1;">
                <div style="font-weight:900;font-size:1rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${state.name}</div>
                <div style="font-size:0.78rem;color:#fbbf24;margin-top:2px;">${rk.icon} ${t("rank_" + rk.id)} • 🏆 <span class="ltr-num">${fmtCompact(state.trophies)}</span></div>
                <div style="font-size:0.76rem;color:#94a3b8;margin-top:2px;">🏷️ ${curTitleText}</div>
              </div>
            </div>

            <div class="mpro-card">
              <div style="font-weight:800;font-size:0.84rem;color:#fbbf24;margin-bottom:6px;">${t("profile_name_lbl")}</div>
              <div style="display:flex;gap:8px;align-items:center;">
                <input type="text" id="profNameInput" maxlength="24" value="${String(state.name || "").replace(/"/g, "&quot;")}" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.86rem;" />
                <button type="button" id="btnSaveProfName" class="mpro-btn">${t("btn_save")}</button>
              </div>
            </div>

            <div class="mpro-card">
              <div style="font-weight:800;font-size:0.84rem;color:#fbbf24;margin-bottom:6px;">${t("profile_title_lbl")}</div>
              <select id="selProfileTitle" class="inv-sort-select" style="width:100%;">
                ${titles.map((tl) => `<option value="${tl}" ${state.title === tl ? "selected" : ""}>${tl ? localizeTitle(tl) : t("profile_no_title")}</option>`).join("")}
              </select>
            </div>

            <div class="mpro-card">
              <div style="font-weight:800;font-size:0.84rem;color:#fbbf24;margin-bottom:8px;">${t("profile_avatar_lbl")} (<span class="ltr-num">${avatars.length}</span>)</div>
              ${
                avatars.length
                  ? `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-height:220px;overflow-y:auto;padding:2px;">
                      ${avatars.slice(0, 60).map((c) => `
                        <button type="button" data-pick-av="${c.image}" title="${String(c.name || "").replace(/"/g, "&quot;")}" style="padding:0;border-radius:50%;overflow:hidden;width:54px;height:54px;margin:auto;cursor:pointer;background:#0f172a;border:2.5px solid ${curAv === c.image ? "#fbbf24" : "#334155"};">
                          <img src="${resolveImgForOffline(c.image)}" data-orig-src="${upgradeImageUrl(c.image)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:top center;display:block;" />
                        </button>
                      `).join("")}
                    </div>`
                  : `<p class="muted-text" style="margin:0;font-size:0.78rem;">${t("msg_no_cards")}</p>`
              }
            </div>
          </div>
        </div>
      `;

      overlay.querySelector("#btnCloseProfileModal").onclick = () => overlay.remove();
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

      overlay.querySelector("#btnSaveProfName").onclick = () => {
        const val = overlay.querySelector("#profNameInput")?.value.trim() || "";
        if (val.length >= 2) {
          state.name = val;
          flushSaveNow();
          updateHud();
          syncPlayerToCloud();
          showToast(t("msg_saved"));
          draw();
        }
      };

      overlay.querySelector("#selProfileTitle").onchange = (e) => {
        state.title = e.target.value;
        flushSaveNow();
        updateHud();
        syncPlayerToCloud();
        showToast(t("msg_saved"));
        draw();
      };

      overlay.querySelectorAll("[data-pick-av]").forEach((btn) => {
        btn.onclick = () => {
          state.avatar = btn.dataset.pickAv;
          flushSaveNow();
          updateHud();
          syncPlayerToCloud();
          showToast(`🖼️ ${t("msg_saved")}`);
          draw();
        };
      });
    };

    draw();
  }

  function showQuickOnboardingIfFirstTime() {
    ensureStateIntegrity();
    if (state.tutorialDone) return;
    document.getElementById("monarchTutModal")?.remove();

    const slides = [
      { icon: "👑", title: t("tut_1_t"), desc: t("tut_1_d") },
      { icon: "⚔️", title: t("tut_2_t"), desc: t("tut_2_d") },
      { icon: "🎁", title: t("tut_3_t"), desc: t("tut_3_d") }
    ];
    let step = 0;

    const overlay = document.createElement("div");
    overlay.id = "monarchTutModal";
    overlay.className = "mpro-overlay";
    document.body.appendChild(overlay);

    const draw = () => {
      const s = slides[step];
      const isLast = step === slides.length - 1;
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:340px;text-align:center;border-color:#fbbf24;">
          <div style="font-size:2.6rem;margin-bottom:8px;">${s.icon}</div>
          <h3 style="margin:0 0 8px;color:#fbbf24;font-size:1.05rem;">${s.title}</h3>
          <p style="margin:0 0 14px;color:#cbd5e1;font-size:0.84rem;line-height:1.5;">${s.desc}</p>
          <div style="display:flex;justify-content:center;gap:6px;margin-bottom:14px;">
            ${slides.map((_, i) => `<span style="width:8px;height:8px;border-radius:50%;background:${i === step ? "#fbbf24" : "#334155"};"></span>`).join("")}
          </div>
          <button type="button" id="btnTutNext" class="primary-btn" style="width:100%;">
            ${isLast ? t("tut_done") : t("tut_next")}
          </button>
        </div>
      `;
      overlay.querySelector("#btnTutNext").onclick = () => {
        playSfx("click");
        if (isLast) {
          state.tutorialDone = true;
          saveState();
          overlay.remove();
        } else {
          step++;
          draw();
        }
      };
    };

    draw();
  }

  /* =========================================================
     16. التنقل، ربط جميع الأحداث، والتشغيل النهائي
  ========================================================= */
  function switchMainTab(tabId) {
    stopPopTimer();
    stopShadowTimer();
    document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.getElementById(tabId)?.classList.add("active");
    document.querySelector(`.nav-btn[data-tab="${tabId}"]`)?.classList.add("active");

    if (tabId === "viewCards") renderInventory(false);
    if (tabId === "viewCodex") renderCodex();
    if (tabId === "viewShop") renderShop();
    if (tabId === "viewOnline") populateMyStakeCardsRow();
    if (tabId === "viewArena") {
      if (document.getElementById("soloPopPane")?.classList.contains("active")) renderPopularityGame();
      if (document.getElementById("soloShadowPane")?.classList.contains("active")) loadNextShadowQuestion();
    }
  }

  function switchOnlineSubTab(paneKey) {
    if (typeof window._monarchEnsureOnlineChatUi === "function") {
      window._monarchEnsureOnlineChatUi();
    }
    document.querySelectorAll("#viewOnline .sub-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.online === paneKey);
    });
    document.querySelectorAll(".online-pane").forEach((p) => p.classList.remove("active"));
    const map = { lobby: "onlineLobbyPane", challenges: "onlineChallengesPane", leaders: "onlineLeadersPane", chat: "onlineChatPane" };
    document.getElementById(map[paneKey])?.classList.add("active");
    if (paneKey === "chat" && typeof window._monarchRenderOnlineChatPane === "function") {
      window._monarchRenderOnlineChatPane();
    }
  }

  function initStartScreenBackground() {
    const bg = document.getElementById("startBgCards");
    if (!bg) return;
    const topChars = Array.from(characterCatalog.values()).slice(0, 9);
    if (topChars.length) bg.innerHTML = topChars.map((c) => `<img src="${resolveImgForOffline(c.image)}" data-orig-src="${upgradeImageUrl(c.image)}" alt="" decoding="async" />`).join("");
  }

  function bindAllEvents() {
    document.getElementById("btnStartGame")?.addEventListener("click", () => {
      document.getElementById("startScreen")?.classList.add("hidden");
      document.getElementById("appShell")?.classList.remove("hidden");
      updateBgmPlayback();
      syncPlayerToCloud();
      ensureRichCatalog();
      requestPhoneNotificationPermission(true);
      resumePendingOutgoingChallenge(db);
      setTimeout(showQuickOnboardingIfFirstTime, 450);
    });

    document.querySelectorAll(".lang-chip").forEach((c) => {
      c.addEventListener("click", () => applyLanguage(c.dataset.lang));
    });
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.addEventListener("click", () => switchMainTab(b.dataset.tab));
    });

    document.querySelectorAll("#viewArena .sub-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopPopTimer();
        stopShadowTimer();
        document.querySelectorAll("#viewArena .sub-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".solo-pane").forEach((p) => p.classList.remove("active"));
        const map = {
          shuffle: "soloShufflePane",
          trivia: "soloTriviaPane",
          pop: "soloPopPane",
          shadow: "soloShadowPane"
        };
        document.getElementById(map[btn.dataset.solo])?.classList.add("active");
        if (btn.dataset.solo === "trivia") loadNextTriviaQuestion();
        if (btn.dataset.solo === "pop") { popBetState.phase = "bet"; renderPopularityGame(); }
        if (btn.dataset.solo === "shadow") loadNextShadowQuestion();
      });
    });

    document.querySelectorAll(".diff-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".diff-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        soloDiff = btn.dataset.diff;
      });
    });
    document.getElementById("btnStartSoloShuffle")?.addEventListener("click", startSoloShuffleDuel);

    document.querySelectorAll(".trivia-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".trivia-mode-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        triviaMode = btn.dataset.tmode;
        loadNextTriviaQuestion();
      });
    });
    document.getElementById("btnTrivia5050")?.addEventListener("click", useTriviaHint);
    document.getElementById("btnTriviaSkip")?.addEventListener("click", loadNextTriviaQuestion);

    document.querySelectorAll("#viewOnline .sub-tab").forEach((b) => {
      b.addEventListener("click", () => switchOnlineSubTab(b.dataset.online));
    });
    document.querySelectorAll("#duelModeCards .duel-mode-card").forEach((cardBtn) => {
      cardBtn.addEventListener("click", () => {
        document.querySelectorAll("#duelModeCards .duel-mode-card").forEach((c) => c.classList.remove("active"));
        cardBtn.classList.add("active");
        selectedDuelMode = cardBtn.dataset.mode;
        playSfx("click");
        document.getElementById("myStakeCardPicker")?.classList.toggle("hidden", selectedDuelMode !== "stake_card");
        document.getElementById("safeGoldStakeBox")?.classList.toggle("hidden", selectedDuelMode !== "safe");
        document.getElementById("gemsStakeBox")?.classList.toggle("hidden", selectedDuelMode !== "stake_gems");
        if (selectedDuelMode === "stake_card") populateMyStakeCardsRow();
      });
    });

    document.getElementById("btnCreateRoom")?.addEventListener("click", createOnlineRoom);
    document.getElementById("btnJoinRoom")?.addEventListener("click", () => joinOnlineRoom());
    document.getElementById("btnLeaveRoom")?.addEventListener("click", () => leaveCurrentRoom(true));
    document.getElementById("btnConfirmConsent")?.addEventListener("click", () => {
      if (db && currentRoomCode && currentRole) {
        db.ref(`duels/${currentRoomCode}/${currentRole}/consent`).set(true);
        showToast("✅");
      }
    });
    document.getElementById("btnDeclineConsent")?.addEventListener("click", () => leaveCurrentRoom(true));

    document.getElementById("invSearch")?.addEventListener("input", (e) => {
      invSearchQuery = e.target.value;
      renderInventory(true);
    });
    document.querySelectorAll("#invRarityFilters .r-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#invRarityFilters .r-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        invFilterRarity = chip.dataset.r;
        renderInventory(true);
      });
    });
    document.getElementById("btnLoadMoreInv")?.addEventListener("click", () => {
      invRenderLimit += 30;
      renderInventory(false);
    });

    let codexSearchTimer = null;
    document.getElementById("codexSearch")?.addEventListener("input", (e) => {
      codexSearch = e.target.value;
      codexRenderLimit = 48;
      renderCodex();
      clearTimeout(codexSearchTimer);
      if (codexSearch.trim().length >= 2 && navigator.onLine) {
        codexSearchTimer = setTimeout(async () => {
          await fetchAniListPage(1, codexSearch.trim());
          renderCodex();
        }, 500);
      }
    });
    document.querySelectorAll("#codexRarityFilters .r-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#codexRarityFilters .r-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        codexFilter = chip.dataset.cr;
        codexRenderLimit = 48;
        renderCodex();
      });
    });

    document.getElementById("btnCloseSummon")?.addEventListener("click", () => {
      document.getElementById("summonModal")?.classList.add("hidden");
    });
    document.getElementById("btnCloseCardModal")?.addEventListener("click", () => {
      document.getElementById("cardModal")?.classList.add("hidden");
    });

    const openSettings = () => {
      updateHud();
      cleanSettingsModalSections();
      document.getElementById("settingsModal")?.classList.remove("hidden");
    };
    document.getElementById("btnSettings")?.addEventListener("click", openSettings);
    document.getElementById("btnProfileHud")?.addEventListener("click", openProfileModal);
    document.getElementById("btnCloseSettings")?.addEventListener("click", () => {
      document.getElementById("settingsModal")?.classList.add("hidden");
    });

    document.getElementById("btnSavePlayerName")?.addEventListener("click", () => {
      const val = document.getElementById("inputPlayerName")?.value.trim() || "";
      if (val.length >= 2) {
        state.name = val;
        flushSaveNow();
        updateHud();
        showToast(t("msg_saved"));
      }
    });

    document.getElementById("btnAudioToggle")?.addEventListener("click", () => {
      state.bgmEnabled = !state.bgmEnabled;
      const chk = document.getElementById("chkBgm");
      if (chk) chk.checked = state.bgmEnabled;
      saveState();
      updateBgmPlayback();
    });
    document.getElementById("chkBgm")?.addEventListener("change", (e) => {
      state.bgmEnabled = e.target.checked;
      saveState();
      updateBgmPlayback();
    });
    document.getElementById("chkSfx")?.addEventListener("change", (e) => {
      state.sfxEnabled = e.target.checked;
      saveState();
    });

    window.addEventListener("online", () => {
      updateHud();
      if (document.getElementById("shopPacksGrid") && typeof renderShop === "function") renderShop();
      ensureRichCatalog();
      bindIncomingChallengesListener(db);
      if (db && state?.uid) {
        db.ref(`challenges/${state.uid}`).once("value").then((s) => {
          if (s.exists()) processIncomingChallengesList(s.val());
        }).catch(() => {});
      }
      resumePendingOutgoingChallenge(db);
      warmOfflineImageCache();
    });
    window.addEventListener("offline", () => {
      updateHud();
      if (document.getElementById("shopPacksGrid") && typeof renderShop === "function") renderShop();
    });
  }

  /* =========================================================
     17. التشغيل الأولي + التوسيع التلقائي الهادئ للكتالوج
  ========================================================= */
  loadCaches();
  injectShadowModeUi();
  injectQuickMatchUi();
  injectRoyalHubFab();
  initStartScreenBackground();
  applyLanguage(state.lang);
  bindAllEvents();
  initFirebaseListeners();
  ensureRichCatalog();
  setTimeout(() => resumePendingOutgoingChallenge(db), 1200);

  // توسيع هادئ فقط عند نقص الكتالوج الأساسي لتفادي الضغط على الهاتف
  setTimeout(() => { if (characterCatalog.size < 250) loadNextCatalogBatch(false); }, 6500);
  setInterval(() => { if (characterCatalog.size < 250 && !document.hidden) loadNextCatalogBatch(false); }, 45000);
  /* === نظام الحسابات والحفظ السحابي التلقائي (Firebase Auth) === */
(function initCloudAccountSystem() {
  let currentUser = null;
  let lastUploadedJson = "";
  let isBusy = false;

  function getAuth() {
    if (typeof firebase !== "undefined" && typeof firebase.auth === "function") {
      return firebase.auth();
    }
    return null;
  }

  function getDb() {
    if (typeof firebase !== "undefined" && typeof firebase.database === "function") {
      return firebase.database();
    }
    if (typeof db !== "undefined" && db && typeof db.ref === "function") {
      return db;
    }
    return null;
  }

  function cleanStateForCloud() {
    return JSON.parse(JSON.stringify(state || {}));
  }

  function saveLocally() {
    if (typeof flushSaveNow === "function") flushSaveNow();
    else if (typeof saveState === "function") saveState();
  }

  const CAL = {
    ar: {
      errInUse: "❌ هذا البريد مسجّل مسبقاً، جرّب تسجيل الدخول.",
      errEmail: "❌ صيغة البريد الإلكتروني غير صحيحة.",
      errWeak: "❌ كلمة المرور ضعيفة (6 أحرف على الأقل).",
      errCreds: "❌ البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      errNet: "⚠️ لا يوجد اتصال بالإنترنت حالياً.",
      errGeneric: "❌ حدث خطأ، تأكد من البيانات والاتصال بالإنترنت.",
      protectedTitle: "☁️ الحساب محمي ومحفوظ سحابياً",
      syncNow: "حفظ الآن",
      logout: "تسجيل الخروج",
      savingServer: "⏳ جارٍ الحفظ على السيرفر...",
      savedOk: "✅ تم حفظ تقدمك وبطاقاتك بنجاح.",
      savedFail: "❌ تعذر الحفظ، تحقق من الإنترنت.",
      loggingOut: "⏳ جارٍ الحفظ والخروج...",
      loggedOutToast: "تم تسجيل الخروج بنجاح",
      saveTitle: "☁️ حفظ الحساب سحابياً",
      saveDesc: "اربط حسابك لحماية بطاقاتك وجواهرك واسترجاعها من أي هاتف.",
      emailPh: "البريد الإلكتروني",
      passPh: "كلمة المرور (6 أحرف على الأقل)",
      loginBtn: "تسجيل الدخول",
      regBtn: "إنشاء حساب",
      authUnavail: "⚠️ تعذر الاتصال بخدمة الحسابات.",
      badRegInput: "⚠️ أدخل بريداً صحيحاً وكلمة مرور من 6 أحرف على الأقل.",
      creatingAcc: "⏳ جارٍ إنشاء الحساب وحفظ بطاقاتك...",
      regOkStatus: "✅ تم إنشاء الحساب وحفظ تقدمك بنجاح!",
      regOkToast: "✅ تم ربط حسابك السحابي بنجاح",
      badLoginInput: "⚠️ أدخل البريد الإلكتروني وكلمة المرور.",
      loggingIn: "⏳ جارٍ تسجيل الدخول واسترجاع بياناتك...",
      restoredReload: "✅ تم استرجاع حسابك! جارٍ تحديث اللعبة...",
      loginSaved: "✅ تم الدخول وحفظ تقدمك الحالي على السيرفر."
    },
    en: {
      errInUse: "❌ This email is already registered, try signing in.",
      errEmail: "❌ Invalid email address format.",
      errWeak: "❌ Password is too weak (at least 6 characters).",
      errCreds: "❌ Incorrect email or password.",
      errNet: "⚠️ No internet connection right now.",
      errGeneric: "❌ An error occurred. Check your info and connection.",
      protectedTitle: "☁️ Account Protected & Cloud Saved",
      syncNow: "Save Now",
      logout: "Sign Out",
      savingServer: "⏳ Saving to server...",
      savedOk: "✅ Your progress and cards have been saved.",
      savedFail: "❌ Could not save. Check your connection.",
      loggingOut: "⏳ Saving and signing out...",
      loggedOutToast: "Signed out successfully",
      saveTitle: "☁️ Cloud Account Save",
      saveDesc: "Link your account to protect your cards & gems and restore them on any device.",
      emailPh: "Email Address",
      passPh: "Password (min 6 characters)",
      loginBtn: "Sign In",
      regBtn: "Create Account",
      authUnavail: "⚠️ Could not reach account service.",
      badRegInput: "⚠️ Enter a valid email and a password of at least 6 characters.",
      creatingAcc: "⏳ Creating account & saving your cards...",
      regOkStatus: "✅ Account created & progress saved!",
      regOkToast: "✅ Cloud account linked successfully",
      badLoginInput: "⚠️ Enter your email and password.",
      loggingIn: "⏳ Signing in & restoring your data...",
      restoredReload: "✅ Account restored! Reloading game...",
      loginSaved: "✅ Signed in & saved your current progress."
    },
    fr: {
      errInUse: "❌ Cet e-mail est déjà enregistré, essayez de vous connecter.",
      errEmail: "❌ Format d'e-mail invalide.",
      errWeak: "❌ Mot de passe trop faible (6 caractères min).",
      errCreds: "❌ E-mail ou mot de passe incorrect.",
      errNet: "⚠️ Aucune connexion Internet.",
      errGeneric: "❌ Une erreur est survenue. Vérifiez vos informations.",
      protectedTitle: "☁️ Compte protégé et sauvegardé",
      syncNow: "Sauvegarder",
      logout: "Déconnexion",
      savingServer: "⏳ Sauvegarde sur le serveur...",
      savedOk: "✅ Progression et cartes sauvegardées.",
      savedFail: "❌ Échec de sauvegarde. Vérifiez votre connexion.",
      loggingOut: "⏳ Sauvegarde et déconnexion...",
      loggedOutToast: "Déconnecté avec succès",
      saveTitle: "☁️ Sauvegarde Cloud du compte",
      saveDesc: "Liez votre compte pour protéger vos cartes et gemmes sur tout appareil.",
      emailPh: "Adresse e-mail",
      passPh: "Mot de passe (6 car. min)",
      loginBtn: "Connexion",
      regBtn: "Créer un compte",
      authUnavail: "⚠️ Service de compte indisponible.",
      badRegInput: "⚠️ Entrez un e-mail valide et un mot de passe de 6 caractères min.",
      creatingAcc: "⏳ Création du compte et sauvegarde...",
      regOkStatus: "✅ Compte créé et progression sauvegardée !",
      regOkToast: "✅ Compte cloud lié avec succès",
      badLoginInput: "⚠️ Entrez votre e-mail et mot de passe.",
      loggingIn: "⏳ Connexion et restauration...",
      restoredReload: "✅ Compte restauré ! Rechargement...",
      loginSaved: "✅ Connecté et progression actuelle sauvegardée."
    },
    ja: {
      errInUse: "❌ このメールは既に登録済みです。ログインしてください。",
      errEmail: "❌ メールアドレスの形式が正しくありません。",
      errWeak: "❌ パスワードが短すぎます（6文字以上）。",
      errCreds: "❌ メールアドレスまたはパスワードが正しくありません。",
      errNet: "⚠️ インターネット接続がありません。",
      errGeneric: "❌ エラーが発生しました。入力内容と通信状況を確認してください。",
      protectedTitle: "☁️ アカウント保護・クラウド保存済み",
      syncNow: "今すぐ保存",
      logout: "ログアウト",
      savingServer: "⏳ サーバーに保存中...",
      savedOk: "✅ 進行状況とカードを保存しました。",
      savedFail: "❌ 保存できませんでした。接続を確認してください。",
      loggingOut: "⏳ 保存してログアウト中...",
      loggedOutToast: "ログアウトしました",
      saveTitle: "☁️ クラウドアカウント保存",
      saveDesc: "アカウントを連携してカードやジェムを保護し、別端末でも復元できます。",
      emailPh: "メールアドレス",
      passPh: "パスワード（6文字以上）",
      loginBtn: "ログイン",
      regBtn: "アカウント作成",
      authUnavail: "⚠️ アカウントサービスに接続できません。",
      badRegInput: "⚠️ 正しいメールアドレスと6文字以上のパスワードを入力してください。",
      creatingAcc: "⏳ アカウント作成とデータ保存中...",
      regOkStatus: "✅ アカウントを作成し、データを保存しました！",
      regOkToast: "✅ クラウドアカウントを連携しました",
      badLoginInput: "⚠️ メールアドレスとパスワードを入力してください。",
      loggingIn: "⏳ ログインしてデータを復元中...",
      restoredReload: "✅ アカウントを復元しました！再読み込み中...",
      loginSaved: "✅ ログインして現在の進行状況を保存しました。"
    }
  };
  function cal(k) {
    const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
    return (CAL[lang] && CAL[lang][k]) || CAL.en[k] || k;
  }

  function translateAuthError(err) {
    const code = (err && err.code) ? err.code : "";
    if (code.includes("email-already-in-use")) return cal("errInUse");
    if (code.includes("invalid-email")) return cal("errEmail");
    if (code.includes("weak-password")) return cal("errWeak");
    if (code.includes("wrong-password") || code.includes("user-not-found") || code.includes("invalid-credential")) {
      return cal("errCreds");
    }
    if (code.includes("network-request-failed")) return cal("errNet");
    return cal("errGeneric");
  }

  async function uploadProgress(force) {
    if (!currentUser || !navigator.onLine) return false;
    const database = getDb();
    if (!database) return false;

    const snapshotObj = cleanStateForCloud();
    const json = JSON.stringify(snapshotObj);
    if (!force && json === lastUploadedJson) return true;

    try {
      await database.ref("users/" + currentUser.uid).update({
        saveData: snapshotObj,
        email: currentUser.email || "",
        lastSeen: Date.now()
      });
      lastUploadedJson = json;
      return true;
    } catch (e) {
      return false;
    }
  }

  async function pullCloudProgress(uid) {
    const database = getDb();
    if (!database) return null;
    const snap = await database.ref("users/" + uid + "/saveData").once("value");
    return snap.exists() ? snap.val() : null;
  }

  function setStatus(msg, color) {
    const el = document.getElementById("cloudAuthStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.style.color = color || "#94a3b8";
  }

  function renderAuthBox() {
    const box = document.getElementById("cloudAuthBox");
    if (!box) return;

    const btnBase = "flex:1;padding:9px 10px;border-radius:8px;font-weight:700;font-size:0.82rem;color:#fff;cursor:pointer;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.22);";

    if (currentUser) {
      box.innerHTML = `
        <div style="font-weight:800;font-size:0.88rem;color:#4ade80;margin-bottom:6px;">${cal("protectedTitle")}</div>
        <div style="font-size:0.78rem;color:#cbd5e1;margin-bottom:10px;word-break:break-all;">📧 ${currentUser.email}</div>
        <div style="display:flex;gap:8px;">
          <button id="btnCloudSyncNow" type="button" style="${btnBase}">${cal("syncNow")}</button>
          <button id="btnCloudLogout" type="button" style="${btnBase}background:rgba(239,68,68,0.25);border-color:rgba(239,68,68,0.55);">${cal("logout")}</button>
        </div>
        <div id="cloudAuthStatus" style="margin-top:6px;font-size:0.76rem;min-height:16px;"></div>
      `;

      box.querySelector("#btnCloudSyncNow").addEventListener("click", async () => {
        setStatus(cal("savingServer"), "#94a3b8");
        const ok = await uploadProgress(true);
        setStatus(ok ? cal("savedOk") : cal("savedFail"), ok ? "#4ade80" : "#f87171");
      });

      box.querySelector("#btnCloudLogout").addEventListener("click", async () => {
        const auth = getAuth();
        if (!auth) return;
        setStatus(cal("loggingOut"), "#94a3b8");
        await uploadProgress(true);
        localStorage.removeItem("monarch_auth_uid");
        await auth.signOut();
        currentUser = null;
        lastUploadedJson = "";
        renderAuthBox();
        if (typeof showToast === "function") showToast(cal("loggedOutToast"));
      });
      return;
    }

    const prevEmail = box.querySelector("#cloudEmailInput")?.value || "";
    const prevPass = box.querySelector("#cloudPassInput")?.value || "";

    box.innerHTML = `
      <div style="font-weight:800;font-size:0.88rem;color:#38bdf8;margin-bottom:4px;">${cal("saveTitle")}</div>
      <div style="font-size:0.75rem;color:#94a3b8;margin-bottom:8px;">${cal("saveDesc")}</div>
      <input id="cloudEmailInput" type="email" placeholder="${cal("emailPh")}" autocomplete="email"
        style="width:100%;box-sizing:border-box;padding:8px 10px;margin-bottom:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.85);color:#fff;font-size:0.84rem;" />
      <input id="cloudPassInput" type="password" placeholder="${cal("passPh")}" autocomplete="current-password"
        style="width:100%;box-sizing:border-box;padding:8px 10px;margin-bottom:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.85);color:#fff;font-size:0.84rem;" />
      <div style="display:flex;gap:8px;">
        <button id="btnCloudLogin" type="button" style="${btnBase}background:rgba(148,163,184,0.22);border-color:rgba(148,163,184,0.45);">${cal("loginBtn")}</button>
        <button id="btnCloudRegister" type="button" style="${btnBase}">${cal("regBtn")}</button>
      </div>
      <div id="cloudAuthStatus" style="margin-top:6px;font-size:0.76rem;min-height:16px;"></div>
    `;

    const emailEl = box.querySelector("#cloudEmailInput");
    const passEl = box.querySelector("#cloudPassInput");
    if (prevEmail) emailEl.value = prevEmail;
    if (prevPass) passEl.value = prevPass;

    box.querySelector("#btnCloudRegister").addEventListener("click", async () => {
      if (isBusy) return;
      const auth = getAuth();
      if (!auth || typeof auth.createUserWithEmailAndPassword !== "function") {
        setStatus(cal("authUnavail"), "#fbbf24");
        return;
      }
      const email = emailEl.value.trim();
      const pass = passEl.value;
      if (!email || pass.length < 6) {
        setStatus(cal("badRegInput"), "#fbbf24");
        return;
      }

      isBusy = true;
      setStatus(cal("creatingAcc"), "#94a3b8");
      try {
        const cred = await auth.createUserWithEmailAndPassword(email, pass);
        currentUser = cred.user;
        localStorage.setItem("monarch_auth_uid", currentUser.uid);
        await uploadProgress(true);
        renderAuthBox();
        setStatus(cal("regOkStatus"), "#4ade80");
        if (typeof showToast === "function") showToast(cal("regOkToast"));
      } catch (err) {
        setStatus(translateAuthError(err), "#f87171");
      } finally {
        isBusy = false;
      }
    });

    box.querySelector("#btnCloudLogin").addEventListener("click", async () => {
      if (isBusy) return;
      const auth = getAuth();
      if (!auth || typeof auth.signInWithEmailAndPassword !== "function") {
        setStatus(cal("authUnavail"), "#fbbf24");
        return;
      }
      const email = emailEl.value.trim();
      const pass = passEl.value;
      if (!email || !pass) {
        setStatus(cal("badLoginInput"), "#fbbf24");
        return;
      }

      isBusy = true;
      setStatus(cal("loggingIn"), "#94a3b8");
      try {
        const cred = await auth.signInWithEmailAndPassword(email, pass);
        currentUser = cred.user;
        localStorage.setItem("monarch_auth_uid", currentUser.uid);

        const cloudData = await pullCloudProgress(currentUser.uid);
        if (cloudData && typeof cloudData === "object") {
          Object.assign(state, cloudData);
          saveLocally();
          lastUploadedJson = JSON.stringify(cleanStateForCloud());
          setStatus(cal("restoredReload"), "#4ade80");
          setTimeout(() => location.reload(), 900);
        } else {
          await uploadProgress(true);
          renderAuthBox();
          setStatus(cal("loginSaved"), "#4ade80");
        }
      } catch (err) {
        setStatus(translateAuthError(err), "#f87171");
      } finally {
        isBusy = false;
      }
    });
  }

  window._monarchRefreshAuthUi = renderAuthBox;

  function injectAuthBox() {
    if (document.getElementById("cloudAuthBox")) return;
    const infoBox = document.querySelector("#settingsModal .info-box, .info-box");
    const targetParent = infoBox ? infoBox.parentElement : document.querySelector("#settingsModal .modal-body, #settingsModal .modal-content");
    if (!targetParent) return;

    const box = document.createElement("div");
    box.id = "cloudAuthBox";
    box.style.cssText =
      "margin-top:12px;padding:12px;border-radius:12px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.3);";

    if (infoBox) targetParent.insertBefore(box, infoBox);
    else targetParent.appendChild(box);

    renderAuthBox();
  }

  const auth = getAuth();
  if (auth && typeof auth.onAuthStateChanged === "function") {
    auth.onAuthStateChanged(async (user) => {
      currentUser = user || null;
      injectAuthBox();
      renderAuthBox();
      if (typeof bindIncomingChallengesListener === "function") bindIncomingChallengesListener();

      if (currentUser && !isBusy) {
        const savedUid = localStorage.getItem("monarch_auth_uid");
        if (savedUid !== currentUser.uid) {
          const cloudData = await pullCloudProgress(currentUser.uid);
          localStorage.setItem("monarch_auth_uid", currentUser.uid);
          if (cloudData && typeof cloudData === "object") {
            Object.assign(state, cloudData);
            saveLocally();
            lastUploadedJson = JSON.stringify(cleanStateForCloud());
            location.reload();
            return;
          }
        }
        uploadProgress(false);
      }
    });
  }

  setInterval(() => {
    if (currentUser && !isBusy) uploadProgress(false);
  }, 60000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && currentUser) {
      uploadProgress(false);
    }
  });

  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest && e.target.closest("#btnSettings")) {
      setTimeout(injectAuthBox, 80);
    }
  });
  setTimeout(injectAuthBox, 900);
})();

  /* === تنظيف ومزامنة سريعة لمرة واحدة لرتب الكتالوج وبطاقات المخزون === */
(function syncStrictCombatRaritiesOnce() {
  if (typeof STRICT_LEGENDS_MAP !== "undefined") {
    const thorfinnRule = STRICT_LEGENDS_MAP.get("thorfinn");
    if (thorfinnRule && !STRICT_LEGENDS_MAP.has("thorfinn karlsefni")) {
      STRICT_LEGENDS_MAP.set("thorfinn karlsefni", thorfinnRule);
    }
  }

  setTimeout(() => {
    const catByName = new Map();
    if (typeof characterCatalog !== "undefined" && characterCatalog && typeof characterCatalog.forEach === "function") {
      characterCatalog.forEach((c) => {
        if (!c) return;
        c.rarity = classifyStrictRarity(c);
        if (c.name) catByName.set(String(c.name).trim().toLowerCase(), c);
      });
    }

    if (typeof state !== "undefined" && Array.isArray(state.inventory)) {
      let changed = false;
      for (let i = 0; i < state.inventory.length; i++) {
        const item = state.inventory[i];
        if (!item || typeof item !== "object") continue;

        const normName = String(item.name || "").trim().toLowerCase();
        const cat = (typeof characterCatalog !== "undefined" && characterCatalog.get(item.charId || item.id)) || catByName.get(normName);

        const strictR = classifyStrictRarity({
          name: (cat && cat.name) || item.name,
          anime: (cat && cat.anime) || item.anime || "",
          bioEn: (cat && cat.bioEn) || item.bioEn || "",
          favorites: Number((cat && cat.favorites) || item.favorites || 0),
          genres: (cat && cat.genres) || []
        });

        if (item.rarity !== strictR) {
          item.rarity = strictR;
          changed = true;
        }

        if (typeof LIMITED_CAPS !== "undefined" && LIMITED_CAPS[strictR]) {
          const cap = LIMITED_CAPS[strictR];
          if (item.maxCopies !== cap || !item.serial || item.serial > cap) {
            item.maxCopies = cap;
            item.serial = Math.min(Number(item.serial) || 1, cap);
            changed = true;
          }
        } else if (item.maxCopies != null || item.serial != null) {
          item.maxCopies = null;
          item.serial = null;
          changed = true;
        }
      }

      if (changed) {
        if (typeof flushSaveNow === "function") flushSaveNow();
        else if (typeof saveState === "function") saveState();
      }
    }

    if (typeof saveCaches === "function") saveCaches();
    if (typeof renderInventory === "function") renderInventory();
    if (typeof renderCodex === "function") renderCodex();
  }, 800);
})();
  /* === نظام أكواد الجواهر (Promo Codes) مربوط بـ Firebase === */
  (function initPromoCodeSystem() {
    let isRedeeming = false;

    const PL = {
      ar: {
        offline: "⚠️ لا يوجد اتصال بالإنترنت!",
        serverErr: "⚠️ تعذر الاتصال بالسيرفر!",
        invalidInput: "⚠️ أدخل كوداً صحيحاً أولاً!",
        notFound: "❌ هذا الكود غير صحيح أو غير موجود!",
        inactive: "❌ هذا الكود متوقف حالياً!",
        alreadyUsed: "⚠️ لقد استعملت هذا الكود من قبل في حسابك!",
        maxedOut: "❌ وصل هذا الكود للحد الأقصى من الاستعمال!",
        success: "🎉 تم تفعيل الكود بنجاح!",
        errorRetry: "⚠️ حدث خطأ أثناء تفعيل الكود، أعد المحاولة.",
        title: "🎟️ استبدال كود الجواهر",
        placeholder: "أدخل الكود (مثلاً: ANIME2026)",
        btn: "تفعيل"
      },
      en: {
        offline: "⚠️ No internet connection!",
        serverErr: "⚠️ Could not reach the server!",
        invalidInput: "⚠️ Enter a valid code first!",
        notFound: "❌ This code is invalid or does not exist!",
        inactive: "❌ This code is currently disabled!",
        alreadyUsed: "⚠️ You have already redeemed this code!",
        maxedOut: "❌ This code has reached its usage limit!",
        success: "🎉 Code redeemed successfully!",
        errorRetry: "⚠️ Error redeeming code. Please try again.",
        title: "🎟️ Redeem Gem Code",
        placeholder: "Enter code (e.g. ANIME2026)",
        btn: "Redeem"
      },
      fr: {
        offline: "⚠️ Aucune connexion Internet !",
        serverErr: "⚠️ Impossible de joindre le serveur !",
        invalidInput: "⚠️ Entrez d'abord un code valide !",
        notFound: "❌ Ce code est invalide ou introuvable !",
        inactive: "❌ Ce code est actuellement désactivé !",
        alreadyUsed: "⚠️ Vous avez déjà utilisé ce code !",
        maxedOut: "❌ Ce code a atteint sa limite d'utilisation !",
        success: "🎉 Code activé avec succès !",
        errorRetry: "⚠️ Erreur lors de l'activation, réessayez.",
        title: "🎟️ Activer un code de gemmes",
        placeholder: "Entrez le code (ex : ANIME2026)",
        btn: "Activer"
      },
      ja: {
        offline: "⚠️ インターネット接続がありません！",
        serverErr: "⚠️ サーバーに接続できません！",
        invalidInput: "⚠️ 先に正しいコードを入力してください！",
        notFound: "❌ このコードは無効または存在しません！",
        inactive: "❌ このコードは現在無効です！",
        alreadyUsed: "⚠️ このコードは既に使用済みです！",
        maxedOut: "❌ このコードは使用上限に達しました！",
        success: "🎉 コードを引き換えました！",
        errorRetry: "⚠️ 引き換えエラーが発生しました。再試行してください。",
        title: "🎟️ ジェムコード引き換え",
        placeholder: "コードを入力（例: ANIME2026）",
        btn: "引き換え"
      }
    };
    function pt(k) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      return (PL[lang] && PL[lang][k]) || PL.en[k] || k;
    }

    function getPromoDb() {
      if (typeof firebase !== "undefined" && typeof firebase.database === "function") {
        return firebase.database();
      }
      return typeof db !== "undefined" ? db : null;
    }

    function getClaimerId() {
      try {
        if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
          return firebase.auth().currentUser.uid;
        }
      } catch (_) {}
      return state.uid;
    }

    async function redeemPromoCode() {
      if (isRedeeming) return;
      if (!navigator.onLine) return showToast(pt("offline"));
      const database = getPromoDb();
      if (!database) return showToast(pt("serverErr"));

      const inp = document.getElementById("promoCodeInput");
      const btn = document.getElementById("btnRedeemPromo");
      const raw = (inp?.value || "").trim().toUpperCase();
      const code = raw.replace(/[^A-Z0-9_-]/g, "");

      if (!code || code.length < 3) {
        return showToast(pt("invalidInput"));
      }

      isRedeeming = true;
      if (btn) btn.disabled = true;

      try {
        const snap = await database.ref(`promoCodes/${code}`).once("value");
        if (!snap.exists()) {
          showToast(pt("notFound"));
          return;
        }

        const data = snap.val() || {};
        if (data.active === false) {
          showToast(pt("inactive"));
          return;
        }

        const claimerId = getClaimerId();
        const usedBy = data.usedBy || {};
        if (!state.redeemedCodes || typeof state.redeemedCodes !== "object") {
          state.redeemedCodes = {};
        }

        if (usedBy[claimerId] || usedBy[state.uid] || state.redeemedCodes[code]) {
          showToast(pt("alreadyUsed"));
          return;
        }

        const usedCount = Number(data.usedCount || 0);
        const maxUses = Number(data.maxUses || 1);
        if (usedCount >= maxUses) {
          showToast(pt("maxedOut"));
          return;
        }

        const rewardGems = Math.max(0, Number(data.gems || 0));
        const rewardGold = Math.max(0, Number(data.gold || 0));

        await database.ref(`promoCodes/${code}`).update({
          usedCount: usedCount + 1,
          [`usedBy/${claimerId}`]: Date.now(),
          [`usedBy/${state.uid}`]: Date.now()
        });

        state.gems = Number(state.gems || 0) + rewardGems;
        state.gold = Number(state.gold || 0) + rewardGold;
        state.redeemedCodes[code] = Date.now();
        if (typeof pushInboxLog === "function") {
          pushInboxLog(`🎟️ ${code}: +${rewardGems} 💎${rewardGold ? ` | +${rewardGold} 🪙` : ""}`);
        }

        flushSaveNow();
        updateHud();
        if (typeof playSfx === "function") playSfx("win");
        if (inp) inp.value = "";

        const msgParts = [];
        if (rewardGems > 0) msgParts.push(`+${rewardGems} 💎`);
        if (rewardGold > 0) msgParts.push(`+${rewardGold} 🪙`);
        showToast(`${pt("success")} (${msgParts.join(" | ")})`);
      } catch (err) {
        showToast(pt("errorRetry"));
      } finally {
        isRedeeming = false;
        if (btn) btn.disabled = false;
      }
    }

    function renderPromoBox() {
      const box = document.getElementById("promoCodeBox");
      if (!box) return;
      const prevVal = box.querySelector("#promoCodeInput")?.value || "";
      box.innerHTML = `
        <div style="font-weight:800;font-size:0.86rem;color:#fbbf24;margin-bottom:8px;">${pt("title")}</div>
        <div style="display:flex;gap:8px;">
          <input id="promoCodeInput" type="text" placeholder="${pt("placeholder")}"
            style="flex:1;min-width:0;padding:9px 10px;border-radius:10px;border:1px solid #334155;background:#020617;color:#fff;font-size:0.84rem;text-transform:uppercase;direction:ltr;" />
          <button id="btnRedeemPromo" type="button"
            style="padding:9px 14px;border:none;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:800;font-size:0.84rem;cursor:pointer;white-space:nowrap;">
            ${pt("btn")}
          </button>
        </div>
      `;
      const inp = box.querySelector("#promoCodeInput");
      if (inp && prevVal) inp.value = prevVal;
      box.querySelector("#btnRedeemPromo")?.addEventListener("click", redeemPromoCode);
    }

    window._monarchRefreshPromoUi = renderPromoBox;

    function injectPromoBox() {
      const grid = document.getElementById("shopPacksGrid");
      if (!grid || !grid.parentElement || document.getElementById("promoCodeBox")) return;

      const box = document.createElement("div");
      box.id = "promoCodeBox";
      box.style.cssText =
        "background:linear-gradient(145deg,#0f172a,#1e293b);border:1px solid rgba(251,191,36,0.45);border-radius:14px;padding:12px;margin:0 0 12px 0;";

      grid.parentElement.insertBefore(box, grid);
      renderPromoBox();
    }

    setTimeout(injectPromoBox, 500);
    document.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest('.nav-btn[data-tab="viewShop"]')) {
        setTimeout(injectPromoBox, 50);
      }
    });
  })();
  /* === الإصلاح 2: إنصاف الشخصيات المظلومة وتطبيع أسماء AniList === */
  (function upgradeFairCombatRankings() {
    function normLegendName(str) {
      return String(str || "")
        .trim()
        .toLowerCase()
        .replace(/ou/g, "o")
        .replace(/uu/g, "u")
        .replace(/[-'’.]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    const EXTRA_FAIR_RULES = [
      // ==================== SP (تصحيح أسماء AniList) ====================
      { names: ["roger gold", "gold roger", "gol d roger"], anime: /one piece/i, rarity: "SP" },
      { names: ["genryuusai yamamoto", "yamamoto genryuusai", "yamamoto"], anime: /bleach/i, rarity: "SP" },
      { names: ["d"], anime: /vampire hunter d/i, rarity: "SP" },

      // ==================== UR ====================
      { names: ["garp", "sengoku", "shiki"], anime: /one piece/i, rarity: "UR" },
      { names: ["gyoumei himejima", "gyomei himejima"], anime: /kimetsu|demon slayer/i, rarity: "UR" },
      { names: ["misogi kumagawa", "medaka kurokami"], anime: /medaka/i, rarity: "UR" },
      { names: ["cid kagenou", "shadow"], anime: /eminence|kage no jitsuryokusha/i, rarity: "UR" },
      { names: ["mash burnedead", "innocent zero"], anime: /mashle/i, rarity: "UR" },
      { names: ["momoshiki otsutsuki", "momoshiki ootsutsuki"], anime: /naruto|boruto/i, rarity: "UR" },
      { names: ["sephiroth"], anime: /final fantasy/i, rarity: "UR" },
      { names: ["ichibee hyousube", "ichibei hyousube"], anime: /bleach/i, rarity: "UR" },

      // ==================== SSR ====================
      { names: ["isshou", "issho", "fujitora", "aramaki", "ryokugyu", "bartholomew kuma", "kuma bartholomew", "kuma", "donquixote doflamingo", "doflamingo", "crocodile", "sir crocodile", "enel", "rob lucci", "koby", "coby"], anime: /one piece/i, rarity: "SSR" },
      { names: ["yuugi mutou", "yugi mutou", "yugi muto", "atem", "seto kaiba"], anime: /yu-gi-oh|yugioh/i, rarity: "SSR" },
      { names: ["mayuri kurotsuchi", "sajin komamura", "soifon", "nelliel tu odelschwanck", "tier harribel", "barragan louisenbairn", "lille barro", "gerard valkyrie", "askin nakk le vaar", "gremmy thoumeaux", "oetsu nimaiya", "senjumaru shutara"], anime: /bleach/i, rarity: "SSR" },
      { names: ["konan", "deidara", "sasori", "kakuzu", "hidan", "rock lee", "neji hyuuga", "shikamaru nara", "danzo shimura", "sakura haruno", "onoki"], anime: /naruto|boruto/i, rarity: "SSR" },
      { names: ["alluka zoldyck", "nanika", "knuckle bine", "phinks", "machi"], anime: /hunter/i, rarity: "SSR" },
      { names: ["teresa", "clare", "priscilla"], anime: /claymore/i, rarity: "SSR" },
      { names: ["mikoto suoh", "reisi munakata", "yashiro isana"], anime: /^k$|k:|k project/i, rarity: "SSR" },
      { names: ["rain ames", "orter madl", "lance crown", "dot barrett"], anime: /mashle/i, rarity: "SSR" },
      { names: ["rakurou hizutome", "sunraku"], anime: /shangri/i, rarity: "SSR" },
      { names: ["licht bach"], anime: /plunderer/i, rarity: "SSR" },
      { names: ["tifa lockhart", "cloud strife"], anime: /final fantasy/i, rarity: "SSR" },
      { names: ["tomodachi", "friend"], anime: /20th century/i, rarity: "SSR" },
      { names: ["alpha"], anime: /eminence|kage no jitsuryokusha/i, rarity: "SSR" }
    ];

    const NORM_MAP = new Map();
    function addRuleToNormMap(rule) {
      for (let i = 0; i < rule.names.length; i++) {
        const k = normLegendName(rule.names[i]);
        if (!k) continue;
        let arr = NORM_MAP.get(k);
        if (!arr) { arr = []; NORM_MAP.set(k, arr); }
        arr.push(rule);
      }
    }

    if (typeof STRICT_LEGENDS_RULES !== "undefined") {
      STRICT_LEGENDS_RULES.forEach(addRuleToNormMap);
    }
    EXTRA_FAIR_RULES.forEach(addRuleToNormMap);

    matchLegendRule = function (name, anime) {
      const norm = normLegendName(name);
      if (!norm) return null;

      const keysToTry = [norm];
      const parts = norm.split(" ");
      if (parts.length === 2) keysToTry.push(`${parts[1]} ${parts[0]}`);

      const cleanAnime = String(anime || "").trim().toLowerCase();
      const hasRealAnime = cleanAnime && cleanAnime !== "anime legend";
      const isSingleWord = parts.length === 1;

      for (let tIdx = 0; tIdx < keysToTry.length; tIdx++) {
        const rules = NORM_MAP.get(keysToTry[tIdx]);
        if (!rules) continue;
        for (let i = 0; i < rules.length; i++) {
          const rule = rules[i];
          const animeOk = !rule.anime
            || (!hasRealAnime && !isSingleWord)
            || (hasRealAnime && (typeof rule.anime.test === "function" ? rule.anime.test(cleanAnime) : cleanAnime.includes(rule.anime)));
          if (animeOk) return rule;
        }
      }
      return null;
    };

    function applyFairUpgradesNow() {
      const catByNorm = new Map();
      characterCatalog.forEach((c) => {
        if (!c) return;
        c.rarity = classifyStrictRarity(c);
        if (c.name) catByNorm.set(normLegendName(c.name), c);
      });
      cachedRarityPools = null;

      let invChanged = false;
      for (let i = 0; i < state.inventory.length; i++) {
        const item = state.inventory[i];
        if (!item) continue;
        const cat = characterCatalog.get(Number(item.charId || item.id)) || catByNorm.get(normLegendName(item.name));
        const newR = classifyStrictRarity({
          id: cat?.id || item.charId || item.id,
          name: cat?.name || item.name,
          nativeName: cat?.nativeName || item.nativeName || "",
          altNames: cat?.altNames || item.altNames || [],
          anime: cat?.anime || item.anime || "",
          bioEn: cat?.bioEn || item.bioEn || "",
          favorites: Number(cat?.favorites || item.favorites || 0),
          genres: cat?.genres || item.genres || []
        });

        if (item.rarity !== newR) {
          item.rarity = newR;
          if (LIMITED_CAPS[newR]) {
            const cap = LIMITED_CAPS[newR];
            item.maxCopies = cap;
            item.serial = Math.min(cap, Math.max(1, Number(item.serial) || 1));
          } else {
            item.maxCopies = null;
            item.serial = null;
            item.serials = null;
          }
          invChanged = true;
        }
      }

      saveCharCache();
      if (invChanged) flushSaveNow();
      renderInventory(false);
      renderCodex();
    }

    applyFairUpgradesNow();
    setTimeout(applyFairUpgradesNow, 1500);
  })();
  /* === الإصلاح 3 (المطوّر): صياد الأساطير SSR/UR/SP وإلغاء رسالة 3000/3000 === */
  (function initPost3000LegendsHunter() {
    const EXTRA_LEGENDS_KEY = "monarch_extra_legends_v1";
    const HUNTER_META_KEY = "monarch_legend_hunter_meta_v1";
    const CAP_FLAG_KEY = "monarch_hit_3000_cap_v1";
    const RARE_TIERS = new Set(["SP", "UR", "SSR"]);
    let isHunting = false;
    let lastCodexBtn = null;

    function normKey(s) {
      return String(s || "")
        .trim()
        .toLowerCase()
        .replace(/ou/g, "o")
        .replace(/uu/g, "u")
        .replace(/[-'’.]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    function loadHunterMeta() {
      try {
        const d = JSON.parse(localStorage.getItem(HUNTER_META_KEY) || "{}");
        return {
          searched: Array.isArray(d.searched) ? d.searched : [],
          scanPage: Math.max(61, Number(d.scanPage) || 61)
        };
      } catch (_) {
        return { searched: [], scanPage: 61 };
      }
    }

    function saveHunterMeta(meta) {
      try { localStorage.setItem(HUNTER_META_KEY, JSON.stringify(meta)); } catch (_) {}
    }

    function loadSavedExtraLegends() {
      try {
        const list = JSON.parse(localStorage.getItem(EXTRA_LEGENDS_KEY) || "[]");
        return Array.isArray(list) ? list : [];
      } catch (_) {
        return [];
      }
    }

    function saveExtraLegends(list) {
      try { localStorage.setItem(EXTRA_LEGENDS_KEY, JSON.stringify(list)); } catch (_) {}
    }

    function restoreExtraLegendsToCatalog() {
      const saved = loadSavedExtraLegends();
      if (!saved.length) return;
      let added = 0;
      for (let i = 0; i < saved.length; i++) {
        const c = saved[i];
        if (!c || !c.id) continue;
        c.rarity = classifyStrictRarity(c);
        if (!RARE_TIERS.has(c.rarity)) continue;
        if (!characterCatalog.has(Number(c.id))) {
          characterCatalog.set(Number(c.id), c);
          added++;
        }
      }
      if (added > 0) {
        cachedRarityPools = null;
        const cntEl = document.getElementById("settingsCatalogCount");
        if (cntEl) cntEl.textContent = String(characterCatalog.size);
        renderCodex();
      }
    }

    function cleanAniBio(raw) {
      return String(raw || "")
        .replace(/~!|!~/g, "")
        .replace(/__|\*\*|~~/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 420);
    }

    function toRareCharObj(node) {
      if (!node || !node.id || !node.name?.full || !node.image?.large) return null;
      if (node.image.large.includes("default.jpg")) return null;
      const m = node.media?.nodes?.[0];
      const anime = m?.title?.english || m?.title?.romaji || "Anime Legend";
      const genres = Array.isArray(m?.genres) ? m.genres : [];
      const sample = characterCatalog.values().next().value || {};

      const obj = {
        id: Number(node.id),
        name: node.name.full.trim(),
        anime,
        img: node.image.large,
        image: node.image.large,
        favorites: Number(node.favourites || 0),
        genres,
        bioEn: cleanAniBio(node.description)
      };
      if ("charId" in sample) obj.charId = obj.id;
      obj.rarity = classifyStrictRarity(obj);
      return RARE_TIERS.has(obj.rarity) ? obj : null;
    }

    async function aniListPost(query, variables) {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ query, variables })
      });
      if (!res.ok) throw new Error("AniList HTTP " + res.status);
      return res.json();
    }

    const HL = {
      ar: {
        needNet: "📡 تحتاج للإنترنت للبحث عن أساطير جديدة",
        hunting: "⏳ جاري البحث عن أساطير SSR / UR / SP...",
        found: (n, s) => `👑 تم اكتشاف +${n} أساطير (${s})`,
        none: "🔎 لم تظهر أساطير جديدة في هذه الدفعة — اضغط مرة أخرى للمسح الأعمق!",
        err: "⚠️ ضغط مؤقت على السيرفر، حاول بعد ثوانٍ"
      },
      en: {
        needNet: "📡 Internet required to search for new legends",
        hunting: "⏳ Hunting SSR / UR / SP Legends...",
        found: (n, s) => `👑 Found +${n} Legends (${s})`,
        none: "🔎 No new legends in this batch — tap again to scan deeper!",
        err: "⚠️ Rate limited, try again in a few seconds"
      },
      fr: {
        needNet: "📡 Connexion Internet requise pour chercher de nouvelles légendes",
        hunting: "⏳ Recherche de légendes SSR / UR / SP...",
        found: (n, s) => `👑 +${n} Légendes trouvées (${s})`,
        none: "🔎 Aucune nouvelle légende dans ce lot — réessayez !",
        err: "⚠️ Limite temporaire du serveur, réessayez dans quelques secondes"
      },
      ja: {
        needNet: "📡 新しいレジェンドの検索には通信が必要です",
        hunting: "⏳ SSR / UR / SP レジェンドを検索中...",
        found: (n, s) => `👑 +${n}体のレジェンドを発見 (${s})`,
        none: "🔎 今回は見つかりませんでした — もう一度押して深層スキャン！",
        err: "⚠️ 一時的な制限です。数秒後に再試行してください"
      }
    };
    const hl = (k, ...a) => {
      const v = (HL[state.lang] && HL[state.lang][k]) || HL.en[k];
      return typeof v === "function" ? v(...a) : v;
    };

    async function huntOnlyLegends(btn) {
      if (!navigator.onLine) {
        showToast(hl("needNet"));
        return;
      }
      if (isHunting) return;
      isHunting = true;

      const origHtml = btn ? btn.innerHTML : "";
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = hl("hunting");
      }

      try {
        const meta = loadHunterMeta();
        const searchedSet = new Set(meta.searched);
        const existingNorms = new Set();
        characterCatalog.forEach((c) => {
          if (c?.name) existingNorms.add(normKey(c.name));
        });

        const newlyFound = [];
        const addIfRareNew = (node) => {
          const obj = toRareCharObj(node);
          if (!obj || characterCatalog.has(obj.id)) return false;
          characterCatalog.set(obj.id, obj);
          existingNorms.add(normKey(obj.name));
          newlyFound.push(obj);
          return true;
        };

        // 1) البحث المباشر عن الأساطير الناقصة من قائمة القوة
        const missingBatch = [];
        if (typeof STRICT_LEGENDS_RULES !== "undefined") {
          for (let i = 0; i < STRICT_LEGENDS_RULES.length && missingBatch.length < 8; i++) {
            const rule = STRICT_LEGENDS_RULES[i];
            if (!rule || !RARE_TIERS.has(rule.rarity) || !rule.names?.length) continue;
            const alreadyOwned = rule.names.some((n) => existingNorms.has(normKey(n)));
            const primary = rule.names[0];
            const pKey = normKey(primary);
            if (!alreadyOwned && !searchedSet.has(pKey)) {
              missingBatch.push(primary);
              searchedSet.add(pKey);
            }
          }
        }

        if (missingBatch.length > 0) {
          const varDefs = missingBatch.map((_, i) => `$q${i}: String`).join(", ");
          const fields = `id name { full } image { large } description(asHtml: false) favourites media(sort: POPULARITY_DESC, perPage: 1) { nodes { title { romaji english } genres } }`;
          const aliases = missingBatch.map((_, i) => `c${i}: Character(search: $q${i}) { ${fields} }`).join("\n");
          const vars = {};
          missingBatch.forEach((q, i) => { vars[`q${i}`] = q; });

          const json = await aniListPost(`query (${varDefs}) { ${aliases} }`, vars);
          if (json?.data) {
            Object.values(json.data).forEach((node) => addIfRareNew(node));
          }
        }

        // 2) مسح صفحات AniList بعد الـ 3000 وقبول SSR / UR / SP فقط
        if (newlyFound.length < 4) {
          const pageQuery = `
            query ($page: Int) {
              Page(page: $page, perPage: 50) {
                pageInfo { hasNextPage }
                characters(sort: FAVOURITES_DESC) {
                  id
                  name { full }
                  image { large }
                  description(asHtml: false)
                  favourites
                  media(sort: POPULARITY_DESC, perPage: 1) {
                    nodes { title { romaji english } genres }
                  }
                }
              }
            }
          `;
          for (let step = 0; step < 3 && newlyFound.length < 6; step++) {
            const pJson = await aniListPost(pageQuery, { page: meta.scanPage });
            const pageData = pJson?.data?.Page;
            const chars = pageData?.characters || [];
            chars.forEach((node) => addIfRareNew(node));
            if (pageData?.pageInfo?.hasNextPage) meta.scanPage++;
            else break;
          }
        }

        meta.searched = Array.from(searchedSet);
        saveHunterMeta(meta);

        if (newlyFound.length > 0) {
          const saved = loadSavedExtraLegends();
          const savedMap = new Map(saved.map((x) => [Number(x.id), x]));
          newlyFound.forEach((c) => savedMap.set(c.id, c));
          saveExtraLegends(Array.from(savedMap.values()));

          cachedRarityPools = null;
          saveCharCache();
          const cntEl = document.getElementById("settingsCatalogCount");
          if (cntEl) cntEl.textContent = String(characterCatalog.size);
          renderCodex();

          const summary = newlyFound.slice(0, 3).map((c) => `${c.name} (${c.rarity})`).join(" • ");
          showToast(hl("found", newlyFound.length, summary));
        } else {
          showToast(hl("none"));
        }
      } catch (err) {
        console.warn("Legends hunter error:", err);
        showToast(hl("err"));
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        }
        isHunting = false;
      }
    }

    function isCodexLoadMoreBtn(btn) {
      if (!btn || !btn.closest("#viewCodex")) return false;
      if (btn.closest("#codexRarityFilters") || btn.closest("#autoDeepCodexBox") || btn.classList.contains("r-chip")) return false;
      if (btn.dataset?.v9World === "1" || btn.id === "btnFetchMegaLegends" || btn.id === "btnDeepLegendsNow") return false;
      const txt = (btn.textContent || "").trim();
      const id = (btn.id || "").toLowerCase();
      return (
        /load more|تحميل المزيد|charger plus|もっと読み込む/i.test(txt) ||
        /loadmore|morelegend|codexmore/i.test(id)
      );
    }

    document.addEventListener(
      "click",
      (e) => {
        const btn = e.target?.closest?.("button");
        if (!isCodexLoadMoreBtn(btn)) return;
        lastCodexBtn = btn;

        const reachedCap =
          characterCatalog.size >= 2850 || localStorage.getItem(CAP_FLAG_KEY) === "1";
        if (!reachedCap) return;

        e.preventDefault();
        e.stopImmediatePropagation();
        huntOnlyLegends(btn);
      },
      true
    );

    // في حال ظهر إشعار 3000 / 3000 لأي سبب، نفعّل صياد الأساطير فوراً ونخفي الإشعار
    const toastEl = document.getElementById("toastBanner");
    if (toastEl && typeof MutationObserver !== "undefined") {
      new MutationObserver(() => {
        const txt = toastEl.textContent || "";
        if (/3000\s*\/\s*3000/.test(txt)) {
          try { localStorage.setItem(CAP_FLAG_KEY, "1"); } catch (_) {}
          if (!isHunting) huntOnlyLegends(lastCodexBtn);
        }
      }).observe(toastEl, { childList: true, characterData: true, subtree: true });
    }

    restoreExtraLegendsToCatalog();
    setTimeout(restoreExtraLegendsToCatalog, 1600);
  })();

  /* === الإصلاح 4 (المطوّر): قائمة الغرف المتاحة بتوقيت سيرفر Firebase === */
  (function initOpenRoomsLobby() {
    const MAX_ROOM_AGE_MS = 20 * 60 * 1000;
    const roomsFromPublic = new Map();
    const roomsFromMain = new Map();
    let iAmHosting = false;
    let publishedCode = null;
    let listenersAttached = false;
    let serverOffset = 0;

    function serverNow() {
      return Date.now() + serverOffset;
    }

    function isFreshRoom(ts) {
      if (!ts) return true;
      return serverNow() - Number(ts) <= MAX_ROOM_AGE_MS;
    }

    const L = {
      ar: {
        title: "الغرف المتاحة الآن",
        empty: "لا توجد غرف مفتوحة حالياً — أنشئ غرفة وسيراها اللاعبون هنا فوراً!",
        offline: "📡 اتصل بالإنترنت لعرض الغرف المتاحة",
        join: "⚔️ دخول",
        yours: "غرفتك",
        safe: "🛡️ نزال آمن",
        gems: "💎 رهان جواهر",
        card: "🔥 رهان بطاقة",
        justNow: "الآن",
        minAgo: "د",
        joining: "⚡ جاري الدخول للغرفة..."
      },
      en: {
        title: "Available Rooms",
        empty: "No open rooms right now — create one and players will see it live!",
        offline: "📡 Connect to the internet to see live rooms",
        join: "⚔️ Join",
        yours: "Your Room",
        safe: "🛡️ Safe Duel",
        gems: "💎 Gem Stake",
        card: "🔥 Card Stake",
        justNow: "Now",
        minAgo: "m",
        joining: "⚡ Joining room..."
      },
      fr: {
        title: "Salles disponibles",
        empty: "Aucune salle ouverte — créez-en une pour qu'elle apparaisse ici !",
        offline: "📡 Connectez-vous pour voir les salles",
        join: "⚔️ Rejoindre",
        yours: "Votre salle",
        safe: "🛡️ Duel sûr",
        gems: "💎 Mise gemmes",
        card: "🔥 Mise carte",
        justNow: "À l'instant",
        minAgo: "min",
        joining: "⚡ Connexion à la salle..."
      },
      ja: {
        title: "参加可能なルーム",
        empty: "現在オープンなルームはありません。作成するとここに表示されます！",
        offline: "📡 インターネット接続が必要です",
        join: "⚔️ 参加",
        yours: "自分のルーム",
        safe: "🛡️ 安全対戦",
        gems: "💎 ジェム賭け",
        card: "🔥 カード賭け",
        justNow: "今",
        minAgo: "分前",
        joining: "⚡ ルームに参加中..."
      }
    };

    function tr() {
      return L[state?.lang] || L.en;
    }

    function esc(s) {
      return String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function getDb() {
      if (typeof firebase === "undefined" || !firebase.database) return null;
      try { return firebase.database(); } catch (_) { return null; }
    }

    function formatMode(mode, modeTag) {
      const t = tr();
      if (mode === "stake_gems") return t.gems;
      if (mode === "stake_card") return t.card;
      if (mode === "safe") return t.safe;
      return modeTag || t.safe;
    }

    function formatAgo(ts) {
      const t = tr();
      if (!ts) return t.justNow;
      const mins = Math.floor((serverNow() - Number(ts)) / 60000);
      if (mins < 1) return t.justNow;
      return `${mins}${t.minAgo}`;
    }

    function parseMainRoom(code, r) {
      if (!/^\d{4}$/.test(String(code)) || !r || typeof r !== "object") return null;
      const st = String(r.status || "").toLowerCase();
      const hasP2 = Boolean(
        r.p2?.uid || r.p2Uid || r.guestUid || r.guest?.uid || (typeof r.p2 === "string" && r.p2)
      );
      if (hasP2) return null;
      if (st && !["waiting", "open", "pending"].includes(st)) return null;

      const ts = Number(r.createdAt || r.updatedAt || r.ts || 0);
      if (!isFreshRoom(ts)) return null;

      const hostName = r.p1?.name || r.p1Name || r.hostName || r.host?.name || "Player";
      const hostUid = r.p1?.uid || r.p1Uid || r.hostUid || r.host?.uid || "";
      const mode = r.mode || "safe";

      let stakeLabel = "";
      if (mode === "stake_gems") {
        stakeLabel = `${Number(r.gemStake || r.gemsStake || 30)} 💎`;
      } else if (mode === "stake_card") {
        stakeLabel = r.p1StakeCard?.name || r.p1?.stakeCard?.name || "🔥";
      } else if (Number(r.goldStake || 0) > 0) {
        stakeLabel = `${Number(r.goldStake)} 🪙`;
      }

      return { code: String(code), hostName, hostUid, mode, modeTag: "", stakeLabel, createdAt: ts };
    }

    function applyPublicSnapshot(snap) {
      roomsFromPublic.clear();
      const data = snap && snap.val ? snap.val() : null;
      if (data && typeof data === "object") {
        Object.keys(data).forEach((code) => {
          const r = data[code];
          if (/^\d{4}$/.test(code) && r && r.hostName) {
            roomsFromPublic.set(code, { ...r, code });
          }
        });
      }
      renderOpenRooms();
    }

    function applyMainSnapshot(snap) {
      roomsFromMain.clear();
      const data = snap && snap.val ? snap.val() : null;
      if (data && typeof data === "object") {
        Object.keys(data).forEach((code) => {
          const parsed = parseMainRoom(code, data[code]);
          if (parsed) roomsFromMain.set(code, parsed);
        });
      }
      renderOpenRooms();
    }

    function forceFetchRooms() {
      attachFirebaseListeners();
      const db = getDb();
      if (!db || !navigator.onLine) {
        renderOpenRooms();
        return;
      }
      try { db.ref("publicRooms").once("value").then(applyPublicSnapshot).catch(() => {}); } catch (_) {}
      try { db.ref("rooms").once("value").then(applyMainSnapshot).catch(() => {}); } catch (_) {}
    }

    function injectOpenRoomsBox() {
      const setupBox = document.getElementById("roomSetupBox");
      if (!setupBox) return null;
      let box = document.getElementById("openRoomsBox");
      if (box) return box;

      box = document.createElement("div");
      box.id = "openRoomsBox";
      box.style.cssText =
        "margin-top:14px;padding:12px;border-radius:14px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.3);box-sizing:border-box;";
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 8px #22c55e;display:inline-block;"></span>
            <strong id="openRoomsTitle" style="font-size:0.9rem;color:#f8fafc;"></strong>
            <span id="openRoomsCount" style="padding:2px 8px;border-radius:999px;background:rgba(56,189,248,0.18);color:#38bdf8;font-size:0.75rem;font-weight:800;">0</span>
          </div>
          <button type="button" id="btnRefreshOpenRooms" style="padding:4px 10px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-size:0.76rem;cursor:pointer;">🔄</button>
        </div>
        <div id="openRoomsList" style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;"></div>
      `;

      const actionsGrid = setupBox.querySelector(".online-actions-grid");
      if (actionsGrid) actionsGrid.insertAdjacentElement("afterend", box);
      else setupBox.appendChild(box);

      box.querySelector("#btnRefreshOpenRooms").addEventListener("click", () => {
        if (typeof playSfx === "function") playSfx("click");
        forceFetchRooms();
      });

      return box;
    }

    function renderOpenRooms() {
      const box = injectOpenRoomsBox();
      if (!box) return;
      const t = tr();

      const titleEl = box.querySelector("#openRoomsTitle");
      const countEl = box.querySelector("#openRoomsCount");
      const listEl = box.querySelector("#openRoomsList");
      if (titleEl) titleEl.textContent = t.title;

      if (!navigator.onLine) {
        if (countEl) countEl.textContent = "0";
        listEl.innerHTML = `<div style="text-align:center;font-size:0.78rem;color:#94a3b8;padding:10px 4px;">${t.offline}</div>`;
        return;
      }

      const merged = new Map();
      roomsFromMain.forEach((r, code) => {
        if (isFreshRoom(r.createdAt)) merged.set(code, r);
      });
      roomsFromPublic.forEach((r, code) => {
        if (isFreshRoom(r.createdAt)) merged.set(code, r);
      });

      const list = Array.from(merged.values()).sort(
        (a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)
      );

      if (countEl) countEl.textContent = String(list.length);

      if (!list.length) {
        listEl.innerHTML = `<div style="text-align:center;font-size:0.78rem;color:#94a3b8;padding:12px 6px;line-height:1.5;">${t.empty}</div>`;
        return;
      }

      listEl.innerHTML = list
        .map((r) => {
          const isMine = Boolean(r.hostUid && state?.uid && r.hostUid === state.uid);
          const modeText = formatMode(r.mode, r.modeTag);
          const stakeChip = r.stakeLabel
            ? `<span style="padding:2px 7px;border-radius:6px;background:rgba(245,158,11,0.18);color:#fbbf24;font-size:0.72rem;font-weight:800;">${esc(r.stakeLabel)}</span>`
            : "";

          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px;border-radius:12px;background:#1e293b;border:1px solid ${isMine ? "rgba(251,191,36,0.5)" : "#334155"};">
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="color:#f8fafc;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;">👑 ${esc(r.hostName)}</strong>
                  <span style="font-size:0.72rem;color:#38bdf8;font-weight:800;direction:ltr;">#${esc(r.code)}</span>
                  <span style="font-size:0.68rem;color:#64748b;">• ${formatAgo(r.createdAt)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;">
                  <span style="font-size:0.74rem;color:#cbd5e1;">${esc(modeText)}</span>
                  ${stakeChip}
                </div>
              </div>
              ${
                isMine
                  ? `<span style="padding:6px 10px;border-radius:9px;background:rgba(251,191,36,0.14);color:#fde047;font-size:0.74rem;font-weight:800;white-space:nowrap;">${t.yours}</span>`
                  : `<button type="button" data-quick-join="${esc(r.code)}" style="padding:8px 14px;border-radius:10px;border:none;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-size:0.8rem;font-weight:900;cursor:pointer;white-space:nowrap;">${t.join}</button>`
              }
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-quick-join]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const code = btn.dataset.quickJoin;
          if (!code) return;
          if (typeof playSfx === "function") playSfx("click");
          iAmHosting = false;

          const input = document.getElementById("inputRoomCode");
          const joinBtn = document.getElementById("btnJoinRoom");
          if (input && joinBtn) {
            input.value = code;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            showToast(tr().joining);
            joinBtn.click();
          }
        });
      });
    }

    function attachFirebaseListeners() {
      if (listenersAttached) return;
      const db = getDb();
      if (!db || !navigator.onLine) return;
      listenersAttached = true;

      try {
        db.ref(".info/serverTimeOffset").on(
          "value",
          (snap) => {
            serverOffset = Number(snap.val() || 0);
            renderOpenRooms();
          },
          () => {}
        );
      } catch (_) {}

      try {
        db.ref("publicRooms").on("value", applyPublicSnapshot, () => {});
      } catch (_) {}

      try {
        db.ref("rooms").on("value", applyMainSnapshot, () => {});
      } catch (_) {}
    }

    function removePublicRoom(code) {
      if (!code) return;
      const db = getDb();
      if (!db) return;
      try { db.ref("publicRooms/" + code).remove(); } catch (_) {}
    }

    function cleanupMyPublicRoom() {
      if (publishedCode) {
        removePublicRoom(publishedCode);
        publishedCode = null;
      }
      iAmHosting = false;
    }

    function getSelectedModeAndStake() {
      const activeCard = document.querySelector("#duelModeCards .duel-mode-card.active");
      const mode = activeCard?.dataset?.mode || "safe";
      const modeTag = (document.getElementById("activeDuelModeTag")?.textContent || "").trim();
      let stakeLabel = (document.getElementById("p1StakeLabel")?.textContent || "").trim();
      if (stakeLabel === "---") stakeLabel = "";

      if (!stakeLabel) {
        if (mode === "safe") {
          const g = Number(document.getElementById("inputGoldStake")?.value || 0);
          if (g > 0) stakeLabel = `${g} 🪙`;
        } else if (mode === "stake_gems") {
          const activeGem = document.querySelector("#gemsStakeBox [data-gem-stake].active");
          const gm = Number(activeGem?.dataset?.gemStake || 30);
          stakeLabel = `${gm} 💎`;
        }
      }
      return { mode, modeTag, stakeLabel };
    }

    function syncMyActiveRoomState() {
      const duelBox = document.getElementById("activeDuelBox");
      const code = (document.getElementById("activeRoomCode")?.textContent || "").trim();
      const isOpen = duelBox && !duelBox.classList.contains("hidden") && /^\d{4}$/.test(code);

      if (!isOpen) {
        if (publishedCode) cleanupMyPublicRoom();
        return;
      }

      const p2Txt = (document.getElementById("p2NameLabel")?.textContent || "").trim();
      const p2Waiting =
        !p2Txt ||
        p2Txt === "..." ||
        p2Txt === "---" ||
        /wait|انتظار|بانتظار|attente|待機/i.test(p2Txt);

      if (iAmHosting && p2Waiting) {
        if (publishedCode !== code && navigator.onLine) {
          const db = getDb();
          if (db) {
            const { mode, modeTag, stakeLabel } = getSelectedModeAndStake();
            const roomRef = db.ref("publicRooms/" + code);
            if (typeof roomRef.onDisconnect === "function") {
              try { roomRef.onDisconnect().remove(); } catch (_) {}
            }
            const svTs = firebase?.database?.ServerValue?.TIMESTAMP || serverNow();
            roomRef.set({
              code,
              hostUid: state?.uid || "",
              hostName: state?.name || "Player",
              mode,
              modeTag,
              stakeLabel,
              createdAt: svTs
            });
            publishedCode = code;
          }
        }
      } else if (!p2Waiting) {
        if (publishedCode === code || roomsFromPublic.has(code)) {
          removePublicRoom(code);
          if (publishedCode === code) publishedCode = null;
        }
      }
    }

    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      if (target.closest("#btnCreateRoom")) {
        iAmHosting = true;
        setTimeout(syncMyActiveRoomState, 500);
      } else if (target.closest("#btnJoinRoom")) {
        iAmHosting = false;
      } else if (target.closest("#btnLeaveRoom")) {
        cleanupMyPublicRoom();
      } else if (target.closest('.nav-btn[data-tab="viewOnline"]') || target.closest(".lang-chip")) {
        setTimeout(forceFetchRooms, 120);
      }
    });

    window.addEventListener("online", forceFetchRooms);
    window.addEventListener("offline", renderOpenRooms);
    window.addEventListener("beforeunload", cleanupMyPublicRoom);

    window._monarchRefreshOpenRooms = renderOpenRooms;

    injectOpenRoomsBox();
    attachFirebaseListeners();
    renderOpenRooms();
    setInterval(() => {
      if (iAmHosting || publishedCode || currentRoomCode) syncMyActiveRoomState();
    }, 2500);
  })();
  /* === الميزة الجديدة: خانة المفضلة + البيع المتعدد للبطاقات === */
  (function initFavoritesAndBulkSell() {
    let bulkSellMode = false;
    const selectedForSell = new Set();

    const L = {
      ar: {
        favChip: "⭐ المفضلة",
        addFav: "☆ إضافة للمفضلة",
        remFav: "⭐ إزالة من المفضلة",
        favAdded: "⭐ تمت الإضافة إلى المفضلة",
        favRemoved: "تمت الإزالة من المفضلة",
        bulkBtn: "💰 بيع متعدد",
        bulkExit: "✕ إنهاء التحديد",
        selected: "المحدد",
        cards: "بطاقة",
        copies: "نسخة",
        selVisible: "☑️ تحديد الظاهر",
        clearSel: "مسح التحديد",
        sellNow: "💰 بيع المحدد",
        protectedRare: "👑 البطاقات النادرة (SP/UR/SSR) محمية ولا تُباع",
        protectedFav: "⭐ أزل البطاقة من المفضلة أولاً لبيعها",
        pickFirst: "⚠️ حدّد بطاقة واحدة على الأقل للبيع",
        confirmTitle: "💰 تأكيد البيع المتعدد",
        confirmDesc: "هل تريد بيع البطاقات المحددة نهائياً مقابل:",
        confirmBtn: "✅ تأكيد البيع",
        cancelBtn: "إلغاء",
        soldDone: "✅ تم بيع البطاقات بنجاح:",
        noFavs: "لا توجد بطاقات في المفضلة بعد — اضغط على ☆ في أي بطاقة لإضافتها!",
        noSellable: "لا توجد بطاقات قابلة للبيع في العرض الحالي."
      },
      en: {
        favChip: "⭐ Favorites",
        addFav: "☆ Add to Favorites",
        remFav: "⭐ Remove Favorite",
        favAdded: "⭐ Added to Favorites",
        favRemoved: "Removed from Favorites",
        bulkBtn: "💰 Bulk Sell",
        bulkExit: "✕ Done",
        selected: "Selected",
        cards: "cards",
        copies: "copies",
        selVisible: "☑️ Select Visible",
        clearSel: "Clear",
        sellNow: "💰 Sell Selected",
        protectedRare: "👑 Limited rares (SP/UR/SSR) are protected",
        protectedFav: "⭐ Unfavorite this card first to sell it",
        pickFirst: "⚠️ Select at least one card to sell",
        confirmTitle: "💰 Confirm Bulk Sale",
        confirmDesc: "Sell the selected cards permanently for:",
        confirmBtn: "✅ Confirm Sale",
        cancelBtn: "Cancel",
        soldDone: "✅ Sold successfully:",
        noFavs: "No favorite cards yet — tap ☆ on any card to add it!",
        noSellable: "No sellable cards in the current view."
      },
      fr: {
        favChip: "⭐ Favoris",
        addFav: "☆ Ajouter aux favoris",
        remFav: "⭐ Retirer des favoris",
        favAdded: "⭐ Ajoutée aux favoris",
        favRemoved: "Retirée des favoris",
        bulkBtn: "💰 Vente multiple",
        bulkExit: "✕ Fermer",
        selected: "Sélection",
        cards: "cartes",
        copies: "copies",
        selVisible: "☑️ Tout sélectionner",
        clearSel: "Effacer",
        sellNow: "💰 Vendre",
        protectedRare: "👑 Les cartes rares (SP/UR/SSR) sont protégées",
        protectedFav: "⭐ Retire d'abord cette carte des favoris",
        pickFirst: "⚠️ Sélectionne au moins une carte",
        confirmTitle: "💰 Confirmer la vente",
        confirmDesc: "Vendre définitivement les cartes sélectionnées pour :",
        confirmBtn: "✅ Confirmer",
        cancelBtn: "Annuler",
        soldDone: "✅ Cartes vendues :",
        noFavs: "Aucun favori — clique sur ☆ sur une carte pour l'ajouter !",
        noSellable: "Aucune carte vendable affichée."
      },
      ja: {
        favChip: "⭐ お気に入り",
        addFav: "☆ お気に入り追加",
        remFav: "⭐ お気に入り解除",
        favAdded: "⭐ お気に入りに追加しました",
        favRemoved: "お気に入りから解除しました",
        bulkBtn: "💰 一括売却",
        bulkExit: "✕ 終了",
        selected: "選択中",
        cards: "種",
        copies: "枚",
        selVisible: "☑️ 表示分を選択",
        clearSel: "解除",
        sellNow: "💰 選択を売却",
        protectedRare: "👑 限定レア(SP/UR/SSR)は保護されています",
        protectedFav: "⭐ 売却するには先にお気に入りを解除してください",
        pickFirst: "⚠️ 売却するカードを選択してください",
        confirmTitle: "💰 一括売却の確認",
        confirmDesc: "選択したカードを売却して以下を獲得します：",
        confirmBtn: "✅ 売却する",
        cancelBtn: "キャンセル",
        soldDone: "✅ 売却完了：",
        noFavs: "お気に入りはまだありません。カードの☆をタップして追加！",
        noSellable: "売却可能なカードがありません。"
      }
    };

    function tx(key) {
      const pack = L[state?.lang] || L.ar;
      return pack[key] || L.ar[key] || key;
    }

    // تنسيقات زر المفضلة وشريط البيع المتعدد
    if (!document.getElementById("monarchFavBulkCss")) {
      const st = document.createElement("style");
      st.id = "monarchFavBulkCss";
      st.textContent = `
        .inv-fav-btn {
          position: absolute; bottom: 26px; inset-inline-start: 6px; z-index: 4;
          width: 26px; height: 26px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.22);
          background: rgba(2,6,23,0.78); color: #cbd5e1; font-size: 0.85rem; line-height: 1;
          display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
        }
        .inv-fav-btn.is-fav {
          border-color: #fbbf24; background: rgba(245,158,11,0.25); color: #fbbf24;
          box-shadow: 0 0 8px rgba(251,191,36,0.45);
        }
        .inv-bulk-btn {
          padding: 7px 11px; border-radius: 10px; border: 1px solid rgba(245,158,11,0.5);
          background: rgba(245,158,11,0.16); color: #fde047; font-size: 0.76rem;
          font-weight: 800; cursor: pointer; white-space: nowrap;
        }
        .inv-bulk-btn.active {
          border-color: #ef4444; background: rgba(239,68,68,0.22); color: #fca5a5;
        }
        .bulk-sell-bar {
          background: linear-gradient(145deg, #0f172a, #1e293b);
          border: 1.5px solid rgba(245,158,11,0.55); border-radius: 13px;
          padding: 10px; margin: 6px 0 10px; display: flex; flex-direction: column; gap: 8px;
        }
        .bulk-sell-top {
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;
          font-size: 0.8rem; color: #f8fafc;
        }
        .bulk-sell-actions {
          display: flex; gap: 6px; flex-wrap: wrap;
        }
        .bulk-sell-actions button {
          flex: 1; min-width: 90px; padding: 8px 6px; border-radius: 9px; font-size: 0.76rem;
          font-weight: 800; cursor: pointer; border: 1px solid #334155; background: #0f172a; color: #e2e8f0;
        }
        .bulk-sell-actions .btn-bulk-go {
          border: none; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #fff;
        }
        .bulk-sell-actions .btn-bulk-go:disabled { opacity: 0.45; cursor: not-allowed; }
        .inv-card.bulk-selected {
          outline: 2.5px solid #22c55e; box-shadow: 0 0 14px rgba(34,197,94,0.55); transform: scale(0.97);
        }
        .inv-card.bulk-locked { opacity: 0.52; }
        .inv-sel-badge {
          position: absolute; top: 6px; inset-inline-end: 6px; z-index: 6;
          width: 24px; height: 24px; border-radius: 50%; display: flex;
          align-items: center; justify-content: center; font-size: 0.78rem; font-weight: 900;
          background: rgba(2,6,23,0.82); border: 2px solid #94a3b8; color: #fff;
        }
        .inv-card.bulk-selected .inv-sel-badge {
          background: #22c55e; border-color: #bbf7d0; color: #052e16;
        }
        .inv-card.bulk-locked .inv-sel-badge {
          background: rgba(15,23,42,0.9); border-color: #64748b; color: #fbbf24; font-size: 0.72rem;
        }
      `;
      document.head.appendChild(st);
    }

    function ensureFavMap() {
      if (!state.favorites || typeof state.favorites !== "object" || Array.isArray(state.favorites)) {
        state.favorites = {};
      }
      return state.favorites;
    }

    function getFavKey(card) {
      return String(card?.charId || card?.id || card?.name || "");
    }

    function getCardSelKey(card) {
      return String(card?.uidCard || card?.charId || card?.id || "");
    }

    function isCardFav(card) {
      const k = getFavKey(card);
      return Boolean(k && ensureFavMap()[k]);
    }

    function countOwnedFavorites() {
      const favs = ensureFavMap();
      let n = 0;
      for (let i = 0; i < state.inventory.length; i++) {
        if (favs[getFavKey(state.inventory[i])]) n++;
      }
      return n;
    }

    function toggleCardFavorite(card, silent = false) {
      const favs = ensureFavMap();
      const k = getFavKey(card);
      if (!k) return false;
      const nowFav = !favs[k];
      if (nowFav) {
        favs[k] = true;
        selectedForSell.delete(getCardSelKey(card));
      } else {
        delete favs[k];
      }
      if (typeof playSfx === "function") playSfx("click");
      flushSaveNow();
      if (!silent) showToast(nowFav ? tx("favAdded") : tx("favRemoved"));
      renderInventory(false);
      return nowFav;
    }

    function ensureFavFilterChip() {
      const wrap = document.getElementById("invRarityFilters");
      if (!wrap) return;
      let chip = document.getElementById("chipInvFav");
      if (!chip) {
        chip = document.createElement("button");
        chip.id = "chipInvFav";
        chip.type = "button";
        chip.className = "r-chip";
        chip.dataset.r = "FAV";
        const allChip = wrap.querySelector('[data-r="ALL"]');
        if (allChip) allChip.insertAdjacentElement("afterend", chip);
        else wrap.prepend(chip);

        chip.addEventListener("click", () => {
          wrap.querySelectorAll(".r-chip").forEach((c) => c.classList.remove("active"));
          chip.classList.add("active");
          invFilterRarity = "FAV";
          if (typeof playSfx === "function") playSfx("click");
          renderInventory(true);
        });
      }
      chip.textContent = `${tx("favChip")} (${countOwnedFavorites()})`;
      chip.classList.toggle("active", invFilterRarity === "FAV");
    }

    function calcSelectionTotals() {
      let cardsCount = 0;
      let totalCopies = 0;
      let totalGold = 0;
      let totalDust = 0;

      for (let i = 0; i < state.inventory.length; i++) {
        const c = state.inventory[i];
        const sk = getCardSelKey(c);
        if (!selectedForSell.has(sk)) continue;
        if (LIMITED_CAPS[c.rarity] || isCardFav(c)) {
          selectedForSell.delete(sk);
          continue;
        }
        const copies = Math.max(1, Number(c.copies || c.count || 1));
        cardsCount++;
        totalCopies += copies;
        totalGold += copies * (RANK_POWER[c.rarity] || 1) * 18;
        totalDust += copies * (RECYCLE_DUST_VALUE[c.rarity] || 5);
      }
      return { cardsCount, totalCopies, totalGold, totalDust };
    }

    function openBulkSellConfirmModal() {
      const totals = calcSelectionTotals();
      if (totals.cardsCount === 0) return showToast(tx("pickFirst"));

      document.getElementById("bulkSellConfirmModal")?.remove();
      const overlay = document.createElement("div");
      overlay.id = "bulkSellConfirmModal";
      overlay.className = "mpro-overlay";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:350px;border-color:#f59e0b;text-align:center;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${tx("confirmTitle")}</h3>
            <button type="button" class="mpro-close" id="btnCloseBulkConf">✕</button>
          </div>
          <p style="font-size:0.84rem;color:#cbd5e1;margin:6px 0 10px;">
            ${tx("confirmDesc")}<br/>
            <b style="color:#fff;">${totals.cardsCount} ${tx("cards")} (${totals.totalCopies} ${tx("copies")})</b>
          </p>
          <div style="display:flex;justify-content:center;gap:14px;padding:10px;border-radius:12px;background:#1e293b;margin-bottom:14px;font-size:1rem;font-weight:900;">
            <span style="color:#fbbf24;">+${fmtCompact(totals.totalGold)} 🪙</span>
            <span style="color:#7dd3fc;">+${fmtCompact(totals.totalDust)} ✨</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px;">
            <button type="button" id="btnCancelBulkConf" class="secondary-btn">${tx("cancelBtn")}</button>
            <button type="button" id="btnGoBulkConf" class="mpro-btn" style="padding:10px;">${tx("confirmBtn")}</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.querySelector("#btnCloseBulkConf").onclick = () => overlay.remove();
      overlay.querySelector("#btnCancelBulkConf").onclick = () => overlay.remove();
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
      overlay.querySelector("#btnGoBulkConf").onclick = () => {
        overlay.remove();
        executeBulkSell();
      };
    }

    function executeBulkSell() {
      const totals = calcSelectionTotals();
      if (totals.cardsCount === 0) return;

      state.inventory = state.inventory.filter((c) => {
        const sk = getCardSelKey(c);
        if (!selectedForSell.has(sk)) return true;
        if (LIMITED_CAPS[c.rarity] || isCardFav(c)) return true;
        return false;
      });

      state.gold += totals.totalGold;
      state.dust += totals.totalDust;
      selectedForSell.clear();
      bulkSellMode = false;

      flushSaveNow();
      updateHud();
      renderInventory(false);
      renderShop();
      if (typeof playSfx === "function") playSfx("win");
      showToast(`${tx("soldDone")} +${fmtCompact(totals.totalGold)} 🪙 | +${fmtCompact(totals.totalDust)} ✨`);
    }

    function renderBulkControls(filteredVisibleCards) {
      const toolsBar = document.getElementById("invProToolsBar");
      const grid = document.getElementById("invGrid");
      if (!toolsBar || !grid) return;

      let toggleBtn = document.getElementById("btnToggleBulkSell");
      if (!toggleBtn) {
        toggleBtn = document.createElement("button");
        toggleBtn.id = "btnToggleBulkSell";
        toggleBtn.type = "button";
        toolsBar.appendChild(toggleBtn);
        toggleBtn.addEventListener("click", () => {
          bulkSellMode = !bulkSellMode;
          if (!bulkSellMode) selectedForSell.clear();
          if (typeof playSfx === "function") playSfx("click");
          renderInventory(false);
        });
      }
      toggleBtn.className = "inv-bulk-btn" + (bulkSellMode ? " active" : "");
      toggleBtn.textContent = bulkSellMode ? tx("bulkExit") : tx("bulkBtn");

      let bulkBar = document.getElementById("bulkSellBar");
      if (!bulkSellMode) {
        bulkBar?.remove();
        return;
      }

      if (!bulkBar) {
        bulkBar = document.createElement("div");
        bulkBar.id = "bulkSellBar";
        bulkBar.className = "bulk-sell-bar";
        grid.parentElement.insertBefore(bulkBar, grid);
      }

      const totals = calcSelectionTotals();
      bulkBar.innerHTML = `
        <div class="bulk-sell-top">
          <span>${tx("selected")}: <b style="color:#4ade80;">${totals.cardsCount}</b> ${tx("cards")} (${totals.totalCopies} ${tx("copies")})</span>
          <span style="font-weight:900;direction:ltr;">
            <span style="color:#fbbf24;">+${fmtCompact(totals.totalGold)} 🪙</span> •
            <span style="color:#7dd3fc;">+${fmtCompact(totals.totalDust)} ✨</span>
          </span>
        </div>
        <div class="bulk-sell-actions">
          <button type="button" id="btnBulkSelVisible">${tx("selVisible")}</button>
          <button type="button" id="btnBulkClearSel">${tx("clearSel")}</button>
          <button type="button" id="btnBulkSellExec" class="btn-bulk-go" ${totals.cardsCount === 0 ? "disabled" : ""}>${tx("sellNow")}</button>
        </div>
      `;

      bulkBar.querySelector("#btnBulkSelVisible").onclick = () => {
        let added = 0;
        filteredVisibleCards.forEach((c) => {
          if (!LIMITED_CAPS[c.rarity] && !isCardFav(c)) {
            selectedForSell.add(getCardSelKey(c));
            added++;
          }
        });
        if (added === 0) showToast(tx("noSellable"));
        if (typeof playSfx === "function") playSfx("click");
        renderInventory(false);
      };

      bulkBar.querySelector("#btnBulkClearSel").onclick = () => {
        selectedForSell.clear();
        if (typeof playSfx === "function") playSfx("click");
        renderInventory(false);
      };

      bulkBar.querySelector("#btnBulkSellExec").onclick = openBulkSellConfirmModal;
    }

    // ترقية عرض المخزون لدعم فلتر المفضلة + زر النجمة + وضع البيع المتعدد
    renderInventory = function (resetLimit = false) {
      if (resetLimit) invRenderLimit = 30;
      const grid = document.getElementById("invGrid");
      const loadMoreBox = document.getElementById("invLoadMoreBox");
      if (!grid) return;

      ensureInvToolsUi();
      ensureFavFilterChip();

      const sorted = [...state.inventory].sort((a, b) => {
        if (invSortMode === "newest") return Number(b.acquiredAt || 0) - Number(a.acquiredAt || 0);
        if (invSortMode === "copies") return Number(b.copies || 1) - Number(a.copies || 1);
        if (invSortMode === "pop") return Number(b.favorites || 0) - Number(a.favorites || 0);
        if (invSortMode === "anime") return String(a.anime || "").localeCompare(String(b.anime || ""));
        return (RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0) || (Number(b.favorites || 0) - Number(a.favorites || 0));
      });

      const q = invSearchQuery.trim().toLowerCase();
      const filtered = sorted.filter((c) => {
        const matchR =
          invFilterRarity === "ALL"
            ? true
            : invFilterRarity === "FAV"
            ? isCardFav(c)
            : c.rarity === invFilterRarity;
        return matchR && (!q || String(c.name || "").toLowerCase().includes(q) || String(c.anime || "").toLowerCase().includes(q));
      });

      const slice = filtered.slice(0, invRenderLimit);
      renderBulkControls(slice);

      grid.innerHTML = "";
      if (slice.length === 0) {
        const emptyMsg = invFilterRarity === "FAV" ? tx("noFavs") : t("msg_no_cards");
        grid.innerHTML = `<p class="muted-text" style="grid-column:1/-1;text-align:center;padding:24px;">${emptyMsg}</p>`;
        loadMoreBox?.classList.add("hidden");
        return;
      }

      const frag = document.createDocumentFragment();
      slice.forEach((card) => {
        const fav = isCardFav(card);
        const isLimited = Boolean(LIMITED_CAPS[card.rarity]);
        const sk = getCardSelKey(card);
        const isLockedForSell = bulkSellMode && (isLimited || fav);
        const isSelected = bulkSellMode && !isLockedForSell && selectedForSell.has(sk);

        const div = document.createElement("div");
        div.className = "inv-card" + (isSelected ? " bulk-selected" : "") + (isLockedForSell ? " bulk-locked" : "");
        const serialHtml = card.serial ? `<span class="serial-tag">#${card.serial}/${card.maxCopies}</span>` : "";
        const copies = Math.max(1, Number(card.copies || card.count || 1));
        const copyHtml = !card.serial && copies > 1 ? `<span class="copy-count-badge">×${copies}</span>` : "";
        const fallback = makeFallbackSvg(card.name, card.rarity);
        const selBadgeHtml = bulkSellMode
          ? `<span class="inv-sel-badge">${isLockedForSell ? (fav ? "⭐" : "🔒") : isSelected ? "✓" : ""}</span>`
          : "";

        div.innerHTML = `
          <img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" />
          <div class="inv-card-top">
            <span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span>
            ${serialHtml}
          </div>
          ${selBadgeHtml}
          <button type="button" class="inv-fav-btn${fav ? " is-fav" : ""}" aria-label="Favorite">${fav ? "⭐" : "☆"}</button>
          ${copyHtml}
          <div class="inv-card-name">${card.name}</div>
        `;

        div.querySelector(".inv-fav-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          toggleCardFavorite(card);
        });

        div.addEventListener("click", () => {
          if (!bulkSellMode) {
            openCardDossierModal(card, true);
            return;
          }
          if (isLimited) return showToast(tx("protectedRare"));
          if (fav) return showToast(tx("protectedFav"));
          if (selectedForSell.has(sk)) selectedForSell.delete(sk);
          else selectedForSell.add(sk);
          if (typeof playSfx === "function") playSfx("click");
          renderInventory(false);
        });

        frag.appendChild(div);
      });

      grid.appendChild(frag);
      loadMoreBox?.classList.toggle("hidden", filtered.length <= invRenderLimit);
    };

    // إضافة زر المفضلة داخل نافذة تفاصيل البطاقة أيضاً
    const origOpenDossier = openCardDossierModal;
    openCardDossierModal = async function (cardOrChar, isOwnedCard = false) {
      const promise = origOpenDossier.apply(this, arguments);
      const cid = Number(cardOrChar?.charId || cardOrChar?.id);
      const ownedCard =
        isOwnedCard
          ? cardOrChar
          : state.inventory.find((c) => Number(c.charId || c.id) === cid);

      const body = document.getElementById("cardModalBody");
      if (body && ownedCard && !document.getElementById("btnToggleDossierFav")) {
        const btn = document.createElement("button");
        btn.id = "btnToggleDossierFav";
        btn.type = "button";
        btn.className = "secondary-btn full-w";
        btn.style.cssText = "margin-top:10px;border-color:rgba(251,191,36,0.55);color:#fde047;";
        btn.textContent = isCardFav(ownedCard) ? tx("remFav") : tx("addFav");
        btn.addEventListener("click", () => {
          const nowFav = toggleCardFavorite(ownedCard);
          btn.textContent = nowFav ? tx("remFav") : tx("addFav");
        });

        const avBtn = document.getElementById("btnSetCardAvatar");
        if (avBtn) avBtn.insertAdjacentElement("beforebegin", btn);
        else body.appendChild(btn);
      }
      return promise;
    };

    ensureFavFilterChip();
    renderInventory(false);
  })();
  /* === الإصلاح 5: منع تكرار البطاقات الأسطورية (SP / UR / SSR) بحجز ذري في Firebase === */
  (function initStrictUniqueRaresGuard() {
    let srvOffset = 0;
    let registrySynced = false;
    const pendingCharIds = new Set();

    const srvNow = () => Date.now() + srvOffset;
    const srvTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || srvNow());

    function getRealtimeDb() {
      if (typeof db !== "undefined" && db) return db;
      if (typeof firebase !== "undefined" && firebase.database) {
        try { return firebase.database(); } catch (_) {}
      }
      return null;
    }

    function isOwnerActive(ow, rarity) {
      if (!isValidOwner(ow)) return false;
      if (ow.uid === state.uid) return true;
      const maxIdleMs = (INACTIVITY_DAYS[rarity] || 30) * DAY_MS;
      if (ow.lastActiveAt && srvNow() - Number(ow.lastActiveAt) > maxIdleMs) return false;
      return true;
    }

    // 1) إصلاح قراءة الملّاك: بتوقيت السيرفر وبدون الكتابة فوق المالك الحقيقي أبداً
    getCleanOwnersForChar = function (cid, maxCopies) {
      const map = new Map();
      const numCid = Number(cid);
      const remote = limitedRegistry[numCid]?.owners || limitedRegistry[String(numCid)]?.owners || {};
      const ch = characterCatalog.get(numCid);
      const rarity = ch?.rarity || (maxCopies === 1 ? "SP" : maxCopies === 3 ? "UR" : "SSR");

      if (maxCopies === 1) {
        const candidates = [];
        Object.entries(remote).forEach(([slot, ow]) => {
          if (!isOwnerActive(ow, rarity)) return;
          candidates.push({
            slot: Number(slot) || 1,
            ow,
            claimedAt: Number(ow.claimedAt || 0) || Number.MAX_SAFE_INTEGER
          });
        });
        if (candidates.length) {
          candidates.sort((a, b) => (a.claimedAt - b.claimedAt) || (a.slot - b.slot));
          map.set("1", candidates[0].ow);
        }
      } else {
        Object.entries(remote).forEach(([slot, ow]) => {
          const slotNum = Number(slot);
          if (!Number.isInteger(slotNum) || slotNum < 1 || slotNum > maxCopies) return;
          if (!isOwnerActive(ow, rarity)) return;
          map.set(String(slotNum), ow);
        });
      }

      if (!registrySynced) {
        state.inventory.forEach((c) => {
          if (Number(c.charId) === numCid && LIMITED_CAPS[c.rarity]) {
            const already = Array.from(map.values()).some((o) => o.uid === state.uid);
            if (!already) {
              for (let s = 1; s <= maxCopies; s++) {
                if (!map.has(String(s))) {
                  c.serial = s;
                  c.maxCopies = maxCopies;
                  map.set(String(s), {
                    uid: state.uid,
                    name: state.name,
                    claimedAt: c.acquiredAt || srvNow(),
                    lastActiveAt: srvNow()
                  });
                  break;
                }
              }
            }
          }
        });
      }
      return map;
    };

    function convertDuplicateCardToChallenge(charId, rarity, cardName) {
      const idx = state.inventory.findIndex(
        (c) => Number(c.charId) === Number(charId) && LIMITED_CAPS[c.rarity]
      );
      if (idx === -1) return false;
      state.inventory.splice(idx, 1);
      ensureStateIntegrity();
      flushSaveNow();
      updateHud();
      renderInventory(false);
      renderCodex();
      return true;
    }

    // 2) حجز ذري عبر Firebase Transaction (مستحيل يحصل عليها لاعبان معاً)
    function claimSlotWithTransaction(charId, slot, rarity, cardName, onFailConvert) {
      const database = getRealtimeDb();
      if (!database || !navigator.onLine) return;
      const numCid = Number(charId);
      pendingCharIds.add(numCid);

      const ref = database.ref(`limitedCards/${numCid}/owners/${slot}`);
      ref.transaction(
        (current) => {
          if (current && isValidOwner(current) && current.uid !== state.uid) {
            if (isOwnerActive(current, rarity)) return; // إلغاء: مملوكة فعلاً للاعب آخر
          }
          return {
            uid: state.uid,
            name: state.name,
            claimedAt: current?.uid === state.uid && current.claimedAt ? current.claimedAt : srvTs(),
            lastActiveAt: srvTs()
          };
        },
        (err, committed, snap) => {
          pendingCharIds.delete(numCid);
          if (err) return;
          if (committed) {
            if (!limitedRegistry[numCid]) limitedRegistry[numCid] = { owners: {} };
            if (!limitedRegistry[numCid].owners) limitedRegistry[numCid].owners = {};
            limitedRegistry[numCid].owners[slot] = snap?.val() || {
              uid: state.uid,
              name: state.name,
              claimedAt: srvNow(),
              lastActiveAt: srvNow()
            };
          } else if (onFailConvert) {
            const maxCopies = LIMITED_CAPS[rarity] || 1;
            const owners = getCleanOwnersForChar(numCid, maxCopies);
            let altSlot = null;
            for (let s = 1; s <= maxCopies; s++) {
              if (!owners.has(String(s))) { altSlot = s; break; }
            }
            if (altSlot) {
              const card = state.inventory.find((c) => Number(c.charId) === numCid);
              if (card) {
                card.serial = altSlot;
                flushSaveNow();
              }
              claimSlotWithTransaction(numCid, altSlot, rarity, cardName, true);
            } else {
              convertDuplicateCardToChallenge(numCid, rarity, cardName);
            }
          }
        }
      );
    }

    // 3) إصلاح منح البطاقات النادرة عند فتح الحزم (العادية / الجملة / الغبار / الخرافية)
    const origGrant = grantPulledCharacter;
    grantPulledCharacter = function (chosen, forcedRarity = null) {
      ensureStateIntegrity();
      const rarity = forcedRarity || chosen.rarity || "N";
      const maxCopies = LIMITED_CAPS[rarity] || null;
      if (!maxCopies) return origGrant.apply(this, arguments);

      const normName = String(chosen.name || "").trim().toLowerCase();
      const existing = state.inventory.find(
        (c) => Number(c.charId) === Number(chosen.id) || String(c.name || "").trim().toLowerCase() === normName
      );

      // إذا يملكها اللاعب مسبقاً أو غير متصل أو لم تكتمل مزامنة السيرفر -> تتحول لبطاقة تحدي
      if (existing || !navigator.onLine || !registrySynced) {
        state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
      }

      const owners = getCleanOwnersForChar(chosen.id, maxCopies);
      let freeSlot = null;
      for (let s = 1; s <= maxCopies; s++) {
        if (!owners.has(String(s))) { freeSlot = s; break; }
      }

      if (!freeSlot) {
        state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
      }

      // حجز فوري محلياً لمنع تكرار نفس البطاقة أثناء الشراء بالجملة
      if (!limitedRegistry[chosen.id]) limitedRegistry[chosen.id] = { owners: {} };
      if (!limitedRegistry[chosen.id].owners) limitedRegistry[chosen.id].owners = {};
      limitedRegistry[chosen.id].owners[freeSlot] = {
        uid: state.uid,
        name: state.name,
        claimedAt: srvNow(),
        lastActiveAt: srvNow()
      };

      const newLimited = {
        uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        charId: chosen.id,
        name: chosen.name,
        nativeName: chosen.nativeName || "",
        altNames: Array.isArray(chosen.altNames) ? chosen.altNames : [],
        anime: chosen.anime || "Anime Legend",
        genres: Array.isArray(chosen.genres) ? chosen.genres : [],
        image: chosen.image,
        bioEn: chosen.bioEn || "",
        favorites: Number(chosen.favorites || 0),
        rarity,
        serial: freeSlot,
        maxCopies,
        copies: 1,
        count: 1,
        acquiredAt: Date.now()
      };
      state.inventory.push(newLimited);

      claimSlotWithTransaction(chosen.id, freeSlot, rarity, chosen.name, true);
      return { card: newLimited, rarity, status: "new", serial: freeSlot, maxCopies };
    };

    // 4) إصلاح المزامنة السحابية: لا تكتب أبداً فوق مالك آخر في limitedCards
    let lastSafeLimitedSync = 0;
    syncPlayerToCloud = async function (forceLimited = false) {
      const database = getRealtimeDb();
      if (!database || !navigator.onLine) return;
      const now = srvNow();
      const rankObj = getRankByTrophies(state.trophies);
      const spCount = state.inventory.filter((c) => c.rarity === "SP").length;
      const rareCount = state.inventory.filter((c) => LIMITED_CAPS[c.rarity]).length;

      const spCardsPayload = state.inventory
        .filter((c) => c && c.rarity === "SP")
        .slice(0, 40)
        .map((c) => ({
          id: Number(c.charId || c.id || 0),
          name: c.name || "",
          anime: c.anime || "",
          image: c.image || "",
          serial: Number(c.serial || 1)
        }));

      database.ref(`players/${state.uid}`).update({
        uid: state.uid,
        name: state.name,
        trophies: Number(state.trophies || 0),
        spCount,
        rareCount,
        totalCards: state.inventory.length,
        avatar: state.avatar || "",
        title: state.title || "",
        rankIcon: rankObj.icon,
        rankId: rankObj.id,
        spCards: spCardsPayload,
        shieldUntil: state.shieldUntil || 0,
        lastActive: srvTs()
      }).catch(() => {});

      if (!registrySynced) return;
      if (!forceLimited && now - lastSafeLimitedSync < 120000) return;
      lastSafeLimitedSync = now;

      for (let i = 0; i < state.inventory.length; i++) {
        const card = state.inventory[i];
        const max = LIMITED_CAPS[card.rarity];
        if (!max || !card.charId) continue;
        const slot = Number(card.serial) || 1;
        const remoteOwner = limitedRegistry[card.charId]?.owners?.[slot];

        if (remoteOwner && remoteOwner.uid === state.uid) {
          database.ref(`limitedCards/${card.charId}/owners/${slot}`).update({
            name: state.name,
            lastActiveAt: srvTs()
          }).catch(() => {});
        }
      }
    };

    // 5) مطابقة وتنظيف النسخ المكررة تلقائياً بمجرد تحميل سجل السيرفر (بدون منح بطاقات تحدي تلقائياً)
    function reconcileOwnedLimitedCards() {
      if (!registrySynced || !navigator.onLine) return;
      const toRemoveIdx = [];

      for (let i = 0; i < state.inventory.length; i++) {
        const card = state.inventory[i];
        const max = LIMITED_CAPS[card.rarity];
        if (!max || !card.charId) continue;

        const cid = Number(card.charId);
        if (pendingCharIds.has(cid)) continue;

        const owners = getCleanOwnersForChar(cid, max);
        let mySlot = null;
        owners.forEach((ow, s) => {
          if (ow.uid === state.uid) mySlot = Number(s);
        });

        if (mySlot) {
          card.serial = mySlot;
          card.maxCopies = max;
          continue;
        }

        let freeSlot = null;
        for (let s = 1; s <= max; s++) {
          if (!owners.has(String(s))) { freeSlot = s; break; }
        }

        if (freeSlot) {
          card.serial = freeSlot;
          card.maxCopies = max;
          claimSlotWithTransaction(cid, freeSlot, card.rarity, card.name, false);
        } else {
          toRemoveIdx.push(i);
        }
      }

      if (toRemoveIdx.length > 0) {
        for (let k = toRemoveIdx.length - 1; k >= 0; k--) {
          state.inventory.splice(toRemoveIdx[k], 1);
        }
        flushSaveNow();
        updateHud();
        renderInventory(false);
        renderCodex();
      }
    }

    const database = getRealtimeDb();
    if (database) {
      database.ref(".info/serverTimeOffset").on("value", (s) => {
        srvOffset = Number(s.val() || 0);
      });

      let reconcileTimer = null;
      database.ref("limitedCards").on("value", (snap) => {
        limitedRegistry = snap.val() || {};
        registrySynced = true;
        clearTimeout(reconcileTimer);
        reconcileTimer = setTimeout(() => {
          reconcileOwnedLimitedCards();
          if (document.getElementById("viewCodex")?.classList.contains("active")) {
            renderCodex();
          }
        }, 350);
      });
    }
  })();
  /* === التحديث الشامل: رتبة S + غبار 1000 + تحدي إجباري 60ث + إصلاح صياد النوادر === */
  (function applyTierSDustMandatoryChallengeAndCodexFix() {
    /* -------------------------------------------------------
       1) إضافة تصنيف S بين SR و R + تصحيح الأساطير المظلومة
    ------------------------------------------------------- */
    RANK_POWER.N = 1;
    RANK_POWER.C = 2;
    RANK_POWER.R = 3;
    RANK_POWER.S = 4;
    RANK_POWER.SR = 5;
    RANK_POWER.SSR = 6;
    RANK_POWER.UR = 7;
    RANK_POWER.SP = 8;

    RARITY_COLORS.S = "#06b6d4";
    DUP_GOLD_REWARD.S = 200;
    RECYCLE_DUST_VALUE.S = 35;

    if (!document.getElementById("monarchTierSCss")) {
      const st = document.createElement("style");
      st.id = "monarchTierSCss";
      st.textContent = `
        .r-S, .card-rarity-pill.r-S {
          background: linear-gradient(135deg, #0891b2, #06b6d4) !important;
          color: #ffffff !important;
          border-color: rgba(34,211,238,0.6) !important;
        }
      `;
      document.head.appendChild(st);
    }

    // تحديث نسب الحزم لتشمل الرتبة S بشكل متوازن
    const NEW_PACK_RATES = {
      pack_C: { N: 16, C: 60, R: 19, S: 4, SR: 1 },
      pack_R: { C: 18, R: 54, S: 20, SR: 7.9, SSR: 0.1 },
      pack_SR: { R: 16, S: 42, SR: 41.75, SSR: 0.15, UR: 0.1 },
      pack_SSR: { R: 8, S: 38, SR: 53.7, SSR: 0.2, UR: 0.1 },
      pack_UR: { S: 35, SR: 64.71, SSR: 0.15, UR: 0.14 },
      pack_SP: { S: 30, SR: 69.6, SSR: 0.15, UR: 0.15, SP: 0.1 }
    };
    SHOP_PACKS.forEach((p) => {
      if (NEW_PACK_RATES[p.id]) p.rates = NEW_PACK_RATES[p.id];
    });

    function normCharKey(str) {
      return String(str || "")
        .trim()
        .toLowerCase()
        .replace(/ou/g, "o")
        .replace(/uu/g, "u")
        .replace(/[-'’.]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    // تصحيح الأسماء التي ظهرت في الصور (مثل One-Punch Man بشرطة، والأسماء المعكوسة)
    const PATCH_LEGENDS_RULES = [
      { names: ["saitama"], anime: /one[- ]?punch/i, rarity: "SP" },
      { names: ["garou", "boros", "blast", "tatsumaki"], anime: /one[- ]?punch/i, rarity: "UR" },
      { names: ["bang", "silver fang", "genos", "flashy flash", "atomic samurai", "metal bat", "king", "onsoku no sonic"], anime: /one[- ]?punch/i, rarity: "SSR" },
      { names: ["teach marshall", "marshall teach", "marshall d teach", "blackbeard", "oden kouzuki", "kouzuki oden", "kozuki oden"], anime: /one piece/i, rarity: "UR" },
      { names: ["killer bee", "killer b"], anime: /naruto|boruto/i, rarity: "SSR" },
      { names: ["shihuang qin", "qin shihuang", "qin shi huang"], anime: /shuumatsu|ragnarok|walk/i, rarity: "SSR" },
      { names: ["kenshirou", "kenshiro"], anime: /hokuto|north star/i, rarity: "UR" },
      { names: ["gyuutarou", "gyutaro", "daki"], anime: /kimetsu|demon slayer/i, rarity: "SSR" },
      { names: ["zangetsu"], anime: /bleach/i, rarity: "SSR" },
      { names: ["kayden break"], anime: /eleceed/i, rarity: "SSR" },
      { names: ["dokja kim", "kim dokja"], anime: /omniscient/i, rarity: "UR" },
      { names: ["jinzouningen 18", "android 18", "muten roushi", "master roshi"], anime: /dragon ball/i, rarity: "SR" }
    ];

    function matchPatchLegend(name, anime) {
      const norm = normCharKey(name);
      if (!norm) return null;
      const parts = norm.split(" ");
      const tries = parts.length === 2 ? [norm, `${parts[1]} ${parts[0]}`] : [norm];
      const cleanAnime = String(anime || "").trim().toLowerCase();
      const hasRealAnime = cleanAnime && cleanAnime !== "anime legend";
      const isSingle = parts.length === 1;

      for (let i = 0; i < PATCH_LEGENDS_RULES.length; i++) {
        const rule = PATCH_LEGENDS_RULES[i];
        const nameMatch = rule.names.some((n) => tries.includes(normCharKey(n)));
        if (!nameMatch) continue;
        const animeOk = !rule.anime
          || (!hasRealAnime && !isSingle)
          || (hasRealAnime && rule.anime.test(cleanAnime));
        if (animeOk) return rule;
      }
      return null;
    }

    classifyStrictRarity = function (ch) {
      if (!ch) return "N";
      const name = String(ch.name || "").trim().toLowerCase();
      const anime = String(ch.anime || "").trim().toLowerCase();
      const favs = Number(ch.favorites || ch.favourites || 0);

      const patched = matchPatchLegend(name, anime);
      if (patched) return patched.rarity;

      const legend = matchLegendRule(name, anime);
      if (legend) return legend.rarity;

      if (ALLOWED_EXCEPTION_ANIME_RE.test(anime)) {
        if (favs >= 10000) return "SSR";
        if (favs >= 3000) return "SR";
        if (favs >= 900) return "S";
        if (favs >= 300) return "R";
        if (favs >= 90) return "C";
        return "N";
      }

      if (NON_COMBAT_ANIME_RE.test(anime)) {
        if (favs >= 20000) return "SR";
        if (favs >= 7000) return "S";
        if (favs >= 2500) return "R";
        if (favs >= 700) return "C";
        return "N";
      }

      const genres = Array.isArray(ch.genres) ? ch.genres : [];
      const story = String(ch.bioEn || "").toLowerCase();
      const isCombat =
        genres.some((g) => CORE_COMBAT_GENRES.includes(g) || MAGIC_FANTASY_GENRES.includes(g)) ||
        COMBAT_STORY_RE.test(story);

      if (isCombat) {
        if (favs >= 22000) return "UR";
        if (favs >= 7500) return "SSR";
        if (favs >= 2500) return "SR";
        if (favs >= 700) return "S";
        if (favs >= 220) return "R";
        if (favs >= 70) return "C";
        return "N";
      }

      if (favs >= 20000) return "SR";
      if (favs >= 7000) return "S";
      if (favs >= 2500) return "R";
      if (favs >= 700) return "C";
      return "N";
    };

    getCachedPoolsByRarity = function () {
      if (cachedRarityPools && cachedPoolSize === characterCatalog.size && characterCatalog.size > 0 && cachedRarityPools.S) {
        return cachedRarityPools;
      }
      const pools = { SP: [], UR: [], SSR: [], SR: [], S: [], R: [], C: [], N: [] };
      characterCatalog.forEach((c) => {
        if (c && pools[c.rarity]) pools[c.rarity].push(c);
      });
      cachedRarityPools = pools;
      cachedPoolSize = characterCatalog.size;
      return pools;
    };

    pickCharForRarity = function (targetRarity) {
      const pools = getCachedPoolsByRarity();
      let pool = pools[targetRarity];
      if (pool && pool.length) return pool[Math.floor(Math.random() * pool.length)];

      const fallbackOrder = targetRarity === "SP"
        ? ["SP", "UR", "SSR", "SR", "S", "R", "C", "N"]
        : ["SR", "S", "R", "C", "N", "SSR", "UR"];
      for (let i = 0; i < fallbackOrder.length; i++) {
        const p = pools[fallbackOrder[i]];
        if (p && p.length) return p[Math.floor(Math.random() * p.length)];
      }
      const all = Array.from(characterCatalog.values()).filter((c) => targetRarity === "SP" || c.rarity !== "SP");
      return all.length ? all[Math.floor(Math.random() * all.length)] : null;
    };

    pickSixUniqueRarityCards = function () {
      const pools = getCachedPoolsByRarity();
      const rarities = ["N", "C", "R", "S", "SR", "SSR", "UR", "SP"].sort(() => Math.random() - 0.5);
      const chosen = [];
      for (let i = 0; i < rarities.length && chosen.length < 6; i++) {
        const bucket = pools[rarities[i]];
        if (bucket && bucket.length) chosen.push(bucket[Math.floor(Math.random() * bucket.length)]);
      }
      if (chosen.length < 6 && characterCatalog.size >= 6) {
        const all = Array.from(characterCatalog.values());
        const usedIds = new Set(chosen.map((c) => c.id));
        while (chosen.length < 6) {
          const pick = all[Math.floor(Math.random() * all.length)];
          if (pick && !usedIds.has(pick.id)) {
            usedIds.add(pick.id);
            chosen.push(pick);
          }
        }
      }
      return chosen.sort(() => Math.random() - 0.5);
    };

    function injectTierSFilterChip() {
      const wrap = document.getElementById("invRarityFilters");
      if (!wrap || document.getElementById("chipInvTierS")) return;
      const chip = document.createElement("button");
      chip.id = "chipInvTierS";
      chip.type = "button";
      chip.className = "r-chip";
      chip.dataset.r = "S";
      chip.textContent = "S";

      const srChip = wrap.querySelector('[data-r="SR"]');
      if (srChip) srChip.insertAdjacentElement("afterend", chip);
      else wrap.appendChild(chip);

      chip.addEventListener("click", () => {
        wrap.querySelectorAll(".r-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        invFilterRarity = "S";
        if (typeof playSfx === "function") playSfx("click");
        renderInventory(true);
      });
    }

    function applyTierSReclassification() {
      const catByNorm = new Map();
      characterCatalog.forEach((c) => {
        if (!c) return;
        c.rarity = classifyStrictRarity(c);
        if (c.name) catByNorm.set(normCharKey(c.name), c);
      });
      cachedRarityPools = null;

      let invChanged = false;
      for (let i = 0; i < state.inventory.length; i++) {
        const item = state.inventory[i];
        if (!item) continue;
        const cat = characterCatalog.get(Number(item.charId || item.id)) || catByNorm.get(normCharKey(item.name));
        if (cat?.genres?.length && !item.genres?.length) item.genres = cat.genres;
        if (cat?.altNames?.length && !item.altNames?.length) item.altNames = cat.altNames;
        if (cat?.nativeName && !item.nativeName) item.nativeName = cat.nativeName;
        const newR = classifyStrictRarity({
          id: cat?.id || Number(item.charId || item.id),
          name: cat?.name || item.name,
          nativeName: cat?.nativeName || item.nativeName || "",
          altNames: cat?.altNames || item.altNames || [],
          anime: cat?.anime || item.anime || "",
          bioEn: cat?.bioEn || item.bioEn || "",
          favorites: Number(cat?.favorites || item.favorites || 0),
          genres: cat?.genres || item.genres || []
        });

        if (item.rarity !== newR) {
          item.rarity = newR;
          if (LIMITED_CAPS[newR]) {
            const cap = LIMITED_CAPS[newR];
            item.maxCopies = cap;
            item.serial = Math.min(cap, Math.max(1, Number(item.serial) || 1));
            item.serials = Array.isArray(item.serials) && item.serials.length
              ? item.serials.map(Number).filter((s) => s >= 1 && s <= cap)
              : [item.serial];
            if (!item.serials.length) item.serials = [item.serial];
            item.copies = item.serials.length;
            item.count = item.serials.length;
          } else {
            item.maxCopies = null;
            item.serial = null;
            item.serials = null;
            item.copies = Math.max(1, Number(item.copies || item.count || 1));
            item.count = item.copies;
          }
          invChanged = true;
        } else if (!LIMITED_CAPS[newR] && (item.serial != null || item.serials != null || item.maxCopies != null)) {
          item.maxCopies = null;
          item.serial = null;
          item.serials = null;
          invChanged = true;
        }
      }

      injectTierSFilterChip();
      saveCharCache();
      if (invChanged) flushSaveNow();
      renderInventory(false);
      renderCodex();
    }

    /* -------------------------------------------------------
       2) رفع تكلفة حزمة الغبار من 100 ✨ إلى 1000 ✨
    ------------------------------------------------------- */
    const DUST_PACK_COST = 1000;
    if (I18N.ar) { I18N.ar.dust_pack = "حزمة الغبار (1000 ✨)"; I18N.ar.dust_no = "⚠️ تحتاج 1000 غبار بطاقات!"; }
    if (I18N.en) { I18N.en.dust_pack = "Dust Pack (1000 ✨)"; I18N.en.dust_no = "⚠️ Requires 1000 Card Dust!"; }
    if (I18N.fr) { I18N.fr.dust_pack = "Pack Poussière (1000 ✨)"; I18N.fr.dust_no = "⚠️ 1000 Poussières requises !"; }
    if (I18N.ja) { I18N.ja.dust_pack = "ダストパック (1000 ✨)"; I18N.ja.dust_no = "⚠️ 1000ダスト必要です！"; }

    openDustPack = async function () {
      ensureStateIntegrity();
      if (state.dust < DUST_PACK_COST) return showToast(t("dust_no"));
      if (characterCatalog.size < 25) await ensureRichCatalog();

      state.dust -= DUST_PACK_COST;
      const rolled = rollRarity({ S: 15, SR: 56, SSR: 20, UR: 9 });
      const chosen = pickCharForRarity(rolled);
      if (!chosen) return;

      const outcome = grantPulledCharacter(chosen, rolled);
      trackProgress("packs", 1);
      saveState();
      updateHud();
      renderShop();

      const note = outcome.status === "challenge_card"
        ? `${t("ch_cards_converted")} +1 ${rolled}`
        : outcome.serial ? `👑 #${outcome.serial}/${outcome.maxCopies}` : chosen.anime;
      showSummonReveal(outcome.card, note);
    };

    const origRenderShop = renderShop;
    renderShop = function () {
      origRenderShop.apply(this, arguments);
      const btn = document.getElementById("btnBuyDustPack");
      if (btn) {
        btn.textContent = t("dust_pack");
        btn.disabled = Number(state.dust || 0) < DUST_PACK_COST;
      }
    };

    /* -------------------------------------------------------
       3) التحدي الإجباري ببطاقة التحدي (60 ثانية للمتصلين فقط)
    ------------------------------------------------------- */
    const CHALLENGE_TIMEOUT_MS = 60000;
    const ONLINE_WINDOW_MS = 90000;
    let chSrvOffset = 0;
    let activeMandatoryId = null;
    let mandatoryTimer = null;

    const chSrvNow = () => Date.now() + chSrvOffset;
    const chSrvTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || chSrvNow());

    function getChDb() {
      if (typeof db !== "undefined" && db) return db;
      if (typeof firebase !== "undefined" && firebase.database) {
        try { return firebase.database(); } catch (_) {}
      }
      return null;
    }

    async function isTargetCurrentlyOnline(uid) {
      const database = getChDb();
      if (!database || !uid) return false;
      try {
        const snap = await database.ref(`players/${uid}/lastActive`).get();
        if (!snap.exists()) return false;
        return chSrvNow() - Number(snap.val() || 0) < ONLINE_WINDOW_MS;
      } catch (_) {
        return false;
      }
    }

    async function forfeitDefendedCardToShop(ch, reasonToast) {
      const database = getChDb();
      state.inventory = state.inventory.filter(
        (c) => !(Number(c.charId) === Number(ch.charId) && Number(c.serial || 1) === Number(ch.slot || 1))
      );
      if (database && navigator.onLine) {
        const slotRef = database.ref(`limitedCards/${ch.charId}/owners/${ch.slot}`);
        const snap = await slotRef.get().catch(() => null);
        if (snap && snap.exists() && snap.val()?.uid === state.uid) {
          await slotRef.remove().catch(() => {});
        }
        await database.ref(`challenges/${state.uid}/${ch.id}`).update({ status: "forfeited_timeout" }).catch(() => {});
        if (ch.roomCode) await database.ref(`duels/${ch.roomCode}`).remove().catch(() => {});
      }
      pushInboxLog(`💔 ${ch.charName} (${ch.rarity}) → 🛒`);
      flushSaveNow();
      updateHud();
      renderInventory(true);
      renderCodex();
      if (reasonToast) showToast(reasonToast);
    }

    handleChallengeDecline = async function (ch) {
      const database = getChDb();
      if (!database || !ch) return;
      if (ch.kind === "challenge_card") {
        const penalty = Number(ch.penaltyGems || REFUSE_PENALTY[ch.rarity] || 100);
        if (state.gems >= penalty) {
          state.gems -= penalty;
          pushInboxLog(`💎 -${penalty} | ${ch.charName}`);
          flushSaveNow();
          updateHud();
          await database.ref(`challenges/${state.uid}/${ch.id}`).update({ status: "paid" }).catch(() => {});
          if (ch.roomCode) await database.ref(`duels/${ch.roomCode}`).remove().catch(() => {});
          showToast(`${t("ch_cards_paid")} (-${penalty} 💎)`);
        } else {
          await forfeitDefendedCardToShop(ch, t("ch_cards_forfeit"));
        }
        return;
      }
      await database.ref(`challenges/${state.uid}/${ch.id}`).update({ status: "declined" }).catch(() => {});
      if (ch.roomCode) await database.ref(`duels/${ch.roomCode}`).remove().catch(() => {});
      setTimeout(() => {
        database.ref(`challenges/${state.uid}/${ch.id}`).remove().catch(() => {});
      }, 3500);
    };

    function closeMandatoryChallengePopup() {
      if (mandatoryTimer) { clearInterval(mandatoryTimer); mandatoryTimer = null; }
      activeMandatoryId = null;
      document.getElementById("mandatoryChModal")?.remove();
    }

    function openMandatoryChallengePopup(ch) {
      if (!ch || !ch.id || activeMandatoryId === ch.id) return;
      if (currentRoomCode && String(currentRoomCode) === String(ch.roomCode)) return;
      closeMandatoryChallengePopup();
      activeMandatoryId = ch.id;

      const penalty = Number(ch.penaltyGems || REFUSE_PENALTY[ch.rarity] || 100);
      const expiresAt = Number(ch.expiresAt || (Number(ch.createdAt || chSrvNow()) + CHALLENGE_TIMEOUT_MS));

      const overlay = document.createElement("div");
      overlay.id = "mandatoryChModal";
      overlay.className = "mpro-overlay";
      overlay.style.zIndex = "10090";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:360px;border:2px solid #ef4444;text-align:center;">
          <div style="font-size:2rem;margin-bottom:4px;">⚔️</div>
          <h3 style="margin:0 0 6px;color:#fb7185;font-size:1.05rem;">
            ${pickLang({
              ar: "تحدي إجباري على بطاقتك النادرة!",
              en: "Mandatory Rare Card Challenge!",
              fr: "Défi obligatoire sur votre carte rare !",
              ja: "レアカード強制チャレンジ！"
            })}
          </h3>
          <p style="margin:0 0 10px;font-size:0.84rem;color:#e2e8f0;line-height:1.5;">
            <b>${ch.fromName}</b> ${pickLang({
              ar: "يتحداك على",
              en: "challenges you for",
              fr: "vous défie pour",
              ja: "が以下のカードに挑戦："
            })}<br/>
            <span style="color:#fbbf24;font-weight:900;">${ch.charName} (${ch.rarity} #${ch.slot})</span>
          </p>
          <div style="padding:8px 10px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.45);margin-bottom:12px;">
            <div style="font-size:0.75rem;color:#fca5a5;">
              ${pickLang({
                ar: "⚠️ اقبل النزال أو ادفع الضريبة قبل انتهاء الوقت وإلا ستعود البطاقة للمتجر!",
                en: "⚠️ Accept or pay tax before time runs out or the card returns to the shop!",
                fr: "⚠️ Acceptez ou payez la taxe avant la fin du chrono sinon la carte retourne en boutique !",
                ja: "⚠️ 時間内に受諾するか税金を払わないとカードがショップに戻ります！"
              })}
            </div>
            <div id="mandChTimerTxt" style="font-size:1.35rem;font-weight:900;color:#fde047;margin-top:4px;direction:ltr;">60s</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" id="btnMandAccept" class="mpro-btn" style="padding:11px;font-size:0.9rem;">
              ⚔️ ${pickLang({
                ar: "قبول النزال الآن",
                en: "Accept Duel Now",
                fr: "Accepter le duel",
                ja: "今すぐ受諾"
              })}
            </button>
            <button type="button" id="btnMandPay" class="danger-btn-sm" style="padding:10px;font-size:0.84rem;border-radius:10px;">
              💎 ${pickLang({
                ar: `رفض ودفع الضريبة (${penalty} 💎)`,
                en: `Refuse & Pay Tax (${penalty} 💎)`,
                fr: `Refuser et payer (${penalty} 💎)`,
                ja: `拒否して支払う (${penalty} 💎)`
              })}
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      if (typeof playSfx === "function") playSfx("summon");

      overlay.querySelector("#btnMandAccept").onclick = () => acceptIncomingChallenge(ch, getChDb());

      overlay.querySelector("#btnMandPay").onclick = async () => {
        closeMandatoryChallengePopup();
        await handleChallengeDecline(ch);
      };

      const tick = async () => {
        if (!navigator.onLine) {
          closeMandatoryChallengePopup();
          return;
        }
        const leftMs = expiresAt - chSrvNow();
        const leftSec = Math.max(0, Math.ceil(leftMs / 1000));
        const tEl = document.getElementById("mandChTimerTxt");
        if (tEl) tEl.textContent = `${leftSec}s`;

        if (leftMs <= 0) {
          closeMandatoryChallengePopup();
          await forfeitDefendedCardToShop(
            ch,
            pickLang({
              ar: "⏰ انتهت الدقيقة وأنت متصل! خسرت البطاقة وعادت للمتجر.",
              en: "⏰ 60s expired while online! Card forfeited back to the shop.",
              fr: "⏰ 60s écoulées en ligne ! Carte renvoyée à la boutique.",
              ja: "⏰ オンライン中に60秒経過！カードはショップに返却されました。"
            })
          );
        }
      };

      tick();
      mandatoryTimer = setInterval(tick, 500);
    }

    sendChallengeCardAttack = async function (rarity, specificTarget = null) {
      ensureStateIntegrity();
      const database = getChDb();
      if (!database || !navigator.onLine) return showToast(t("msg_offline"));
      if ((state.challengeCards[rarity] || 0) <= 0) return showToast(t("ch_cards_empty"));
      requestPhoneNotificationPermission(true);

      const onlineUids = new Set();
      try {
        const playersSnap = await database.ref("players").get();
        if (playersSnap.exists()) {
          const now = chSrvNow();
          playersSnap.forEach((child) => {
            const p = child.val();
            if (p && p.uid && p.lastActive && (now - Number(p.lastActive) < ONLINE_WINDOW_MS)) {
              onlineUids.add(p.uid);
            }
          });
        }
      } catch (_) {}

      let target = specificTarget;
      if (!target) {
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
        if (!candidates.length) {
          return showToast(pickLang({
            ar: "⚠️ لا يوجد مالك متصل حالياً لهذه الرتبة! لم يتم خصم بطاقة التحدي.",
            en: "⚠️ No online owner for this tier! Challenge card not used.",
            fr: "⚠️ Aucun propriétaire en ligne pour ce rang ! Carte défi non utilisée.",
            ja: "⚠️ このランクのオンライン所有者がいません！挑戦カードは消費されませんでした。"
          }));
        }
        target = candidates[Math.floor(Math.random() * candidates.length)];
      }
      const targetIsOnline = onlineUids.has(target.uid);

      if (characterCatalog.size < 6) await ensureRichCatalog();
      const roomCode = String(Math.floor(1000 + Math.random() * 9000));
      const boardCards = pickSixUniqueRarityCards().map((c) => ({
        id: c.id, name: c.name, image: c.image, rarity: c.rarity
      }));

      const challengeId = "chc_" + Date.now();
      const expiresAt = chSrvNow() + CHALLENGE_TIMEOUT_MS;

      await database.ref(`duels/${roomCode}`).set({
        code: roomCode,
        duelType: "challenge_card",
        challengeTier: rarity,
        targetCharId: target.charId,
        targetSlot: target.slot,
        goldStake: 0,
        gemsStake: 0,
        status: "waiting",
        turn: "p1",
        cards: boardCards,
        picked: ["", "", "", "", "", ""],
        p1: { uid: state.uid, name: state.name, consent: true, stakeCard: null },
        p2: null,
        createdAt: chSrvTs(),
        expiresAt
      });

      await database.ref(`challenges/${target.uid}/${challengeId}`).set({
        id: challengeId,
        kind: "challenge_card",
        fromUid: state.uid,
        fromName: state.name,
        charId: target.charId,
        charName: target.charName,
        rarity,
        slot: target.slot,
        penaltyGems: REFUSE_PENALTY[rarity] || 100,
        roomCode,
        status: "pending",
        createdAt: chSrvTs(),
        expiresAt
      });

      state.challengeCards[rarity] = Math.max(0, state.challengeCards[rarity] - 1);
      pushInboxLog(`⚔️ ${target.charName} (${rarity}) → ${target.name}`);
      flushSaveNow();
      updateHud();

      startOutgoingChallengeWatcher({
        database,
        roomCode,
        targetUid: target.uid,
        targetName: target.name,
        challengeId,
        kind: "challenge_card",
        timeoutMs: 90000,
        onDeclineOrCancel: async (reason) => {
          if (reason !== "declined") {
            state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
            flushSaveNow();
            updateHud();
          }
        }
      });
      showToast(targetIsOnline ? `${t("ch_wait_accept")} ${target.name} (#${roomCode})` : t("ch_offline_queued"));
    };

    const chDb = getChDb();
    if (chDb) {
      chDb.ref(".info/serverTimeOffset").on("value", (s) => {
        chSrvOffset = Number(s.val() || 0);
      });

      chDb.ref(`challenges/${state.uid}`).on("value", (snap) => {
        const all = Object.values(snap.val() || {}).filter(Boolean);
        let foundPendingMandatory = null;

        all.forEach((ch) => {
          if (ch.kind !== "challenge_card") return;
          if (ch.status === "forfeited_timeout") {
            state.inventory = state.inventory.filter(
              (c) => !(Number(c.charId) === Number(ch.charId) && Number(c.serial || 1) === Number(ch.slot || 1))
            );
            flushSaveNow();
            updateHud();
            renderInventory(true);
            renderCodex();
            chDb.ref(`challenges/${state.uid}/${ch.id}`).remove().catch(() => {});
            closeMandatoryChallengePopup();
            showToast(pickLang({
              ar: `⏰ خسرت ${ch.charName} لعدم الرد خلال دقيقة وأنت متصل — عادت للمتجر.`,
              en: `⏰ Lost ${ch.charName} for not responding in 60s while online — returned to shop.`,
              fr: `⏰ ${ch.charName} perdue faute de réponse en 60s en ligne — retour en boutique.`,
              ja: `⏰ オンライン中に60秒未応答のため ${ch.charName} を失いました（ショップへ返却）。`
            }));
          } else if (ch.status === "pending" && !foundPendingMandatory) {
            foundPendingMandatory = ch;
          }
        });

        if (foundPendingMandatory) {
          openMandatoryChallengePopup(foundPendingMandatory);
        } else if (activeMandatoryId) {
          closeMandatoryChallengePopup();
        }
      });
    }

    /* -------------------------------------------------------
       4) إصلاح صياد النوادر (حل نهائي لإشعار Rate limited)
    ------------------------------------------------------- */
    const EXTRA_KEY = "monarch_extra_legends_v1";
    const META_KEY = "monarch_legend_hunter_meta_v2";
    const RARE_SET = new Set(["SP", "UR", "SSR"]);
    let hunterBusy = false;
    let cooldownUntil = 0;

    function readMeta() {
      try {
        const d = JSON.parse(localStorage.getItem(META_KEY) || "{}");
        return {
          searched: Array.isArray(d.searched) ? d.searched : [],
          scanPage: Math.max(62, Number(d.scanPage) || 62)
        };
      } catch (_) {
        return { searched: [], scanPage: 62 };
      }
    }

    function saveMeta(m) {
      try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (_) {}
    }

    function readExtras() {
      try {
        const arr = JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]");
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function writeExtras(arr) {
      try { localStorage.setItem(EXTRA_KEY, JSON.stringify(arr)); } catch (_) {}
    }

    function toLegendObj(node) {
      if (!node || !node.id || !node.name?.full || !node.image?.large) return null;
      if (node.image.large.includes("default.jpg")) return null;
      const m = node.media?.nodes?.[0];
      const anime = m?.title?.english || m?.title?.romaji || "Anime Legend";
      const genres = Array.isArray(m?.genres) ? m.genres : [];
      const bio = String(node.description || "")
        .replace(/~!|!~/g, "")
        .replace(/__|\*\*|~~/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 400);

      const obj = {
        id: Number(node.id),
        name: node.name.full.trim(),
        anime,
        image: node.image.large,
        favorites: Number(node.favourites || 0),
        genres,
        bioEn: bio
      };
      obj.rarity = classifyStrictRarity(obj);
      return RARE_SET.has(obj.rarity) ? obj : null;
    }

    async function safeAniPost(query, variables) {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables })
      });
      if (res.status === 429) {
        const retrySec = Math.max(8, Number(res.headers.get("Retry-After") || 15));
        cooldownUntil = Date.now() + retrySec * 1000;
        const err = new Error("RATE_LIMIT");
        err.retrySec = retrySec;
        throw err;
      }
      if (!res.ok) throw new Error("HTTP_" + res.status);
      return res.json();
    }

    const SHL = {
      ar: {
        needNet: "📡 تحتاج للإنترنت للبحث عن أساطير جديدة",
        wait: (s) => `⏳ انتظر ${s} ثوانٍ ثم حاول مجدداً`,
        hunting: "⏳ جاري البحث عن أساطير SSR / UR / SP...",
        found: (n, p) => `👑 تم اكتشاف +${n} أساطير (${p})`,
        scanned: (p) => `🔎 تم مسح الصفحة #${p} — اضغط مجدداً لمتابعة المسح!`,
        rate: (s) => `⏳ ضغط مؤقت من AniList، انتظر ${s} ثانية`,
        err: "⚠️ تعذر الاتصال بـ AniList مؤقتاً، أعد المحاولة"
      },
      en: {
        needNet: "📡 Internet required",
        wait: (s) => `⏳ Wait ${s}s before trying again`,
        hunting: "⏳ Hunting SSR / UR / SP Legends...",
        found: (n, p) => `👑 Found +${n} Legends (${p})`,
        scanned: (p) => `🔎 Scanned page #${p} — tap again to scan deeper!`,
        rate: (s) => `⏳ AniList busy, wait ${s}s`,
        err: "⚠️ Temporary AniList error, try again"
      },
      fr: {
        needNet: "📡 Connexion Internet requise",
        wait: (s) => `⏳ Patientez ${s}s avant de réessayer`,
        hunting: "⏳ Recherche de légendes SSR / UR / SP...",
        found: (n, p) => `👑 +${n} Légendes trouvées (${p})`,
        scanned: (p) => `🔎 Page #${p} analysée — réessayez pour scanner plus !`,
        rate: (s) => `⏳ AniList occupé, patientez ${s}s`,
        err: "⚠️ Erreur temporaire AniList, réessayez"
      },
      ja: {
        needNet: "📡 インターネット接続が必要です",
        wait: (s) => `⏳ ${s}秒後に再試行してください`,
        hunting: "⏳ SSR / UR / SP レジェンドを検索中...",
        found: (n, p) => `👑 +${n}体のレジェンドを発見 (${p})`,
        scanned: (p) => `🔎 ページ #${p} をスキャン — 再タップで続行！`,
        rate: (s) => `⏳ AniList混雑中、${s}秒お待ちください`,
        err: "⚠️ AniList一時エラー、再試行してください"
      }
    };
    const shl = (k, ...a) => {
      const v = (SHL[state.lang] && SHL[state.lang][k]) || SHL.en[k];
      return typeof v === "function" ? v(...a) : v;
    };

    async function runSafeLegendsHunt(btn) {
      if (!navigator.onLine) {
        return showToast(shl("needNet"));
      }
      if (Date.now() < cooldownUntil) {
        const waitS = Math.ceil((cooldownUntil - Date.now()) / 1000);
        return showToast(shl("wait", waitS));
      }
      if (hunterBusy) return;
      hunterBusy = true;

      const oldHtml = btn ? btn.innerHTML : "";
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = shl("hunting");
      }

      try {
        const meta = readMeta();
        const searchedSet = new Set(meta.searched);
        const existingNorms = new Set();
        characterCatalog.forEach((c) => { if (c?.name) existingNorms.add(normCharKey(c.name)); });

        const found = [];
        const addNode = (node) => {
          const obj = toLegendObj(node);
          if (!obj || characterCatalog.has(obj.id)) return;
          characterCatalog.set(obj.id, obj);
          existingNorms.add(normCharKey(obj.name));
          found.push(obj);
        };

        // 1) بحث آمن عبر Page.characters (لا يرمي خطأ 404 أبداً لو لم يوجد اسم)
        const batchNames = [];
        if (typeof STRICT_LEGENDS_RULES !== "undefined") {
          for (let i = 0; i < STRICT_LEGENDS_RULES.length && batchNames.length < 4; i++) {
            const rule = STRICT_LEGENDS_RULES[i];
            if (!rule || !RARE_SET.has(rule.rarity) || !rule.names?.length) continue;
            const hasAlready = rule.names.some((n) => existingNorms.has(normCharKey(n)));
            const primary = rule.names[0];
            const pk = normCharKey(primary);
            if (!hasAlready && !searchedSet.has(pk)) {
              batchNames.push(primary);
              searchedSet.add(pk);
            }
          }
        }

        if (batchNames.length > 0) {
          meta.searched = Array.from(searchedSet);
          saveMeta(meta);

          const varDefs = batchNames.map((_, i) => `$q${i}: String`).join(", ");
          const fields = `id name { full } image { large } description(asHtml: false) favourites media(sort: POPULARITY_DESC, perPage: 1) { nodes { title { romaji english } genres } }`;
          const aliases = batchNames.map((_, i) => `p${i}: Page(page: 1, perPage: 2) { characters(search: $q${i}) { ${fields} } }`).join("\n");
          const vars = {};
          batchNames.forEach((q, i) => { vars[`q${i}`] = q; });

          const json = await safeAniPost(`query (${varDefs}) { ${aliases} }`, vars);
          if (json?.data) {
            Object.values(json.data).forEach((pg) => {
              (pg?.characters || []).forEach(addNode);
            });
          }
        }

        // 2) مسح صفحتين عميقتين فقط مع فاصل زمني لتفادي الحظر المؤقت
        if (found.length < 3) {
          const pageQuery = `
            query ($page: Int) {
              Page(page: $page, perPage: 50) {
                pageInfo { hasNextPage }
                characters(sort: FAVOURITES_DESC) {
                  id name { full } image { large } description(asHtml: false) favourites
                  media(sort: POPULARITY_DESC, perPage: 1) { nodes { title { romaji english } genres } }
                }
              }
            }
          `;
          for (let step = 0; step < 2 && found.length < 5; step++) {
            if (step > 0 || batchNames.length > 0) {
              await new Promise((r) => setTimeout(r, 950));
            }
            const pJson = await safeAniPost(pageQuery, { page: meta.scanPage });
            const pg = pJson?.data?.Page;
            (pg?.characters || []).forEach(addNode);
            if (pg?.pageInfo?.hasNextPage) meta.scanPage++;
            else break;
          }
          saveMeta(meta);
        }

        if (found.length > 0) {
          const saved = readExtras();
          const map = new Map(saved.map((x) => [Number(x.id), x]));
          found.forEach((c) => map.set(c.id, c));
          writeExtras(Array.from(map.values()));

          cachedRarityPools = null;
          saveCharCache();
          const cntEl = document.getElementById("settingsCatalogCount");
          if (cntEl) cntEl.textContent = String(characterCatalog.size);
          renderCodex();

          const namesPreview = found.slice(0, 3).map((c) => `${c.name} (${c.rarity})`).join(" • ");
          showToast(shl("found", found.length, namesPreview));
        } else {
          showToast(shl("scanned", meta.scanPage - 1));
        }
      } catch (err) {
        if (err && err.message === "RATE_LIMIT") {
          showToast(shl("rate", err.retrySec));
        } else {
          showToast(shl("err"));
        }
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = oldHtml;
        }
        hunterBusy = false;
      }
    }

    // اعتراض الضغطة على مستوى window ليسبق أي كود قديم في document
    window.addEventListener(
      "click",
      (e) => {
        const btn = e.target?.closest?.("#viewCodex button");
        if (!btn) return;
        if (btn.closest("#codexRarityFilters") || btn.closest("#autoDeepCodexBox") || btn.classList.contains("r-chip")) return;
        if (btn.dataset?.v9World === "1" || btn.id === "btnFetchMegaLegends" || btn.id === "btnDeepLegendsNow") return;
        const txt = (btn.textContent || "").trim();
        const isMoreBtn = btn.id === "btnCodexMoreLive" || /load more|تحميل المزيد|charger plus|もっと読み込む/i.test(txt);
        if (!isMoreBtn) return;

        if (characterCatalog.size >= 2500 || localStorage.getItem("monarch_hit_3000_cap_v1") === "1") {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          runSafeLegendsHunt(btn);
        }
      },
      true
    );

    // تشغيل التحديثات فوراً عند الفتح
    applyTierSReclassification();
    renderShop();
    setTimeout(() => {
      applyTierSReclassification();
      renderShop();
    }, 1700);
  })();
  /* === التحديث التلقائي العميق لسجل النوادر (SP / UR / SSR) === */
  (function initAutoDeepRareCodex() {
    const EXTRA_KEY = "monarch_extra_legends_v1";
    const META_KEY = "monarch_auto_codex_v3";
    const RARE_TIERS = new Set(["SP", "UR", "SSR"]);

    let isRunning = false;
    let cooldownUntil = 0;
    let statusText = "";
    let sessionFound = 0;

    // قائمة إضافية لأساطير قتالية قوية لضمان اكتشافها تلقائياً
    const EXTRA_DEEP_TARGETS = [
      "Yhwach", "Ichibei Hyousube", "Shunsui Kyouraku", "Jugram Haschwalth",
      "Gol D. Roger", "Edward Newgate", "Marshall D. Teach", "Monkey D. Garp",
      "Oden Kouzuki", "Dracule Mihawk", "Kaidou", "Charlotte Linlin",
      "Hashirama Senju", "Madara Uchiha", "Kaguya Ootsutsuki", "Isshiki Ootsutsuki",
      "Ryomen Sukuna", "Satoru Gojou", "Toji Fushiguro", "Yuuta Okkotsu", "Kenjaku",
      "Yoriichi Tsugikuni", "Kokushibou", "Muzan Kibutsuji", "Gyomei Himejima",
      "Meruem", "Isaac Netero", "Chrollo Lucilfer", "Ging Freecss",
      "Rimuru Tempest", "Milim Nava", "Guy Crimson", "Veldora Tempest", "Diablo",
      "Ainz Ooal Gown", "Shalltear Bloodfallen", "Reinhard van Astrea",
      "Sung Jin-Woo", "Anos Voldigoad", "Cid Kagenou", "Orsted",
      "Gilgamesh", "Enkidu", "Artoria Pendragon", "Karna",
      "Guts", "Griffith", "Skull Knight", "Musashi Miyamoto", "Thors Snorresson",
      "Julius Novachrono", "Lucius Zogratis", "Yami Sukehiro", "Mereoleona Vermillion",
      "Yuujirou Hanma", "Baki Hanma", "Zeus", "Adam", "Thor", "Poseidon", "Buddha", "Hades",
      "Ouki", "Riboku", "Kyoukai", "Kanki", "Ousen",
      "Saitama", "Garou", "Boros", "Blast", "Tatsumaki", "Bang",
      "Whis", "Beerus", "Zeno", "Jiren", "Broly", "Gokuu Black",
      "Alucard", "Sinbad", "Kenshirou", "Utsuro", "Makima", "Frieren", "Serie",
      "Takamura", "Tarou Sakamoto", "Mash Burnedead", "Medaka Kurokami", "Misogi Kumagawa"
    ];

    function normName(s) {
      return String(s || "")
        .trim()
        .toLowerCase()
        .replace(/ou/g, "o")
        .replace(/uu/g, "u")
        .replace(/[-'’.]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    function readMeta() {
      try {
        const d = JSON.parse(localStorage.getItem(META_KEY) || "{}");
        return {
          searched: Array.isArray(d.searched) ? d.searched : [],
          animePage: Math.max(1, Number(d.animePage) || 1),
          charPage: Math.max(45, Number(d.charPage) || 45),
          phase: Number(d.phase || 0)
        };
      } catch (_) {
        return { searched: [], animePage: 1, charPage: 45, phase: 0 };
      }
    }

    function saveMeta(m) {
      try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (_) {}
    }

    function readSavedExtras() {
      try {
        const list = JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]");
        return Array.isArray(list) ? list : [];
      } catch (_) {
        return [];
      }
    }

    function writeSavedExtras(list) {
      try { localStorage.setItem(EXTRA_KEY, JSON.stringify(list)); } catch (_) {}
    }

    function cleanBio(raw) {
      return String(raw || "")
        .replace(/~!([\s\S]*?)!~/g, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_~`#>]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 400);
    }

    function buildRareFromNode(node, forcedAnime = "", forcedGenres = null) {
      if (!node || !node.id || !node.name?.full || !node.image?.large) return null;
      if (node.image.large.includes("default.jpg")) return null;

      const mediaNode = node.media?.nodes?.[0];
      const anime = forcedAnime || mediaNode?.title?.english || mediaNode?.title?.romaji || "Anime Legend";
      const genres = Array.isArray(forcedGenres)
        ? forcedGenres
        : (Array.isArray(mediaNode?.genres) ? mediaNode.genres : []);

      const obj = {
        id: Number(node.id),
        name: node.name.full.trim(),
        nativeName: node.name.native || "",
        anime,
        image: node.image.large,
        favorites: Number(node.favourites || 0),
        genres,
        bioEn: cleanBio(node.description) || `${node.name.full.trim()} from ${anime}.`
      };

      obj.rarity = classifyStrictRarity(obj);
      return RARE_TIERS.has(obj.rarity) ? obj : null;
    }

    function persistFoundLegends(newlyFound) {
      if (!newlyFound.length) return;
      const saved = readSavedExtras();
      const byId = new Map(saved.map((x) => [Number(x.id), x]));
      newlyFound.forEach((c) => byId.set(Number(c.id), c));
      writeSavedExtras(Array.from(byId.values()));

      cachedRarityPools = null;
      saveCharCache();
      sessionFound += newlyFound.length;

      const cntEl = document.getElementById("settingsCatalogCount");
      if (cntEl) cntEl.textContent = String(characterCatalog.size);

      if (document.getElementById("viewCodex")?.classList.contains("active")) {
        renderCodex();
      }
    }

    async function postSingleAniQuery(query, variables) {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables })
      });
      if (res.status === 429) {
        const waitSec = Math.max(15, Number(res.headers.get("Retry-After") || 25));
        cooldownUntil = Date.now() + waitSec * 1000;
        const err = new Error("RATE_LIMIT");
        err.waitSec = waitSec;
        throw err;
      }
      if (!res.ok) {
        cooldownUntil = Date.now() + 20000;
        throw new Error("HTTP_" + res.status);
      }
      const json = await res.json();
      if (!json || !json.data) {
        cooldownUntil = Date.now() + 15000;
        throw new Error("EMPTY_DATA");
      }
      return json.data;
    }

    function pickNextMissingTarget(searchedSet, existingNorms) {
      // 1) من قائمة قواعد الأساطير الأساسية
      if (typeof STRICT_LEGENDS_RULES !== "undefined") {
        for (let i = 0; i < STRICT_LEGENDS_RULES.length; i++) {
          const rule = STRICT_LEGENDS_RULES[i];
          if (!rule || !RARE_TIERS.has(rule.rarity) || !rule.names?.length) continue;
          const alreadyHave = rule.names.some((n) => existingNorms.has(normName(n)));
          const primary = rule.names[0];
          const pk = normName(primary);
          if (!alreadyHave && !searchedSet.has(pk)) return primary;
        }
      }
      // 2) من القائمة الإضافية العميقة
      for (let i = 0; i < EXTRA_DEEP_TARGETS.length; i++) {
        const name = EXTRA_DEEP_TARGETS[i];
        const k = normName(name);
        if (!existingNorms.has(k) && !searchedSet.has(k)) return name;
      }
      return null;
    }

    const DL = {
      ar: {
        offlineStatus: "📡 أوفلاين — سيعود التحديث التلقائي عند توفر الإنترنت",
        activeStatus: (p, n) => `⚡ التحديث التلقائي العميق مفعّل (صفحة الأنمي #${p} • +${n} مكتشفة)`,
        btnRunning: "⏳ جاري البحث العميق عن الأساطير...",
        btnIdle: "⚡ بحث عميق فوري عن الأساطير (SSR / UR / SP)",
        needNet: "📡 تحتاج للإنترنت للبحث عن أساطير جديدة",
        waitSec: (s) => `⏳ انتظر ${s} ثانية ثم أعد المحاولة`,
        scanning: "🔎 جاري البحث العميق تلقائياً عن أساطير جديدة...",
        foundStatus: (c, p) => `👑 تم اكتشاف +${c} أساطير: ${p}`,
        scannedNone: "🔎 تم المسح — التحديث التلقائي يواصل البحث أعمق...",
        rateLimit: (s) => `⏳ هدّئ قليلاً (${s}ث)، التحديث التلقائي سيتابع وحده`,
        retrying: "⏳ جاري إعادة المحاولة تلقائياً بعد قليل..."
      },
      en: {
        offlineStatus: "📡 Offline — auto-update resumes online",
        activeStatus: (p, n) => `⚡ Deep Auto-Update Active (Anime Page #${p} • +${n} found)`,
        btnRunning: "⏳ Deep scanning legends...",
        btnIdle: "⚡ Deep Scan Legends Now (SSR / UR / SP)",
        needNet: "📡 Internet required to search for new legends",
        waitSec: (s) => `⏳ Please wait ${s}s`,
        scanning: "🔎 Auto-scanning deeply for new legends...",
        foundStatus: (c, p) => `👑 Found +${c} legends: ${p}`,
        scannedNone: "🔎 Scanned — auto-update keeps scanning deeper...",
        rateLimit: (s) => `⏳ Cooling down (${s}s), auto-update will resume`,
        retrying: "⏳ Retrying automatically shortly..."
      },
      fr: {
        offlineStatus: "📡 Hors ligne — mise à jour auto au retour",
        activeStatus: (p, n) => `⚡ Recherche auto active (Page #${p} • +${n} trouvées)`,
        btnRunning: "⏳ Recherche des légendes en cours...",
        btnIdle: "⚡ Scan profond des légendes (SSR / UR / SP)",
        needNet: "📡 Connexion requise pour chercher de nouvelles légendes",
        waitSec: (s) => `⏳ Veuillez patienter ${s}s`,
        scanning: "🔎 Recherche automatique de nouvelles légendes...",
        foundStatus: (c, p) => `👑 +${c} légendes trouvées : ${p}`,
        scannedNone: "🔎 Analyse terminée — recherche continue...",
        rateLimit: (s) => `⏳ Pause (${s}s), la mise à jour va reprendre`,
        retrying: "⏳ Nouvelle tentative automatique..."
      },
      ja: {
        offlineStatus: "📡 オフライン — オンライン復帰後に自動更新再開",
        activeStatus: (p, n) => `⚡ 自動深層スキャン有効 (アニメページ #${p} • +${n}発見)`,
        btnRunning: "⏳ レジェンドを深層スキャン中...",
        btnIdle: "⚡ レジェンド即時深層スキャン (SSR / UR / SP)",
        needNet: "📡 新しいレジェンドの検索にはインターネット接続が必要です",
        waitSec: (s) => `⏳ ${s}秒お待ちください`,
        scanning: "🔎 新しいレジェンドを自動深層スキャン中...",
        foundStatus: (c, p) => `👑 +${c}体のレジェンド発見: ${p}`,
        scannedNone: "🔎 スキャン完了 — 自動検索を継続中...",
        rateLimit: (s) => `⏳ 待機中 (${s}秒) — 自動更新が再開します`,
        retrying: "⏳ まもなく自動的に再試行します..."
      }
    };
    function dl(k, ...args) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      const val = (DL[lang] && DL[lang][k]) || DL.en[k];
      return typeof val === "function" ? val(...args) : val;
    }

    function updateFooterStatusUi() {
      const box = document.getElementById("autoDeepCodexBox");
      if (!box) return;
      const stEl = box.querySelector("#autoDeepCodexStatus");
      const btnEl = box.querySelector("#btnDeepLegendsNow");

      if (stEl) {
        if (!navigator.onLine) {
          stEl.textContent = dl("offlineStatus");
        } else if (statusText) {
          stEl.textContent = statusText;
        } else {
          const m = readMeta();
          stEl.textContent = dl("activeStatus", m.animePage, sessionFound);
        }
      }

      if (btnEl) {
        btnEl.style.opacity = isRunning ? "0.65" : "1";
        btnEl.textContent = isRunning ? dl("btnRunning") : dl("btnIdle");
      }
    }

    window._monarchRefreshDeepFooter = updateFooterStatusUi;

    async function runOneDeepStep(manualTrigger = false) {
      if (!navigator.onLine) {
        if (manualTrigger) showToast(dl("needNet"));
        updateFooterStatusUi();
        return;
      }
      if (isRunning) return;
      if (!manualTrigger && (document.hidden || isGameplayBusy() || isFetchingAniList)) return;

      if (Date.now() < cooldownUntil) {
        if (manualTrigger) {
          const left = Math.ceil((cooldownUntil - Date.now()) / 1000);
          showToast(dl("waitSec", left));
        }
        updateFooterStatusUi();
        return;
      }

      isRunning = true;
      statusText = dl("scanning");
      updateFooterStatusUi();

      try {
        const meta = readMeta();
        const searchedSet = new Set(meta.searched);
        const existingNorms = new Set();
        characterCatalog.forEach((c) => {
          if (c?.name) existingNorms.add(normName(c.name));
        });

        const found = [];
        const tryAdd = (node, forcedAnime = "", forcedGenres = null) => {
          const obj = buildRareFromNode(node, forcedAnime, forcedGenres);
          if (!obj || characterCatalog.has(obj.id)) return;
          characterCatalog.set(obj.id, obj);
          existingNorms.add(normName(obj.name));
          found.push(obj);
        };

        // تناوب ذكي بين البحث بالاسم، مسح أنميات القتال، ومسح الصفحات العميقة
        const missingName = pickNextMissingTarget(searchedSet, existingNorms);
        const mode = (missingName && meta.phase % 2 === 0) ? "name" : (meta.phase % 3 === 1 ? "anime" : "chars");
        meta.phase = (meta.phase + 1) % 6;

        if (mode === "name" && missingName) {
          searchedSet.add(normName(missingName));
          meta.searched = Array.from(searchedSet);
          saveMeta(meta);

          const data = await postSingleAniQuery(
            `query ($search: String) {
              Page(page: 1, perPage: 5) {
                characters(search: $search, sort: FAVOURITES_DESC) {
                  id name { full native } image { large } description(asHtml: false) favourites
                  media(sort: POPULARITY_DESC, perPage: 1) { nodes { title { romaji english } genres } }
                }
              }
            }`,
            { search: missingName }
          );
          (data?.Page?.characters || []).forEach((n) => tryAdd(n));
        } else if (mode === "anime") {
          const pageNum = meta.animePage;
          const data = await postSingleAniQuery(
            `query ($page: Int) {
              Page(page: $page, perPage: 5) {
                pageInfo { hasNextPage }
                media(type: ANIME, genre_in: ["Action", "Fantasy", "Supernatural"], sort: POPULARITY_DESC) {
                  title { romaji english }
                  genres
                  characters(sort: [FAVOURITES_DESC, ROLE], perPage: 10) {
                    nodes { id name { full native } image { large } description(asHtml: false) favourites }
                  }
                }
              }
            }`,
            { page: pageNum }
          );
          const mediaList = data?.Page?.media || [];
          mediaList.forEach((m) => {
            const title = m?.title?.english || m?.title?.romaji || "Anime Legend";
            const genres = Array.isArray(m?.genres) ? m.genres : [];
            (m?.characters?.nodes || []).forEach((n) => tryAdd(n, title, genres));
          });
          meta.animePage = data?.Page?.pageInfo?.hasNextPage ? pageNum + 1 : 1;
          saveMeta(meta);
        } else {
          const pageNum = meta.charPage;
          const data = await postSingleAniQuery(
            `query ($page: Int) {
              Page(page: $page, perPage: 25) {
                pageInfo { hasNextPage }
                characters(sort: FAVOURITES_DESC) {
                  id name { full native } image { large } description(asHtml: false) favourites
                  media(sort: POPULARITY_DESC, perPage: 1) { nodes { title { romaji english } genres } }
                }
              }
            }`,
            { page: pageNum }
          );
          (data?.Page?.characters || []).forEach((n) => tryAdd(n));
          meta.charPage = data?.Page?.pageInfo?.hasNextPage ? pageNum + 1 : 45;
          saveMeta(meta);
        }

        if (found.length > 0) {
          persistFoundLegends(found);
          const preview = found.slice(0, 3).map((c) => `${c.name} (${c.rarity})`).join(" • ");
          statusText = dl("foundStatus", found.length, preview);
          if (manualTrigger || document.getElementById("viewCodex")?.classList.contains("active")) {
            showToast(statusText);
          }
        } else {
          statusText = "";
          if (manualTrigger) {
            showToast(dl("scannedNone"));
          }
        }
      } catch (err) {
        statusText = "";
        if (manualTrigger) {
          if (err && err.message === "RATE_LIMIT") {
            showToast(dl("rateLimit", err.waitSec));
          } else {
            showToast(dl("retrying"));
          }
        }
      } finally {
        isRunning = false;
        updateFooterStatusUi();
      }
    }

    // استبدال زر النوادر القديم بعنصر جديد تماماً يتجاوز الأكواد القديمة
    function upgradeCodexFooterControl() {
      const oldBtn = document.getElementById("btnCodexMoreLive");
      const wrap = oldBtn ? oldBtn.parentElement : document.querySelector("#codexGrid .codex-load-more");
      if (!wrap) return;
      if (oldBtn) oldBtn.remove();

      let box = document.getElementById("autoDeepCodexBox");
      if (!box) {
        box = document.createElement("div");
        box.id = "autoDeepCodexBox";
        box.style.cssText = "display:flex;flex-direction:column;gap:8px;width:100%;";
        box.innerHTML = `
          <div id="autoDeepCodexStatus" style="font-size:0.76rem;color:#38bdf8;font-weight:700;text-align:center;padding:4px 8px;"></div>
          <div id="btnDeepLegendsNow" role="button" tabindex="0" class="secondary-btn full-w"
               style="display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;border-color:rgba(251,191,36,0.5);color:#fde047;font-weight:800;"></div>
        `;
        wrap.appendChild(box);
        box.querySelector("#btnDeepLegendsNow").addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (typeof playSfx === "function") playSfx("click");
          runOneDeepStep(true);
        });
      }
      updateFooterStatusUi();
    }

    const origRenderCodexAuto = renderCodex;
    renderCodex = function () {
      const scroller = document.scrollingElement || document.documentElement;
      const savedScroll = scroller ? scroller.scrollTop : 0;
      origRenderCodexAuto.apply(this, arguments);
      upgradeCodexFooterControl();
      if (savedScroll > 0 && scroller) scroller.scrollTop = savedScroll;
    };

    // استرجاع الأساطير المحفوظة مسبقاً عند التشغيل
    (function restoreSavedDeepLegends() {
      const saved = readSavedExtras();
      let restored = 0;
      saved.forEach((c) => {
        if (!c || !c.id) return;
        c.rarity = classifyStrictRarity(c);
        if (RARE_TIERS.has(c.rarity) && !characterCatalog.has(Number(c.id))) {
          characterCatalog.set(Number(c.id), c);
          restored++;
        }
      });
      if (restored > 0) {
        cachedRarityPools = null;
        const cntEl = document.getElementById("settingsCatalogCount");
        if (cntEl) cntEl.textContent = String(characterCatalog.size);
      }
    })();

    // تفعيل التحديث التلقائي في الخلفية وعند فتح تبويب النوادر
    document.addEventListener("click", (e) => {
      if (e.target?.closest?.('.nav-btn[data-tab="viewCodex"]')) {
        setTimeout(() => {
          upgradeCodexFooterControl();
          runOneDeepStep(false);
        }, 300);
      }
    });

    upgradeCodexFooterControl();
  })();
  /* === نظام دعوة الأصدقاء مقابل الجواهر (+200 💎 للطرفين) === */
  (function initFriendReferralSystem() {
    const REWARD_GEMS = 200;
    const MAX_INVITES = 25;
    const CLAIMED_LOCAL_KEY = "monarch_ref_claimed_v1";
    const FALLBACK_SHARE_URL = "https://ssammouris-ship-it.github.io/monarch-card/";

    let isSubmittingRef = false;
    let rewardsListenerAttached = false;

    const RL = {
      ar: {
        title: "🤝 ادعُ صديقاً واربح 200 💎 لكما معاً!",
        sub: "شارك كود دعوتك مع أصدقائك؛ عند تفعيله يحصل كل منكما على 200 جوهرة فوراً.",
        myCode: "كود دعوتك:",
        copy: "📋 نسخ",
        share: "📤 مشاركة",
        copied: "📋 تم نسخ كود الدعوة!",
        ph: "أدخل كود صديقك (مثلاً: ACL-XXXX)",
        claim: "استلام 200 💎",
        claimedDone: "✅ تم تفعيل كود دعوة سابقاً في هذا الحساب",
        countLbl: "الأصدقاء المدعوون",
        errOffline: "⚠️ تحتاج للاتصال بالإنترنت لتفعيل كود الدعوة!",
        errInvalid: "⚠️ أدخل كود دعوة صحيح أولاً!",
        errSelf: "❌ لا يمكنك استعمال كود دعوتك الخاص!",
        errAlready: "⚠️ لقد استعملت كود دعوة من قبل في حسابك!",
        errNotFound: "❌ كود الدعوة غير موجود! تأكد من الكتابة الصحيحة.",
        errMax: "⚠️ وصل صاحب هذا الكود للحد الأقصى من الدعوات.",
        okClaimed: "🎉 مبروك! تم تفعيل كود صديقك وحصلت على +200 💎",
        okRewarded: "🎉 صديقك {name} استعمل كود دعوتك! حصلت على +200 💎",
        shareTitle: "أساطير بطاقات الأنمي",
        shareMsg: "⚔️ انضم إليّ في لعبة أساطير بطاقات الأنمي! استعمل كود دعوتي ({code}) في المتجر لتحصل على 200 جوهرة مجانية 💎:\n{url}"
      },
      en: {
        title: "🤝 Invite a Friend & Both Get 200 💎!",
        sub: "Share your invite code — when a friend redeems it, you both get 200 Gems instantly.",
        myCode: "Your Invite Code:",
        copy: "📋 Copy",
        share: "📤 Share",
        copied: "📋 Invite code copied!",
        ph: "Enter friend's code (e.g. ACL-XXXX)",
        claim: "Claim 200 💎",
        claimedDone: "✅ Referral code already redeemed on this account",
        countLbl: "Friends Invited",
        errOffline: "⚠️ Internet connection required!",
        errInvalid: "⚠️ Please enter a valid invite code!",
        errSelf: "❌ You cannot use your own invite code!",
        errAlready: "⚠️ You already redeemed an invite code!",
        errNotFound: "❌ Invite code not found!",
        errMax: "⚠️ This player reached the max invite limit.",
        okClaimed: "🎉 Invite code redeemed! You received +200 💎",
        okRewarded: "🎉 {name} used your invite code! You earned +200 💎",
        shareTitle: "Anime Card Legends",
        shareMsg: "⚔️ Join me in Anime Card Legends! Enter my invite code ({code}) in the Shop to get 200 FREE Gems 💎:\n{url}"
      },
      fr: {
        title: "🤝 Invite un ami : +200 💎 chacun !",
        sub: "Partage ton code : dès qu'un ami l'utilise, vous gagnez tous les deux 200 Gemmes.",
        myCode: "Ton code d'invitation :",
        copy: "📋 Copier",
        share: "📤 Partager",
        copied: "📋 Code copié !",
        ph: "Code d'un ami (ex: ACL-XXXX)",
        claim: "Recevoir 200 💎",
        claimedDone: "✅ Code d'invitation déjà utilisé sur ce compte",
        countLbl: "Amis invités",
        errOffline: "⚠️ Connexion Internet requise !",
        errInvalid: "⚠️ Entre un code valide !",
        errSelf: "❌ Impossible d'utiliser ton propre code !",
        errAlready: "⚠️ Tu as déjà utilisé un code d'invitation !",
        errNotFound: "❌ Code introuvable !",
        errMax: "⚠️ Ce joueur a atteint la limite d'invitations.",
        okClaimed: "🎉 Code activé ! +200 💎 reçues",
        okRewarded: "🎉 {name} a utilisé ton code ! +200 💎 gagnées",
        shareTitle: "Anime Card Legends",
        shareMsg: "⚔️ Rejoins-moi sur Anime Card Legends ! Utilise mon code ({code}) dans la boutique pour gagner 200 Gemmes 💎 :\n{url}"
      },
      ja: {
        title: "🤝 友達招待で2人とも200 💎獲得！",
        sub: "招待コードをシェアしよう！友達が入力するとお互いに200ジェム獲得できます。",
        myCode: "あなたの招待コード:",
        copy: "📋 コピー",
        share: "📤 シェア",
        copied: "📋 コピーしました！",
        ph: "友達のコードを入力 (例: ACL-XXXX)",
        claim: "200 💎 獲得",
        claimedDone: "✅ このアカウントは招待コード使用済みです",
        countLbl: "招待した人数",
        errOffline: "⚠️ インターネット接続が必要です！",
        errInvalid: "⚠️ 正しいコードを入力してください！",
        errSelf: "❌ 自分のコードは使えません！",
        errAlready: "⚠️ すでに招待コードを使用済みです！",
        errNotFound: "❌ コードが見つかりません！",
        errMax: "⚠️ このコードは招待上限に達しました。",
        okClaimed: "🎉 招待コード適用！+200 💎 獲得",
        okRewarded: "🎉 {name} さんがあなたのコードを使用！+200 💎 獲得",
        shareTitle: "アニメカード・レジェンド",
        shareMsg: "⚔️ アニメカード・レジェンドで一緒に遊ぼう！ショップで招待コード ({code}) を入力すると200ジェム無料 💎:\n{url}"
      }
    };

    function rtx(key) {
      const pack = RL[state?.lang] || RL.ar;
      return pack[key] || RL.ar[key] || key;
    }

    function getRefDb() {
      if (typeof firebase !== "undefined" && typeof firebase.database === "function") {
        try { return firebase.database(); } catch (_) {}
      }
      return typeof db !== "undefined" ? db : null;
    }

    function makeInviteCode() {
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let seg = "";
      for (let i = 0; i < 5; i++) {
        seg += alphabet[Math.floor(Math.random() * alphabet.length)];
      }
      return "ACL-" + seg;
    }

    function ensureInviteFields() {
      ensureStateIntegrity();
      let dirty = false;
      if (!state.inviteCode || typeof state.inviteCode !== "string") {
        state.inviteCode = makeInviteCode();
        dirty = true;
      }
      if (typeof state.inviteCount !== "number") {
        state.inviteCount = Math.max(0, Number(state.inviteCount || 0));
      }
      if (!state.referredBy) {
        const localClaimed = localStorage.getItem(CLAIMED_LOCAL_KEY);
        if (localClaimed) state.referredBy = localClaimed;
      }
      if (dirty) flushSaveNow();
    }

    function getShareLink() {
      const isLiveWeb =
        location.protocol.startsWith("http") &&
        location.hostname &&
        location.hostname !== "localhost" &&
        !location.hostname.startsWith("127.");
      const base = isLiveWeb ? `${location.origin}${location.pathname}` : FALLBACK_SHARE_URL;
      return `${base}?ref=${encodeURIComponent(state.inviteCode)}`;
    }

    async function registerMyCodeInFirebase() {
      const database = getRefDb();
      if (!database || !navigator.onLine) return;
      ensureInviteFields();
      try {
        await database.ref(`referrals/codes/${state.inviteCode}`).update({
          uid: state.uid,
          name: state.name || "Player",
          updatedAt: Date.now()
        });
      } catch (_) {}
    }

    function listenForReferralRewards() {
      if (rewardsListenerAttached) return;
      const database = getRefDb();
      if (!database || !navigator.onLine) return;
      rewardsListenerAttached = true;

      const rewardsRef = database.ref(`referrals/rewards/${state.uid}`);
      rewardsRef.on("value", (snap) => {
        if (!snap.exists()) return;
        const entries = snap.val() || {};
        Object.entries(entries).forEach(([key, entry]) => {
          if (!entry || entry.claimed === true) return;
          const flagRef = database.ref(`referrals/rewards/${state.uid}/${key}/claimed`);
          flagRef.transaction(
            (curr) => {
              if (curr === true) return;
              return true;
            },
            (err, committed) => {
              if (err || !committed) return;
              const gemsVal = Number(entry.gems || REWARD_GEMS);
              const friendName = entry.fromName || "Friend";
              state.gems = Number(state.gems || 0) + gemsVal;
              state.inviteCount = Number(state.inviteCount || 0) + 1;
              if (typeof pushInboxLog === "function") {
                pushInboxLog(`🤝 ${friendName}: +${gemsVal} 💎`);
              }
              flushSaveNow();
              updateHud();
              renderInviteBox();
              if (typeof playSfx === "function") playSfx("win");
              showToast(rtx("okRewarded").replace("{name}", friendName));
            }
          );
        });
      });
    }

    async function redeemFriendInviteCode() {
      if (isSubmittingRef) return;
      ensureInviteFields();

      if (!navigator.onLine) return showToast(rtx("errOffline"));
      const database = getRefDb();
      if (!database) return showToast(rtx("errOffline"));

      if (state.referredBy || localStorage.getItem(CLAIMED_LOCAL_KEY)) {
        return showToast(rtx("errAlready"));
      }

      const inp = document.getElementById("friendInviteInput");
      const btn = document.getElementById("btnClaimInvite");
      const code = String(inp?.value || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");

      if (!code || code.length < 5) return showToast(rtx("errInvalid"));
      if (code === state.inviteCode) return showToast(rtx("errSelf"));

      isSubmittingRef = true;
      if (btn) btn.disabled = true;

      try {
        // 1) التحقق من أن هذا الحساب لم يستعمل كود دعوة سابقاً في السيرفر
        const claimedSnap = await database.ref(`referrals/claimedBy/${state.uid}`).once("value");
        if (claimedSnap.exists()) {
          const prevCode = claimedSnap.val()?.code || "USED";
          state.referredBy = prevCode;
          localStorage.setItem(CLAIMED_LOCAL_KEY, prevCode);
          flushSaveNow();
          renderInviteBox();
          showToast(rtx("errAlready"));
          return;
        }

        // 2) البحث عن صاحب كود الدعوة
        const codeSnap = await database.ref(`referrals/codes/${code}`).once("value");
        if (!codeSnap.exists()) {
          showToast(rtx("errNotFound"));
          return;
        }

        const owner = codeSnap.val() || {};
        if (!owner.uid || owner.uid === state.uid) {
          showToast(rtx("errSelf"));
          return;
        }

        // 3) التحقق من عدم تجاوز الحد الأقصى لدعوات صاحب الكود
        const ownerRewardsSnap = await database.ref(`referrals/rewards/${owner.uid}`).once("value");
        const existingCount = ownerRewardsSnap.exists()
          ? Object.keys(ownerRewardsSnap.val() || {}).length
          : 0;
        if (existingCount >= MAX_INVITES) {
          showToast(rtx("errMax"));
          return;
        }

        const svTs = window.firebase?.database?.ServerValue?.TIMESTAMP || Date.now();

        // 4) تسجيل الاستعمال وإرسال المكافأة لصاحب الكود
        await Promise.all([
          database.ref(`referrals/claimedBy/${state.uid}`).set({
            code,
            inviterUid: owner.uid,
            at: svTs
          }),
          database.ref(`referrals/rewards/${owner.uid}/${state.uid}`).set({
            fromUid: state.uid,
            fromName: state.name || "Player",
            gems: REWARD_GEMS,
            claimed: false,
            at: svTs
          })
        ]);

        // 5) منح المكافأة الفورية للصديق الجديد
        state.gems = Number(state.gems || 0) + REWARD_GEMS;
        state.referredBy = code;
        localStorage.setItem(CLAIMED_LOCAL_KEY, code);
        if (typeof pushInboxLog === "function") {
          pushInboxLog(`🤝 ${code}: +${REWARD_GEMS} 💎`);
        }

        flushSaveNow();
        updateHud();
        renderInviteBox();
        if (typeof playSfx === "function") playSfx("win");
        showToast(rtx("okClaimed"));
      } catch (_) {
        showToast(rtx("errOffline"));
      } finally {
        isSubmittingRef = false;
        if (btn) btn.disabled = false;
      }
    }

    async function shareInviteNow() {
      ensureInviteFields();
      registerMyCodeInFirebase();
      const url = getShareLink();
      const text = rtx("shareMsg").replace("{code}", state.inviteCode).replace("{url}", url);

      if (navigator.share) {
        try {
          await navigator.share({ title: rtx("shareTitle"), text, url });
          return;
        } catch (_) {}
      }

      try {
        await navigator.clipboard.writeText(text);
        showToast(rtx("copied"));
      } catch (_) {
        showToast(state.inviteCode);
      }
    }

    function renderInviteBox() {
      const grid = document.getElementById("shopPacksGrid");
      if (!grid || !grid.parentElement) return;
      ensureInviteFields();

      let box = document.getElementById("inviteFriendBox");
      if (!box) {
        box = document.createElement("div");
        box.id = "inviteFriendBox";
        box.style.cssText =
          "background:linear-gradient(145deg,#0f172a,#172554);border:1px solid rgba(56,189,248,0.48);border-radius:14px;padding:12px;margin:0 0 12px 0;";
        const promoBox = document.getElementById("promoCodeBox");
        if (promoBox && promoBox.parentElement === grid.parentElement) {
          promoBox.insertAdjacentElement("afterend", box);
        } else {
          grid.parentElement.insertBefore(box, grid);
        }
      }

      const alreadyClaimed = Boolean(state.referredBy || localStorage.getItem(CLAIMED_LOCAL_KEY));
      const urlRefParam = (() => {
        try { return new URLSearchParams(location.search).get("ref") || ""; } catch (_) { return ""; }
      })();

      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <div style="font-weight:900;font-size:0.88rem;color:#38bdf8;">${rtx("title")}</div>
          <span style="font-size:0.72rem;font-weight:800;color:#fbbf24;background:rgba(245,158,11,0.16);padding:2px 8px;border-radius:999px;white-space:nowrap;">
            ${rtx("countLbl")}: ${Number(state.inviteCount || 0)}/${MAX_INVITES}
          </span>
        </div>
        <div style="font-size:0.75rem;color:#cbd5e1;margin-bottom:9px;line-height:1.45;">${rtx("sub")}</div>

        <div style="display:flex;align-items:center;gap:6px;background:#020617;border:1px solid #334155;border-radius:10px;padding:7px 9px;margin-bottom:9px;">
          <span style="font-size:0.74rem;color:#94a3b8;">${rtx("myCode")}</span>
          <b style="flex:1;color:#fde047;font-size:0.9rem;letter-spacing:0.5px;direction:ltr;text-align:center;">${state.inviteCode}</b>
          <button type="button" id="btnCopyInviteCode" style="padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:0.75rem;font-weight:800;cursor:pointer;">${rtx("copy")}</button>
          <button type="button" id="btnShareInviteCode" style="padding:6px 10px;border-radius:8px;border:none;background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff;font-size:0.75rem;font-weight:800;cursor:pointer;">${rtx("share")}</button>
        </div>

        ${
          alreadyClaimed
            ? `<div style="font-size:0.76rem;color:#4ade80;font-weight:700;text-align:center;padding:6px;border-radius:8px;background:rgba(34,197,94,0.12);">${rtx("claimedDone")}</div>`
            : `<div style="display:flex;gap:8px;">
                <input id="friendInviteInput" type="text" value="${urlRefParam}" placeholder="${rtx("ph")}"
                  style="flex:1;min-width:0;padding:9px 10px;border-radius:10px;border:1px solid #334155;background:#020617;color:#fff;font-size:0.82rem;text-transform:uppercase;direction:ltr;" />
                <button id="btnClaimInvite" type="button"
                  style="padding:9px 12px;border:none;border-radius:10px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;font-weight:900;font-size:0.8rem;cursor:pointer;white-space:nowrap;">
                  ${rtx("claim")}
                </button>
              </div>`
        }
      `;

      box.querySelector("#btnCopyInviteCode")?.addEventListener("click", async () => {
        if (typeof playSfx === "function") playSfx("click");
        registerMyCodeInFirebase();
        try {
          await navigator.clipboard.writeText(state.inviteCode);
          showToast(rtx("copied"));
        } catch (_) {
          showToast(state.inviteCode);
        }
      });

      box.querySelector("#btnShareInviteCode")?.addEventListener("click", () => {
        if (typeof playSfx === "function") playSfx("click");
        shareInviteNow();
      });

      box.querySelector("#btnClaimInvite")?.addEventListener("click", redeemFriendInviteCode);
    }

    window._monarchRefreshInviteUi = renderInviteBox;
    const origRenderShopRef = renderShop;
    renderShop = function () {
      origRenderShopRef.apply(this, arguments);
      renderInviteBox();
    };

    ensureInviteFields();
    registerMyCodeInFirebase();
    listenForReferralRewards();
    setTimeout(renderInviteBox, 650);

    window.addEventListener("online", () => {
      registerMyCodeInFirebase();
      listenForReferralRewards();
    });
  })();
  /* === الإصلاح 6: تعدد نسخ UR/SSR لحساب واحد + ربح النوادر أوفلاين + إصلاح صور لغز الظل === */
  (function initMultiSlotOfflineRaresAndShadowFix() {
    const REGISTRY_CACHE_KEY = "monarch_limited_registry_cache_v1";
    const OFFLINE_CLAIMS_KEY = "monarch_offline_rare_claims_v1";

    let srvOffset = 0;
    let registrySynced = false;
    const pendingSlotKeys = new Set();
    const verifiedOfflineImgIds = new Set();
    let lastShadowCharId = null;

    const srvNow = () => Date.now() + srvOffset;
    const srvTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || srvNow());

    function getRealtimeDb() {
      if (typeof db !== "undefined" && db) return db;
      if (typeof firebase !== "undefined" && firebase.database) {
        try { return firebase.database(); } catch (_) {}
      }
      return null;
    }

    function saveRegistryCache() {
      try { localStorage.setItem(REGISTRY_CACHE_KEY, JSON.stringify(limitedRegistry || {})); } catch (_) {}
    }

    function loadRegistryCache() {
      try {
        const raw = JSON.parse(localStorage.getItem(REGISTRY_CACHE_KEY) || "null");
        if (raw && typeof raw === "object") {
          limitedRegistry = { ...raw, ...(limitedRegistry || {}) };
        }
      } catch (_) {}
    }

    function readOfflineClaims() {
      try {
        const arr = JSON.parse(localStorage.getItem(OFFLINE_CLAIMS_KEY) || "[]");
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function writeOfflineClaims(arr) {
      try { localStorage.setItem(OFFLINE_CLAIMS_KEY, JSON.stringify(arr || [])); } catch (_) {}
    }

    function queueOfflineClaim(entry) {
      const list = readOfflineClaims();
      const exists = list.some(
        (x) => Number(x.charId) === Number(entry.charId) && Number(x.slot) === Number(entry.slot)
      );
      if (!exists) {
        list.push(entry);
        writeOfflineClaims(list);
      }
    }

    function removeOfflineClaim(charId, slot) {
      const list = readOfflineClaims().filter(
        (x) => !(Number(x.charId) === Number(charId) && Number(x.slot) === Number(slot))
      );
      writeOfflineClaims(list);
    }

    function getCardSerials(card, maxCopies) {
      const cap = Number(maxCopies || LIMITED_CAPS[card?.rarity] || 1);
      let arr = Array.isArray(card?.serials)
        ? card.serials.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= cap)
        : [];
      arr = Array.from(new Set(arr));
      if (!arr.length && card?.serial) {
        arr.push(Math.min(cap, Math.max(1, Number(card.serial) || 1)));
      }
      const expected = Math.min(cap, Math.max(1, Number(card?.copies || card?.count || arr.length || 1)));
      for (let s = 1; s <= cap && arr.length < expected; s++) {
        if (!arr.includes(s)) arr.push(s);
      }
      arr.sort((a, b) => a - b);
      return arr;
    }

    function isOwnerActive(ow, rarity) {
      if (!isValidOwner(ow)) return false;
      if (ow.uid === state.uid) return true;
      const maxIdleMs = (INACTIVITY_DAYS[rarity] || 30) * DAY_MS;
      if (ow.lastActiveAt && srvNow() - Number(ow.lastActiveAt) > maxIdleMs) return false;
      return true;
    }

    /* -------------------------------------------------------
       1) إصلاح الصورة البديلة (تعمل بدون أخطاء في جميع النوافذ + بدون كشف الاسم في الألغاز)
    ------------------------------------------------------- */
    makeFallbackSvg = function (name, rarity) {
      const safe = encodeURIComponent((name || "Hero").slice(0, 14));
      const r = encodeURIComponent(rarity || "R");
      return `data:image/svg+xml;charset=utf-8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27300%27 height=%27420%27><defs><linearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%271%27><stop offset=%270%25%27 stop-color=%27%231b2345%27/><stop offset=%27100%25%27 stop-color=%27%230b0f1e%27/></linearGradient></defs><rect width=%27100%25%27 height=%27100%25%27 fill=%27url(%23g)%27/><text x=%2750%25%27 y=%2746%25%27 fill=%27%23f5c542%27 font-size=%2742%27 font-weight=%27bold%27 text-anchor=%27middle%27>${r}</text><text x=%2750%25%27 y=%2758%25%27 fill=%27%23ffffff%27 font-size=%2720%27 text-anchor=%27middle%27>${safe}</text></svg>`;
    };

    function makeMysteryFallbackSvg(rarity) {
      const r = encodeURIComponent(rarity || "?");
      return `data:image/svg+xml;charset=utf-8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27300%27 height=%27420%27><defs><linearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%271%27><stop offset=%270%25%27 stop-color=%27%231b2345%27/><stop offset=%27100%25%27 stop-color=%27%230b0f1e%27/></linearGradient></defs><rect width=%27100%25%27 height=%27100%25%27 fill=%27url(%23g)%27/><text x=%2750%25%27 y=%2752%25%27 fill=%27%23a855f7%27 font-size=%2792%27 font-weight=%27bold%27 text-anchor=%27middle%27>?</text><text x=%2750%25%27 y=%2769%25%27 fill=%27%23f5c542%27 font-size=%2724%27 font-weight=%27bold%27 text-anchor=%27middle%27>${r}</text></svg>`;
    }

    /* -------------------------------------------------------
       2) دعم امتلاك نفس اللاعب لجميع نسخ UR/SSR + السحب أوفلاين
    ------------------------------------------------------- */
    getCleanOwnersForChar = function (cid, maxCopies) {
      const map = new Map();
      const numCid = Number(cid);
      const remote = limitedRegistry[numCid]?.owners || limitedRegistry[String(numCid)]?.owners || {};
      const ch = characterCatalog.get(numCid);
      const rarity = ch?.rarity || (maxCopies === 1 ? "SP" : maxCopies === 3 ? "UR" : "SSR");

      if (maxCopies === 1) {
        const spCandidates = [];
        Object.entries(remote).forEach(([slot, ow]) => {
          if (!isOwnerActive(ow, rarity)) return;
          spCandidates.push({
            slot: Number(slot) || 1,
            ow,
            claimedAt: Number(ow.claimedAt || 0) || Number.MAX_SAFE_INTEGER
          });
        });
        if (spCandidates.length) {
          spCandidates.sort((a, b) => (a.claimedAt - b.claimedAt) || (a.slot - b.slot));
          map.set("1", spCandidates[0].ow);
        }
      } else {
        Object.entries(remote).forEach(([slot, ow]) => {
          const slotNum = Number(slot);
          if (!Number.isInteger(slotNum) || slotNum < 1 || slotNum > maxCopies) return;
          if (!isOwnerActive(ow, rarity)) return;
          map.set(String(slotNum), ow);
        });
      }

      if (!registrySynced) {
        state.inventory.forEach((c) => {
          if (Number(c.charId) === numCid && LIMITED_CAPS[c.rarity]) {
            const slots = getCardSerials(c, maxCopies);
            slots.forEach((s) => {
              if (!map.has(String(s))) {
                map.set(String(s), {
                  uid: state.uid,
                  name: state.name,
                  claimedAt: c.acquiredAt || srvNow(),
                  lastActiveAt: srvNow()
                });
              }
            });
          }
        });
      }
      return map;
    };

    function convertSlotToChallengeCard(charId, slot, rarity, cardName, grantChallenge = false) {
      const numCid = Number(charId);
      const idx = state.inventory.findIndex(
        (c) => Number(c.charId) === numCid && LIMITED_CAPS[c.rarity]
      );
      if (idx === -1) return false;

      const card = state.inventory[idx];
      const cap = LIMITED_CAPS[card.rarity] || 1;
      const slots = getCardSerials(card, cap).filter((s) => s !== Number(slot));

      if (slots.length === 0) {
        state.inventory.splice(idx, 1);
      } else {
        card.serials = slots;
        card.serial = slots[0];
        card.copies = slots.length;
        card.count = slots.length;
        card.maxCopies = cap;
      }

      ensureStateIntegrity();
      if (grantChallenge) {
        if (typeof window._monarchAddChallengeShard === "function") {
          window._monarchAddChallengeShard(rarity, 1);
        } else {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        }
      }
      flushSaveNow();
      updateHud();
      renderInventory(false);
      renderCodex();

      if (grantChallenge) {
        const msgs = {
          ar: `⚔️ ${cardName} #${slot} محجوزة للاعب آخر — أُضيفت لشظايا التحدي (+1 ${rarity})`,
          en: `⚔️ ${cardName} #${slot} is owned by another player — added to Challenge Shards (+1 ${rarity})`,
          fr: `⚔️ ${cardName} #${slot} appartient à un autre joueur — ajouté aux Éclats Défi (+1 ${rarity})`,
          ja: `⚔️ ${cardName} #${slot} は他プレイヤーが所有中 — 挑戦シャードに追加 (+1 ${rarity})`
        };
        showToast(msgs[state.lang] || msgs.en);
      }
      return true;
    }

    function claimSlotAtomic(charId, slot, rarity, cardName, onFailConvert, grantChallenge = false) {
      const database = getRealtimeDb();
      const numCid = Number(charId);
      const numSlot = Number(slot);
      if (!database || !navigator.onLine) {
        queueOfflineClaim({ charId: numCid, slot: numSlot, rarity, name: cardName, at: Date.now() });
        return;
      }

      const key = `${numCid}_${numSlot}`;
      pendingSlotKeys.add(key);

      const ref = database.ref(`limitedCards/${numCid}/owners/${numSlot}`);
      ref.transaction(
        (current) => {
          if (current && isValidOwner(current) && current.uid !== state.uid) {
            if (isOwnerActive(current, rarity)) return; // مملوكة فعلاً للاعب آخر
          }
          return {
            uid: state.uid,
            name: state.name,
            claimedAt: current?.uid === state.uid && current.claimedAt ? current.claimedAt : srvTs(),
            lastActiveAt: srvTs()
          };
        },
        (err, committed, snap) => {
          pendingSlotKeys.delete(key);
          if (err) return;

          if (committed) {
            removeOfflineClaim(numCid, numSlot);
            if (!limitedRegistry[numCid]) limitedRegistry[numCid] = { owners: {} };
            if (!limitedRegistry[numCid].owners) limitedRegistry[numCid].owners = {};
            limitedRegistry[numCid].owners[numSlot] = snap?.val() || {
              uid: state.uid,
              name: state.name,
              claimedAt: srvNow(),
              lastActiveAt: srvNow()
            };
            saveRegistryCache();
          } else if (onFailConvert) {
            removeOfflineClaim(numCid, numSlot);
            const maxCopies = LIMITED_CAPS[rarity] || 1;
            const owners = getCleanOwnersForChar(numCid, maxCopies);
            let altSlot = null;
            for (let s = 1; s <= maxCopies; s++) {
              if (!owners.has(String(s))) { altSlot = s; break; }
            }

            if (altSlot) {
              const card = state.inventory.find((c) => Number(c.charId) === numCid);
              if (card) {
                const slots = getCardSerials(card, maxCopies).filter((s) => s !== numSlot);
                if (!slots.includes(altSlot)) slots.push(altSlot);
                slots.sort((a, b) => a - b);
                card.serials = slots;
                card.serial = slots[0];
                card.copies = slots.length;
                card.count = slots.length;
                flushSaveNow();
              }
              claimSlotAtomic(numCid, altSlot, rarity, cardName, true, grantChallenge);
            } else {
              convertSlotToChallengeCard(numCid, numSlot, rarity, cardName, grantChallenge);
            }
          }
        }
      );
    }

    const prevGrant = grantPulledCharacter;
    grantPulledCharacter = function (chosen, forcedRarity = null) {
      ensureStateIntegrity();
      const rarity = forcedRarity || chosen.rarity || "N";
      const maxCopies = LIMITED_CAPS[rarity] || null;
      if (!maxCopies) return prevGrant.apply(this, arguments);

      const numCid = Number(chosen.id);
      const normName = String(chosen.name || "").trim().toLowerCase();
      const existing = state.inventory.find(
        (c) => Number(c.charId) === numCid || String(c.name || "").trim().toLowerCase() === normName
      );

      // فرض الاتصال والمزامنة لأي بطاقة SP لمنع امتلاك لاعبين لنفس البطاقة #1/1 نهائياً
      if (rarity === "SP" && (!navigator.onLine || !registrySynced || !getRealtimeDb())) {
        state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
      }

      // البحث عن أول خانة متاحة (سواء أونلاين أو أوفلاين للرتب غير SP من السجل المحفوظ)
      const owners = getCleanOwnersForChar(numCid, maxCopies);
      let freeSlot = null;
      for (let s = 1; s <= maxCopies; s++) {
        if (!owners.has(String(s))) {
          freeSlot = s;
          break;
        }
      }

      // تتحول إلى شظية تحدي فقط عند السحب الفعلي عندما تمتلئ جميع الخانات المتاحة
      if (!freeSlot) {
        return { card: chosen, rarity, status: "challenge_card", serial: null, maxCopies };
      }

      // حجز فوري محلياً (يمنع تكرار نفس الخانة عند الشراء بالجملة أو أوفلاين)
      if (!limitedRegistry[numCid]) limitedRegistry[numCid] = { owners: {} };
      if (!limitedRegistry[numCid].owners) limitedRegistry[numCid].owners = {};
      limitedRegistry[numCid].owners[freeSlot] = {
        uid: state.uid,
        name: state.name,
        claimedAt: srvNow(),
        lastActiveAt: srvNow()
      };
      saveRegistryCache();

      let targetCard = existing;
      if (existing) {
        const slots = getCardSerials(existing, maxCopies);
        if (!slots.includes(freeSlot)) slots.push(freeSlot);
        slots.sort((a, b) => a - b);
        existing.serials = slots;
        existing.serial = slots[0];
        existing.maxCopies = maxCopies;
        existing.copies = slots.length;
        existing.count = slots.length;
      } else {
        targetCard = {
          uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          charId: numCid,
          name: chosen.name,
          nativeName: chosen.nativeName || "",
          altNames: Array.isArray(chosen.altNames) ? chosen.altNames : [],
          anime: chosen.anime || "Anime Legend",
          genres: Array.isArray(chosen.genres) ? chosen.genres : [],
          image: chosen.image,
          bioEn: chosen.bioEn || "",
          favorites: Number(chosen.favorites || 0),
          rarity,
          serial: freeSlot,
          serials: [freeSlot],
          maxCopies,
          copies: 1,
          count: 1,
          acquiredAt: Date.now()
        };
        state.inventory.push(targetCard);
      }

      if (navigator.onLine && registrySynced && getRealtimeDb()) {
        claimSlotAtomic(numCid, freeSlot, rarity, chosen.name, true, true);
      } else {
        queueOfflineClaim({ charId: numCid, slot: freeSlot, rarity, name: chosen.name, at: Date.now() });
      }

      return {
        card: targetCard,
        rarity,
        status: existing ? "copy" : "new",
        serial: freeSlot,
        maxCopies
      };
    };

    // تحديث المزامنة السحابية لتشمل جميع النسخ التي يملكها اللاعب من نفس UR/SSR
    let lastMultiSyncAt = 0;
    syncPlayerToCloud = async function (forceLimited = false) {
      const database = getRealtimeDb();
      if (!database || !navigator.onLine) return;
      const now = srvNow();
      const rankObj = getRankByTrophies(state.trophies);
      const spCount = state.inventory.filter((c) => c.rarity === "SP").length;
      const rareCount = state.inventory.reduce(
        (sum, c) => sum + (LIMITED_CAPS[c.rarity] ? Math.max(1, Number(c.copies || 1)) : 0),
        0
      );

      const spSeenIds = new Set();
      const spSeenNames = new Set();
      const spCardsPayload = state.inventory
        .filter((c) => {
          if (!c || c.rarity !== "SP") return false;
          const cid = Number(c.charId || c.id || 0);
          const nm = String(c.name || "").trim().toLowerCase();
          if (cid && spSeenIds.has(cid)) return false;
          if (nm && spSeenNames.has(nm)) return false;
          if (registrySynced && cid) {
            const spOwners = getCleanOwnersForChar(cid, 1);
            const owner1 = spOwners.get("1");
            if (owner1 && owner1.uid !== state.uid) return false;
            if (!owner1) return false;
          }
          if (cid) spSeenIds.add(cid);
          if (nm) spSeenNames.add(nm);
          return true;
        })
        .slice(0, 40)
        .map((c) => ({
          id: Number(c.charId || c.id || 0),
          name: c.name || "",
          anime: c.anime || "",
          image: c.image || "",
          serial: 1
        }));

      database.ref(`players/${state.uid}`).update({
        uid: state.uid,
        name: state.name,
        trophies: Number(state.trophies || 0),
        spCount,
        rareCount,
        totalCards: state.inventory.length,
        avatar: state.avatar || "",
        title: state.title || "",
        rankIcon: rankObj.icon,
        rankId: rankObj.id,
        spCards: spCardsPayload,
        shieldUntil: state.shieldUntil || 0,
        lastActive: srvTs()
      }).catch(() => {});

      if (!registrySynced) return;
      if (!forceLimited && now - lastMultiSyncAt < 120000) return;
      lastMultiSyncAt = now;

      for (let i = 0; i < state.inventory.length; i++) {
        const card = state.inventory[i];
        const max = LIMITED_CAPS[card.rarity];
        if (!max || !card.charId) continue;
        const slots = getCardSerials(card, max);
        slots.forEach((slot) => {
          const remoteOwner = limitedRegistry[card.charId]?.owners?.[slot];
          if (remoteOwner && remoteOwner.uid === state.uid) {
            database.ref(`limitedCards/${card.charId}/owners/${slot}`).update({
              name: state.name,
              lastActiveAt: srvTs()
            }).catch(() => {});
          }
        });
      }
    };

    // مطابقة النسخ المتعددة مع السيرفر بدون أي منح تلقائي لبطاقات التحدي أو الشظايا
    let lastReconcileAt = 0;
    function reconcileMultiSlotRares(forceNow = false) {
      if (!registrySynced || !navigator.onLine) return;
      const pendingOffline = readOfflineClaims();
      if (!forceNow && pendingOffline.length === 0) {
        if (isGameplayBusy() || Date.now() - lastReconcileAt < 10000) return;
      }
      lastReconcileAt = Date.now();

      // 1) تأكيد حجز البطاقات التي ربحها اللاعب أثناء اللعب أوفلاين (بدون تحويل تلقائي لبطاقات تحدي)
      if (pendingOffline.length > 0) {
        pendingOffline.forEach((item) => {
          const key = `${item.charId}_${item.slot}`;
          if (!pendingSlotKeys.has(key)) {
            claimSlotAtomic(item.charId, item.slot, item.rarity, item.name, true, false);
          }
        });
      }

      // 2) مطابقة جميع البطاقات النادرة في المخزون مع السيرفر
      const offlineMap = new Set(readOfflineClaims().map((x) => `${x.charId}_${x.slot}`));
      let changed = false;

      for (let i = state.inventory.length - 1; i >= 0; i--) {
        const card = state.inventory[i];
        const max = LIMITED_CAPS[card.rarity];
        if (!max || !card.charId) continue;

        const cid = Number(card.charId);
        const owners = getCleanOwnersForChar(cid, max);
        const remoteMySlots = [];
        owners.forEach((ow, s) => {
          if (ow.uid === state.uid) remoteMySlots.push(Number(s));
        });

        const localSlots = getCardSerials(card, max);
        const finalSlots = new Set(remoteMySlots);

        for (let k = 0; k < localSlots.length; k++) {
          const s = localSlots[k];
          if (finalSlots.has(s)) continue;
          const sk = `${cid}_${s}`;
          if (pendingSlotKeys.has(sk) || offlineMap.has(sk)) {
            finalSlots.add(s);
            continue;
          }

          if (!owners.has(String(s))) {
            finalSlots.add(s);
            claimSlotAtomic(cid, s, card.rarity, card.name, true, false);
          } else {
            let alt = null;
            for (let m = 1; m <= max; m++) {
              if (!owners.has(String(m)) && !finalSlots.has(m)) { alt = m; break; }
            }
            if (alt) {
              finalSlots.add(alt);
              claimSlotAtomic(cid, alt, card.rarity, card.name, true, false);
            } else {
              changed = true;
            }
          }
        }

        const sortedSlots = Array.from(finalSlots).sort((a, b) => a - b);
        if (sortedSlots.length === 0) {
          state.inventory.splice(i, 1);
          changed = true;
        } else {
          const prevStr = (card.serials || []).join(",");
          const nextStr = sortedSlots.join(",");
          if (prevStr !== nextStr || card.copies !== sortedSlots.length || card.serial !== sortedSlots[0]) {
            card.serials = sortedSlots;
            card.serial = sortedSlots[0];
            card.copies = sortedSlots.length;
            card.count = sortedSlots.length;
            card.maxCopies = max;
            changed = true;
          }
        }
      }

      // إزالة أي تكرار لبطاقات SP داخل المخزون نفسه وضبط الرقم التسلسلي على 1/1 دائماً
      const seenSpCid = new Set();
      const seenSpName = new Set();
      for (let i = state.inventory.length - 1; i >= 0; i--) {
        const card = state.inventory[i];
        if (!card || card.rarity !== "SP") continue;
        const cid = Number(card.charId || card.id || 0);
        const nm = String(card.name || "").trim().toLowerCase();
        if ((cid && seenSpCid.has(cid)) || (nm && seenSpName.has(nm))) {
          state.inventory.splice(i, 1);
          changed = true;
          continue;
        }
        if (cid) seenSpCid.add(cid);
        if (nm) seenSpName.add(nm);
        if (card.serial !== 1 || card.maxCopies !== 1 || card.copies !== 1 || (Array.isArray(card.serials) && (card.serials.length !== 1 || card.serials[0] !== 1))) {
          card.serial = 1;
          card.serials = [1];
          card.maxCopies = 1;
          card.copies = 1;
          card.count = 1;
          changed = true;
        }
      }

      if (changed) {
        flushSaveNow();
        updateHud();
        if (document.getElementById("viewCards")?.classList.contains("active")) renderInventory(false);
        if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
        if (typeof syncPlayerToCloud === "function") syncPlayerToCloud(true);
      }
    }

    // إظهار عدد النسخ المملوكة (×2 / ×3 ...) على بطاقات UR/SSR داخل المخزون
    const prevRenderInv = renderInventory;
    renderInventory = function () {
      prevRenderInv.apply(this, arguments);
      const grid = document.getElementById("invGrid");
      if (!grid) return;

      const invByName = new Map();
      state.inventory.forEach((c) => {
        if (c && c.name && LIMITED_CAPS[c.rarity]) {
          invByName.set(String(c.name).trim(), c);
        }
      });

      grid.querySelectorAll(".inv-card").forEach((el) => {
        const nameTxt = (el.querySelector(".inv-card-name")?.textContent || "").trim();
        const card = invByName.get(nameTxt);
        if (!card) return;
        const cap = LIMITED_CAPS[card.rarity];
        const slots = getCardSerials(card, cap);
        if (slots.length > 1) {
          const serialTag = el.querySelector(".serial-tag");
          if (serialTag) serialTag.textContent = `${slots.length}/${cap}`;
          if (!el.querySelector(".copy-count-badge")) {
            const badge = document.createElement("span");
            badge.className = "copy-count-badge";
            badge.textContent = `×${slots.length}`;
            el.appendChild(badge);
          }
        }
      });
    };

    /* -------------------------------------------------------
       3) إصلاح لغز الظل والتكبير (وألغاز الصور) عند اللعب أوفلاين
    ------------------------------------------------------- */
    async function pickCharWithVerifiedImage(minFav = 0, excludeIds = new Set()) {
      const all = getCatalogArrayFast();
      if (!all.length) return null;

      if (navigator.onLine) {
        for (let tries = 0; tries < 4; tries++) {
          const pick = pickRandomDistinctChars(1, minFav)[0];
          if (!pick || excludeIds.has(Number(pick.id))) continue;
          const ok = await preloadImageSafe(pick.image, 3500);
          if (ok) {
            verifiedOfflineImgIds.add(Number(pick.id));
            return pick;
          }
        }
        return pickRandomDistinctChars(1, minFav)[0] || all[0];
      }

      // أوفلاين: استخدام الصور التي ثبت وجودها فعلاً في كاش الجهاز
      if (verifiedOfflineImgIds.size > 0) {
        const known = Array.from(verifiedOfflineImgIds)
          .map((id) => characterCatalog.get(id))
          .filter((c) => c && c.image && !excludeIds.has(Number(c.id)));
        if (known.length > 0) {
          return known[Math.floor(Math.random() * known.length)];
        }
      }

      const seen = new Set();
      const candidates = [];

      // الأولوية لبطاقات مخزون اللاعب لأن صورها غالباً محفوظة في الكاش
      const invShuffled = [...state.inventory].sort(() => Math.random() - 0.5);
      for (let i = 0; i < invShuffled.length; i++) {
        const item = invShuffled[i];
        const cid = Number(item?.charId || item?.id);
        const cat = characterCatalog.get(cid) || item;
        if (cat && cat.image && !seen.has(cid) && !excludeIds.has(cid)) {
          seen.add(cid);
          candidates.push({ ...cat, id: cid || cat.id });
        }
      }

      const catSample = pickRandomDistinctChars(48, minFav);
      for (let i = 0; i < catSample.length; i++) {
        const ch = catSample[i];
        if (ch && ch.image && !seen.has(Number(ch.id)) && !excludeIds.has(Number(ch.id))) {
          seen.add(Number(ch.id));
          candidates.push(ch);
        }
      }

      for (let i = 0; i < candidates.length; i += 8) {
        const batch = candidates.slice(i, i + 8);
        const res = await Promise.all(
          batch.map((c) => preloadImageSafe(c.image, 900).then((ok) => (ok ? c : null)))
        );
        const okList = res.filter(Boolean);
        if (okList.length > 0) {
          okList.forEach((c) => verifiedOfflineImgIds.add(Number(c.id)));
          return okList[Math.floor(Math.random() * okList.length)];
        }
      }

      return null;
    }

    loadNextShadowQuestion = async function () {
      stopShadowTimer();
      if (characterCatalog.size < 4) {
        await ensureRichCatalog();
        if (characterCatalog.size < 4) return;
      }

      const runId = ++shadowRunId;
      shadowLocked = true;
      updateShadowTabText();

      const img = document.getElementById("shadowStageImg");
      const optBox = document.getElementById("shadowOptions");
      const fill = document.getElementById("shadowTimerFill");
      const txt = document.getElementById("shadowTimerText");
      const head = document.getElementById("shadowTimerHead");
      if (!img || !optBox) return;

      if (fill) { fill.style.width = "100%"; fill.classList.remove("danger"); }
      if (head) head.classList.remove("danger");
      if (txt) txt.textContent = "⏳ ...";

      const exclude = lastShadowCharId ? new Set([lastShadowCharId]) : new Set();
      let target = await pickCharWithVerifiedImage(500, exclude);
      if (!target && lastShadowCharId) {
        target = await pickCharWithVerifiedImage(0, new Set());
      }
      if (runId !== shadowRunId || !document.getElementById("soloShadowPane")?.classList.contains("active")) return;

      if (!target) {
        img.className = "shadow-img";
        img.alt = "?";
        img.dataset.revealSrc = "";
        img.src = makeMysteryFallbackSvg("?");
        optBox.innerHTML = "";
        if (txt) txt.textContent = "📡";
        const offlineMsgs = {
          ar: "📡 افتح بطاقاتك بالإنترنت مرة واحدة لحفظ صور الشخصيات للعب الظل أوفلاين",
          en: "📡 Browse your cards online once to cache images for offline Shadow mode",
          fr: "📡 Parcourez vos cartes en ligne une fois pour jouer en mode Ombre hors ligne",
          ja: "📡 オフラインでシルエットモードを遊ぶには、一度オンラインでカードを開いて画像を保存してください"
        };
        showToast(offlineMsgs[state.lang] || offlineMsgs.en);
        return;
      }

      lastShadowCharId = Number(target.id);
      currentShadowAnswer = target;

      // اختيار 3 خيارات خاطئة مختلفة عن الإجابة الصحيحة
      const distractors = [];
      const usedIds = new Set([Number(target.id)]);
      const sample = pickRandomDistinctChars(16, 0);
      for (let i = 0; i < sample.length && distractors.length < 3; i++) {
        if (!usedIds.has(Number(sample[i].id))) {
          usedIds.add(Number(sample[i].id));
          distractors.push(sample[i]);
        }
      }
      if (distractors.length < 3) return;

      img.className = "shadow-img " + (shadowMode === "zoom" ? "zoomed" : "masked");
      img.dataset.revealSrc = resolveImgForOffline(target.image);
      img.alt = "?";
      img.src = "";

      const options = [target, ...distractors].sort(() => Math.random() - 0.5);
      optBox.innerHTML = "";
      options.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt-btn";
        b.textContent = opt.name;
        b.dataset.id = opt.id;
        b.disabled = true;
        b.addEventListener("click", () => handleShadowPick(b, Number(opt.id) === Number(currentShadowAnswer.id)));
        optBox.appendChild(b);
      });

      const mysteryFb = makeMysteryFallbackSvg(target.rarity);
      const displaySrc = resolveImgForOffline(target.image);
      await preloadImageSafe(target.image, 4500);
      if (runId !== shadowRunId || !document.getElementById("soloShadowPane")?.classList.contains("active")) return;

      img.className = "shadow-img " + (shadowMode === "zoom" ? "zoomed" : "masked");
      img.onerror = () => { img.onerror = null; img.src = mysteryFb; };
      img.src = displaySrc;
      optBox.querySelectorAll(".opt-btn").forEach((b) => { b.disabled = false; });

      if (txt) txt.textContent = "8.0s";
      shadowLocked = false;
      startShadowTimer();
    };

    // حماية ألغاز الصور أيضاً من كشف الاسم أوفلاين + القراءة من الكاش أوفلاين
    const prevRefreshTrivia = refreshTriviaView;
    refreshTriviaView = async function (runId = triviaRunId) {
      if (!currentTriviaAnswer || triviaMode !== "image") {
        return prevRefreshTrivia.apply(this, arguments);
      }
      const mediaBox = document.getElementById("triviaMediaBox");
      const promptEl = document.getElementById("triviaPrompt");
      if (!mediaBox || !promptEl) return;

      const target = currentTriviaAnswer;
      const mysteryFb = makeMysteryFallbackSvg(target.rarity);

      promptEl.textContent = "⏳ ...";
      mediaBox.innerHTML = `<div class="clue-card-box"><div class="clue-emblem">⏳</div></div>`;
      document.querySelectorAll("#triviaOptions .opt-btn").forEach((b) => { b.disabled = true; });

      const loaded = await preloadImageSafe(target.image, navigator.onLine ? 4500 : 1200);
      if (runId !== triviaRunId) return;

      const resolvedImg = resolveImgForOffline(target.image);
      promptEl.textContent = t("trivia_who");
      mediaBox.innerHTML = `<img id="triviaImg" src="${loaded ? resolvedImg : mysteryFb}" alt="?" decoding="async" onerror="this.onerror=null;this.src='${mysteryFb}'" />`;
      document.querySelectorAll("#triviaOptions .opt-btn").forEach((b) => {
        if (!b.classList.contains("eliminated")) b.disabled = false;
      });
    };

    /* -------------------------------------------------------
       4) تشغيل الكاش المحلي ومستمع Firebase الموحّد لـ limitedCards
    ------------------------------------------------------- */
    loadRegistryCache();
    const database = getRealtimeDb();
    if (database) {
      database.ref(".info/serverTimeOffset").on("value", (s) => {
        srvOffset = Number(s.val() || 0);
      });

      // استبدال المستمعين القدامى بمستمع واحد يدعم النسخ المتعددة والسحب أوفلاين
      database.ref("limitedCards").off("value");
      let recTimer = null;
      database.ref("limitedCards").on("value", (snap) => {
        limitedRegistry = snap.val() || {};
        registrySynced = true;
        saveRegistryCache();
        clearTimeout(recTimer);
        recTimer = setTimeout(() => {
          reconcileMultiSlotRares();
          if (document.getElementById("viewCodex")?.classList.contains("active")) {
            renderCodex();
          }
        }, 350);
      });
    }

    window.addEventListener("online", () => {
      if (registrySynced) reconcileMultiSlotRares();
    });
  })();
  /* === التحديث 7 (الجزء 1): سقف الحزم SSR + ندرة شظايا التحدي (1/150) + التحدي الاختياري +1000 جوهرة === */
  (function initPackCapShardsAndOptionalChallenge() {
    const SHARDS_PER_CARD = 150;
    const DEFENDER_WIN_GEMS = 1000;
    const SSR_CAPPED_PACKS = new Set(["pack_N", "pack_C", "pack_R", "pack_S", "pack_SR"]);
    const ONLINE_WINDOW_MS = 120000;

    let chOffset = 0;
    let shownOptionalChId = null;
    const chNow = () => Date.now() + chOffset;
    const chTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || chNow());
    const getRtDb = () => (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);

    // 1) إصلاح مظهر بطاقات Pack Results (×50) لعدم انضغاط الصور
    if (!document.getElementById("monarchBulkFixCss")) {
      const st = document.createElement("style");
      st.id = "monarchBulkFixCss";
      st.textContent = `
        #bulkResultsModal .mpro-scroll { align-content: start !important; grid-auto-rows: max-content !important; }
        #bulkResultsModal .mpro-scroll > div { min-height: 118px; }
      `;
      document.head.appendChild(st);
    }

    // 2) حظر ظهور SP في المتجر إلا في حزمة 5000 جوهرة أو بنسبة 1/1000 في حزمة 25 جوهرة (بدون عدّاد)
    const srPack = SHOP_PACKS.find((p) => p.id === "pack_SR");
    if (srPack) srPack.rates = { R: 16, S: 42, SR: 41.75, SSR: 0.25 };
    const ssrPack = SHOP_PACKS.find((p) => p.id === "pack_SSR");
    if (ssrPack) ssrPack.rates = { R: 8, S: 38, SR: 53.7, SSR: 0.2, UR: 0.1 };
    const urPack = SHOP_PACKS.find((p) => p.id === "pack_UR");
    if (urPack) urPack.rates = { S: 35, SR: 64.71, SSR: 0.15, UR: 0.14 };
    const spPack = SHOP_PACKS.find((p) => p.id === "pack_SP");
    if (spPack) spPack.rates = { S: 30, SR: 69.6, SSR: 0.15, UR: 0.15, SP: 0.1 };
    const rPack = SHOP_PACKS.find((p) => p.id === "pack_R");
    if (rPack) rPack.rates = { C: 18, R: 54, S: 20, SR: 7.9, SSR: 0.1 };
    const cPack = SHOP_PACKS.find((p) => p.id === "pack_C");
    if (cPack) cPack.rates = { N: 16, C: 60, R: 19, S: 4, SR: 1 };

    rollAndGrantFromPack = function (pack) {
      let rolledRarity = rollRarity(pack.rates);
      const isCapped = SSR_CAPPED_PACKS.has(pack.id);

      if (isCapped && (rolledRarity === "UR" || rolledRarity === "SP")) {
        rolledRarity = "SSR";
      }
      if (pack.id !== "pack_SP" && rolledRarity === "SP") {
        rolledRarity = "UR";
      }

      const chosen = pickCharForRarity(rolledRarity);
      if (!chosen) return null;
      return grantPulledCharacter(chosen, rolledRarity);
    };

    // 3) نظام شظايا بطاقات التحدي (أندر من 1/100: كل 150 شظية = 1 بطاقة تحدي)
    function ensureShardsState() {
      ensureStateIntegrity();
      if (!state.challengeShards || typeof state.challengeShards !== "object") {
        state.challengeShards = { SP: 0, UR: 0, SSR: 0 };
      }
      state.challengeShards.SP = Math.max(0, Number(state.challengeShards.SP || 0));
      state.challengeShards.UR = Math.max(0, Number(state.challengeShards.UR || 0));
      state.challengeShards.SSR = Math.max(0, Number(state.challengeShards.SSR || 0));
    }

    function addChallengeShard(rarity, count = 1) {
      ensureShardsState();
      if (!LIMITED_CAPS[rarity]) return { shards: 0, crafted: 0 };
      state.challengeShards[rarity] += Math.max(1, Number(count || 1));
      let crafted = 0;
      while (state.challengeShards[rarity] >= SHARDS_PER_CARD) {
        state.challengeShards[rarity] -= SHARDS_PER_CARD;
        state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
        crafted++;
      }
      return { shards: state.challengeShards[rarity], crafted };
    }
    window._monarchAddChallengeShard = addChallengeShard;

    const CL = {
      ar: {
        shardCrafted: (r) => `🎉 اكتمل ${SHARDS_PER_CARD}/${SHARDS_PER_CARD}! حصلت على بطاقة تحدي ${r} كاملة ⚔️`,
        chInfo: `🔹 كل <b>${SHARDS_PER_CARD}</b> بطاقة مكتملة تمنحك <b>1</b> بطاقة تحدي.<br/>🏆 التحدي اختياري (بدون عقاب): إذا فاز المدافع يربح <b>+1000 💎</b> وإذا خسر يفقد البطاقة.`,
        nextCard: "تقدم البطاقة القادمة:",
        declineSafe: "✅ رفضت التحدي بدون أي عقاب — بطاقتك بأمان.",
        optTitle: "تحدي على بطاقتك النادرة!",
        optChallengesYou: "يتحداك على",
        optWinRule: "إذا قبلت وفزت: تحتفظ ببطاقتك وتربح <b style='color:#fde047;'>+1000 جوهرة 💎</b>!",
        optLoseRule: "إذا قبلت وخسرت: تفقد البطاقة للخصم.",
        optFreeDecline: "يمكنك الرفض بحرية بدون أي عقاب أو ضريبة.",
        optAcceptBtn: "قبول النزال (اربح 1000 💎)",
        optDeclineBtn: "رفض التحدي (بدون عقاب)",
        playerOffline: "⚠️ هذا اللاعب غير متصل حالياً! لم يتم خصم بطاقة التحدي.",
        noOnlineOwner: "⚠️ لا يوجد مالك متصل حالياً لهذه الرتبة! لم يتم خصم البطاقة.",
        oppDeclined: "❌ رفض الخصم التحدي — تم استرجاع بطاقة التحدي لحسابك.",
        chCancelled: "↩️ تم إلغاء التحدي واسترجاع بطاقة التحدي.",
        chTimeout: "⏳ لم يرد الخصم — تم استرجاع بطاقة التحدي لحسابك.",
        defenderWin: "🏆 مبروك! دافعت عن بطاقتك وربحت +1000 💎!",
        noIncoming: "📭 لا توجد تحديات واردة حالياً.<br/>يمكنك تحدي ملاك البطاقات النادرة من تبويب <b>النوادر</b> أو بدء مواجهة من <b>ساحة 1 ضد 1</b>.",
        incomingNote: " • 🏆 فوز: +1000 💎 | رفض بدون عقاب"
      },
      en: {
        shardCrafted: (r) => `🎉 ${SHARDS_PER_CARD}/${SHARDS_PER_CARD} Complete! Earned +1 ${r} Challenge Card ⚔️`,
        chInfo: `🔹 Collect <b>${SHARDS_PER_CARD}/${SHARDS_PER_CARD}</b> capped pulls to forge <b>1</b> Challenge Card.<br/>🏆 Optional duel (no penalty): Defender wins <b>+1000 💎</b> or loses the card.`,
        nextCard: "Next Card:",
        declineSafe: "✅ Challenge declined with zero penalty — your card is safe.",
        optTitle: "Rare Card Duel Challenge!",
        optChallengesYou: "challenges you for",
        optWinRule: "If you accept & WIN: keep your card + win <b style='color:#fde047;'>+1000 Gems 💎</b>!",
        optLoseRule: "If you accept & LOSE: you lose the card to the challenger.",
        optFreeDecline: "You may decline freely with zero penalty.",
        optAcceptBtn: "Accept Duel (Win 1000 💎)",
        optDeclineBtn: "Decline (No Penalty)",
        playerOffline: "⚠️ Player is offline! Challenge card not used.",
        noOnlineOwner: "⚠️ No online owner for this tier! Card not used.",
        oppDeclined: "❌ Opponent declined — Challenge Card refunded.",
        chCancelled: "↩️ Challenge cancelled — Card refunded.",
        chTimeout: "⏳ No response — Challenge Card refunded.",
        defenderWin: "🏆 Victory! Defended your card & won +1000 💎!",
        noIncoming: "📭 No incoming challenges yet.<br/>Challenge owners from the <b>Rare Codex</b> or start a match in <b>1v1 Arena</b>.",
        incomingNote: " • 🏆 Win: +1000 💎 | Free Decline"
      },
      fr: {
        shardCrafted: (r) => `🎉 ${SHARDS_PER_CARD}/${SHARDS_PER_CARD} terminé ! +1 Carte Défi ${r} obtenue ⚔️`,
        chInfo: `🔹 Cumulez <b>${SHARDS_PER_CARD}/${SHARDS_PER_CARD}</b> tirages complets pour forger <b>1</b> Carte Défi.<br/>🏆 Duel optionnel (sans pénalité) : le défenseur gagne <b>+1000 💎</b> ou perd la carte.`,
        nextCard: "Prochaine carte :",
        declineSafe: "✅ Défi refusé sans pénalité — votre carte est en sécurité.",
        optTitle: "Défi sur votre carte rare !",
        optChallengesYou: "vous défie pour",
        optWinRule: "Si vous gagnez : gardez votre carte + gagnez <b style='color:#fde047;'>+1000 Gemmes 💎</b> !",
        optLoseRule: "Si vous perdez : vous perdez la carte au profit du challenger.",
        optFreeDecline: "Vous pouvez refuser librement sans aucune pénalité.",
        optAcceptBtn: "Accepter le duel (Gagner 1000 💎)",
        optDeclineBtn: "Refuser (Sans pénalité)",
        playerOffline: "⚠️ Ce joueur est hors ligne ! Carte Défi non utilisée.",
        noOnlineOwner: "⚠️ Aucun propriétaire en ligne pour ce rang ! Carte conservée.",
        oppDeclined: "❌ L'adversaire a refusé — Carte Défi remboursée.",
        chCancelled: "↩️ Défi annulé — Carte remboursée.",
        chTimeout: "⏳ Aucune réponse — Carte Défi remboursée.",
        defenderWin: "🏆 Victoire ! Vous avez défendu votre carte et gagné +1000 💎 !",
        noIncoming: "📭 Aucun défi reçu pour le moment.<br/>Défiez des joueurs depuis le <b>Codex Rare</b> ou lancez un duel en <b>Arène 1v1</b>.",
        incomingNote: " • 🏆 Victoire : +1000 💎 | Refus gratuit"
      },
      ja: {
        shardCrafted: (r) => `🎉 ${SHARDS_PER_CARD}/${SHARDS_PER_CARD}達成！${r}挑戦カードを1枚獲得 ⚔️`,
        chInfo: `🔹 上限に達したカード<b>${SHARDS_PER_CARD}</b>枚で挑戦カード<b>1</b>枚を作成。<br/>🏆 任意決闘（ペナルティなし）：防衛成功で<b>+1000 💎</b>、敗北でカードを失います。`,
        nextCard: "次のカード:",
        declineSafe: "✅ ペナルティなしで挑戦を辞退しました — カードは安全です。",
        optTitle: "レアカード決闘の挑戦状！",
        optChallengesYou: "が挑戦を挑んでいます：",
        optWinRule: "勝利時：カードを守り <b style='color:#fde047;'>+1000 ジェム 💎</b> を獲得！",
        optLoseRule: "敗北時：このカードを相手に渡します。",
        optFreeDecline: "ペナルティなしで自由に辞退できます。",
        optAcceptBtn: "決闘を受ける (1000 💎獲得)",
        optDeclineBtn: "辞退する (ペナルティなし)",
        playerOffline: "⚠️ このプレイヤーは現在オフラインです！挑戦カードは消費されません。",
        noOnlineOwner: "⚠️ このランクのオンライン所有者がいません！カードは消費されません。",
        oppDeclined: "❌ 相手が辞退しました — 挑戦カードを返却しました。",
        chCancelled: "↩️ 挑戦がキャンセルされました — カードを返却しました。",
        chTimeout: "⏳ 応答がありませんでした — 挑戦カードを返却しました。",
        defenderWin: "🏆 防衛成功！カードを守り +1000 💎 を獲得！",
        noIncoming: "📭 受信した挑戦はまだありません。<br/><b>レア図鑑</b>から挑戦するか、<b>1v1アリーナ</b>で対戦しましょう。",
        incomingNote: " • 🏆 勝利: +1000 💎 | 辞退ペナルティなし"
      }
    };
    function ct(k, ...args) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      const val = (CL[lang] && CL[lang][k]) || CL.en[k];
      return typeof val === "function" ? val(...args) : val;
    }

    const prevGrantForShards = grantPulledCharacter;
    grantPulledCharacter = function (chosen, forcedRarity = null) {
      ensureShardsState();
      const bSP = Number(state.challengeCards.SP || 0);
      const bUR = Number(state.challengeCards.UR || 0);
      const bSSR = Number(state.challengeCards.SSR || 0);

      const res = prevGrantForShards.apply(this, arguments);
      if (res && res.status === "challenge_card" && LIMITED_CAPS[res.rarity]) {
        const r = res.rarity;
        if (r === "SP" && state.challengeCards.SP > bSP) state.challengeCards.SP = bSP;
        if (r === "UR" && state.challengeCards.UR > bUR) state.challengeCards.UR = bUR;
        if (r === "SSR" && state.challengeCards.SSR > bSSR) state.challengeCards.SSR = bSSR;

        const prog = addChallengeShard(r, 1);
        res.shardProgress = prog.shards;
        res.craftedCard = prog.crafted > 0;
        if (prog.crafted > 0) {
          showToast(ct("shardCrafted", r));
        }
      }
      return res;
    };

    if (I18N.ar) { I18N.ar.ch_cards_converted = `⚔️ تقدم بطاقة التحدي (+1/${SHARDS_PER_CARD}):`; I18N.ar.bulk_ch_gained = `⚔️ شظايا التحدي المكتسبة (كل ${SHARDS_PER_CARD} = 1 بطاقة):`; }
    if (I18N.en) { I18N.en.ch_cards_converted = `⚔️ Challenge Progress (+1/${SHARDS_PER_CARD}):`; I18N.en.bulk_ch_gained = `⚔️ Challenge Shards Gained (${SHARDS_PER_CARD} = 1 Card):`; }
    if (I18N.fr) { I18N.fr.ch_cards_converted = `⚔️ Progression Défi (+1/${SHARDS_PER_CARD}) :`; I18N.fr.bulk_ch_gained = `⚔️ Fragments Défi (${SHARDS_PER_CARD} = 1 Carte) :`; }
    if (I18N.ja) { I18N.ja.ch_cards_converted = `⚔️ 挑戦ゲージ (+1/${SHARDS_PER_CARD}):`; I18N.ja.bulk_ch_gained = `⚔️ 挑戦かけら獲得 (${SHARDS_PER_CARD}個で1枚):`; }

    // نافذة بطاقات التحدي مع عدّاد 0/150 لكل مستوى ومعلومة جائزة 1000 جوهرة
    openChallengeCardsModal = function () {
      ensureShardsState();
      document.getElementById("chCardsModal")?.remove();

      const tiers = [
        { key: "SP", color: "#ec4899", bg: "rgba(236,72,153,0.16)" },
        { key: "UR", color: "#ef4444", bg: "rgba(239,68,68,0.16)" },
        { key: "SSR", color: "#f59e0b", bg: "rgba(245,158,11,0.16)" }
      ];

      const overlay = document.createElement("div");
      overlay.id = "chCardsModal";
      overlay.className = "mpro-overlay";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:375px;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fb7185;">${t("ch_cards_title")}</h3>
            <button type="button" class="mpro-close" id="btnCloseChCards">✕</button>
          </div>
          <div style="font-size:0.75rem;color:#cbd5e1;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);border-radius:10px;padding:8px 10px;margin-bottom:10px;line-height:1.45;">
            ${ct("chInfo")}
          </div>
          <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:12px;">
            ${tiers.map((tr) => {
              const cnt = Number(state.challengeCards[tr.key] || 0);
              const sh = Number(state.challengeShards[tr.key] || 0);
              const pct = Math.min(100, Math.round((sh / SHARDS_PER_CARD) * 100));
              return `
                <div style="padding:10px 12px;border-radius:12px;background:${tr.bg};border:1px solid ${tr.color};">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div>
                      <div style="font-weight:900;color:${tr.color};font-size:0.98rem;">${tr.key} × ${cnt}</div>
                      <div style="font-size:0.72rem;color:#e2e8f0;margin-top:2px;">
                        ${ct("nextCard")} <b style="color:#fde047;" dir="ltr">${sh}/${SHARDS_PER_CARD}</b>
                      </div>
                    </div>
                    <button type="button" class="mpro-btn" data-use-ch="${tr.key}" ${cnt <= 0 ? "disabled" : ""}>⚔️ ${t("ch_cards_use")}</button>
                  </div>
                  <div class="mpro-bar-track" style="margin-top:7px;"><div class="mpro-bar-fill" style="width:${pct}%;background:${tr.color};"></div></div>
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
        btn.addEventListener("click", () => {
          const tier = btn.dataset.useCh;
          overlay.remove();
          sendChallengeCardAttack(tier);
        });
      });
    };

    // 4) إزالة التحدي الإجباري والضريبة -> نافذة اختيارية بدون عقاب (+1000 💎 عند الفوز)
    document.getElementById("mandatoryChModal")?.remove();

    function closeOptionalPopup() {
      shownOptionalChId = null;
      document.getElementById("optionalChModal")?.remove();
      document.getElementById("mandatoryChModal")?.remove();
    }

    handleChallengeDecline = async function (ch) {
      const database = getRtDb();
      closeOptionalPopup();
      if (!database || !ch) return;
      await database.ref(`challenges/${state.uid}/${ch.id}`).update({ status: "declined" }).catch(() => {});
      if (ch.roomCode) await database.ref(`duels/${ch.roomCode}`).remove().catch(() => {});
      if (ch.kind === "challenge_card") showToast(ct("declineSafe"));
      setTimeout(() => {
        database.ref(`challenges/${state.uid}/${ch.id}`).remove().catch(() => {});
      }, 3500);
    };

    function openOptionalChallengePopup(ch) {
      if (!ch || !ch.id || shownOptionalChId === ch.id) return;
      if (currentRoomCode && String(currentRoomCode) === String(ch.roomCode)) return;
      closeOptionalPopup();
      shownOptionalChId = ch.id;

      const overlay = document.createElement("div");
      overlay.id = "optionalChModal";
      overlay.className = "mpro-overlay";
      overlay.style.zIndex = "10090";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:365px;border:2px solid #38bdf8;text-align:center;">
          <div style="font-size:2rem;margin-bottom:4px;">⚔️</div>
          <h3 style="margin:0 0 6px;color:#38bdf8;font-size:1.05rem;">
            ${ct("optTitle")}
          </h3>
          <p style="margin:0 0 10px;font-size:0.84rem;color:#e2e8f0;line-height:1.5;">
            <b>${ch.fromName}</b> ${ct("optChallengesYou")}<br/>
            <span style="color:#fbbf24;font-weight:900;">${ch.charName} (${ch.rarity} #${ch.slot})</span>
          </p>
          <div style="padding:10px;border-radius:12px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);margin-bottom:12px;font-size:0.8rem;color:#e2e8f0;line-height:1.55;">
            <div>🏆 ${ct("optWinRule")}</div>
            <div style="color:#fca5a5;margin-top:4px;">💔 ${ct("optLoseRule")}</div>
            <div style="color:#7dd3fc;margin-top:4px;">🛡️ ${ct("optFreeDecline")}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" id="btnOptChAccept" class="mpro-btn" style="padding:11px;font-size:0.88rem;">
              ⚔️ ${ct("optAcceptBtn")}
            </button>
            <button type="button" id="btnOptChDecline" class="secondary-btn full-w" style="padding:10px;font-size:0.84rem;">
              ❌ ${ct("optDeclineBtn")}
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      if (typeof playSfx === "function") playSfx("summon");

      overlay.querySelector("#btnOptChAccept").onclick = () => acceptIncomingChallenge(ch, getRtDb());

      overlay.querySelector("#btnOptChDecline").onclick = () => handleChallengeDecline(ch);
    }

    // إرسال التحدي الاختياري دون إدخال المتحدي للمباراة قبل القبول، مع استرجاع البطاقة تلقائياً
    sendChallengeCardAttack = async function (rarity, specificTarget = null) {
      ensureShardsState();
      const database = getRtDb();
      if (!database || !navigator.onLine) return showToast(t("msg_offline"));
      if ((state.challengeCards[rarity] || 0) <= 0) return showToast(t("ch_cards_empty"));
      requestPhoneNotificationPermission(true);

      const onlineUids = new Set();
      try {
        const playersSnap = await database.ref("players").get();
        if (playersSnap.exists()) {
          const now = chNow();
          playersSnap.forEach((child) => {
            const p = child.val();
            if (p && p.uid && p.lastActive && now - Number(p.lastActive) < ONLINE_WINDOW_MS) onlineUids.add(p.uid);
          });
        }
      } catch (_) {}

      let target = specificTarget;
      if (!target) {
        const candidates = [];
        Object.entries(limitedRegistry).forEach(([cid, entry]) => {
          const ch = characterCatalog.get(Number(cid));
          if (!ch || ch.rarity !== rarity) return;
          Object.entries(entry?.owners || {}).forEach(([slot, ow]) => {
            if (isValidOwner(ow) && ow.uid !== state.uid && onlineUids.has(ow.uid)) {
              candidates.push({ charId: Number(cid), charName: ch.name, rarity, slot: Number(slot), uid: ow.uid, name: ow.name });
            }
          });
        });
        if (!candidates.length) {
          return showToast(ct("noOnlineOwner"));
        }
        target = candidates[Math.floor(Math.random() * candidates.length)];
      }
      const targetIsOnline = onlineUids.has(target.uid);

      if (characterCatalog.size < 6) await ensureRichCatalog();
      const roomCode = String(Math.floor(1000 + Math.random() * 9000));
      const boardCards = pickSixUniqueRarityCards().map((c) => ({ id: c.id, name: c.name, image: c.image, rarity: c.rarity }));
      const challengeId = "chc_" + Date.now();
      const expiresAt = chNow() + 90000;

      await database.ref(`duels/${roomCode}`).set({
        code: roomCode, duelType: "challenge_card", challengeTier: rarity,
        targetCharId: target.charId, targetSlot: target.slot, defenderWinGems: DEFENDER_WIN_GEMS,
        goldStake: 0, gemsStake: 0, status: "waiting", turn: "p1",
        cards: boardCards, picked: ["", "", "", "", "", ""],
        p1: { uid: state.uid, name: state.name, consent: true, stakeCard: null },
        p2: null, createdAt: chTs(), expiresAt
      });

      await database.ref(`challenges/${target.uid}/${challengeId}`).set({
        id: challengeId, kind: "challenge_card", fromUid: state.uid, fromName: state.name,
        charId: target.charId, charName: target.charName, rarity, slot: target.slot,
        defenderWinGems: DEFENDER_WIN_GEMS, roomCode, status: "pending", createdAt: chTs(), expiresAt
      });

      state.challengeCards[rarity] = Math.max(0, state.challengeCards[rarity] - 1);
      pushInboxLog(`⚔️ ${target.charName} (${rarity}) → ${target.name}`);
      flushSaveNow(); updateHud();

      startOutgoingChallengeWatcher({
        database,
        roomCode,
        targetUid: target.uid,
        targetName: target.name,
        challengeId,
        kind: "challenge_card",
        timeoutMs: 90000,
        onDeclineOrCancel: async () => {
          state.challengeCards[rarity] = Number(state.challengeCards[rarity] || 0) + 1;
          flushSaveNow(); updateHud();
        }
      });
      showToast(targetIsOnline ? `${t("ch_wait_accept")} ${target.name} (#${roomCode})` : t("ch_offline_queued"));
    };

    // تحديث جائزة المدافع عند الفوز في نزال بطاقة التحدي إلى +1000 جوهرة وحماية النسخ الإضافية
    const prevFinalizeOnline = finalizeOnlineMatchRewards;
    finalizeOnlineMatchRewards = async function (room) {
      const wasRewarded = rewardedRooms.has(room.code);
      let backupExtraSlots = null;
      if (!wasRewarded && room.duelType === "challenge_card" && currentRole === "p2" && room.p2?.stakeCard) {
        const owned = state.inventory.find((c) => Number(c.charId) === Number(room.targetCharId));
        if (owned && Array.isArray(owned.serials) && owned.serials.length > 1) {
          backupExtraSlots = { card: { ...owned }, remaining: owned.serials.filter((s) => Number(s) !== Number(room.targetSlot)) };
        }
      }

      await prevFinalizeOnline.apply(this, arguments);
      if (wasRewarded || room.duelType !== "challenge_card") return;

      const picked = room.picked || [];
      let p1S = 0, p2S = 0;
      (room.cards || []).forEach((c, i) => {
        const p = RANK_POWER[c.rarity] || 1;
        if (picked[i] === "p1") p1S += p; else if (picked[i] === "p2") p2S += p;
      });
      const winner = p1S >= p2S ? "p1" : "p2";

      if (winner === "p2" && currentRole === "p2") {
        state.gems += (DEFENDER_WIN_GEMS - 20);
        pushInboxLog(`🏆 +${DEFENDER_WIN_GEMS} 💎 (${room.p2?.stakeCard?.name || "Defense"})`);
        flushSaveNow(); updateHud();
        showToast(ct("defenderWin"));
      } else if (winner === "p1" && currentRole === "p2" && backupExtraSlots && backupExtraSlots.remaining.length > 0) {
        const rest = backupExtraSlots.card;
        rest.serials = backupExtraSlots.remaining;
        rest.serial = rest.serials[0];
        rest.copies = rest.serials.length;
        rest.count = rest.serials.length;
        if (!state.inventory.some((c) => Number(c.charId) === Number(rest.charId))) {
          state.inventory.push(rest);
          flushSaveNow(); renderInventory(false);
        }
      }
    };

    // تحديث عرض التحديات الواردة (بدون ضريبة)
    renderIncomingChallenges = function (list) {
      const box = document.getElementById("challengesList");
      if (!box) return;
      if (!list.length) {
        box.innerHTML = `<div class="empty-state-card">${ct("noIncoming")}</div>`;
        return;
      }
      box.innerHTML = "";
      list.forEach((ch) => {
        const div = document.createElement("div");
        div.className = "codex-item";
        const note = ch.kind === "challenge_card" ? ct("incomingNote") : "";
        div.innerHTML = `
          <div class="codex-meta">
            <h4>⚔️ ${ch.fromName}</h4>
            <p class="muted-text"><b>${ch.charName} (${ch.rarity} #${ch.slot})</b>${note}</p>
          </div>
          <div class="row-gap">
            <button class="primary-btn btn-accept-ch">${t("btn_accept")}</button>
            <button class="danger-btn-sm btn-reject-ch">${t("btn_reject")}</button>
          </div>`;
        div.querySelector(".btn-accept-ch").addEventListener("click", () => acceptIncomingChallenge(ch, getRtDb()));
        div.querySelector(".btn-reject-ch").addEventListener("click", () => handleChallengeDecline(ch));
        box.appendChild(div);
      });
    };

    // استبدال مستمع التحديات الإجباري بمستمع اختياري يفعّل إشعارات الهاتف والتحديات المعلقة عند الاتصال
    const rt = getRtDb();
    if (rt) {
      rt.ref(".info/serverTimeOffset").on("value", (s) => { chOffset = Number(s.val() || 0); });
      rt.ref(`challenges/${state.uid}`).off("value");
      rt.ref(`challenges/${state.uid}`).on("value", (snap) => {
        const pending = processIncomingChallengesList(snap.val());
        const optCh = pending.find((c) => c.kind === "challenge_card");
        if (optCh) openOptionalChallengePopup(optCh);
        else closeOptionalPopup();
      });
    }
    ensureShardsState();
  })();
  /* === التحديث 7 (الجزء 2): موسوعة الأساطير الناقصة (DB / OP / Naruto / BC وغيرها) + جلب مباشر === */
  (function initMegaMissingLegendsSystem() {
    const EXTRA_KEY = "monarch_extra_legends_v1";
    const MEGA_DONE_KEY = "monarch_mega_legends_done_v1";
    const RARE_TIERS = new Set(["SP", "UR", "SSR"]);

    function normKey(s) {
      return String(s || "").trim().toLowerCase()
        .replace(/ou/g, "o").replace(/uu/g, "u").replace(/[-'’.,]/g, " ").replace(/\s+/g, " ").trim();
    }

    // قواعد التصنيف الدقيقة للأساطير الناقصة (SP / UR / SSR)
    const MEGA_RULES = [
      // === Dragon Ball (زينو، الكاهن، الملائكة، الحكام، الشياطين) ===
      { names: ["zen oh", "zeno", "daishinkan", "grand priest", "vados", "champa", "super shenron", "moro", "granolah", "granola", "gas", "zamasu", "fused zamasu", "vegito", "gogeta"], anime: /dragon ball/i, rarity: "SP" },
      { names: ["toppo", "kefla", "janemba", "cooler", "omega shenron", "yi xing long", "super buu", "kid buu", "belmod", "vermoud", "quitela", "heles", "liquiir", "rumsshi", "sidra", "mosco", "arak", "iwan", "geene", "marcarita", "towa", "mira", "fu", "demigra", "cumber", "gomah", "glorio", "cell max"], anime: /dragon ball/i, rarity: "UR" },
      { names: ["dabura", "bojack", "gamma 1", "gamma 2", "dyspo", "caulifla", "kale", "cabba", "baby", "super 17", "bardock", "majin kuu", "majin duu", "arinsu", "panzy"], anime: /dragon ball/i, rarity: "SSR" },

      // === One Piece (إيمو، الغوروسي، العمالقة، روكس، جوي بوي، دراغون) ===
      { names: ["im", "imu", "joy boy", "rocks d xebec", "monkey d dragon", "figarland garling", "garling figarland", "ryuma", "shimotsuki ryuma"], anime: /one piece/i, rarity: "SP" },
      { names: ["jaygarcia saturn", "saturn", "marcus mars", "topman warcury", "ethanbaron v nusjuro", "nusjuro", "shepherd ju peter", "ju peter", "loki", "sengoku", "shiki", "silvers rayleigh", "scopper gaban", "kong", "shamrock figarland"], anime: /one piece/i, rarity: "UR" },
      { names: ["dorry", "brogy", "hajrudin", "oars", "little oars jr", "jaguar d saul", "saul", "morley", "shiryu", "magellan", "queen", "jack", "charlotte cracker", "charlotte smoothie", "emporio ivankov", "vista", "jozu", "uta", "kaku", "stussy", "s hawk"], anime: /one piece/i, rarity: "SSR" },

      // === Naruto & Boruto (البيجو، الجوبي، إيشيكي، الأوتسوتسوكي، كارا) ===
      { names: ["shibai ootsutsuki", "shibai otsutsuki", "isshiki ootsutsuki", "isshiki otsutsuki", "hagoromo ootsutsuki", "hagoromo otsutsuki", "jigen", "kurama", "juubi", "ten tails"], anime: /naruto|boruto/i, rarity: "SP" },
      { names: ["momoshiki ootsutsuki", "momoshiki otsutsuki", "hamura ootsutsuki", "indra ootsutsuki", "asura ootsutsuki", "toneri ootsutsuki", "kinshiki ootsutsuki", "urashiki ootsutsuki", "daemon", "code", "eida", "ada", "kawaki", "boruto uzumaki", "gyuki", "jura"], anime: /naruto|boruto/i, rarity: "UR" },
      { names: ["shukaku", "matatabi", "isobu", "kokuo", "saiken", "chomei", "kashin koji", "delta", "boro", "sarada uchiha", "mitsuki", "hanzo", "mu", "gengetsu hozuki", "mei terumi", "a", "fourth raikage", "darui"], anime: /naruto|boruto/i, rarity: "SSR" },

      // === Black Clover (الشياطين، لوسيوس، لوميير، باتولي) ===
      { names: ["lucifero", "astaroth", "beelzebub", "megicula", "lucius zogratis"], anime: /black clover/i, rarity: "SP" },
      { names: ["liebe", "zagred", "adrammelech", "lilith", "naamah", "lumiere silvamillion clover", "lumiere", "acier silva", "ryuya ryudo", "morgen faust"], anime: /black clover/i, rarity: "UR" },
      { names: ["patolli", "patri", "morris libardirt", "gadjah", "lolopechka", "charlotte roselei", "jack the ripper", "dorothy unsworth", "rill boismortier", "luck voltia", "magna swing", "charmy pappitson", "yosuga", "ichika yami", "secre swallowtail", "vetto", "fana", "rhya"], anime: /black clover/i, rarity: "SSR" },

      // === أساطير باقي الأنميات الناقصة ===
      { names: ["soul king", "reio"], anime: /bleach/i, rarity: "SP" },
      { names: ["lille barro", "gerard valkyrie", "pernida parnkgjas", "askin nakk le vaar", "gremmy thoumeaux", "oetsu nimaiya", "senjumaru shutara", "jugram haschwalth"], anime: /bleach/i, rarity: "UR" },
      { names: ["tenjiro kirinji", "kirio hikifune", "barragan louisenbairn", "tier harribel", "nelliel tu odelschwanck", "bazz b", "bambietta basterbine", "kugo ginjo", "shukuro tsukishima"], anime: /bleach/i, rarity: "SSR" },
      { names: ["mahoraga", "yorozu"], anime: /jujutsu/i, rarity: "UR" },
      { names: ["uraume", "hiromi higuruma", "ryu ishigori", "takako uro", "tengen", "naoya zenin", "hanami", "dagon", "miguel"], anime: /jujutsu/i, rarity: "SSR" },
      { names: ["antares", "ashborn"], anime: /solo leveling|ore dake/i, rarity: "SP" },
      { names: ["bellion", "kamish", "baran", "rakan", "sillad"], anime: /solo leveling|ore dake/i, rarity: "UR" },
      { names: ["querehsha", "legia", "christopher reed"], anime: /solo leveling|ore dake/i, rarity: "SSR" },
      { names: ["veldanava", "velzard", "velgrynd", "chloe aubert", "feldway"], anime: /slime/i, rarity: "SP" },
      { names: ["testarossa", "ultima", "carrera", "rudra", "dagruel", "dino", "zegion"], anime: /slime/i, rarity: "UR" },
      { names: ["ramiris", "diablo"], anime: /slime/i, rarity: "SSR" },
      { names: ["god"], anime: /one[- ]?punch/i, rarity: "SP" },
      { names: ["orochi", "psykos", "black sperm", "platinum sperm"], anime: /one[- ]?punch/i, rarity: "UR" },
      { names: ["elder centipede", "gouketsu", "overgrown rover", "drive knight", "metal knight", "zombieman", "amai mask", "child emperor"], anime: /one[- ]?punch/i, rarity: "SSR" },
      { names: ["darkness devil"], anime: /chainsaw/i, rarity: "SP" },
      { names: ["falling devil", "yoru", "gun devil", "fami", "pochita"], anime: /chainsaw/i, rarity: "UR" },
      { names: ["angel devil", "hirofumi yoshida"], anime: /chainsaw/i, rarity: "SSR" },
      { names: ["demon king", "supreme deity"], anime: /nanatsu|seven deadly|mokushiroku/i, rarity: "SP" },
      { names: ["lancelot", "mael", "zeldris"], anime: /nanatsu|seven deadly|mokushiroku/i, rarity: "UR" },
      { names: ["chandler", "cusack", "tristan", "percival"], anime: /nanatsu|seven deadly|mokushiroku/i, rarity: "SSR" },
      { names: ["satella"], anime: /re:zero|rezero/i, rarity: "SP" },
      { names: ["sekhmet", "echidna", "regulus corneas", "pandora", "reid astrea", "volcanica"], anime: /re:zero|rezero/i, rarity: "UR" },
      { names: ["roswaal l mathers", "beatrice", "garfiel tinsel", "wilhelm van astrea", "julius juukulius"], anime: /re:zero|rezero/i, rarity: "SSR" },
      { names: ["odin"], anime: /shuumatsu|ragnarok|walk/i, rarity: "SP" },
      { names: ["loki", "apollo", "susanoo no mikoto"], anime: /shuumatsu|ragnarok|walk/i, rarity: "UR" },
      { names: ["okita souji", "leonidas", "raiden tameemon", "heracles", "anubis"], anime: /shuumatsu|ragnarok|walk/i, rarity: "SSR" },
      { names: ["hantengu", "gyokko", "nakime", "kaigaku", "kanao tsuyuri", "genya shinazugawa", "kanae kochou"], anime: /kimetsu|demon slayer/i, rarity: "SSR" },
      { names: ["acnologia", "ignia"], anime: /fairy tail/i, rarity: "SP" },
      { names: ["selene", "mercphobia", "aldoron", "irene belserion", "august", "zeref dragneel"], anime: /fairy tail/i, rarity: "UR" },
      { names: ["jellal fernandes", "mirajane strauss", "gajeel redfox"], anime: /fairy tail/i, rarity: "SSR" },
      { names: ["solomon", "goetia", "tiamat", "first hassan", "king hassan"], anime: /fate/i, rarity: "SP" },
      { names: ["morgan", "oberon", "arjuna alter", "scathach", "ozymandias", "merlin"], anime: /fate/i, rarity: "UR" },
      { names: ["ishtar", "ereshkigal", "achilles"], anime: /fate/i, rarity: "SSR" },
      { names: ["evangelist"], anime: /fire force|enen no shouboutai/i, rarity: "SP" },
      { names: ["dragon", "leonard burns", "haumea"], anime: /fire force|enen no shouboutai/i, rarity: "UR" },
      { names: ["charon", "yuichiro kurono"], anime: /fire force|enen no shouboutai/i, rarity: "SSR" },
      { names: ["hitogami", "laplace"], anime: /mushoku/i, rarity: "SP" },
      { names: ["perugius dola", "badigadi", "gal farion", "atoferatofe rybak"], anime: /mushoku/i, rarity: "UR" }
    ];

    const MEGA_MAP = new Map();
    MEGA_RULES.forEach((rule) => {
      rule.names.forEach((n) => {
        const k = normKey(n);
        if (!MEGA_MAP.has(k)) MEGA_MAP.set(k, []);
        MEGA_MAP.get(k).push(rule);
      });
    });

    function matchMegaRule(name, anime) {
      const norm = normKey(name);
      if (!norm) return null;
      const parts = norm.split(" ");
      const tries = parts.length === 2 ? [norm, `${parts[1]} ${parts[0]}`] : [norm];
      const cleanAnime = String(anime || "").trim().toLowerCase();
      const hasAnime = cleanAnime && cleanAnime !== "anime legend";
      const isSingle = parts.length === 1;

      for (let tIdx = 0; tIdx < tries.length; tIdx++) {
        const rules = MEGA_MAP.get(tries[tIdx]);
        if (!rules) continue;
        for (let i = 0; i < rules.length; i++) {
          const r = rules[i];
          const ok = !r.anime || (!hasAnime && !isSingle) || (hasAnime && r.anime.test(cleanAnime));
          if (ok) return r;
        }
      }
      return null;
    }

    const prevClassify = classifyStrictRarity;
    classifyStrictRarity = function (ch) {
      if (!ch) return "N";
      const m = matchMegaRule(ch.name, ch.anime);
      if (m) return m.rarity;
      return prevClassify.apply(this, arguments);
    };

    const prevAllowed = isAllowedAnimeCharacter;
    isAllowedAnimeCharacter = function (ch) {
      if (ch && matchMegaRule(ch.name, ch.anime)) return true;
      return prevAllowed.apply(this, arguments);
    };

    // قائمة البحث المباشر في AniList لجلب الأساطير الناقصة فعلياً
    const DIRECT_TARGETS = [
      // Dragon Ball
      { q: "Zen-Oh", anime: /dragon ball/i }, { q: "Daishinkan", anime: /dragon ball/i },
      { q: "Champa", anime: /dragon ball/i }, { q: "Vados", anime: /dragon ball/i },
      { q: "Zamasu", anime: /dragon ball/i }, { q: "Moro", anime: /dragon ball/i },
      { q: "Granolah", anime: /dragon ball/i }, { q: "Gas", anime: /dragon ball/i },
      { q: "Toppo", anime: /dragon ball/i }, { q: "Kefla", anime: /dragon ball/i },
      { q: "Janemba", anime: /dragon ball/i }, { q: "Cooler", anime: /dragon ball/i },
      { q: "Dabura", anime: /dragon ball/i }, { q: "Vermoud", anime: /dragon ball/i },
      { q: "Quitela", anime: /dragon ball/i }, { q: "Heles", anime: /dragon ball/i },
      { q: "Towa", anime: /dragon ball/i }, { q: "Mira", anime: /dragon ball/i },
      { q: "Gomah", anime: /dragon ball/i }, { q: "Glorio", anime: /dragon ball/i },
      { q: "Bardock", anime: /dragon ball/i }, { q: "Caulifla", anime: /dragon ball/i },
      { q: "Kale", anime: /dragon ball/i }, { q: "Gamma 1", anime: /dragon ball/i },
      { q: "Gamma 2", anime: /dragon ball/i }, { q: "Dyspo", anime: /dragon ball/i },
      // One Piece
      { q: "Im", anime: /one piece/i }, { q: "Jaygarcia Saturn", anime: /one piece/i },
      { q: "Marcus Mars", anime: /one piece/i }, { q: "Topman Warcury", anime: /one piece/i },
      { q: "Ethanbaron V. Nusjuro", anime: /one piece/i }, { q: "Shepherd Ju Peter", anime: /one piece/i },
      { q: "Figarland Garling", anime: /one piece/i }, { q: "Rocks D. Xebec", anime: /one piece/i },
      { q: "Monkey D. Dragon", anime: /one piece/i }, { q: "Loki", anime: /one piece/i },
      { q: "Dorry", anime: /one piece/i }, { q: "Brogy", anime: /one piece/i },
      { q: "Hajrudin", anime: /one piece/i }, { q: "Oars", anime: /one piece/i },
      { q: "Jaguar D. Saul", anime: /one piece/i }, { q: "Morley", anime: /one piece/i },
      { q: "Ryuma", anime: /one piece/i }, { q: "Scopper Gaban", anime: /one piece/i },
      { q: "Sengoku", anime: /one piece/i }, { q: "Shiki", anime: /one piece/i },
      { q: "Magellan", anime: /one piece/i }, { q: "Shiryu", anime: /one piece/i },
      { q: "Queen", anime: /one piece/i }, { q: "Jack", anime: /one piece/i },
      { q: "Charlotte Cracker", anime: /one piece/i }, { q: "Uta", anime: /one piece/i },
      // Naruto & Boruto
      { q: "Kurama", anime: /naruto|boruto/i }, { q: "Shukaku", anime: /naruto|boruto/i },
      { q: "Matatabi", anime: /naruto|boruto/i }, { q: "Isobu", anime: /naruto|boruto/i },
      { q: "Kokuo", anime: /naruto|boruto/i }, { q: "Saiken", anime: /naruto|boruto/i },
      { q: "Chomei", anime: /naruto|boruto/i }, { q: "Gyuki", anime: /naruto|boruto/i },
      { q: "Isshiki Ootsutsuki", anime: /naruto|boruto/i }, { q: "Jigen", anime: /naruto|boruto/i },
      { q: "Hagoromo Ootsutsuki", anime: /naruto|boruto/i }, { q: "Hamura Ootsutsuki", anime: /naruto|boruto/i },
      { q: "Indra Ootsutsuki", anime: /naruto|boruto/i }, { q: "Asura Ootsutsuki", anime: /naruto|boruto/i },
      { q: "Momoshiki Ootsutsuki", anime: /naruto|boruto/i }, { q: "Toneri Ootsutsuki", anime: /naruto|boruto/i },
      { q: "Kinshiki Ootsutsuki", anime: /naruto|boruto/i }, { q: "Code", anime: /naruto|boruto/i },
      { q: "Daemon", anime: /naruto|boruto/i }, { q: "Eida", anime: /naruto|boruto/i },
      { q: "Kawaki", anime: /naruto|boruto/i }, { q: "Boruto Uzumaki", anime: /naruto|boruto/i },
      { q: "Kashin Koji", anime: /naruto|boruto/i }, { q: "Delta", anime: /naruto|boruto/i },
      { q: "Boro", anime: /naruto|boruto/i }, { q: "Shibai Ootsutsuki", anime: /naruto|boruto/i },
      // Black Clover
      { q: "Lucifero", anime: /black clover/i }, { q: "Megicula", anime: /black clover/i },
      { q: "Liebe", anime: /black clover/i }, { q: "Zagred", anime: /black clover/i },
      { q: "Adrammelech", anime: /black clover/i }, { q: "Lilith", anime: /black clover/i },
      { q: "Naamah", anime: /black clover/i }, { q: "Lucius Zogratis", anime: /black clover/i },
      { q: "Lumiere Silvamillion Clover", anime: /black clover/i }, { q: "Patolli", anime: /black clover/i },
      { q: "Acier Silva", anime: /black clover/i }, { q: "Gadjah", anime: /black clover/i },
      { q: "Lolopechka", anime: /black clover/i }, { q: "Dorothy Unsworth", anime: /black clover/i },
      { q: "Charlotte Roselei", anime: /black clover/i }, { q: "Luck Voltia", anime: /black clover/i },
      { q: "Vetto", anime: /black clover/i }, { q: "Rhya", anime: /black clover/i },
      // Other Major Missing Legends
      { q: "Lille Barro", anime: /bleach/i }, { q: "Gerard Valkyrie", anime: /bleach/i },
      { q: "Askin Nakk Le Vaar", anime: /bleach/i }, { q: "Gremmy Thoumeaux", anime: /bleach/i },
      { q: "Oetsu Nimaiya", anime: /bleach/i }, { q: "Senjumaru Shutara", anime: /bleach/i },
      { q: "Mahoraga", anime: /jujutsu/i }, { q: "Uraume", anime: /jujutsu/i },
      { q: "Hiromi Higuruma", anime: /jujutsu/i }, { q: "Yorozu", anime: /jujutsu/i },
      { q: "Antares", anime: /solo leveling|ore dake/i }, { q: "Ashborn", anime: /solo leveling|ore dake/i },
      { q: "Bellion", anime: /solo leveling|ore dake/i }, { q: "Beru", anime: /solo leveling|ore dake/i },
      { q: "Igris", anime: /solo leveling|ore dake/i }, { q: "Velzard", anime: /slime/i },
      { q: "Velgrynd", anime: /slime/i }, { q: "Chloe Aubert", anime: /slime/i },
      { q: "Testarossa", anime: /slime/i }, { q: "Orochi", anime: /one[- ]?punch/i },
      { q: "Psykos", anime: /one[- ]?punch/i }, { q: "Black Sperm", anime: /one[- ]?punch/i },
      { q: "Darkness Devil", anime: /chainsaw/i }, { q: "Pochita", anime: /chainsaw/i },
      { q: "Yoru", anime: /chainsaw/i }, { q: "Satella", anime: /re:zero|rezero/i },
      { q: "Regulus Corneas", anime: /re:zero|rezero/i }, { q: "Pandora", anime: /re:zero|rezero/i },
      { q: "Echidna", anime: /re:zero|rezero/i }, { q: "Odin", anime: /shuumatsu|ragnarok|walk/i },
      { q: "Loki", anime: /shuumatsu|ragnarok|walk/i }, { q: "Apollo", anime: /shuumatsu|ragnarok|walk/i },
      { q: "Hantengu", anime: /kimetsu|demon slayer/i }, { q: "Gyokko", anime: /kimetsu|demon slayer/i },
      { q: "Ignia", anime: /fairy tail/i }, { q: "Irene Belserion", anime: /fairy tail/i },
      { q: "August", anime: /fairy tail/i }, { q: "King Hassan", anime: /fate/i },
      { q: "Merlin", anime: /fate/i }, { q: "Scathach", anime: /fate/i },
      { q: "Ozymandias", anime: /fate/i }, { q: "Leonard Burns", anime: /fire force|enen/i },
      { q: "Perugius Dola", anime: /mushoku/i }, { q: "Badigadi", anime: /mushoku/i }
    ];

    let isMegaFetching = false;
    let megaCooldown = 0;

    function getDoneSet() {
      try { return new Set(JSON.parse(localStorage.getItem(MEGA_DONE_KEY) || "[]")); } catch (_) { return new Set(); }
    }
    function saveDoneSet(s) {
      try { localStorage.setItem(MEGA_DONE_KEY, JSON.stringify(Array.from(s))); } catch (_) {}
    }

    function pickBestNode(nodes, animeRe) {
      if (!Array.isArray(nodes)) return null;
      for (let i = 0; i < nodes.length; i++) {
        const nd = nodes[i];
        if (!nd?.id || !nd?.image?.large || nd.image.large.includes("default.jpg")) continue;
        const medias = nd.media?.nodes || [];
        const matchedMedia = medias.find((m) => animeRe.test(String(m?.title?.english || m?.title?.romaji || "")));
        if (matchedMedia) return { node: nd, media: matchedMedia };
      }
      return null;
    }

    async function fetchMegaMissingBatch(manual = false) {
      if (isMegaFetching || !navigator.onLine) return 0;
      if (!manual && (document.hidden || isGameplayBusy())) return 0;
      if (Date.now() < megaCooldown) {
        if (manual) showToast(`⏳ ${Math.ceil((megaCooldown - Date.now()) / 1000)}s`);
        return 0;
      }

      const done = getDoneSet();
      const existingNorms = new Set();
      characterCatalog.forEach((c) => { if (c?.name) existingNorms.add(normKey(c.name)); });

      const batch = [];
      for (let i = 0; i < DIRECT_TARGETS.length && batch.length < 4; i++) {
        const tItem = DIRECT_TARGETS[i];
        const key = normKey(tItem.q);
        if (done.has(key)) continue;
        if (existingNorms.has(key)) { done.add(key); continue; }
        batch.push(tItem);
      }

      if (!batch.length) {
        saveDoneSet(done);
        if (manual) {
          const doneMsg = {
            ar: "✅ تم جلب جميع الأساطير المضافة بنجاح!",
            en: "✅ All missing legends imported!",
            fr: "✅ Toutes les légendes manquantes ont été importées !",
            ja: "✅ 追加レジェンドをすべてインポートしました！"
          };
          showToast(doneMsg[state.lang] || doneMsg.en);
        }
        updateMegaBtnUi();
        return 0;
      }

      isMegaFetching = true;
      updateMegaBtnUi();
      try {
        const varDefs = batch.map((_, i) => `$q${i}: String`).join(", ");
        const fields = `id name { full native } image { large } description(asHtml: false) favourites media(sort: POPULARITY_DESC, perPage: 6) { nodes { title { romaji english } genres } }`;
        const aliases = batch.map((_, i) => `p${i}: Page(page: 1, perPage: 6) { characters(search: $q${i}) { ${fields} } }`).join("\n");
        const vars = {};
        batch.forEach((b, i) => { vars[`q${i}`] = b.q; });

        const res = await fetch("https://graphql.anilist.co", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ query: `query (${varDefs}) { ${aliases} }`, variables: vars })
        });
        if (res.status === 429) {
          const wait = Math.max(15, Number(res.headers.get("Retry-After") || 25));
          megaCooldown = Date.now() + wait * 1000;
          if (manual) showToast(`⏳ AniList: ${wait}s`);
          return 0;
        }
        if (!res.ok) return 0;

        const json = await res.json();
        const found = [];
        batch.forEach((b, i) => {
          done.add(normKey(b.q));
          const chars = json?.data?.[`p${i}`]?.characters || [];
          const hit = pickBestNode(chars, b.anime);
          if (!hit) return;
          const nd = hit.node;
          const animeTitle = hit.media?.title?.english || hit.media?.title?.romaji || "Anime Legend";
          const obj = {
            id: Number(nd.id),
            name: nd.name.full.trim(),
            nativeName: nd.name.native || "",
            anime: animeTitle,
            image: nd.image.large,
            favorites: Number(nd.favourites || 0),
            genres: Array.isArray(hit.media?.genres) ? hit.media.genres : ["Action"],
            bioEn: cleanDescription(nd.description) || `${nd.name.full.trim()} from ${animeTitle}.`
          };
          obj.rarity = classifyStrictRarity(obj);
          if (RARE_TIERS.has(obj.rarity) && !characterCatalog.has(obj.id)) {
            characterCatalog.set(obj.id, obj);
            found.push(obj);
          }
        });

        saveDoneSet(done);
        if (found.length > 0) {
          let extras = [];
          try { extras = JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]"); } catch (_) {}
          const m = new Map((Array.isArray(extras) ? extras : []).map((x) => [Number(x.id), x]));
          found.forEach((c) => m.set(c.id, c));
          try { localStorage.setItem(EXTRA_KEY, JSON.stringify(Array.from(m.values()))); } catch (_) {}
          cachedRarityPools = null;
          saveCharCache();
          if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
          if (manual) {
            const names = found.map((c) => `${c.name} (${c.rarity})`).join(" • ");
            showToast(`👑 +${found.length}: ${names}`);
          }
        } else if (manual) {
          const msg = {
            ar: "🔎 تم فحص الدفعة — اضغط مجدداً للدفعة التالية",
            en: "🔎 Batch scanned — tap again for next batch",
            fr: "🔎 Lot analysé — appuyez encore pour le suivant",
            ja: "🔎 スキャン完了 — もう一度押すと次を取得します"
          };
          showToast(msg[state.lang] || msg.en);
        }
        return found.length;
      } catch (_) {
        return 0;
      } finally {
        isMegaFetching = false;
        updateMegaBtnUi();
      }
    }

    function updateMegaBtnUi() {
      const btn = document.getElementById("btnFetchMegaLegends");
      if (!btn) return;
      btn.disabled = isMegaFetching;
      const labels = {
        ar: isMegaFetching ? "⏳ جاري جلب الأساطير..." : "🌟 جلب الأساطير الناقصة",
        en: isMegaFetching ? "⏳ Importing Legends..." : "🌟 Import Missing Legends",
        fr: isMegaFetching ? "⏳ Import des légendes..." : "🌟 Importer les légendes",
        ja: isMegaFetching ? "⏳ レジェンド取得中..." : "🌟 未所持レジェンドを取得"
      };
      btn.textContent = labels[state.lang] || labels.en;
    }

    window._monarchRefreshMegaBtn = updateMegaBtnUi;
    function injectMegaCodexBtn() {
      const codexView = document.getElementById("viewCodex");
      const grid = document.getElementById("codexGrid");
      if (!codexView || !grid || document.getElementById("btnFetchMegaLegends")) return;
      const btn = document.createElement("button");
      btn.id = "btnFetchMegaLegends";
      btn.type = "button";
      btn.className = "primary-btn full-w";
      btn.style.cssText = "margin:0 0 10px 0;background:linear-gradient(135deg,#7c3aed,#ec4899);";
      grid.parentElement.insertBefore(btn, grid);
      btn.addEventListener("click", () => fetchMegaMissingBatch(true));
      updateMegaBtnUi();
    }

    // إعادة تصنيف البطاقات الموجودة فوراً وفق القواعد الجديدة
    characterCatalog.forEach((c) => { if (c) c.rarity = classifyStrictRarity(c); });
    cachedRarityPools = null;
    injectMegaCodexBtn();
  })();
  /* === التحديث 7 (الجزء 3): بيع البطاقات بالجواهر للمتجر + سوق اللاعبين الحر (Player Market) === */
  (function initGemSellingAndPlayerMarket() {
    const SHOP_GEM_PRICES = { N: 1, C: 2, R: 5, S: 12, SR: 25, SSR: 250, UR: 750, SP: 2000 };
    let marketListings = [];
    let marketFilter = "ALL";
    let marketSearch = "";
    let marketListenersBound = false;

    const getRtDb = () => (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);
    const getSvTs = () => (window.firebase?.database?.ServerValue?.TIMESTAMP || Date.now());

    function getOwnedSlots(card) {
      const cap = LIMITED_CAPS[card?.rarity];
      if (!cap) return [];
      let arr = Array.isArray(card.serials) ? card.serials.map(Number).filter((n) => n >= 1 && n <= cap) : [];
      arr = Array.from(new Set(arr));
      if (!arr.length) arr.push(Math.min(cap, Math.max(1, Number(card.serial) || 1)));
      return arr.sort((a, b) => a - b);
    }

    function removeOneCardFromInventory(card, targetSerial = null) {
      const idx = state.inventory.findIndex((c) => c.uidCard === card.uidCard || Number(c.charId) === Number(card.charId));
      if (idx === -1) return null;
      const item = state.inventory[idx];
      const cap = LIMITED_CAPS[item.rarity];

      if (cap) {
        const slots = getOwnedSlots(item);
        const chosenSlot = targetSerial && slots.includes(Number(targetSerial)) ? Number(targetSerial) : slots[slots.length - 1];
        const remaining = slots.filter((s) => s !== chosenSlot);
        if (!remaining.length) state.inventory.splice(idx, 1);
        else {
          item.serials = remaining; item.serial = remaining[0];
          item.copies = remaining.length; item.count = remaining.length;
        }
        return { ...item, serial: chosenSlot, serials: [chosenSlot], copies: 1, count: 1, maxCopies: cap };
      }

      const copies = Math.max(1, Number(item.copies || item.count || 1));
      if (copies > 1) { item.copies = copies - 1; item.count = copies - 1; }
      else state.inventory.splice(idx, 1);
      return { ...item, serial: null, maxCopies: null, copies: 1, count: 1 };
    }

    function addPurchasedCardToInventory(listing) {
      const cid = Number(listing.charId);
      const rarity = listing.rarity || "R";
      const cap = LIMITED_CAPS[rarity] || null;
      const existing = state.inventory.find((c) => Number(c.charId) === cid);

      if (cap) {
        const slot = Math.min(cap, Math.max(1, Number(listing.serial) || 1));
        if (existing) {
          const slots = getOwnedSlots(existing);
          if (!slots.includes(slot)) slots.push(slot);
          slots.sort((a, b) => a - b);
          existing.serials = slots; existing.serial = slots[0];
          existing.copies = slots.length; existing.count = slots.length; existing.maxCopies = cap;
        } else {
          state.inventory.push({
            uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            charId: cid, name: listing.name, nativeName: listing.nativeName || "",
            anime: listing.anime || "Anime Legend", image: listing.image || "",
            bioEn: listing.bioEn || "", favorites: Number(listing.favorites || 0),
            rarity, serial: slot, serials: [slot], maxCopies: cap, copies: 1, count: 1, acquiredAt: Date.now()
          });
        }
        const database = getRtDb();
        if (database && navigator.onLine) {
          const safeSlot = rarity === "SP" ? 1 : slot;
          database.ref(`limitedCards/${cid}/owners/${safeSlot}`).transaction((cur) => {
            if (cur && cur.uid && cur.uid !== state.uid && rarity === "SP") return;
            return {
              uid: state.uid, name: state.name, claimedAt: getSvTs(), lastActiveAt: getSvTs()
            };
          }).catch(() => {});
        }
        return;
      }

      if (existing) {
        existing.copies = Math.max(1, Number(existing.copies || 1)) + 1;
        existing.count = existing.copies;
      } else {
        state.inventory.push({
          uidCard: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          charId: cid, name: listing.name, nativeName: listing.nativeName || "",
          anime: listing.anime || "Anime Legend", image: listing.image || "",
          bioEn: listing.bioEn || "", favorites: Number(listing.favorites || 0),
          rarity, serial: null, maxCopies: null, copies: 1, count: 1, acquiredAt: Date.now()
        });
      }
    }

    const ML = {
      ar: {
        sellTitle: "بيع البطاقة بالجواهر",
        instantSell: "بيع فوري للمتجر",
        instantDescLimited: (p) => `تحصل فوراً على <b style="color:#fde047;">+${p} 💎</b> وتعود البطاقة للمتجر.`,
        instantDescNormal: (p) => `تحصل فوراً على <b style="color:#fde047;">+${p} 💎</b>.`,
        sellShopBtn: (p) => `بيع للمتجر مقابل +${p} 💎`,
        listMarketTitle: "بيع للاعبين (سوق اللاعبين)",
        listMarketDesc: "حدّد الثمن الذي تريده بالجواهر؛ عند الشراء تصلك الجواهر تلقائياً.",
        listNowBtn: "عرض في السوق",
        soldShopToast: (p) => `💎 تم البيع للمتجر بنجاح! (+${p} 💎)`,
        badPriceToast: "⚠️ حدّد سعراً بين 5 و 100,000 جوهرة",
        listedToast: (n, p) => `✅ تم عرض ${n} في سوق اللاعبين بـ ${p} 💎`,
        listErrToast: "⚠️ تعذر عرض البطاقة، حاول مجدداً",
        subPacks: "🎴 الحزم",
        subMarket: "🏪 السوق",
        subCodes: "🎟️ الأكواد",
        liveMarketTitle: "🏪 سوق اللاعبين المباشر",
        activeBadge: (n) => `${n} عرض`,
        liveMarketDesc: "اشترِ بطاقات اللاعبين مباشرة بالجواهر، أو اعرض بطاقاتك من تبويب (بطاقاتي).",
        searchPh: "🔍 ابحث عن بطاقة أو أنمي...",
        filterAll: "الكل",
        filterMine: "عروضي",
        offlineList: "📡 أنت غير متصل بالإنترنت — يتطلب السوق اتصالاً لعرض العروض الحية.",
        emptyList: "لا توجد عروض مطابقة حالياً — اعرض بطاقاتك من (بطاقاتي) لتظهر هنا!",
        cancelBtn: "سحب",
        buyBtn: "شراء",
        alreadySold: "⚠️ تم شراء هذه البطاقة بالفعل!",
        boughtToast: (n) => `🎉 اشتريت ${n} بنجاح!`,
        cancelledToast: "↩️ تم سحب البطاقة وإرجاعها لمخزونك",
        dossierSellBtn: "💎 بيع بالجواهر / عرض في سوق اللاعبين",
        payoutToast: (buyer, cardName, g) => `💰 اشترى ${buyer} بطاقتك ${cardName} مقابل +${g} 💎!`
      },
      en: {
        sellTitle: "Sell Card for Gems",
        instantSell: "Instant Sell to Shop",
        instantDescLimited: (p) => `Get <b style="color:#fde047;">+${p} 💎</b> instantly & return card to shop.`,
        instantDescNormal: (p) => `Get <b style="color:#fde047;">+${p} 💎</b> instantly.`,
        sellShopBtn: (p) => `Sell to Shop (+${p} 💎)`,
        listMarketTitle: "List on Player Market",
        listMarketDesc: "Set your custom Gem price; Gems are sent automatically when bought.",
        listNowBtn: "List Now",
        soldShopToast: (p) => `💎 Sold to Shop! (+${p} 💎)`,
        badPriceToast: "⚠️ Set a price between 5 and 100,000 Gems",
        listedToast: (n, p) => `✅ Listed ${n} for ${p} 💎`,
        listErrToast: "⚠️ Error listing card",
        subPacks: "🎴 Packs",
        subMarket: "🏪 Market",
        subCodes: "🎟️ Codes",
        liveMarketTitle: "🏪 Live Player Market",
        activeBadge: (n) => `${n} Active`,
        liveMarketDesc: "Buy cards listed by players with Gems, or list your own cards from My Cards.",
        searchPh: "🔍 Search cards or anime...",
        filterAll: "All",
        filterMine: "Mine",
        offlineList: "📡 Offline — connect to the internet to browse live player listings.",
        emptyList: "No matching listings yet — list cards from My Cards!",
        cancelBtn: "Cancel",
        buyBtn: "Buy",
        alreadySold: "⚠️ Already sold!",
        boughtToast: (n) => `🎉 Bought ${n}!`,
        cancelledToast: "↩️ Listing cancelled & card returned",
        dossierSellBtn: "💎 Sell for Gems / Player Market",
        payoutToast: (buyer, cardName, g) => `💰 ${buyer} bought your ${cardName} for +${g} 💎!`
      },
      fr: {
        sellTitle: "Vendre la carte pour des Gemmes",
        instantSell: "Vente instantanée à la boutique",
        instantDescLimited: (p) => `Recevez <b style="color:#fde047;">+${p} 💎</b> immédiatement et renvoyez la carte en boutique.`,
        instantDescNormal: (p) => `Recevez <b style="color:#fde047;">+${p} 💎</b> immédiatement.`,
        sellShopBtn: (p) => `Vendre à la boutique (+${p} 💎)`,
        listMarketTitle: "Vendre sur le Marché des joueurs",
        listMarketDesc: "Fixez votre prix en Gemmes ; elles arrivent automatiquement après l'achat.",
        listNowBtn: "Publier",
        soldShopToast: (p) => `💎 Vendu à la boutique ! (+${p} 💎)`,
        badPriceToast: "⚠️ Prix invalide (entre 5 et 100 000 Gemmes)",
        listedToast: (n, p) => `✅ ${n} mise en vente pour ${p} 💎`,
        listErrToast: "⚠️ Erreur lors de la mise en vente",
        subPacks: "🎴 Packs",
        subMarket: "🏪 Marché",
        subCodes: "🎟️ Codes",
        liveMarketTitle: "🏪 Marché des joueurs en direct",
        activeBadge: (n) => `${n} offres`,
        liveMarketDesc: "Achetez les cartes des joueurs en Gemmes ou vendez les vôtres depuis Mes Cartes.",
        searchPh: "🔍 Chercher une carte ou un anime...",
        filterAll: "Tout",
        filterMine: "Mes offres",
        offlineList: "📡 Hors ligne — connectez-vous pour voir le marché en direct.",
        emptyList: "Aucune offre correspondante — vendez depuis Mes Cartes !",
        cancelBtn: "Retirer",
        buyBtn: "Acheter",
        alreadySold: "⚠️ Déjà vendue !",
        boughtToast: (n) => `🎉 Vous avez acheté ${n} !`,
        cancelledToast: "↩️ Offre annulée et carte restituée",
        dossierSellBtn: "💎 Vendre en Gemmes / Marché",
        payoutToast: (buyer, cardName, g) => `💰 ${buyer} a acheté votre ${cardName} pour +${g} 💎 !`
      },
      ja: {
        sellTitle: "カードをジェムで売却",
        instantSell: "ショップへ即時売却",
        instantDescLimited: (p) => `即座に <b style="color:#fde047;">+${p} 💎</b> を獲得し、カードはショップへ戻ります。`,
        instantDescNormal: (p) => `即座に <b style="color:#fde047;">+${p} 💎</b> を獲得します。`,
        sellShopBtn: (p) => `ショップに売る (+${p} 💎)`,
        listMarketTitle: "プレイヤー市場に出品",
        listMarketDesc: "希望のジェム価格を設定してください。購入されると自動で届きます。",
        listNowBtn: "出品する",
        soldShopToast: (p) => `💎 ショップに売却しました！(+${p} 💎)`,
        badPriceToast: "⚠️ 価格は5〜100,000ジェムの間で設定してください",
        listedToast: (n, p) => `✅ ${n} を ${p} 💎 で出品しました`,
        listErrToast: "⚠️ 出品中にエラーが発生しました",
        subPacks: "🎴 パック",
        subMarket: "🏪 市場",
        subCodes: "🎟️ コード",
        liveMarketTitle: "🏪 ライブプレイヤー市場",
        activeBadge: (n) => `${n}件出品中`,
        liveMarketDesc: "他のプレイヤーのカードをジェムで購入したり、マイカードから出品できます。",
        searchPh: "🔍 カード名・アニメ名で検索...",
        filterAll: "すべて",
        filterMine: "自分の出品",
        offlineList: "📡 オフラインです — 市場を表示するにはインターネットに接続してください。",
        emptyList: "出品がありません — マイカードからカードを出品しましょう！",
        cancelBtn: "取り消し",
        buyBtn: "購入",
        alreadySold: "⚠️ このカードは既に売却済みです！",
        boughtToast: (n) => `🎉 ${n} を購入しました！`,
        cancelledToast: "↩️ 出品を取り消し、カードを返却しました",
        dossierSellBtn: "💎 ジェム売却 / プレイヤー市場に出品",
        payoutToast: (buyer, cardName, g) => `💰 ${buyer} があなたの ${cardName} を +${g} 💎 で購入しました！`
      }
    };
    function ml(k, ...args) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      const val = (ML[lang] && ML[lang][k]) || ML.en[k];
      return typeof val === "function" ? val(...args) : val;
    }

    // 1) نافذة بيع البطاقة بالجواهر (للمتجر أو للاعبين بسعر مخصص)
    function openSellForGemsModal(card) {
      document.getElementById("sellGemsModal")?.remove();
      const rarity = card.rarity || "N";
      const isLimited = Boolean(LIMITED_CAPS[rarity]);
      const shopPrice = SHOP_GEM_PRICES[rarity] || 1;
      const defaultPlayerPrice = Math.max(10, shopPrice * 2);

      const overlay = document.createElement("div");
      overlay.id = "sellGemsModal";
      overlay.className = "mpro-overlay";
      overlay.style.zIndex = "10085";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:370px;border-color:#38bdf8;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#38bdf8;">💎 ${ml("sellTitle")}</h3>
            <button type="button" class="mpro-close" id="btnCloseSellGems">✕</button>
          </div>
          <div style="display:flex;align-items:center;gap:10px;background:#1e293b;padding:8px;border-radius:12px;margin-bottom:10px;">
            <img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="" style="width:46px;height:60px;object-fit:cover;border-radius:8px;" />
            <div style="min-width:0;flex:1;">
              <div style="font-weight:900;font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${card.name}</div>
              <div style="font-size:0.74rem;color:#94a3b8;">
                <span class="card-rarity-pill r-${rarity}" style="margin:0;">${rarity}</span>
                ${card.serial ? ` #${card.serial}/${card.maxCopies}` : ` ×${Math.max(1, Number(card.copies || 1))}`}
              </div>
            </div>
          </div>

          <div class="mpro-card" style="border-color:rgba(34,197,94,0.45);">
            <div style="font-weight:800;font-size:0.84rem;color:#4ade80;margin-bottom:4px;">🏪 ${ml("instantSell")}</div>
            <div style="font-size:0.75rem;color:#cbd5e1;margin-bottom:8px;">
              ${isLimited ? ml("instantDescLimited", shopPrice) : ml("instantDescNormal", shopPrice)}
            </div>
            <button type="button" id="btnInstantSellShop" class="mpro-btn" style="width:100%;padding:9px;">
              💎 ${ml("sellShopBtn", shopPrice)}
            </button>
          </div>

          <div class="mpro-card" style="border-color:rgba(251,191,36,0.45);margin-bottom:0;">
            <div style="font-weight:800;font-size:0.84rem;color:#fbbf24;margin-bottom:4px;">🤝 ${ml("listMarketTitle")}</div>
            <div style="font-size:0.74rem;color:#cbd5e1;margin-bottom:8px;">
              ${ml("listMarketDesc")}
            </div>
            <div style="display:flex;gap:6px;margin-bottom:8px;">
              <input id="inpMarketGemPrice" type="number" min="5" max="100000" value="${defaultPlayerPrice}"
                style="flex:1;padding:9px;border-radius:10px;border:1px solid #38bdf8;background:#020617;color:#fde047;font-weight:900;font-size:0.95rem;text-align:center;" />
              <button type="button" id="btnListPlayerMarket" class="primary-btn" style="padding:9px 14px;font-size:0.82rem;white-space:nowrap;">
                🏪 ${ml("listNowBtn")}
              </button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
              ${[50, 250, 1000, 3000].map((v) => `<button type="button" data-mp="${v}" style="padding:5px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#cbd5e1;font-size:0.72rem;font-weight:800;cursor:pointer;">${v} 💎</button>`).join("")}
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);
      overlay.querySelector("#btnCloseSellGems").onclick = () => overlay.remove();
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
      overlay.querySelectorAll("[data-mp]").forEach((b) => {
        b.onclick = () => { overlay.querySelector("#inpMarketGemPrice").value = b.dataset.mp; };
      });

      overlay.querySelector("#btnInstantSellShop").onclick = async () => {
        const removed = removeOneCardFromInventory(card, card.serial);
        if (!removed) return overlay.remove();

        if (LIMITED_CAPS[removed.rarity] && removed.serial) {
          const database = getRtDb();
          if (database && navigator.onLine) {
            const ref = database.ref(`limitedCards/${removed.charId}/owners/${removed.serial}`);
            const snap = await ref.get().catch(() => null);
            if (snap && snap.exists() && snap.val()?.uid === state.uid) await ref.remove().catch(() => {});
          }
          if (limitedRegistry[removed.charId]?.owners?.[removed.serial]?.uid === state.uid) {
            delete limitedRegistry[removed.charId].owners[removed.serial];
          }
        }

        state.gems = Number(state.gems || 0) + shopPrice;
        pushInboxLog(`🏪 ${removed.name}: +${shopPrice} 💎`);
        flushSaveNow(); updateHud(); renderInventory(false); renderCodex();
        document.getElementById("cardModal")?.classList.add("hidden");
        overlay.remove();
        if (typeof playSfx === "function") playSfx("win");
        showToast(ml("soldShopToast", shopPrice));
      };

      overlay.querySelector("#btnListPlayerMarket").onclick = async () => {
        const database = getRtDb();
        if (!database || !navigator.onLine) return showToast(t("msg_offline"));
        const price = Math.floor(Number(overlay.querySelector("#inpMarketGemPrice").value || 0));
        if (!Number.isFinite(price) || price < 5 || price > 100000) {
          return showToast(ml("badPriceToast"));
        }

        const removed = removeOneCardFromInventory(card, card.serial);
        if (!removed) return overlay.remove();

        const listingId = "mkt_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        try {
          await database.ref(`playerMarket/listings/${listingId}`).set({
            id: listingId, sellerUid: state.uid, sellerName: state.name || "Player",
            priceGems: price, charId: Number(removed.charId || removed.id),
            name: removed.name, nativeName: removed.nativeName || "",
            anime: removed.anime || "Anime Legend", image: removed.image || "",
            bioEn: removed.bioEn || "", favorites: Number(removed.favorites || 0),
            rarity: removed.rarity, serial: removed.serial || null, maxCopies: removed.maxCopies || null,
            status: "active", createdAt: getSvTs()
          });
          pushInboxLog(`🏪 ${removed.name} → ${price} 💎`);
          flushSaveNow(); updateHud(); renderInventory(false); renderCodex();
          document.getElementById("cardModal")?.classList.add("hidden");
          overlay.remove();
          if (typeof playSfx === "function") playSfx("win");
          showToast(ml("listedToast", removed.name, price));
        } catch (_) {
          addPurchasedCardToInventory(removed);
          flushSaveNow();
          showToast(ml("listErrToast"));
        }
      };
    }

    // 2) عرض سوق اللاعبين مباشرة داخل تبويب (السوق) في المتجر (بدون زر أصفر)
    function ensureMarketInlineSkeleton(marketCard) {
      if (!marketCard || marketCard.dataset.mktReady === "1") return;
      marketCard.dataset.mktReady = "1";
      marketCard.innerHTML = `
        <div id="mktHeaderRow" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <b id="mktTitleTxt" style="color:#fbbf24;font-size:0.95rem;"></b>
          <span id="mktActiveCount" class="status-badge ltr-num"></span>
        </div>
        <p id="mktDescTxt" class="muted-text" style="margin:0 0 10px 0;font-size:0.78rem;line-height:1.45;"></p>
        <input id="inpMktSearch" type="search"
          style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:#020617;color:#fff;font-size:0.82rem;margin-bottom:8px;" />
        <div id="mktFiltersRow" class="mpro-tabs" style="margin-bottom:10px;"></div>
        <div id="mktListContainer" class="mpro-scroll" style="max-height:58vh;"></div>
      `;

      const searchEl = marketCard.querySelector("#inpMktSearch");
      searchEl.value = marketSearch;
      searchEl.addEventListener("input", (e) => {
        marketSearch = e.target.value;
        renderMarketListingsGrid();
      });
    }

    function renderMarketFiltersRow() {
      const filtersEl = document.getElementById("mktFiltersRow");
      if (!filtersEl) return;
      const filters = ["ALL", "MINE", "SP", "UR", "SSR", "SR", "S", "R", "C", "N"];
      filtersEl.innerHTML = filters.map((f) => `
        <button type="button" class="mpro-tab${marketFilter === f ? " active" : ""}" data-mf="${f}">
          ${f === "ALL" ? ml("filterAll") : f === "MINE" ? ml("filterMine") : f}
        </button>
      `).join("");
      filtersEl.querySelectorAll("[data-mf]").forEach((b) => {
        b.onclick = () => {
          marketFilter = b.dataset.mf;
          renderMarketFiltersRow();
          renderMarketListingsGrid();
        };
      });
    }

    function renderMarketListingsGrid() {
      const container = document.getElementById("mktListContainer");
      const countBadge = document.getElementById("mktActiveCount");
      const activeItems = (marketListings || []).filter((l) => l && l.status === "active");
      if (countBadge) countBadge.textContent = ml("activeBadge", activeItems.length);
      if (!container) return;

      const q = marketSearch.trim().toLowerCase();
      const filtered = activeItems
        .filter((l) => {
          if (marketFilter === "MINE") return l.sellerUid === state.uid;
          if (marketFilter !== "ALL" && l.rarity !== marketFilter) return false;
          if (q && !String(l.name || "").toLowerCase().includes(q) && !String(l.anime || "").toLowerCase().includes(q)) return false;
          return true;
        })
        .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

      if (!navigator.onLine) {
        container.innerHTML = `<p class="muted-text" style="text-align:center;padding:24px;">${ml("offlineList")}</p>`;
        return;
      }
      if (!filtered.length) {
        container.innerHTML = `<p class="muted-text" style="text-align:center;padding:24px;">${ml("emptyList")}</p>`;
        return;
      }

      container.innerHTML = filtered.map((l) => {
        const isMine = l.sellerUid === state.uid;
        const fb = makeFallbackSvg(l.name, l.rarity);
        return `
          <div class="mpro-card" style="display:flex;align-items:center;gap:10px;">
            <img referrerpolicy="no-referrer" src="${resolveImgForOffline(l.image)}" data-orig-src="${upgradeImageUrl(l.image)}" alt="" onerror="this.onerror=null;this.src='${fb}'" style="width:48px;height:64px;object-fit:cover;border-radius:8px;flex-shrink:0;" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:5px;">
                <span class="card-rarity-pill r-${l.rarity}" style="margin:0;font-size:0.65rem;">${l.rarity}</span>
                <b style="font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.name}</b>
              </div>
              <div style="font-size:0.72rem;color:#94a3b8;margin-top:2px;">
                👤 ${l.sellerName}${l.serial ? ` • #${l.serial}/${l.maxCopies}` : ""}
              </div>
              <div style="font-size:0.86rem;font-weight:900;color:#38bdf8;margin-top:3px;" dir="ltr">${Number(l.priceGems).toLocaleString()} 💎</div>
            </div>
            ${
              isMine
                ? `<button type="button" class="danger-btn-sm" data-mkt-cancel="${l.id}">${ml("cancelBtn")}</button>`
                : `<button type="button" class="mpro-btn" data-mkt-buy="${l.id}">${ml("buyBtn")}</button>`
            }
          </div>
        `;
      }).join("");

      container.querySelectorAll("[data-mkt-buy]").forEach((b) => {
        b.onclick = () => {
          const item = marketListings.find((x) => x.id === b.dataset.mktBuy);
          const database = getRtDb();
          if (!item || !database || !navigator.onLine) return;
          const cost = Number(item.priceGems || 0);
          if (state.gems < cost) return showToast(t("msg_no_gems"));

          b.disabled = true;
          database.ref(`playerMarket/listings/${item.id}`).transaction(
            (cur) => {
              if (!cur || cur.status !== "active") return;
              return { ...cur, status: "sold", buyerUid: state.uid, buyerName: state.name || "Player", soldAt: getSvTs() };
            },
            async (err, committed) => {
              if (err || !committed) {
                showToast(ml("alreadySold"));
                return;
              }
              state.gems -= cost;
              addPurchasedCardToInventory(item);
              await database.ref(`playerMarket/payouts/${item.sellerUid}/${item.id}`).set({
                gems: cost, buyerName: state.name || "Player", cardName: item.name, rarity: item.rarity, claimed: false, at: getSvTs()
              }).catch(() => {});
              pushInboxLog(`🛒 ${item.name} (-${cost} 💎)`);
              flushSaveNow(); updateHud(); renderInventory(false); renderCodex();
              if (typeof playSfx === "function") playSfx("summon");
              showToast(ml("boughtToast", item.name));
            }
          );
        };
      });

      container.querySelectorAll("[data-mkt-cancel]").forEach((b) => {
        b.onclick = () => {
          const item = marketListings.find((x) => x.id === b.dataset.mktCancel);
          const database = getRtDb();
          if (!item || !database || !navigator.onLine) return;
          b.disabled = true;
          database.ref(`playerMarket/listings/${item.id}`).transaction(
            (cur) => {
              if (!cur || cur.status !== "active" || cur.sellerUid !== state.uid) return;
              return { ...cur, status: "cancelled" };
            },
            (err, committed) => {
              if (err || !committed) return;
              addPurchasedCardToInventory(item);
              flushSaveNow(); updateHud(); renderInventory(false); renderCodex();
              showToast(ml("cancelledToast"));
            }
          );
        };
      });
    }

    // 3) إضافة زر "بيع بالجواهر / سوق اللاعبين" داخل تفاصيل أي بطاقة مملوكة
    const prevDossierMkt = openCardDossierModal;
    openCardDossierModal = async function (cardOrChar, isOwnedCard = false) {
      const p = prevDossierMkt.apply(this, arguments);
      const cid = Number(cardOrChar?.charId || cardOrChar?.id);
      const owned = isOwnedCard ? cardOrChar : state.inventory.find((c) => Number(c.charId || c.id) === cid);
      const body = document.getElementById("cardModalBody");
      if (body && owned && !document.getElementById("btnOpenSellGems")) {
        const btn = document.createElement("button");
        btn.id = "btnOpenSellGems";
        btn.type = "button";
        btn.className = "primary-btn full-w";
        btn.style.cssText = "margin-top:8px;background:linear-gradient(135deg,#0284c7,#2563eb);";
        btn.textContent = ml("dossierSellBtn");
        btn.onclick = () => openSellForGemsModal(owned);
        body.appendChild(btn);
      }
      return p;
    };

    let activeShopSubTab = "packs";

    function applyShopSubTabs() {
      const grid = document.getElementById("shopPacksGrid");
      if (!grid || !grid.parentElement) return;
      const parent = grid.parentElement;

      document.getElementById("btnOpenPlayerMarketShop")?.remove();

      let bar = document.getElementById("shopSubTabsBar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "shopSubTabsBar";
        bar.className = "shop-subtabs-bar";
        const firstExtra = document.getElementById("promoCodeBox") || document.getElementById("inviteFriendBox") || grid;
        parent.insertBefore(bar, firstExtra);
      }

      bar.innerHTML = `
        <button type="button" class="shop-subtab-btn${activeShopSubTab === "packs" ? " active" : ""}" data-shoptab="packs">${ml("subPacks")}</button>
        <button type="button" class="shop-subtab-btn${activeShopSubTab === "market" ? " active" : ""}" data-shoptab="market">${ml("subMarket")}</button>
        <button type="button" class="shop-subtab-btn${activeShopSubTab === "codes" ? " active" : ""}" data-shoptab="codes">${ml("subCodes")}</button>
      `;

      bar.querySelectorAll("[data-shoptab]").forEach((b) => {
        b.onclick = () => {
          activeShopSubTab = b.dataset.shoptab;
          if (typeof playSfx === "function") playSfx("click");
          applyShopSubTabs();
        };
      });

      const promoBox = document.getElementById("promoCodeBox");
      const inviteBox = document.getElementById("inviteFriendBox");

      let marketCard = document.getElementById("shopMarketTabCard");
      if (!marketCard) {
        marketCard = document.createElement("div");
        marketCard.id = "shopMarketTabCard";
        marketCard.className = "mpro-card";
        marketCard.style.cssText = "margin:0 0 12px 0;padding:12px;border-color:rgba(245,158,11,0.45);background:linear-gradient(145deg,#0f172a,#1e293b);";
        parent.insertBefore(marketCard, grid);
      }

      ensureMarketInlineSkeleton(marketCard);

      const titleEl = marketCard.querySelector("#mktTitleTxt");
      const descEl = marketCard.querySelector("#mktDescTxt");
      const searchEl = marketCard.querySelector("#inpMktSearch");
      if (titleEl) titleEl.textContent = ml("liveMarketTitle");
      if (descEl) descEl.textContent = ml("liveMarketDesc");
      if (searchEl) searchEl.placeholder = ml("searchPh");
      renderMarketFiltersRow();
      renderMarketListingsGrid();

      grid.style.display = activeShopSubTab === "packs" ? "" : "none";
      marketCard.style.display = activeShopSubTab === "market" ? "" : "none";
      if (promoBox) promoBox.style.display = activeShopSubTab === "codes" ? "" : "none";
      if (inviteBox) inviteBox.style.display = activeShopSubTab === "codes" ? "" : "none";
    }

    window._monarchRefreshMarketUi = applyShopSubTabs;
    window._monarchGetServerMarketCards = () => (Array.isArray(marketListings) ? marketListings : []);

    const prevShopMkt = renderShop;
    renderShop = function () {
      prevShopMkt.apply(this, arguments);
      applyShopSubTabs();
    };
    window.addEventListener("online", () => { if (document.getElementById("shopPacksGrid")) renderShop(); });
    window.addEventListener("offline", () => { if (document.getElementById("shopPacksGrid")) renderShop(); });
    setTimeout(applyShopSubTabs, 800);

    // 5) ميزة إضافية للألبومات: الضغط على أي ألبوم يعرض جميع الشخصيات (اللعبة + السيرفر + طاقم الأنمي الكامل)
    function attachAlbumCardClicks(container) {
      if (!container) return;
      container.querySelectorAll(".mpro-card").forEach((cardEl) => {
        if (cardEl.dataset.albumClickBound === "1") return;
        const claimBtn = cardEl.querySelector("[data-alclaim]");
        if (!claimBtn) return;
        cardEl.dataset.albumClickBound = "1";
        const animeName = decodeURIComponent(claimBtn.dataset.alclaim);
        cardEl.style.cursor = "pointer";
        cardEl.addEventListener("click", (ev) => {
          if (ev.target.closest("button")) return;
          const ownedIds = new Set(state.inventory.map((c) => Number(c.charId || c.id)));
          const ownedNames = new Set(state.inventory.map((c) => String(c.name || "").trim().toLowerCase()));
          const pop = document.createElement("div");
          pop.className = "mpro-overlay";
          pop.style.zIndex = "10088";

          const renderAlbumModal = (loadingExtra = false) => {
            const chars = getAlbumCharactersForSeries(animeName);
            pop.innerHTML = `
              <div class="mpro-box" style="max-width:440px;">
                <div class="mpro-head">
                  <h3 class="album-title-ltr" style="margin:0;font-size:0.95rem;color:#fbbf24;">📚 ${animeName} (<span class="ltr-num">${chars.length}</span>)${loadingExtra ? ' <span style="font-size:0.74rem;color:#7dd3fc;">⏳</span>' : ""}</h3>
                  <button type="button" class="mpro-close" id="btnCloseAlPrev">✕</button>
                </div>
                <div class="mpro-scroll">
                  <div class="album-char-grid">
                    ${chars.map((c, idx) => {
                      const has = ownedIds.has(Number(c.id)) || ownedNames.has(String(c.name || "").trim().toLowerCase());
                      const rColor = RARITY_COLORS[c.rarity] || "#64748b";
                      const fb = makeFallbackSvg(c.name, c.rarity);
                      return `
                        <div class="album-char-card${has ? " owned" : ""}" data-alchar-idx="${idx}" style="cursor:pointer;">
                          <div class="album-char-thumb">
                            <img referrerpolicy="no-referrer" src="${resolveImgForOffline(c.rawImage || c.image)}" data-orig-src="${upgradeImageUrl(c.rawImage || c.image)}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fb}'" />
                            <span class="album-char-badge" style="border-color:${rColor};color:${rColor};">${c.rarity || "N"}</span>
                            <span class="album-char-state">${has ? "✅" : "🔒"}</span>
                          </div>
                          <div class="album-char-name">${c.name}</div>
                        </div>`;
                    }).join("")}
                  </div>
                </div>
              </div>`;
            pop.querySelector("#btnCloseAlPrev").onclick = () => pop.remove();
            pop.querySelectorAll("[data-alchar-idx]").forEach((tile) => {
              tile.addEventListener("click", () => {
                const entry = chars[Number(tile.dataset.alcharIdx)];
                if (!entry) return;
                const isOwned = ownedIds.has(Number(entry.id)) || ownedNames.has(String(entry.name || "").trim().toLowerCase());
                const ownedMatch = isOwned
                  ? state.inventory.find((x) => Number(x.charId || x.id) === Number(entry.id) || String(x.name || "").trim().toLowerCase() === String(entry.name || "").trim().toLowerCase())
                  : null;
                openCardDossierModal(ownedMatch || entry.rawChar || characterCatalog.get(Number(entry.id)) || entry, Boolean(ownedMatch));
              });
            });
          };

          const needFetch = isRealOnline() && !fetchedAlbumSeriesSet.has(normalizeAlbumSeries(animeName) || animeName);
          renderAlbumModal(needFetch);
          document.body.appendChild(pop);
          pop.onclick = (e) => { if (e.target === pop) pop.remove(); };

          if (needFetch) {
            fetchFullAlbumSeriesFromServer(animeName).then(() => {
              if (document.body.contains(pop)) renderAlbumModal(false);
              if (typeof window._monarchRefreshAlbumsUi === "function") window._monarchRefreshAlbumsUi();
            }).catch(() => {
              if (document.body.contains(pop)) renderAlbumModal(false);
            });
          }
        });
      });
    }
    window._monarchAttachAlbumCardClicks = attachAlbumCardClicks;

    const prevHubAlbums = renderHubAlbums;
    renderHubAlbums = function (body, redraw) {
      prevHubAlbums.apply(this, arguments);
      attachAlbumCardClicks(body);
      if (isRealOnline()) {
        hydrateMissingServerLimitedChars().then((added) => {
          if (added > 0 && typeof window._monarchRefreshAlbumsUi === "function") window._monarchRefreshAlbumsUi();
        }).catch(() => {});
      }
    };

    // 6) تشغيل مستمعي سوق اللاعبين + استلام أرباح الجواهر تلقائياً
    function bindMarketFirebase() {
      if (marketListenersBound) return;
      const database = getRtDb();
      if (!database || !navigator.onLine) return;
      marketListenersBound = true;

      database.ref("playerMarket/listings").on("value", (snap) => {
        marketListings = Object.values(snap.val() || {}).filter((x) => x && x.status === "active");
        renderMarketListingsGrid();
      });

      database.ref(`playerMarket/payouts/${state.uid}`).on("value", (snap) => {
        if (!snap.exists()) return;
        Object.entries(snap.val() || {}).forEach(([pid, pay]) => {
          if (!pay || pay.claimed === true) return;
          database.ref(`playerMarket/payouts/${state.uid}/${pid}/claimed`).transaction(
            (cur) => { if (cur === true) return; return true; },
            (err, committed) => {
              if (err || !committed) return;
              const g = Number(pay.gems || 0);
              state.gems = Number(state.gems || 0) + g;
              pushInboxLog(`💰 ${pay.buyerName} → ${pay.cardName}: +${g} 💎`);
              flushSaveNow(); updateHud();
              if (typeof playSfx === "function") playSfx("win");
              showToast(ml("payoutToast", pay.buyerName, pay.cardName, g));
            }
          );
        });
      });
    }

    bindMarketFirebase();
    window.addEventListener("online", bindMarketFirebase);
    window.addEventListener("offline", renderMarketListingsGrid);
  })();
  /* === التحديث 8 (الجزء 1): فتح البيع المتعدد لـ SSR/UR بالجواهر + إنصاف الشخصيات المظلومة === */
  (function initBulkSellRaresAndFairUpgrades() {
    const BULK_GEM_PRICES = { SSR: 250, UR: 750 };
    const getRtDb = () => (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);

    let bulkModeV2 = false;
    const selSetV2 = new Set();

    const BL = {
      ar: {
        favChip: "⭐ المفضلة", bulkBtn: "💰 بيع متعدد", bulkExit: "✕ إنهاء التحديد",
        selected: "المحدد", cards: "بطاقة", copies: "نسخة", selVisible: "☑️ تحديد الظاهر",
        clearSel: "مسح التحديد", sellNow: "💰 بيع المحدد",
        protectedSp: "👑 بطاقات SP محمية في البيع المتعدد (يمكن بيعها من ملفها)",
        protectedFav: "⭐ أزل البطاقة من المفضلة أولاً لبيعها",
        pickFirst: "⚠️ حدّد بطاقة واحدة على الأقل للبيع",
        confirmTitle: "💰 تأكيد البيع المتعدد",
        confirmDesc: "هل تريد بيع البطاقات المحددة نهائياً (مع إرجاع بطاقات SSR/UR للمتجر) مقابل:",
        confirmBtn: "✅ تأكيد البيع", cancelBtn: "إلغاء",
        soldDone: "✅ تم البيع بنجاح:", noFavs: "لا توجد بطاقات في المفضلة بعد!",
        noSellable: "لا توجد بطاقات قابلة للبيع في العرض الحالي."
      },
      en: {
        favChip: "⭐ Favorites", bulkBtn: "💰 Bulk Sell", bulkExit: "✕ Done",
        selected: "Selected", cards: "cards", copies: "copies", selVisible: "☑️ Select Visible",
        clearSel: "Clear", sellNow: "💰 Sell Selected",
        protectedSp: "👑 SP cards are protected in Bulk Sell",
        protectedFav: "⭐ Unfavorite this card first to sell it",
        pickFirst: "⚠️ Select at least one card to sell",
        confirmTitle: "💰 Confirm Bulk Sale",
        confirmDesc: "Permanently sell selected cards (SSR/UR slots return to shop) for:",
        confirmBtn: "✅ Confirm Sale", cancelBtn: "Cancel",
        soldDone: "✅ Sold successfully:", noFavs: "No favorite cards yet!",
        noSellable: "No sellable cards in current view."
      },
      fr: {
        favChip: "⭐ Favoris", bulkBtn: "💰 Vente multiple", bulkExit: "✕ Fermer",
        selected: "Sélection", cards: "cartes", copies: "copies", selVisible: "☑️ Tout sélectionner",
        clearSel: "Effacer", sellNow: "💰 Vendre",
        protectedSp: "👑 Les cartes SP sont protégées",
        protectedFav: "⭐ Retire d'abord des favoris",
        pickFirst: "⚠️ Sélectionne au moins une carte",
        confirmTitle: "💰 Confirmer la vente",
        confirmDesc: "Vendre définitivement les cartes sélectionnées pour :",
        confirmBtn: "✅ Confirmer", cancelBtn: "Annuler",
        soldDone: "✅ Vendues :", noFavs: "Aucun favori !",
        noSellable: "Aucune carte vendable affichée."
      },
      ja: {
        favChip: "⭐ お気に入り", bulkBtn: "💰 一括売却", bulkExit: "✕ 終了",
        selected: "選択中", cards: "種", copies: "枚", selVisible: "☑️ 表示分を選択",
        clearSel: "解除", sellNow: "💰 選択を売却",
        protectedSp: "👑 SPカードは保護されています",
        protectedFav: "⭐ 先にお気に入りを解除してください",
        pickFirst: "⚠️ カードを選択してください",
        confirmTitle: "💰 一括売却の確認",
        confirmDesc: "選択したカードを売却して以下を獲得します：",
        confirmBtn: "✅ 売却する", cancelBtn: "キャンセル",
        soldDone: "✅ 売却完了：", noFavs: "お気に入りはまだありません！",
        noSellable: "売却可能なカードがありません。"
      }
    };
    const btx = (k) => (BL[state?.lang] || BL.ar)[k] || BL.ar[k] || k;

    function getFavMap() {
      if (!state.favorites || typeof state.favorites !== "object" || Array.isArray(state.favorites)) state.favorites = {};
      return state.favorites;
    }
    const favKeyOf = (c) => String(c?.charId || c?.id || c?.name || "");
    const selKeyOf = (c) => String(c?.uidCard || c?.charId || c?.id || "");
    const isFavCard = (c) => Boolean(favKeyOf(c) && getFavMap()[favKeyOf(c)]);

    function getSlotsOfCard(card) {
      const cap = LIMITED_CAPS[card?.rarity];
      if (!cap) return [];
      let arr = Array.isArray(card.serials) ? card.serials.map(Number).filter((n) => n >= 1 && n <= cap) : [];
      arr = Array.from(new Set(arr));
      if (!arr.length && card.serial) arr.push(Math.min(cap, Math.max(1, Number(card.serial) || 1)));
      const exp = Math.min(cap, Math.max(1, Number(card.copies || card.count || arr.length || 1)));
      for (let s = 1; s <= cap && arr.length < exp; s++) if (!arr.includes(s)) arr.push(s);
      return arr.sort((a, b) => a - b);
    }

    function calcBulkTotalsV2() {
      let cardsCount = 0, totalCopies = 0, totalGold = 0, totalDust = 0, totalGems = 0;
      for (let i = 0; i < state.inventory.length; i++) {
        const c = state.inventory[i];
        const sk = selKeyOf(c);
        if (!selSetV2.has(sk)) continue;
        if (c.rarity === "SP" || isFavCard(c)) { selSetV2.delete(sk); continue; }

        if (c.rarity === "SSR" || c.rarity === "UR") {
          const slots = getSlotsOfCard(c);
          const cnt = Math.max(1, slots.length);
          cardsCount++;
          totalCopies += cnt;
          totalGems += cnt * (BULK_GEM_PRICES[c.rarity] || 250);
        } else {
          const cnt = Math.max(1, Number(c.copies || c.count || 1));
          cardsCount++;
          totalCopies += cnt;
          totalGold += cnt * (RANK_POWER[c.rarity] || 1) * 18;
          totalDust += cnt * (RECYCLE_DUST_VALUE[c.rarity] || 5);
        }
      }
      return { cardsCount, totalCopies, totalGold, totalDust, totalGems };
    }

    async function executeBulkSellV2() {
      const totals = calcBulkTotalsV2();
      if (totals.cardsCount === 0) return;
      const database = getRtDb();
      const slotsToRelease = [];

      state.inventory = state.inventory.filter((c) => {
        const sk = selKeyOf(c);
        if (!selSetV2.has(sk)) return true;
        if (c.rarity === "SP" || isFavCard(c)) return true;
        if (c.rarity === "SSR" || c.rarity === "UR") {
          getSlotsOfCard(c).forEach((s) => slotsToRelease.push({ charId: Number(c.charId || c.id), slot: s }));
        }
        return false;
      });

      // تحرير خانات SSR و UR المباعة من السيرفر ومن السجل المحلي
      for (let i = 0; i < slotsToRelease.length; i++) {
        const { charId, slot } = slotsToRelease[i];
        if (limitedRegistry[charId]?.owners?.[slot]?.uid === state.uid) {
          delete limitedRegistry[charId].owners[slot];
        }
        if (database && navigator.onLine && charId && slot) {
          const ref = database.ref(`limitedCards/${charId}/owners/${slot}`);
          ref.get().then((snap) => {
            if (snap.exists() && snap.val()?.uid === state.uid) ref.remove().catch(() => {});
          }).catch(() => {});
        }
      }

      state.gold = Number(state.gold || 0) + totals.totalGold;
      state.dust = Number(state.dust || 0) + totals.totalDust;
      state.gems = Number(state.gems || 0) + totals.totalGems;
      selSetV2.clear();
      bulkModeV2 = false;

      flushSaveNow();
      updateHud();
      renderInventory(false);
      renderCodex();
      renderShop();
      if (typeof playSfx === "function") playSfx("win");

      const parts = [];
      if (totals.totalGems > 0) parts.push(`+${fmtCompact(totals.totalGems)} 💎`);
      if (totals.totalGold > 0) parts.push(`+${fmtCompact(totals.totalGold)} 🪙`);
      if (totals.totalDust > 0) parts.push(`+${fmtCompact(totals.totalDust)} ✨`);
      showToast(`${btx("soldDone")} ${parts.join(" | ")}`);
    }

    function openBulkConfirmV2() {
      const totals = calcBulkTotalsV2();
      if (totals.cardsCount === 0) return showToast(btx("pickFirst"));
      document.getElementById("bulkSellConfirmModal")?.remove();

      const overlay = document.createElement("div");
      overlay.id = "bulkSellConfirmModal";
      overlay.className = "mpro-overlay";
      overlay.innerHTML = `
        <div class="mpro-box" style="max-width:360px;border-color:#f59e0b;text-align:center;">
          <div class="mpro-head">
            <h3 style="margin:0;font-size:1rem;color:#fbbf24;">${btx("confirmTitle")}</h3>
            <button type="button" class="mpro-close" id="btnCloseBulkV2">✕</button>
          </div>
          <p style="font-size:0.82rem;color:#cbd5e1;margin:6px 0 10px;line-height:1.5;">
            ${btx("confirmDesc")}<br/>
            <b style="color:#fff;">${totals.cardsCount} ${btx("cards")} (${totals.totalCopies} ${btx("copies")})</b>
          </p>
          <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px;padding:10px;border-radius:12px;background:#1e293b;margin-bottom:14px;font-size:0.98rem;font-weight:900;">
            ${totals.totalGems > 0 ? `<span style="color:#38bdf8;">+${fmtCompact(totals.totalGems)} 💎</span>` : ""}
            ${totals.totalGold > 0 ? `<span style="color:#fbbf24;">+${fmtCompact(totals.totalGold)} 🪙</span>` : ""}
            ${totals.totalDust > 0 ? `<span style="color:#a5f3fc;">+${fmtCompact(totals.totalDust)} ✨</span>` : ""}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px;">
            <button type="button" id="btnCancelBulkV2" class="secondary-btn">${btx("cancelBtn")}</button>
            <button type="button" id="btnGoBulkV2" class="mpro-btn" style="padding:10px;">${btx("confirmBtn")}</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.querySelector("#btnCloseBulkV2").onclick = () => overlay.remove();
      overlay.querySelector("#btnCancelBulkV2").onclick = () => overlay.remove();
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
      overlay.querySelector("#btnGoBulkV2").onclick = () => { overlay.remove(); executeBulkSellV2(); };
    }

    function renderBulkControlsV2(visibleCards) {
      const toolsBar = document.getElementById("invProToolsBar");
      const grid = document.getElementById("invGrid");
      if (!toolsBar || !grid) return;

      const oldBtn = document.getElementById("btnToggleBulkSell");
      if (oldBtn && !oldBtn.dataset.v2) oldBtn.remove();

      let toggleBtn = document.getElementById("btnToggleBulkSell");
      if (!toggleBtn) {
        toggleBtn = document.createElement("button");
        toggleBtn.id = "btnToggleBulkSell";
        toggleBtn.dataset.v2 = "1";
        toggleBtn.type = "button";
        toolsBar.appendChild(toggleBtn);
        toggleBtn.addEventListener("click", () => {
          bulkModeV2 = !bulkModeV2;
          if (!bulkModeV2) selSetV2.clear();
          if (typeof playSfx === "function") playSfx("click");
          renderInventory(false);
        });
      }
      toggleBtn.className = "inv-bulk-btn" + (bulkModeV2 ? " active" : "");
      toggleBtn.textContent = bulkModeV2 ? btx("bulkExit") : btx("bulkBtn");

      let bar = document.getElementById("bulkSellBar");
      if (!bulkModeV2) { bar?.remove(); return; }
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "bulkSellBar";
        bar.className = "bulk-sell-bar";
        grid.parentElement.insertBefore(bar, grid);
      }

      const totals = calcBulkTotalsV2();
      bar.innerHTML = `
        <div class="bulk-sell-top">
          <span>${btx("selected")}: <b style="color:#4ade80;">${totals.cardsCount}</b> ${btx("cards")} (${totals.totalCopies} ${btx("copies")})</span>
          <span style="font-weight:900;direction:ltr;">
            ${totals.totalGems > 0 ? `<span style="color:#38bdf8;">+${fmtCompact(totals.totalGems)} 💎</span> • ` : ""}
            <span style="color:#fbbf24;">+${fmtCompact(totals.totalGold)} 🪙</span> •
            <span style="color:#7dd3fc;">+${fmtCompact(totals.totalDust)} ✨</span>
          </span>
        </div>
        <div class="bulk-sell-actions">
          <button type="button" id="btnBulkSelVisV2">${btx("selVisible")}</button>
          <button type="button" id="btnBulkClrV2">${btx("clearSel")}</button>
          <button type="button" id="btnBulkExecV2" class="btn-bulk-go" ${totals.cardsCount === 0 ? "disabled" : ""}>${btx("sellNow")}</button>
        </div>
      `;

      bar.querySelector("#btnBulkSelVisV2").onclick = () => {
        let added = 0;
        visibleCards.forEach((c) => {
          if (c.rarity !== "SP" && !isFavCard(c)) { selSetV2.add(selKeyOf(c)); added++; }
        });
        if (added === 0) showToast(btx("noSellable"));
        if (typeof playSfx === "function") playSfx("click");
        renderInventory(false);
      };
      bar.querySelector("#btnBulkClrV2").onclick = () => {
        selSetV2.clear();
        if (typeof playSfx === "function") playSfx("click");
        renderInventory(false);
      };
      bar.querySelector("#btnBulkExecV2").onclick = openBulkConfirmV2;
    }

    function updateFavChipCount() {
      const chip = document.getElementById("chipInvFav");
      if (!chip) return;
      const favs = getFavMap();
      let n = 0;
      for (let i = 0; i < state.inventory.length; i++) if (favs[favKeyOf(state.inventory[i])]) n++;
      chip.textContent = `${btx("favChip")} (${n})`;
      chip.classList.toggle("active", invFilterRarity === "FAV");
    }

    // ترقية renderInventory لدعم البيع المتعدد لـ SSR و UR معاً
    renderInventory = function (resetLimit = false) {
      if (resetLimit) invRenderLimit = 30;
      const grid = document.getElementById("invGrid");
      const loadMoreBox = document.getElementById("invLoadMoreBox");
      if (!grid) return;

      ensureInvToolsUi();
      updateFavChipCount();

      // توحيد الرتبة بين العرض الخارجي والملف الداخلي وتنظيف الأرقام المتسلسلة للبطاقات غير المحدودة
      let invSynced = false;
      state.inventory.forEach((card) => {
        if (!card) return;
        const cat = characterCatalog.get(Number(card.charId || card.id));
        const strictR = classifyStrictRarity(cat || card);
        if (strictR && card.rarity !== strictR) {
          card.rarity = strictR;
          if (LIMITED_CAPS[strictR]) {
            const cap = LIMITED_CAPS[strictR];
            card.maxCopies = cap;
            card.serial = Math.min(cap, Math.max(1, Number(card.serial) || 1));
            const sList = Array.isArray(card.serials) ? card.serials.map(Number).filter((s) => s >= 1 && s <= cap) : [];
            card.serials = sList.length ? sList : [card.serial];
            card.copies = card.serials.length;
            card.count = card.serials.length;
          } else {
            card.maxCopies = null;
            card.serial = null;
            card.serials = null;
          }
          invSynced = true;
        } else if (!LIMITED_CAPS[card.rarity] && (card.serial != null || card.serials != null || card.maxCopies != null)) {
          card.maxCopies = null;
          card.serial = null;
          card.serials = null;
          invSynced = true;
        }
      });
      if (invSynced) flushSaveNow();

      const sorted = [...state.inventory].sort((a, b) => {
        if (invSortMode === "newest") return Number(b.acquiredAt || 0) - Number(a.acquiredAt || 0);
        if (invSortMode === "copies") return Number(b.copies || 1) - Number(a.copies || 1);
        if (invSortMode === "pop") return Number(b.favorites || 0) - Number(a.favorites || 0);
        if (invSortMode === "anime") return String(a.anime || "").localeCompare(String(b.anime || ""));
        return (RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0) || (Number(b.favorites || 0) - Number(a.favorites || 0));
      });

      const q = invSearchQuery.trim().toLowerCase();
      const filtered = sorted.filter((c) => {
        const matchR = invFilterRarity === "ALL" ? true : invFilterRarity === "FAV" ? isFavCard(c) : c.rarity === invFilterRarity;
        return matchR && (!q || String(c.name || "").toLowerCase().includes(q) || String(c.anime || "").toLowerCase().includes(q));
      });

      const slice = filtered.slice(0, invRenderLimit);
      renderBulkControlsV2(slice);

      grid.innerHTML = "";
      if (!slice.length) {
        grid.innerHTML = `<p class="muted-text" style="grid-column:1/-1;text-align:center;padding:24px;">${invFilterRarity === "FAV" ? btx("noFavs") : t("msg_no_cards")}</p>`;
        loadMoreBox?.classList.add("hidden");
        return;
      }

      const frag = document.createDocumentFragment();
      slice.forEach((card) => {
        const fav = isFavCard(card);
        const isSp = card.rarity === "SP";
        const sk = selKeyOf(card);
        const isLocked = bulkModeV2 && (isSp || fav);
        const isSelected = bulkModeV2 && !isLocked && selSetV2.has(sk);

        const cap = LIMITED_CAPS[card.rarity];
        const slots = cap ? getSlotsOfCard(card) : [];
        const copies = cap ? Math.max(1, slots.length) : Math.max(1, Number(card.copies || card.count || 1));
        const serialHtml = cap
          ? `<span class="serial-tag">${copies > 1 ? `${copies}/${cap}` : `#${Math.min(cap, Math.max(1, Number(card.serial) || 1))}/${cap}`}</span>`
          : "";
        const copyHtml = copies > 1 ? `<span class="copy-count-badge">×${copies}</span>` : "";
        const fb = makeFallbackSvg(card.name, card.rarity);
        const selBadgeHtml = bulkModeV2
          ? `<span class="inv-sel-badge">${isLocked ? (fav ? "⭐" : "🔒") : isSelected ? "✓" : ""}</span>`
          : "";

        const div = document.createElement("div");
        div.className = "inv-card" + (isSelected ? " bulk-selected" : "") + (isLocked ? " bulk-locked" : "");
        div.innerHTML = `
          <img referrerpolicy="no-referrer" src="${resolveImgForOffline(card.image)}" data-orig-src="${upgradeImageUrl(card.image)}" alt="${card.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fb}'" />
          <div class="inv-card-top">
            <span class="card-rarity-pill r-${card.rarity}">${card.rarity}</span>
            ${serialHtml}
          </div>
          ${selBadgeHtml}
          <button type="button" class="inv-fav-btn${fav ? " is-fav" : ""}" aria-label="Favorite">${fav ? "⭐" : "☆"}</button>
          ${copyHtml}
          <div class="inv-card-name">${card.name}</div>
        `;

        div.querySelector(".inv-fav-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          const map = getFavMap();
          const fk = favKeyOf(card);
          if (map[fk]) delete map[fk];
          else { map[fk] = true; selSetV2.delete(sk); }
          if (typeof playSfx === "function") playSfx("click");
          flushSaveNow();
          renderInventory(false);
        });

        div.addEventListener("click", () => {
          if (!bulkModeV2) return openCardDossierModal(card, true);
          if (isSp) return showToast(btx("protectedSp"));
          if (fav) return showToast(btx("protectedFav"));
          if (selSetV2.has(sk)) selSetV2.delete(sk);
          else selSetV2.add(sk);
          if (typeof playSfx === "function") playSfx("click");
          renderInventory(false);
        });

        frag.appendChild(div);
      });

      grid.appendChild(frag);
      loadMoreBox?.classList.toggle("hidden", filtered.length <= invRenderLimit);
    };

    /* -------------------------------------------------------
       إنصاف الشخصيات المظلومة التي ظهرت في الصور وتصحيح أسماء AniList
    ------------------------------------------------------- */
    function normF(s) {
      return String(s || "").trim().toLowerCase()
        .replace(/ou/g, "o").replace(/uu/g, "u").replace(/[-'’.,]/g, " ").replace(/\s+/g, " ").trim();
    }

    const FAIR_PATCH_V8 = [
      // === SP ===
      { names: ["zeno", "zen oh", "zenou", "zen ou", "zeno sama", "omni king"], anime: /dragon ball/i, rarity: "SP" },
      { names: ["dragon", "monkey d dragon"], anime: /one piece/i, rarity: "SP" },

      // === UR ===
      { names: ["boros", "boros sama", "lord boros"], anime: /one[- ]?punch/i, rarity: "UR" },
      { names: ["tatsuya shiba", "shiba tatsuya"], anime: /mahouka|irregular/i, rarity: "UR" },
      { names: ["dae wi han", "han dae wi", "daewi han", "han daewi"], anime: /god of high/i, rarity: "UR" },
      { names: ["gong ja kim", "kim gong ja", "gongja kim"], anime: /suicide|revival|hunter/i, rarity: "UR" },
      { names: ["jung hyeok yu", "yu jung hyeok", "yoo joonghyuk", "joonghyuk yoo"], anime: /omniscient/i, rarity: "UR" },
      { names: ["mu won jin", "jin mu won", "muwon jin"], anime: /northern blade|bukgeom/i, rarity: "UR" },
      { names: ["li nie", "nie li"], anime: /demons and gods|yaoshenji/i, rarity: "UR" },
      { names: ["kenshin himura", "himura kenshin"], anime: /kenshin/i, rarity: "UR" },
      { names: ["ragna"], anime: /ragna crimson/i, rarity: "UR" },
      { names: ["shiki granbell", "granbell shiki"], anime: /edens zero/i, rarity: "UR" },

      // === SSR ===
      { names: ["jinzouningen 18 gou", "jinzouningen 18", "android 18", "18 gou", "no 18"], anime: /dragon ball/i, rarity: "SSR" },
      { names: ["jinzouningen 17 gou", "jinzouningen 17", "android 17", "17 gou", "no 17"], anime: /dragon ball/i, rarity: "SSR" },
      { names: ["elizabeth liones", "liones elizabeth"], anime: /nanatsu|seven deadly/i, rarity: "SSR" },
      { names: ["lloyd frontera", "frontera lloyd"], anime: /estate developer|yeongji/i, rarity: "SSR" },
      { names: ["jong in choi", "choi jong in", "choi jongin"], anime: /solo leveling|ore dake/i, rarity: "SSR" },
      { names: ["yun ho baek", "baek yun ho", "baek yoonho", "yoonho baek"], anime: /solo leveling|ore dake/i, rarity: "SSR" },
      { names: ["hee won jung", "jung hee won", "heewon jung"], anime: /omniscient/i, rarity: "SSR" },
      { names: ["ju heon seo", "seo ju heon", "joo heon seo"], anime: /tomb raider|dogul/i, rarity: "SSR" },
      { names: ["makarov dreyar", "dreyar makarov"], anime: /fairy tail/i, rarity: "SSR" },
      { names: ["monte cristo hakushaku", "edmond dantes", "count of monte cristo"], anime: /gankutsuou|monte cristo|fate/i, rarity: "SSR" },
      { names: ["rokuro enmadou", "enmadou rokuro"], anime: /sousei|twin star/i, rarity: "SSR" },
      { names: ["shimada death"], anime: /dai dark/i, rarity: "SSR" },
      { names: ["allen walker", "walker allen"], anime: /d\.?gray/i, rarity: "SSR" },
      { names: ["leon kennedy", "leon s kennedy"], anime: /resident evil|biohazard/i, rarity: "SSR" },

      // === SR ===
      { names: ["hakurou", "hakuro"], anime: /slime/i, rarity: "SR" },
      { names: ["tenshinhan", "tien shinhan"], anime: /dragon ball/i, rarity: "SR" },
      { names: ["knov"], anime: /hunter/i, rarity: "SR" },
      { names: ["bartolomeo"], anime: /one piece/i, rarity: "SR" },
      { names: ["donquixote rosinante", "rosinante donquixote", "corazon"], anime: /one piece/i, rarity: "SR" },
      { names: ["reo mikage", "mikage reo"], anime: /blue lock/i, rarity: "SR" },
      { names: ["tabito karasu", "karasu tabito"], anime: /blue lock/i, rarity: "SR" },
      { names: ["yamato"], anime: /naruto|boruto/i, rarity: "SR" },
      { names: ["vermouth"], anime: /conan/i, rarity: "SR" },
      { names: ["yuuto kidou", "kidou yuuto"], anime: /inazuma/i, rarity: "SR" },
      { names: ["ho bin yu", "yu ho bin", "hobin yoo"], anime: /viral hit|ssaeum|how to fight/i, rarity: "SR" },
      { names: ["ikkaku madarame", "madarame ikkaku"], anime: /bleach/i, rarity: "SR" }
    ];

    const FAIR_V8_MAP = new Map();
    FAIR_PATCH_V8.forEach((rule) => {
      rule.names.forEach((n) => {
        const k = normF(n);
        if (!FAIR_V8_MAP.has(k)) FAIR_V8_MAP.set(k, []);
        FAIR_V8_MAP.get(k).push(rule);
      });
    });

    function matchFairV8(ch) {
      if (!ch) return null;
      const native = String(ch.nativeName || "");
      const anime = String(ch.anime || "").trim().toLowerCase();
      if (/全王/.test(native) && /dragon ball/i.test(anime)) return { rarity: "SP" };

      const norm = normF(ch.name);
      if (!norm) return null;
      const parts = norm.split(" ");
      const tries = parts.length === 2 ? [norm, `${parts[1]} ${parts[0]}`] : [norm];
      const hasAnime = anime && anime !== "anime legend";
      const isSingle = parts.length === 1;

      for (let tIdx = 0; tIdx < tries.length; tIdx++) {
        const rules = FAIR_V8_MAP.get(tries[tIdx]);
        if (!rules) continue;
        for (let i = 0; i < rules.length; i++) {
          const r = rules[i];
          if (!r.anime || (!hasAnime && !isSingle) || (hasAnime && r.anime.test(anime))) return r;
        }
      }
      return null;
    }

    const prevClassifyV8 = classifyStrictRarity;
    classifyStrictRarity = function (ch) {
      const hit = matchFairV8(ch);
      if (hit) return hit.rarity;
      return prevClassifyV8.apply(this, arguments);
    };

    const prevAllowedV8 = isAllowedAnimeCharacter;
    isAllowedAnimeCharacter = function (ch) {
      if (matchFairV8(ch)) return true;
      return prevAllowedV8.apply(this, arguments);
    };

    function upgradeExistingCatalogAndInvV8() {
      const catByNorm = new Map();
      characterCatalog.forEach((c) => {
        if (!c) return;
        c.rarity = classifyStrictRarity(c);
        if (c.name) catByNorm.set(normF(c.name), c);
      });
      cachedRarityPools = null;

      let changed = false;
      for (let i = 0; i < state.inventory.length; i++) {
        const item = state.inventory[i];
        if (!item) continue;
        const cat = characterCatalog.get(Number(item.charId || item.id)) || catByNorm.get(normF(item.name));
        if (cat?.genres?.length && !item.genres?.length) item.genres = cat.genres;
        if (cat?.altNames?.length && !item.altNames?.length) item.altNames = cat.altNames;
        if (cat?.nativeName && !item.nativeName) item.nativeName = cat.nativeName;
        const newR = classifyStrictRarity({
          id: cat?.id || Number(item.charId || item.id),
          name: cat?.name || item.name,
          nativeName: cat?.nativeName || item.nativeName || "",
          altNames: cat?.altNames || item.altNames || [],
          anime: cat?.anime || item.anime || "",
          bioEn: cat?.bioEn || item.bioEn || "",
          favorites: Number(cat?.favorites || item.favorites || 0),
          genres: cat?.genres || item.genres || []
        });

        if (item.rarity !== newR) {
          item.rarity = newR;
          if (LIMITED_CAPS[newR]) {
            const cap = LIMITED_CAPS[newR];
            item.maxCopies = cap;
            item.serial = Math.min(cap, Math.max(1, Number(item.serial) || 1));
            const sList = Array.isArray(item.serials) ? item.serials.map(Number).filter((s) => s >= 1 && s <= cap) : [];
            item.serials = sList.length ? sList : [item.serial];
            item.copies = item.serials.length;
            item.count = item.serials.length;
          } else {
            item.maxCopies = null;
            item.serial = null;
            item.serials = null;
            item.copies = Math.max(1, Number(item.copies || item.count || 1));
            item.count = item.copies;
          }
          changed = true;
        } else if (!LIMITED_CAPS[newR] && (item.serial != null || item.serials != null || item.maxCopies != null)) {
          item.maxCopies = null;
          item.serial = null;
          item.serials = null;
          changed = true;
        }
      }

      saveCharCache();
      if (changed) flushSaveNow();
      renderInventory(false);
      renderCodex();
    }

    upgradeExistingCatalogAndInvV8();
    setTimeout(upgradeExistingCatalogAndInvV8, 1600);
  })();
  /* === التحديث 8 (الجزء 2): زر جلب الأساطير الداكن بلا حدود (∞) + جلب زينو المضمون === */
  (function initUnlimitedDarkCodexAndZeno() {
    const EXTRA_KEY = "monarch_extra_legends_v1";
    const INF_META_KEY = "monarch_infinite_hunter_v1";
    const RARE_TIERS = new Set(["SP", "UR", "SSR"]);

    let busy = false;
    let cooldownUntil = 0;
    let totalSessionNew = 0;

    if (!document.getElementById("monarchDarkHunterCss")) {
      const st = document.createElement("style");
      st.id = "monarchDarkHunterCss";
      st.textContent = `
        #btnFetchMegaLegends {
          width: 100% !important;
          margin: 0 0 12px 0 !important;
          padding: 12px 14px !important;
          border-radius: 13px !important;
          border: 1px solid rgba(245, 197, 66, 0.34) !important;
          background: linear-gradient(135deg, #060913 0%, #101728 55%, #070b16 100%) !important;
          color: #f1f5f9 !important;
          font-weight: 800 !important;
          font-size: 0.86rem !important;
          letter-spacing: 0.2px;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 10px !important;
          cursor: pointer !important;
          transition: transform 0.15s ease, border-color 0.2s ease !important;
        }
        #btnFetchMegaLegends:active { transform: scale(0.985); }
        #btnFetchMegaLegends:hover { border-color: rgba(245, 197, 66, 0.65) !important; }
        .dark-hunt-pill {
          padding: 3px 9px;
          border-radius: 999px;
          background: rgba(245, 197, 66, 0.12);
          border: 1px solid rgba(245, 197, 66, 0.35);
          color: #fbbf24;
          font-size: 0.74rem;
          font-weight: 900;
          white-space: nowrap;
        }
      `;
      document.head.appendChild(st);
    }

    function readInfMeta() {
      try {
        const d = JSON.parse(localStorage.getItem(INF_META_KEY) || "{}");
        return {
          zenoDone: Boolean(d.zenoDone),
          animePage: Math.max(1, Number(d.animePage) || 1),
          charPage: Math.max(1, Number(d.charPage) || 1),
          mode: Number(d.mode || 0)
        };
      } catch (_) {
        return { zenoDone: false, animePage: 1, charPage: 1, mode: 0 };
      }
    }
    function saveInfMeta(m) {
      try { localStorage.setItem(INF_META_KEY, JSON.stringify(m)); } catch (_) {}
    }

    function saveLegendsToExtras(foundList) {
      if (!foundList.length) return;
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]"); } catch (_) {}
      const map = new Map((Array.isArray(existing) ? existing : []).map((x) => [Number(x.id), x]));
      foundList.forEach((c) => map.set(Number(c.id), c));
      try { localStorage.setItem(EXTRA_KEY, JSON.stringify(Array.from(map.values()))); } catch (_) {}
      cachedRarityPools = null;
      saveCharCache();
      totalSessionNew += foundList.length;
      const cntEl = document.getElementById("settingsCatalogCount");
      if (cntEl) cntEl.textContent = String(characterCatalog.size);
      if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
    }

    async function aniQuery(query, variables) {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables })
      });
      if (res.status === 429) {
        const wait = Math.max(15, Number(res.headers.get("Retry-After") || 25));
        cooldownUntil = Date.now() + wait * 1000;
        const err = new Error("RATE_LIMIT");
        err.wait = wait;
        throw err;
      }
      if (!res.ok) throw new Error("HTTP_" + res.status);
      return res.json();
    }

    function acceptRareNode(nd, animeTitle, genres, foundArr) {
      if (!nd?.id || !nd?.name?.full || !nd?.image?.large || nd.image.large.includes("default.jpg")) return false;
      const obj = {
        id: Number(nd.id),
        name: nd.name.full.trim(),
        nativeName: nd.name.native || "",
        anime: animeTitle || "Anime Legend",
        image: nd.image.large,
        favorites: Number(nd.favourites || 0),
        genres: Array.isArray(genres) ? genres : ["Action"],
        bioEn: cleanDescription(nd.description) || `${nd.name.full.trim()} from ${animeTitle || "Anime"}.`
      };
      obj.rarity = classifyStrictRarity(obj);
      if (!RARE_TIERS.has(obj.rarity) || characterCatalog.has(obj.id)) return false;
      characterCatalog.set(obj.id, obj);
      foundArr.push(obj);
      return true;
    }

    // 1) جلب مضمون لزينو (全王 / Zen-Oh) وحكام الدمار من صفحة Dragon Ball Super مباشرة
    async function ensureZenoFromDragonBallSuper() {
      let hasZeno = false;
      characterCatalog.forEach((c) => {
        if (!c) return;
        const nm = String(c.name || "").toLowerCase();
        const nt = String(c.nativeName || "");
        if ((/zen['’ -]?o|omni[- ]?king/i.test(nm) || /全王/.test(nt)) && /dragon ball/i.test(String(c.anime || ""))) {
          c.rarity = "SP";
          hasZeno = true;
        }
      });
      if (hasZeno || !navigator.onLine) return 0;

      const found = [];
      try {
        const q = `
          query {
            dbs1: Media(search: "Dragon Ball Super", type: ANIME) {
              title { english romaji }
              genres
              characters(page: 1, perPage: 50, sort: FAVOURITES_DESC) {
                nodes { id name { full native } image { large } description(asHtml: false) favourites }
              }
            }
            dbs2: Media(search: "Dragon Ball Super", type: ANIME) {
              title { english romaji }
              genres
              characters(page: 2, perPage: 50, sort: FAVOURITES_DESC) {
                nodes { id name { full native } image { large } description(asHtml: false) favourites }
              }
            }
            zenSearch: Page(page: 1, perPage: 15) {
              characters(search: "Zen") {
                id name { full native } image { large } description(asHtml: false) favourites
                media(perPage: 5) { nodes { title { english romaji } genres } }
              }
            }
          }
        `;
        const json = await aniQuery(q, {});
        const d = json?.data || {};
        [d.dbs1, d.dbs2].forEach((m) => {
          const title = m?.title?.english || m?.title?.romaji || "Dragon Ball Super";
          const genres = m?.genres || ["Action", "Adventure"];
          (m?.characters?.nodes || []).forEach((nd) => acceptRareNode(nd, title, genres, found));
        });
        (d.zenSearch?.characters || []).forEach((nd) => {
          const dbMedia = (nd.media?.nodes || []).find((m) => /dragon ball/i.test(String(m?.title?.english || m?.title?.romaji || "")));
          if (dbMedia) {
            const title = dbMedia.title?.english || dbMedia.title?.romaji || "Dragon Ball Super";
            acceptRareNode(nd, title, dbMedia.genres || ["Action"], found);
          }
        });

        if (found.length > 0) saveLegendsToExtras(found);
        const meta = readInfMeta();
        meta.zenoDone = true;
        saveInfMeta(meta);
      } catch (_) {}
      return found.length;
    }

    const DKL = {
      ar: {
        needNet: "📡 تحتاج للاتصال بالإنترنت لجلب أساطير جديدة",
        zenoAdded: (n) => `👑 تمت إضافة زينو و +${n} أساطير من Dragon Ball Super!`,
        found: (n, p) => `🌑 تم استدعاء +${n} أساطير (${p})`,
        scanned: (p) => `🌑 تم المسح العميق (#${p}) — اضغط مجدداً للاستمرار بلا حدود`,
        srvErr: "⚠️ ضغط مؤقت على السيرفر، حاول بعد لحظات",
        btnBusy: "⏳ جاري استدعاء الأساطير من السيرفر...",
        btnIdle: "🌑 استدعاء أساطير جديدة (بلا حدود)"
      },
      en: {
        needNet: "📡 Internet required to fetch new legends",
        zenoAdded: (n) => `👑 Added Zen-Oh & +${n} DB Super legends!`,
        found: (n, p) => `🌑 Discovered +${n} Legends (${p})`,
        scanned: (p) => `🌑 Deep scan (#${p}) done — tap again to continue`,
        srvErr: "⚠️ Temporary server error",
        btnBusy: "⏳ Summoning Legends...",
        btnIdle: "🌑 Summon New Legends (Unlimited)"
      },
      fr: {
        needNet: "📡 Connexion requise pour charger de nouvelles légendes",
        zenoAdded: (n) => `👑 Zen-Oh et +${n} légendes DB Super ajoutés !`,
        found: (n, p) => `🌑 +${n} légendes découvertes (${p})`,
        scanned: (p) => `🌑 Scan (#${p}) terminé — appuyez pour continuer`,
        srvErr: "⚠️ Erreur temporaire du serveur",
        btnBusy: "⏳ Invocation des légendes...",
        btnIdle: "🌑 Invoquer de nouvelles légendes (Illimité)"
      },
      ja: {
        needNet: "📡 新しいレジェンドの取得にはインターネットが必要です",
        zenoAdded: (n) => `👑 全王とDB超レジェンド +${n}体を追加しました！`,
        found: (n, p) => `🌑 新たに +${n}体のレジェンド発見 (${p})`,
        scanned: (p) => `🌑 深層スキャン (#${p}) 完了 — 再押下で続行`,
        srvErr: "⚠️ サーバーが一時的に混雑しています",
        btnBusy: "⏳ レジェンド召喚中...",
        btnIdle: "🌑 新レジェンド召喚（無制限）"
      }
    };
    function dkl(k, ...args) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      const val = (DKL[lang] && DKL[lang][k]) || DKL.en[k];
      return typeof val === "function" ? val(...args) : val;
    }

    // 2) المسح اللانهائي العميق (بدون أي حدود، يبدّل بين مسح الأنميات القتالية ومسح الشخصيات)
    async function runInfiniteLegendsHunt(manual = false) {
      if (!navigator.onLine) {
        if (manual) showToast(dkl("needNet"));
        return;
      }
      if (busy) return;
      if (!manual && (document.hidden || isGameplayBusy())) return;
      if (Date.now() < cooldownUntil) {
        if (manual) showToast(`⏳ ${Math.ceil((cooldownUntil - Date.now()) / 1000)}s`);
        return;
      }

      busy = true;
      updateDarkBtn();
      try {
        const meta = readInfMeta();
        const found = [];

        // أولاً: ضمان وجود زينو وحكام الدمار قبل أي شيء
        if (!meta.zenoDone) {
          const zAdded = await ensureZenoFromDragonBallSuper();
          if (zAdded > 0 && manual) {
            showToast(dkl("zenoAdded", zAdded));
            return;
          }
        }

        if (meta.mode % 2 === 0) {
          // مسح صفحات أنميات الأكشن والفانتازيا بلا حدود (أقوى شخصيات كل أنمي)
          const animeQ = `
            query ($page: Int) {
              Page(page: $page, perPage: 6) {
                pageInfo { hasNextPage }
                media(type: ANIME, genre_in: ["Action", "Fantasy", "Supernatural"], sort: POPULARITY_DESC) {
                  title { english romaji }
                  genres
                  characters(page: 1, perPage: 15, sort: FAVOURITES_DESC) {
                    nodes { id name { full native } image { large } description(asHtml: false) favourites }
                  }
                }
              }
            }
          `;
          const json = await aniQuery(animeQ, { page: meta.animePage });
          const pg = json?.data?.Page;
          (pg?.media || []).forEach((m) => {
            const title = m?.title?.english || m?.title?.romaji || "Anime Legend";
            const genres = m?.genres || ["Action"];
            (m?.characters?.nodes || []).forEach((nd) => acceptRareNode(nd, title, genres, found));
          });
          meta.animePage = pg?.pageInfo?.hasNextPage ? meta.animePage + 1 : 1;
        } else {
          // مسح صفحات شخصيات AniList مباشرة بلا حدود
          const charQ = `
            query ($page: Int) {
              Page(page: $page, perPage: 50) {
                pageInfo { hasNextPage }
                characters(sort: FAVOURITES_DESC) {
                  id name { full native } image { large } description(asHtml: false) favourites
                  media(sort: POPULARITY_DESC, perPage: 1) {
                    nodes { title { english romaji } genres }
                  }
                }
              }
            }
          `;
          const json = await aniQuery(charQ, { page: meta.charPage });
          const pg = json?.data?.Page;
          (pg?.characters || []).forEach((nd) => {
            const m = nd?.media?.nodes?.[0];
            const title = m?.title?.english || m?.title?.romaji || "Anime Legend";
            acceptRareNode(nd, title, m?.genres || ["Action"], found);
          });
          meta.charPage = pg?.pageInfo?.hasNextPage ? meta.charPage + 1 : 1;
        }

        meta.mode++;
        saveInfMeta(meta);

        if (found.length > 0) {
          saveLegendsToExtras(found);
          if (manual) {
            const preview = found.slice(0, 3).map((c) => `${c.name} (${c.rarity})`).join(" • ");
            showToast(dkl("found", found.length, preview));
          }
        } else if (manual) {
          showToast(dkl("scanned", meta.animePage));
        }
      } catch (err) {
        if (manual) {
          showToast(
            err?.message === "RATE_LIMIT"
              ? `⏳ AniList (${err.wait}s)`
              : dkl("srvErr")
          );
        }
      } finally {
        busy = false;
        updateDarkBtn();
      }
    }

    function updateDarkBtn() {
      const codexView = document.getElementById("viewCodex");
      const grid = document.getElementById("codexGrid");
      if (!codexView || !grid) return;

      let btn = document.getElementById("btnFetchMegaLegends");
      if (btn && !btn.dataset.darkInf) {
        btn.remove();
        btn = null;
      }
      if (!btn) {
        btn = document.createElement("button");
        btn.id = "btnFetchMegaLegends";
        btn.dataset.darkInf = "1";
        btn.type = "button";
        grid.parentElement.insertBefore(btn, grid);
        btn.addEventListener("click", () => {
          if (typeof playSfx === "function") playSfx("click");
          runInfiniteLegendsHunt(true);
        });
      }

      btn.disabled = busy;
      const leftTxt = busy ? dkl("btnBusy") : dkl("btnIdle");
      const rightTxt = totalSessionNew > 0 ? `+${totalSessionNew} 👑 • ∞` : "∞";
      btn.innerHTML = `<span>${leftTxt}</span><span class="dark-hunt-pill">${rightTxt}</span>`;
    }

    window._monarchRefreshDarkBtn = updateDarkBtn;
    const prevRenderCodexV8 = renderCodex;
    renderCodex = function () {
      prevRenderCodexV8.apply(this, arguments);
      updateDarkBtn();
    };

    updateDarkBtn();
    setTimeout(() => ensureZenoFromDragonBallSuper(), 2500);
  })();
  /* === الإصلاح 9: تأمين الحسابات السحابية + منع مسح المخزون + استرجاع النوادر من السيرفر === */
  (function initAccountSecurityAndRecoveryPatch() {
    const getAuthSafe = () => (typeof firebase !== "undefined" && typeof firebase.auth === "function" ? firebase.auth() : null);
    const getDbSafe = () => (typeof db !== "undefined" && db) || (typeof firebase !== "undefined" && typeof firebase.database === "function" ? firebase.database() : null);

    // تحويل آمن لأي مصفوفة راجعة من Firebase (يمنع مسح inventory نهائياً)
    function toSafeArray(val) {
      if (Array.isArray(val)) return val.filter(Boolean);
      if (val && typeof val === "object") return Object.values(val).filter(Boolean);
      return [];
    }

    function sanitizeCloudState(raw) {
      if (!raw || typeof raw !== "object") return null;
      const copy = JSON.parse(JSON.stringify(raw));
      copy.inventory = toSafeArray(copy.inventory).map((c) => {
        if (c && c.serials) c.serials = toSafeArray(c.serials).map(Number).filter((n) => n > 0);
        return c;
      });
      copy.unlockedTitles = toSafeArray(copy.unlockedTitles);
      copy.inboxHistory = toSafeArray(copy.inboxHistory);
      return copy;
    }

    function calcStateScore(st) {
      if (!st || typeof st !== "object") return 0;
      const inv = toSafeArray(st.inventory);
      return inv.length * 100 + Number(st.trophies || 0) * 2 + Math.min(500, Math.floor(Number(st.gems || 0) / 50));
    }

    const SL = {
      ar: {
        codeNotFound: "❌ الكود غير موجود!",
        invalidBackup: "❌ نسخة غير صالحة!",
        restoredReload: "✅ تم استرجاع الحساب! جارٍ إعادة التشغيل...",
        restoreErr: "⚠️ تعذر الاسترجاع، تحقق من الإنترنت.",
        needNet: "⚠️ تحتاج للاتصال بالإنترنت!",
        recoveredRaresToast: (n) => `✅ تم استرجاع ${n} بطاقة نادرة من السيرفر!`,
        allRaresPresent: "ℹ️ جميع بطاقاتك النادرة المسجلة في السيرفر موجودة بالفعل في مخزونك.",
        secProtectedTitle: "🛡️ الحساب محمي ومؤمّن سحابياً",
        secSaveBtn: "☁️ حفظ آمن",
        secPullBtn: "📥 استرجاع من السحابة",
        secRaresBtn: "👑 استرجاع نوادري",
        secLogoutBtn: "🚪 خروج نظيف",
        secSaving: "⏳ جارٍ الحفظ الآمن...",
        secSavedOk: "✅ تم الحفظ الآمن + نسخة احتياطية!",
        secWipeBlocked: "⚠️ تم إيقاف الحفظ لحماية نسختك السحابية من المسح (اضغط استرجاع).",
        secSearchingCloud: "⏳ جارٍ البحث عن أفضل نسخة سحابية...",
        secFoundCloud: "✅ تم العثور على النسخة! جارٍ الاسترجاع...",
        secNoCloudSave: "❌ لا توجد نسخة سحابية محفوظة لهذا البريد.",
        secScanningRares: "⏳ جارٍ فحص سجل النوادر في السيرفر...",
        secRaresFoundStatus: (n) => `✅ تم استرجاع ${n} بطاقة نادرة!`,
        secRaresNoneStatus: "ℹ️ لم يتم العثور على نوادر مفقودة.",
        secLoggingOut: "⏳ جارٍ الحفظ وتسجيل الخروج النظيف...",
        secLoginTitle: "🛡️ تسجيل الدخول والحفظ الآمن",
        secLoginDesc: "اربط حسابك لحمايته ومنع ضياع البطاقات عند تغيير الهاتف أو التحديث.",
        emailPh: "البريد الإلكتروني",
        passPh: "كلمة المرور (6 أحرف على الأقل)",
        loginBtn: "دخول",
        regBtn: "إنشاء حساب",
        recoverGuestBtn: "👑 استرجاع بطاقاتي النادرة من السيرفر",
        offlineAuth: "⚠️ خدمة الحسابات غير متوفرة أوفلاين.",
        badLoginInput: "⚠️ أدخل البريد وكلمة المرور.",
        loggingIn: "⏳ جارٍ الدخول واسترجاع بياناتك...",
        loginRestored: "✅ تم استرجاع حسابك! جارٍ التحديث...",
        loginSaved: "✅ تم تسجيل الدخول وحفظ التقدم الحالي.",
        badCreds: "❌ البريد أو كلمة المرور غير صحيحة.",
        badRegInput: "⚠️ أدخل بريداً صحيحاً وكلمة مرور من 6 أحرف على الأقل.",
        creatingAcc: "⏳ جارٍ إنشاء الحساب...",
        regSuccess: "✅ تم إنشاء الحساب وحفظ بطاقاتك بأمان!",
        emailInUse: "❌ هذا البريد مسجّل مسبقاً، اضغط دخول.",
        regErr: "❌ تعذر إنشاء الحساب."
      },
      en: {
        codeNotFound: "❌ Sync code not found!",
        invalidBackup: "❌ Invalid backup data!",
        restoredReload: "✅ Account restored! Reloading...",
        restoreErr: "⚠️ Restore failed. Check your internet connection.",
        needNet: "⚠️ Internet connection required!",
        recoveredRaresToast: (n) => `✅ Restored ${n} rare card(s) from server!`,
        allRaresPresent: "ℹ️ All your server-registered rare cards are already in your inventory.",
        secProtectedTitle: "🛡️ Account Protected & Cloud Secured",
        secSaveBtn: "☁️ Safe Save",
        secPullBtn: "📥 Restore from Cloud",
        secRaresBtn: "👑 Recover My Rares",
        secLogoutBtn: "🚪 Clean Sign Out",
        secSaving: "⏳ Saving safely...",
        secSavedOk: "✅ Saved safely + backup created!",
        secWipeBlocked: "⚠️ Save paused to prevent wiping your cloud backup (tap Restore).",
        secSearchingCloud: "⏳ Searching for best cloud backup...",
        secFoundCloud: "✅ Backup found! Restoring...",
        secNoCloudSave: "❌ No cloud save found for this email.",
        secScanningRares: "⏳ Checking rare cards registry on server...",
        secRaresFoundStatus: (n) => `✅ Recovered ${n} rare card(s)!`,
        secRaresNoneStatus: "ℹ️ No missing rare cards found.",
        secLoggingOut: "⏳ Saving and signing out cleanly...",
        secLoginTitle: "🛡️ Secure Sign In & Cloud Save",
        secLoginDesc: "Link your account to prevent losing cards when switching phones or updating.",
        emailPh: "Email Address",
        passPh: "Password (min 6 characters)",
        loginBtn: "Sign In",
        regBtn: "Create Account",
        recoverGuestBtn: "👑 Recover My Rare Cards from Server",
        offlineAuth: "⚠️ Account service unavailable offline.",
        badLoginInput: "⚠️ Enter email and password.",
        loggingIn: "⏳ Signing in & restoring your data...",
        loginRestored: "✅ Account restored! Reloading...",
        loginSaved: "✅ Signed in & saved current progress.",
        badCreds: "❌ Incorrect email or password.",
        badRegInput: "⚠️ Enter a valid email and a password of at least 6 characters.",
        creatingAcc: "⏳ Creating account...",
        regSuccess: "✅ Account created & cards saved safely!",
        emailInUse: "❌ This email is already registered. Tap Sign In.",
        regErr: "❌ Could not create account."
      },
      fr: {
        codeNotFound: "❌ Code introuvable !",
        invalidBackup: "❌ Sauvegarde invalide !",
        restoredReload: "✅ Compte restauré ! Redémarrage...",
        restoreErr: "⚠️ Échec de restauration. Vérifiez votre connexion.",
        needNet: "⚠️ Connexion Internet requise !",
        recoveredRaresToast: (n) => `✅ ${n} carte(s) rare(s) récupérée(s) depuis le serveur !`,
        allRaresPresent: "ℹ️ Toutes vos cartes rares du serveur sont déjà dans votre inventaire.",
        secProtectedTitle: "🛡️ Compte protégé et sécurisé dans le Cloud",
        secSaveBtn: "☁️ Sauvegarde sûre",
        secPullBtn: "📥 Restaurer du Cloud",
        secRaresBtn: "👑 Récupérer mes rares",
        secLogoutBtn: "🚪 Déconnexion propre",
        secSaving: "⏳ Sauvegarde sécurisée...",
        secSavedOk: "✅ Sauvegarde + copie de secours réussie !",
        secWipeBlocked: "⚠️ Sauvegarde bloquée pour protéger vos données Cloud (touchez Restaurer).",
        secSearchingCloud: "⏳ Recherche de la meilleure sauvegarde...",
        secFoundCloud: "✅ Sauvegarde trouvée ! Restauration...",
        secNoCloudSave: "❌ Aucune sauvegarde Cloud trouvée pour cet e-mail.",
        secScanningRares: "⏳ Vérification du registre des cartes rares...",
        secRaresFoundStatus: (n) => `✅ ${n} carte(s) rare(s) récupérée(s) !`,
        secRaresNoneStatus: "ℹ️ Aucune carte rare manquante.",
        secLoggingOut: "⏳ Sauvegarde et déconnexion...",
        secLoginTitle: "🛡️ Connexion sécurisée & Sauvegarde",
        secLoginDesc: "Liez votre compte pour ne jamais perdre vos cartes en changeant d'appareil.",
        emailPh: "Adresse e-mail",
        passPh: "Mot de passe (6 car. min)",
        loginBtn: "Connexion",
        regBtn: "Créer un compte",
        recoverGuestBtn: "👑 Récupérer mes cartes rares du serveur",
        offlineAuth: "⚠️ Service de compte indisponible hors ligne.",
        badLoginInput: "⚠️ Entrez votre e-mail et mot de passe.",
        loggingIn: "⏳ Connexion et restauration...",
        loginRestored: "✅ Compte restauré ! Rechargement...",
        loginSaved: "✅ Connecté et progression sauvegardée.",
        badCreds: "❌ E-mail ou mot de passe incorrect.",
        badRegInput: "⚠️ Entrez un e-mail valide et un mot de passe d'au moins 6 caractères.",
        creatingAcc: "⏳ Création du compte...",
        regSuccess: "✅ Compte créé et cartes sauvegardées !",
        emailInUse: "❌ Cet e-mail est déjà enregistré. Appuyez sur Connexion.",
        regErr: "❌ Impossible de créer le compte."
      },
      ja: {
        codeNotFound: "❌ コードが見つかりません！",
        invalidBackup: "❌ 無効なバックアップです！",
        restoredReload: "✅ アカウントを復元しました！再読み込み中...",
        restoreErr: "⚠️ 復元に失敗しました。接続を確認してください。",
        needNet: "⚠️ インターネット接続が必要です！",
        recoveredRaresToast: (n) => `✅ サーバーからレアカード ${n}枚を復元しました！`,
        allRaresPresent: "ℹ️ サーバーに登録済みのレアカードはすべて所持しています。",
        secProtectedTitle: "🛡️ アカウント保護・クラウド安全保存済み",
        secSaveBtn: "☁️ 安全保存",
        secPullBtn: "📥 クラウドから復元",
        secRaresBtn: "👑 レアカード復元",
        secLogoutBtn: "🚪 安全にログアウト",
        secSaving: "⏳ 安全に保存中...",
        secSavedOk: "✅ 安全保存＋バックアップ完了！",
        secWipeBlocked: "⚠️ クラウド上書き防止のため保存を停止しました（「復元」を押してください）。",
        secSearchingCloud: "⏳ 最適なクラウドデータを検索中...",
        secFoundCloud: "✅ データが見つかりました！復元中...",
        secNoCloudSave: "❌ このメールのクラウド保存データはありません。",
        secScanningRares: "⏳ サーバーのレア記録を確認中...",
        secRaresFoundStatus: (n) => `✅ レアカード ${n}枚を復元しました！`,
        secRaresNoneStatus: "ℹ️ 未取得のレアカードはありません。",
        secLoggingOut: "⏳ 保存してログアウト中...",
        secLoginTitle: "🛡️ 安全ログイン＆クラウド保存",
        secLoginDesc: "機種変更や更新時のカード消失を防ぐため、アカウントを連携しましょう。",
        emailPh: "メールアドレス",
        passPh: "パスワード（6文字以上）",
        loginBtn: "ログイン",
        regBtn: "アカウント作成",
        recoverGuestBtn: "👑 サーバーから自分のレアカードを復元",
        offlineAuth: "⚠️ オフラインではアカウント機能を利用できません。",
        badLoginInput: "⚠️ メールアドレスとパスワードを入力してください。",
        loggingIn: "⏳ ログインしてデータを復元中...",
        loginRestored: "✅ アカウントを復元しました！更新中...",
        loginSaved: "✅ ログインし現在の進行状況を保存しました。",
        badCreds: "❌ メールアドレスまたはパスワードが正しくありません。",
        badRegInput: "⚠️ 正しいメールアドレスと6文字以上のパスワードを入力してください。",
        creatingAcc: "⏳ アカウントを作成中...",
        regSuccess: "✅ アカウントを作成しカードを安全に保存しました！",
        emailInUse: "❌ このメールは登録済みです。「ログイン」を押してください。",
        regErr: "❌ アカウントを作成できませんでした。"
      }
    };
    function sl(k, ...args) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      const val = (SL[lang] && SL[lang][k]) || SL.en[k];
      return typeof val === "function" ? val(...args) : val;
    }

    // 1) إصلاح استرجاع كود المزامنة MNR-XXXX-XXXX ضد تحويل المصفوفات
    restoreAccountFromCloud = async function (codeRaw) {
      const code = String(codeRaw || "").trim().toUpperCase();
      if (!/^MNR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return showToast("⚠️ MNR-XXXX-XXXX");
      const database = getDbSafe();
      if (!database || !navigator.onLine) return showToast(t("msg_offline"));
      try {
        const snap = await database.ref(`cloudBackups/${code}`).get();
        if (!snap.exists()) return showToast(sl("codeNotFound"));
        const clean = sanitizeCloudState(snap.val());
        if (!clean) return showToast(sl("invalidBackup"));

        state = { ...state, ...clean, syncCode: code };
        ensureStateIntegrity();
        flushSaveNow();
        showToast(sl("restoredReload"));
        setTimeout(() => location.reload(), 600);
      } catch (_) {
        showToast(sl("restoreErr"));
      }
    };

    // 2) استرجاع جميع البطاقات النادرة المسجلة باسم state.uid في limitedCards (حل مباشر لمشكلة بطاقاتي 0)
    async function fetchCharByIdFromAniList(charId) {
      try {
        const res = await fetch("https://graphql.anilist.co", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            query: `query ($id: Int) { Character(id: $id) { id name { full native } image { large } description(asHtml: false) favourites media(sort: POPULARITY_DESC, perPage: 1) { nodes { title { english romaji } genres } } } }`,
            variables: { id: Number(charId) }
          })
        });
        if (!res.ok) return null;
        const nd = (await res.json())?.data?.Character;
        if (!nd?.id || !nd?.image?.large) return null;
        const m = nd.media?.nodes?.[0];
        const anime = m?.title?.english || m?.title?.romaji || "Anime Legend";
        const obj = {
          id: Number(nd.id), name: nd.name.full.trim(), nativeName: nd.name.native || "",
          anime, image: nd.image.large, favorites: Number(nd.favourites || 0),
          genres: Array.isArray(m?.genres) ? m.genres : ["Action"],
          bioEn: cleanDescription(nd.description) || `${nd.name.full} from ${anime}.`
        };
        obj.rarity = classifyStrictRarity(obj);
        characterCatalog.set(obj.id, obj);
        return obj;
      } catch (_) {
        return null;
      }
    }

    function shouldAutoRecoverRaresOnBoot(invList, regObj, uid) {
      const inv = Array.isArray(invList) ? invList : [];
      if (inv.length > 0) return false;
      if (!regObj || typeof regObj !== "object" || !uid) return false;
      return Object.values(regObj).some((entry) =>
        entry && entry.owners && Object.values(entry.owners).some((ow) => ow && ow.uid === uid)
      );
    }
    if (typeof globalThis !== "undefined") {
      globalThis.__monarchShouldAutoRecoverOnBoot = shouldAutoRecoverRaresOnBoot;
    }

    async function recoverOwnedLimitedCardsFromServer(showNotice = false) {
      const database = getDbSafe();
      if (!database || !navigator.onLine) {
        if (showNotice) showToast(sl("needNet"));
        return 0;
      }

      let reg = limitedRegistry;
      const hasCachedReg = reg && typeof reg === "object" && Object.keys(reg).length > 0;
      if (showNotice || !hasCachedReg) {
        try {
          const snap = await database.ref("limitedCards").once("value");
          if (snap.exists()) {
            reg = snap.val() || {};
            limitedRegistry = reg;
          }
        } catch (_) {}
      }

      const ownedByChar = new Map();
      let recoveredName = "";

      Object.entries(reg || {}).forEach(([cidStr, entry]) => {
        const cid = Number(cidStr);
        if (!cid || !entry?.owners) return;
        Object.entries(entry.owners).forEach(([slotStr, ow]) => {
          if (ow && ow.uid === state.uid) {
            const s = Number(slotStr);
            if (!ownedByChar.has(cid)) ownedByChar.set(cid, []);
            if (s > 0 && !ownedByChar.get(cid).includes(s)) ownedByChar.get(cid).push(s);
            if (ow.name && !recoveredName) recoveredName = ow.name;
          }
        });
      });

      let restoredCount = 0;
      for (const [cid, slots] of ownedByChar.entries()) {
        slots.sort((a, b) => a - b);
        const existing = state.inventory.find((c) => Number(c.charId || c.id) === cid);
        if (existing) {
          const curSlots = Array.isArray(existing.serials) ? existing.serials.map(Number).filter((n) => n > 0) : [Number(existing.serial) || slots[0]];
          const merged = Array.from(new Set([...curSlots, ...slots])).sort((a, b) => a - b);
          if (merged.length > curSlots.length) {
            existing.serials = merged;
            existing.serial = merged[0];
            existing.copies = merged.length;
            existing.count = merged.length;
            restoredCount += merged.length - curSlots.length;
          }
          continue;
        }

        let ch = characterCatalog.get(cid);
        if (!ch) ch = await fetchCharByIdFromAniList(cid);
        if (!ch) continue;

        const rarity = classifyStrictRarity(ch);
        if (!LIMITED_CAPS[rarity]) continue;
        const cap = LIMITED_CAPS[rarity] || 1;
        const validSlots = slots.filter((s) => s >= 1 && s <= cap);
        if (!validSlots.length) continue;
        state.inventory.push({
          uidCard: "rec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          charId: cid, name: ch.name, nativeName: ch.nativeName || "",
          altNames: Array.isArray(ch.altNames) ? ch.altNames : [],
          anime: ch.anime || "Anime Legend",
          genres: Array.isArray(ch.genres) ? ch.genres : [],
          image: ch.image, bioEn: ch.bioEn || "",
          favorites: Number(ch.favorites || 0), rarity,
          serial: validSlots[0], serials: validSlots, maxCopies: cap,
          copies: validSlots.length, count: validSlots.length, acquiredAt: Date.now()
        });
        restoredCount += validSlots.length;
      }

      if (restoredCount > 0) {
        flushSaveNow();
        updateHud();
        if (document.getElementById("viewCards")?.classList.contains("active")) renderInventory(true);
        if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
        if (showNotice) showToast(sl("recoveredRaresToast", restoredCount));
      } else if (showNotice) {
        showToast(sl("allRaresPresent"));
      }
      return restoredCount;
    }

    // 3) حفظ سحابي محمي ضد الكتابة بحساب فارغ (Anti-Wipe) وتجنب الرفع المتكرر بدون تغيير
    let lastCloudUploadSig = "";
    async function secureUploadProgress(user, force = false) {
      const database = getDbSafe();
      if (!user || !database || !navigator.onLine) return false;

      const localCards = Array.isArray(state.inventory) ? state.inventory.length : 0;
      const sig = `${user.uid}_${localCards}_${Number(state.trophies || 0)}_${Number(state.gems || 0)}_${Number(state.gold || 0)}_${state.name || ""}_${state.title || ""}_${state.avatar || ""}`;
      if (!force && lastCloudUploadSig === sig) return true;

      const localSnap = sanitizeCloudState(state);

      try {
        const userRef = database.ref("users/" + user.uid);
        const existingSnap = await userRef.once("value");
        const remoteVal = existingSnap.exists() ? existingSnap.val() : {};
        const remoteBest = sanitizeCloudState(remoteVal.secureSave || remoteVal.saveData || remoteVal.saveDataBackup);
        const remoteCards = remoteBest ? remoteBest.inventory.length : 0;

        // حماية قصوى: منع مسح حساب سحابي مليء بالبطاقات بنسخة محلية فارغة
        if (remoteCards > 0 && localCards === 0 && !force) {
          return false;
        }

        const updates = {
          email: user.email || "",
          lastSeen: Date.now(),
          secureSave: localSnap,
          saveData: localSnap
        };
        if (remoteBest && remoteCards > 0) {
          updates.saveDataBackup = remoteBest;
        } else if (localCards > 0) {
          updates.saveDataBackup = localSnap;
        }

        await userRef.update(updates);
        lastCloudUploadSig = sig;
        return true;
      } catch (_) {
        return false;
      }
    }

    async function pullBestCloudSave(uid) {
      const database = getDbSafe();
      if (!database) return null;
      const snap = await database.ref("users/" + uid).once("value");
      if (!snap.exists()) return null;
      const v = snap.val() || {};
      const candidates = [v.secureSave, v.saveData, v.saveDataBackup]
        .map(sanitizeCloudState)
        .filter(Boolean);
      if (!candidates.length) return null;
      candidates.sort((a, b) => calcStateScore(b) - calcStateScore(a));
      return candidates[0];
    }

    function applyRestoredStateAndReload(cloudData, authUid) {
      const clean = sanitizeCloudState(cloudData);
      if (!clean) return;
      state = { ...state, ...clean, authUid };
      ensureStateIntegrity();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        localStorage.setItem("monarch_auth_uid", authUid);
      } catch (_) {}
      setTimeout(() => location.reload(), 450);
    }

    // 4) استبدال صندوق الحساب داخل الإعدادات بنسخة آمنة لا تخلط الحسابات عند الخروج/الدخول
    function upgradeSecureAuthUi() {
      const box = document.getElementById("cloudAuthBox");
      if (!box) return;
      const auth = getAuthSafe();
      const user = auth?.currentUser || null;
      const btnStyle = "flex:1;padding:9px 8px;border-radius:8px;font-weight:800;font-size:0.78rem;color:#fff;cursor:pointer;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.22);";

      if (user) {
        box.innerHTML = `
          <div style="font-weight:800;font-size:0.88rem;color:#4ade80;margin-bottom:4px;">${sl("secProtectedTitle")}</div>
          <div style="font-size:0.76rem;color:#cbd5e1;margin-bottom:8px;word-break:break-all;">📧 ${user.email}</div>
          <div style="display:flex;gap:6px;margin-bottom:6px;">
            <button id="btnSecSyncNow" type="button" style="${btnStyle}">${sl("secSaveBtn")}</button>
            <button id="btnSecPullBest" type="button" style="${btnStyle}background:rgba(245,158,11,0.22);border-color:rgba(245,158,11,0.5);">${sl("secPullBtn")}</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button id="btnSecRecoverRares" type="button" style="${btnStyle}background:rgba(168,85,247,0.25);border-color:rgba(168,85,247,0.55);">${sl("secRaresBtn")}</button>
            <button id="btnSecLogout" type="button" style="${btnStyle}background:rgba(239,68,68,0.25);border-color:rgba(239,68,68,0.55);">${sl("secLogoutBtn")}</button>
          </div>
          <div id="secAuthStatus" style="margin-top:6px;font-size:0.75rem;min-height:16px;color:#94a3b8;"></div>
        `;

        const setSt = (m, c) => { const el = box.querySelector("#secAuthStatus"); if (el) { el.textContent = m; el.style.color = c || "#94a3b8"; } };

        box.querySelector("#btnSecSyncNow").onclick = async () => {
          setSt(sl("secSaving"), "#94a3b8");
          const ok = await secureUploadProgress(user, false);
          setSt(ok ? sl("secSavedOk") : sl("secWipeBlocked"), ok ? "#4ade80" : "#fbbf24");
        };

        box.querySelector("#btnSecPullBest").onclick = async () => {
          setSt(sl("secSearchingCloud"), "#94a3b8");
          const best = await pullBestCloudSave(user.uid);
          if (best && calcStateScore(best) > 0) {
            setSt(sl("secFoundCloud"), "#4ade80");
            applyRestoredStateAndReload(best, user.uid);
          } else {
            setSt(sl("secNoCloudSave"), "#f87171");
          }
        };

        box.querySelector("#btnSecRecoverRares").onclick = async () => {
          setSt(sl("secScanningRares"), "#94a3b8");
          const n = await recoverOwnedLimitedCardsFromServer(true);
          setSt(n > 0 ? sl("secRaresFoundStatus", n) : sl("secRaresNoneStatus"), n > 0 ? "#4ade80" : "#94a3b8");
        };

        box.querySelector("#btnSecLogout").onclick = async () => {
          setSt(sl("secLoggingOut"), "#94a3b8");
          if (state.inventory.length > 0) await secureUploadProgress(user, false);
          await auth.signOut().catch(() => {});
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem("monarch_auth_uid");
          localStorage.removeItem("monarch_ref_claimed_v1");
          location.reload();
        };
        return;
      }

      const prevEmail = box.querySelector("#secEmailInp")?.value || "";
      const prevPass = box.querySelector("#secPassInp")?.value || "";

      box.innerHTML = `
        <div style="font-weight:800;font-size:0.88rem;color:#38bdf8;margin-bottom:4px;">${sl("secLoginTitle")}</div>
        <div style="font-size:0.74rem;color:#94a3b8;margin-bottom:8px;">${sl("secLoginDesc")}</div>
        <input id="secEmailInp" type="email" placeholder="${sl("emailPh")}" autocomplete="email"
          style="width:100%;box-sizing:border-box;padding:8px 10px;margin-bottom:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.85);color:#fff;font-size:0.84rem;" />
        <input id="secPassInp" type="password" placeholder="${sl("passPh")}" autocomplete="current-password"
          style="width:100%;box-sizing:border-box;padding:8px 10px;margin-bottom:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.85);color:#fff;font-size:0.84rem;" />
        <div style="display:flex;gap:6px;margin-bottom:6px;">
          <button id="btnSecLogin" type="button" style="${btnStyle}background:rgba(34,197,94,0.25);border-color:rgba(34,197,94,0.55);">${sl("loginBtn")}</button>
          <button id="btnSecReg" type="button" style="${btnStyle}">${sl("regBtn")}</button>
        </div>
        <button id="btnSecRecoverGuest" type="button" style="${btnStyle}width:100%;background:rgba(168,85,247,0.22);border-color:rgba(168,85,247,0.5);">${sl("recoverGuestBtn")}</button>
        <div id="secAuthStatus" style="margin-top:6px;font-size:0.75rem;min-height:16px;color:#94a3b8;"></div>
      `;

      if (prevEmail) box.querySelector("#secEmailInp").value = prevEmail;
      if (prevPass) box.querySelector("#secPassInp").value = prevPass;

      const setSt = (m, c) => { const el = box.querySelector("#secAuthStatus"); if (el) { el.textContent = m; el.style.color = c || "#94a3b8"; } };

      box.querySelector("#btnSecRecoverGuest").onclick = () => recoverOwnedLimitedCardsFromServer(true);

      box.querySelector("#btnSecLogin").onclick = async () => {
        if (!auth) return setSt(sl("offlineAuth"), "#fbbf24");
        const email = box.querySelector("#secEmailInp").value.trim();
        const pass = box.querySelector("#secPassInp").value;
        if (!email || !pass) return setSt(sl("badLoginInput"), "#fbbf24");

        setSt(sl("loggingIn"), "#94a3b8");
        try {
          const cred = await auth.signInWithEmailAndPassword(email, pass);
          const best = await pullBestCloudSave(cred.user.uid);
          if (best) {
            setSt(sl("loginRestored"), "#4ade80");
            applyRestoredStateAndReload(best, cred.user.uid);
          } else {
            await secureUploadProgress(cred.user, true);
            localStorage.setItem("monarch_auth_uid", cred.user.uid);
            upgradeSecureAuthUi();
            setSt(sl("loginSaved"), "#4ade80");
          }
        } catch (_) {
          setSt(sl("badCreds"), "#f87171");
        }
      };

      box.querySelector("#btnSecReg").onclick = async () => {
        if (!auth) return setSt(sl("offlineAuth"), "#fbbf24");
        const email = box.querySelector("#secEmailInp").value.trim();
        const pass = box.querySelector("#secPassInp").value;
        if (!email || pass.length < 6) return setSt(sl("badRegInput"), "#fbbf24");

        setSt(sl("creatingAcc"), "#94a3b8");
        try {
          const cred = await auth.createUserWithEmailAndPassword(email, pass);
          localStorage.setItem("monarch_auth_uid", cred.user.uid);
          await secureUploadProgress(cred.user, true);
          upgradeSecureAuthUi();
          setSt(sl("regSuccess"), "#4ade80");
        } catch (err) {
          setSt(err?.code?.includes("already-in-use") ? sl("emailInUse") : sl("regErr"), "#f87171");
        }
      };
    }

    window._monarchRefreshAuthUi = upgradeSecureAuthUi;

    // تشغيل تلقائي عند الفتح: فحص الاسترجاع السحابي فقط عند فراغ المخزون (بدون إعادة مسح النوادر كل مرة!)
    const auth = getAuthSafe();
    if (auth && typeof auth.onAuthStateChanged === "function") {
      auth.onAuthStateChanged(async (user) => {
        setTimeout(upgradeSecureAuthUi, 250);
        if (typeof bindIncomingChallengesListener === "function") bindIncomingChallengesListener();
        if (!user || !navigator.onLine) return;

        // إذا كان المخزون المحلي فارغاً بينما الحساب السحابي فيه بطاقات -> استرجاع تلقائي فوري!
        if (state.inventory.length === 0) {
          const best = await pullBestCloudSave(user.uid);
          if (best && best.inventory.length > 0) {
            applyRestoredStateAndReload(best, user.uid);
            return;
          }
        }
        setTimeout(() => secureUploadProgress(user, false), 4500);
      });
    }

    document.addEventListener("click", (e) => {
      if (e.target?.closest?.("#btnSettings")) {
        setTimeout(upgradeSecureAuthUi, 150);
      }
    });

    setInterval(() => {
      const u = getAuthSafe()?.currentUser;
      if (u && state.inventory.length > 0 && !document.hidden) secureUploadProgress(u, false);
    }, 90000);

    // استرجاع النوادر تلقائياً فقط إذا كان مخزون اللاعب فارغاً تماماً (وإلا يبقى يدوياً من زر الحساب لتخفيف اللعب)
    setTimeout(() => {
      if (shouldAutoRecoverRaresOnBoot(state.inventory, limitedRegistry, state.uid)) {
        recoverOwnedLimitedCardsFromServer(false);
      }
    }, 4500);
  })();
  /* === التحديث 9 (الجزء 1): تصنيف عالمي ذكي (الاسم + البديل + الياباني) لجميع أساطير الأنمي والمانغا === */
  (function initGlobalLegendsClassifierV9() {
    function normV9(s) {
      return String(s || "").trim().toLowerCase()
        .replace(/ou/g, "o").replace(/uu/g, "u").replace(/['’`.,\-_:()]/g, " ").replace(/\s+/g, " ").trim();
    }

    // قواعد شاملة حسب العمل (تفحص الاسم الكامل + الأسماء البديلة + الاسم الياباني)
    const WORLD_RULES_V9 = [
      // ==================== ONE PIECE (SP فقط لأعظم الأساطير) ====================
      {
        anime: /one piece/i, rarity: "SP",
        exact: ["im", "imu", "imu sama", "saint imu", "joy boy", "joyboy", "rocks d xebec", "xebec", "monkey d dragon", "gol d roger", "gold roger", "edward newgate", "whitebeard", "kaido", "shanks", "monkey d luffy"],
        re: /\b(imu sama|joy boy|rocks d xebec|monkey d dragon)\b/i,
        nativeRe: /イム|ジョイボーイ|ロックス/
      },
      {
        anime: /one piece/i, rarity: "UR",
        exact: ["figarland garling", "garling figarland", "shimotsuki ryuma", "ryuma", "jaygarcia saturn", "jaygarcia saturn sei", "saint jaygarcia saturn", "saturn", "marcus mars", "marcus mars sei", "saint marcus mars", "mars", "topman warcury", "topman warcury sei", "saint topman warcury", "warcury", "ethanbaron v nusjuro", "ethanbaron v nusjuro sei", "saint ethanbaron v nusjuro", "nusjuro", "shepherd ju peter", "shepherd ju peter sei", "saint shepherd ju peter", "ju peter", "loki", "shamrock figarland", "figarland shamrock", "scopper gaban", "gaban", "kong", "sengoku", "shiki", "oden kozuki", "kozuki oden", "silvers rayleigh", "dracule mihawk", "monkey d garp", "marshall d teach", "blackbeard", "sakazuki", "akainu", "charlotte linlin", "big mom"],
        re: /\b(jaygarcia saturn|marcus mars|topman warcury|ethanbaron|nusjuro|ju peter|scopper gaban|shamrock figarland|figarland garling)\b/i,
        nativeRe: /サターン聖|マーズ聖|ウォーキュリー聖|ナス寿郎聖|ピーター聖|ロキ|ギャバン/
      },
      {
        anime: /one piece/i, rarity: "SSR",
        exact: ["dorry", "brogy", "hajrudin", "oars", "little oars jr", "jaguar d saul", "saul", "morley", "jarul", "kuzan", "aokiji", "borsalino", "kizaru", "issho", "fujitora", "aramaki", "ryokugyu", "bartholomew kuma", "kuma", "donquixote doflamingo", "doflamingo", "crocodile", "sir crocodile", "enel", "rob lucci", "charlotte katakuri", "katakuri", "king", "alber", "queen", "jack", "shiryu", "magellan", "charlotte cracker", "charlotte smoothie", "marco", "portgas d ace", "sabo", "yamato", "boa hancock", "jinbe", "ben beckman", "koby", "coby", "uta", "vista", "jozu", "emporio ivankov", "edward weevil", "s hawk", "s snake", "s shark", "s bear", "stussy", "kaku", "roronoa zoro", "sanji", "trafalgar law", "eustass kid"],
        re: /\b(jaguar d saul|little oars|charlotte cracker|charlotte smoothie|emporio ivankov|edward weevil|bartholomew kuma)\b/i
      },

      // ==================== DRAGON BALL (SP للأقوى مطلقاً فقط) ====================
      {
        anime: /dragon ball/i, rarity: "SP",
        exact: ["zeno", "zen oh", "zen o", "zenou", "zeno sama", "omni king", "daishinkan", "grand priest", "whis", "beerus", "super shenron", "vegito", "vegetto", "gogeta", "broly", "son goku", "goku"],
        re: /\b(zen oh|zeno sama|omni king|daishinkan|grand priest|super shenron)\b/i,
        nativeRe: /全王|大神官/
      },
      {
        anime: /dragon ball/i, rarity: "UR",
        exact: ["vados", "marcarita", "champa", "belmod", "vermoud", "quitela", "heles", "iwan", "mosco", "mule", "arak", "liquir", "sidra", "rumsshi", "geene", "moro", "granolah", "granola", "gas", "gas heata", "elec heata", "zamasu", "fused zamasu", "gomah", "vegeta", "jiren", "goku black", "son gohan", "gohan", "piccolo", "frieza", "freeza", "cell max", "cell", "majin buu", "kid buu", "super buu", "hit", "toppo", "kefla", "janemba", "cooler", "omega shenron", "yi xing long", "towa", "mira", "fu", "demigra", "cumber", "hearts", "glorio", "majin kuu", "majin duu", "arinsu", "baby", "super 17", "bardock", "future trunks", "trunks", "merus"],
        re: /\b(cell max|omega shenron|majin kuu|majin duu|super 17|goku black|fused zamasu|king gomah|gas heata)\b/i
      },
      {
        anime: /dragon ball/i, rarity: "SSR",
        exact: ["dabura", "bojack", "gamma 1", "gamma 2", "dyspo", "caulifla", "kale", "cabba", "android 17", "jinzoningen 17", "jinzoningen 17 go", "android 18", "jinzoningen 18", "jinzoningen 18 go", "gotenks", "uub", "frost", "neva", "tamagami", "turles", "tapion"],
        re: /\b(gamma 1|gamma 2|jinzoningen 17|jinzoningen 18|android 17|android 18)\b/i
      },

      // ==================== NARUTO & BORUTO ====================
      {
        anime: /naruto|boruto/i, rarity: "SP",
        exact: ["shibai otsutsuki", "isshiki otsutsuki", "kaguya otsutsuki", "hagoromo otsutsuki", "naruto uzumaki", "madara uchiha", "hashirama senju"],
        re: /\b(shibai|isshiki|kaguya|hagoromo)\s+o+tsutsuki\b/i,
        nativeRe: /シバイ|イッシキ|カグヤ|ハゴロモ/
      },
      {
        anime: /naruto|boruto/i, rarity: "UR",
        exact: ["jigen", "kurama", "juubi", "ten tails", "jura", "momoshiki otsutsuki", "hamura otsutsuki", "indra otsutsuki", "asura otsutsuki", "toneri otsutsuki", "kinshiki otsutsuki", "urashiki otsutsuki", "daemon", "code", "eida", "ada", "kawaki", "boruto uzumaki", "sasuke uchiha", "minato namikaze", "obito uchiha", "gyuki", "hidari", "matsuri", "mamushi"],
        re: /\b(momoshiki|hamura|indra|asura|toneri|kinshiki|urashiki)\s+o+tsutsuki\b/i
      },
      {
        anime: /naruto|boruto/i, rarity: "SSR",
        exact: ["shukaku", "matatabi", "isobu", "son goku", "kokuo", "saiken", "chomei", "kashin koji", "delta", "boro", "sarada uchiha", "mitsuki", "hanzo", "mu", "gengetsu hozuki", "onoki", "mei terumi", "fourth raikage", "darui", "itachi uchiha", "nagato", "pain", "kakashi hatake", "might guy", "maito gai", "jiraiya", "tobirama senju", "hiruzen sarutobi", "orochimaru", "tsunade", "gaara", "killer b", "killer bee", "kisame hoshigaki", "shisui uchiha", "kabuto yakushi", "konan", "deidara", "sasori", "kakuzu", "hidan", "rock lee", "neji hyuga", "shikamaru nara", "danzo shimura", "sakura haruno"]
      },

      // ==================== BLACK CLOVER ====================
      {
        anime: /black clover/i, rarity: "SP",
        exact: ["lucifero", "astaroth", "beelzebub", "lucius zogratis", "julius novachrono"],
        re: /\b(lucifero|astaroth|beelzebub|lucius zogratis)\b/i,
        nativeRe: /ルチフェロ|アスタロト|ベルゼブブ|ルシウス/
      },
      {
        anime: /black clover/i, rarity: "UR",
        exact: ["megicula", "liebe", "zagred", "adrammelech", "lilith", "naamah", "lumiere silvamillion clover", "lumiere", "acier silva", "ryuya ryudo", "morgen faust", "yami sukehiro", "asta", "mereoleona vermillion", "licht", "yuno", "yuno grinberryall", "noelle silva"],
        re: /\b(adrammelech|lumiere silvamillion|ryuya ryudo|morgen faust|zagred)\b/i
      },
      {
        anime: /black clover/i, rarity: "SSR",
        exact: ["patolli", "patri", "morris libardirt", "gadjah", "lolopechka", "charlotte roselei", "jack the ripper", "dorothy unsworth", "rill boismortier", "luck voltia", "magna swing", "charmy pappitson", "yosuga", "ichika yami", "secre swallowtail", "vetto", "fana", "rhya", "dante zogratis", "zenon zogratis", "vanica zogratis", "nacht faust", "fuegoleon vermillion", "nozel silva", "william vangeance", "zora ideale"]
      },

      // ==================== BLEACH / JJK / SOLO / TENSURA / OPM / CSM / OTHERS ====================
      { anime: /bleach/i, rarity: "SP", exact: ["soul king", "reio", "yhwach", "sosuke aizen", "ichigo kurosaki", "genryusai shigekuni yamamoto", "ichibei hyosube", "ichibe hyosube"], nativeRe: /霊王|ユーハバッハ/ },
      { anime: /bleach/i, rarity: "UR", exact: ["lille barro", "gerard valkyrie", "pernida parnkgjas", "askin nakk le vaar", "gremmy thomeaux", "oetsu nimaiya", "senjumaru shutara", "jugram haschwalth", "kenpachi zaraki", "kisuke urahara", "shunsui kyoraku"] },
      { anime: /jujutsu/i, rarity: "SP", exact: ["ryomen sukuna", "sukuna", "satoru gojo"] },
      { anime: /jujutsu/i, rarity: "UR", exact: ["mahoraga", "yorozu", "yuta okkotsu", "kenjaku", "toji fushiguro", "yuki tsukumo", "hajime kashimo", "suguru geto"] },
      { anime: /jujutsu/i, rarity: "SSR", exact: ["uraume", "hiromi higuruma", "ryu ishigori", "takako uro", "tengen", "naoya zenin", "hanami", "dagon", "miguel", "kinji hakari", "yuji itadori", "maki zenin", "megumi fushiguro", "mahito", "jogo", "choso", "kento nanami", "aoi todo"] },
      { anime: /solo leveling|ore dake/i, rarity: "SP", exact: ["sung jin woo", "jin woo sung", "jin u seong", "antares", "ashborn"] },
      { anime: /solo leveling|ore dake/i, rarity: "UR", exact: ["bellion", "kamish", "baran", "rakan", "sillad", "thomas andre", "igris", "beru", "suho sung", "sung suho"] },
      { anime: /slime/i, rarity: "SP", exact: ["rimuru tempest", "veldanava", "milim nava", "guy crimson"] },
      { anime: /slime/i, rarity: "UR", exact: ["velzard", "velgrynd", "chloe aubert", "feldway", "veldora tempest", "diablo", "testarossa", "ultima", "carrera", "rudra", "dagruel", "daggrull", "dino", "deeno", "zegion", "benimaru", "hinata sakaguchi", "luminous valentine", "leon cromwell"] },
      { anime: /slime/i, rarity: "SSR", exact: ["ramiris", "souei", "shion", "shuna", "hakurou", "hakuro", "ranga", "gabiru", "geld", "clayman"] },
      { anime: /one[- ]?punch/i, rarity: "SP", exact: ["saitama", "god"] },
      { anime: /one[- ]?punch/i, rarity: "UR", exact: ["garou", "boros", "boros sama", "blast", "tatsumaki", "orochi", "psykos", "black sperm", "platinum sperm", "empty void"] },
      { anime: /chainsaw/i, rarity: "SP", exact: ["darkness devil", "death devil", "chainsaw man"] },
      { anime: /chainsaw/i, rarity: "UR", exact: ["falling devil", "makima", "yoru", "gun devil", "fami", "denji", "quanxi", "kishibe"] },
      { anime: /chainsaw/i, rarity: "SSR", exact: ["pochita", "power", "aki hayakawa", "reze", "angel devil"] },
      { anime: /nanatsu|seven deadly|mokushiroku|four knights/i, rarity: "SP", exact: ["demon king", "supreme deity", "chaos", "meliodas", "escanor"] },
      { anime: /nanatsu|seven deadly|mokushiroku|four knights/i, rarity: "UR", exact: ["arthur pendragon", "lancelot", "gawain", "mael", "zeldris", "ban", "king", "merlin", "tristan", "percival"] },
      { anime: /nanatsu|seven deadly|mokushiroku|four knights/i, rarity: "SSR", exact: ["elizabeth liones", "diane", "gowther", "estarossa", "chandler", "cusack"] },
      { anime: /re:zero|rezero/i, rarity: "UR", exact: ["emilia", "sekhmet", "echidna", "roswaal l mathers", "beatrice", "regulus corneas", "pandora", "reid astrea", "volcanica"] },
      { anime: /re:zero|rezero/i, rarity: "SP", exact: ["reinhard van astrea", "satella"] },
      { anime: /shuumatsu|ragnarok|walk/i, rarity: "SP", exact: ["zeus", "adam", "odin"] },
      { anime: /shuumatsu|ragnarok|walk/i, rarity: "UR", exact: ["thor", "poseidon", "buddha", "shiva", "hades", "beelzebub", "loki", "apollo", "susanoo no mikoto", "sasaki kojiro", "qin shi huang", "nikola tesla", "lu bu"] },
      { anime: /tower of god|kami no to/i, rarity: "SP", exact: ["phantaminum", "enryu", "zahard", "jahad", "urek mazino"] },
      { anime: /tower of god|kami no to/i, rarity: "UR", exact: ["twenty fifth bam", "bam", "viola", "jue viole grace", "khun eduan", "arie hon", "gustang", "traumerei", "khel hellam", "white", "kallavan"] },
      { anime: /tower of god|kami no to/i, rarity: "SSR", exact: ["khun aguero agnes", "endorsi zahard", "yuri zahard", "evankhell", "jinsung ha", "karaka", "hwaryun", "rak wraithraiser", "yasratcha", "yihwa yeon"] },
      { anime: /fairy tail/i, rarity: "SP", exact: ["acnologia", "ignia", "zeref dragneel"] },
      { anime: /fairy tail/i, rarity: "UR", exact: ["selene", "mercphobia", "aldoron", "irene belserion", "august", "gildarts clive", "natsu dragneel", "erza scarlet", "laxus dreyar"] },
      { anime: /fate/i, rarity: "SP", exact: ["gilgamesh", "solomon", "goetia", "tiamat", "king hassan", "first hassan", "ort", "arcueid brunestud"] },
      { anime: /fate/i, rarity: "UR", exact: ["merlin", "artoria pendragon", "saber", "enkidu", "karna", "morgan", "oberon", "arjuna alter", "scathach", "ozymandias", "heracles", "cu chulainn", "emiya", "archer", "iskandar", "jeanne d arc"] },
      { anime: /fire force|enen no shobotai/i, rarity: "SP", exact: ["evangelist", "shinra kusakabe", "benimaru shinmon"] },
      { anime: /fire force|enen no shobotai/i, rarity: "UR", exact: ["arthur boyle", "dragon", "leonard burns", "haumea", "sho kusakabe", "joker", "charon"] },
      { anime: /mushoku/i, rarity: "SP", exact: ["orsted", "hitogami"] },
      { anime: /mushoku/i, rarity: "UR", exact: ["laplace", "rudeus greyrat", "perugius dola", "badigadi", "gal farion", "atoferatofe rybak", "ruijerd superdia", "kalman"] },
      { anime: /berserk/i, rarity: "SP", exact: ["guts", "griffith", "femto", "void", "skull knight"] },
      { anime: /berserk/i, rarity: "UR", exact: ["nosferatu zodd", "zodd", "slann", "slan", "ubik", "conrad", "grunbeld", "ganishka"] },
      { anime: /kagurabachi/i, rarity: "UR", exact: ["chihiro rokuhira", "sojo", "shiba", "samura"] },
      { anime: /dandadan/i, rarity: "UR", exact: ["ken takakura", "okarun", "momo ayase", "turbo granny", "seiko ayase", "evil eye"] },
      { anime: /to be hero/i, rarity: "SP", exact: ["x", "hero x"], strictAnime: true },
      { anime: /to be hero/i, rarity: "UR", exact: ["queen", "dragon boy", "zero"], strictAnime: true },
      { anime: /to be hero/i, rarity: "SSR", exact: ["nice", "lin ling", "e soul", "lucky cyan", "ghostblade", "the johnnies", "little johnny", "loli", "ahu"], strictAnime: true },
      { anime: /vagabond/i, rarity: "SP", exact: ["musashi miyamoto", "miyamoto musashi"] },
      { anime: /vagabond/i, rarity: "UR", exact: ["kojirou sasaki", "kojiro sasaki", "sasaki kojirou", "sasaki kojiro"] },
      { anime: /vagabond/i, rarity: "SSR", exact: ["inshun hozoin", "hozoin inshun", "seijuro yoshioka", "yoshioka seijuro", "ito ittosai", "ittosai ito"] },

      // ==================== MANHWA LEGENDS (SP لأعظم الأساطير فقط) ====================
      { anime: /omniscient reader|jeonjijeok dokja/i, rarity: "SP", exact: ["dokja kim", "kim dokja", "junghyeok yu", "yoo joonghyuk", "joonghyuk yoo"] },
      { anime: /omniscient reader|jeonjijeok dokja/i, rarity: "UR", exact: ["suyeong han", "han sooyoung", "sooyoung han", "uriel", "secretive plotter", "bihyung", "persephone", "hades"] },
      { anime: /omniscient reader|jeonjijeok dokja/i, rarity: "SSR", exact: ["heewon jung", "jung heewon", "hyeonseong lee", "lee hyunsung", "sangah yu", "yoo sangah", "jihye lee", "gilyoung lee", "yoosung shin"] },
      { anime: /solo leveling|ore dake/i, rarity: "SP", exact: ["sung jin woo", "jin woo sung", "jin u seong", "antares", "ashborn"] },
      { anime: /solo leveling|ore dake/i, rarity: "UR", exact: ["bellion", "kamish", "baran", "rakan", "sillad", "legia", "tarnak", "queresha", "yogumunt", "thomas andre", "liu zhigang", "christopher reed", "igris", "beru", "suho sung", "sung suho"] },
      { anime: /solo leveling|ore dake/i, rarity: "SSR", exact: ["cha hae in", "hae in cha", "go gun hee", "gun hee go", "hwang dongsoo", "goto ryuji", "tusk", "tank", "iron", "kaisel", "greed"] },
      { anime: /god of high school/i, rarity: "SP", exact: ["mori jin", "jin mori"] },
      { anime: /god of high school/i, rarity: "UR", exact: ["daewi han", "han daewi", "mira yu", "yu mira", "mujin park", "mubong park", "satan 666", "jade emperor", "okhwang", "ilpyo park", "park ilpyo", "taejin jin", "jin taejin", "ardun", "odin", "zeus", "taek jegal"] },
      { anime: /noblesse/i, rarity: "SP", exact: ["cadis etrama di raizel", "raizel"] },
      { anime: /noblesse/i, rarity: "UR", exact: ["frankenstein", "muzak", "seira j loyard", "raskreia", "regis k landegre", "crombel", "m 21"] },
      { anime: /beginning after the end/i, rarity: "SP", exact: ["arthur leywin", "grey"] },
      { anime: /beginning after the end/i, rarity: "UR", exact: ["kezess indrath", "agrona vritra", "sylvie", "regis", "tessia eralith", "caera denoix", "virion eralith", "aldir", "cadell", "scythe"] },
      { anime: /eleceed/i, rarity: "SP", exact: ["kayden break", "kayden"] },
      { anime: /eleceed/i, rarity: "UR", exact: ["kartein", "pluton", "jiwoo seo", "seo jiwoo", "andrei", "schnauder", "sufri", "veramonte", "jinyoung yoo", "jisuk yoo", "subin lee", "wooin", "curtain", "gestella"] },
      { anime: /northern blade/i, rarity: "SP", exact: ["mu won jin", "jin mu won"] },
      { anime: /northern blade/i, rarity: "UR", exact: ["moyong yul cheon", "dam soo cheon", "ha seol", "eun ha seol", "tang mi ryeo", "yeo ryeong", "yeon cheon hwa"] },
      { anime: /lookism/i, rarity: "UR", exact: ["hyung seok park", "daniel park", "jong gun park", "gun park", "jun goo kim", "goo kim", "james lee", "dg", "gitae kim", "gapryong kim", "tom lee", "jinyoung park", "elite", "charles choi", "yohan seong", "johan seong", "elijah jang", "eli jang", "jake kim", "ki myeong kim", "sinu han", "ui daniel"] },
      { anime: /nano machine/i, rarity: "SP", exact: ["yeo woon cheon", "cheon yeo woon", "chun ma"] },
      { anime: /nano machine/i, rarity: "UR", exact: ["mun gyu", "marakim", "hu bong"] },
      { anime: /blossoming blade|mount hua/i, rarity: "SP", exact: ["chung myung", "cheong myeong"] },
      { anime: /blossoming blade|mount hua/i, rarity: "UR", exact: ["baek cheon", "yu iseol", "yoon jong", "jo geol", "tang bo"] },
      { anime: /sss-class/i, rarity: "SP", exact: ["gongja kim", "kim gongja"] },
      { anime: /sss-class/i, rarity: "UR", exact: ["bae hu ryung", "raviel ivansia", "black dragon witch"] },
      { anime: /trash of the count|lout of count/i, rarity: "UR", exact: ["cale henituse", "raon miru", "choi han"] },
      { anime: /overgeared/i, rarity: "UR", exact: ["greed", "youngwoo shin", "braham ebur"] },

      // ==================== CLASSIC & MODERN ANIME LEGENDS ====================
      { anime: /frieren/i, rarity: "SP", exact: ["frieren", "serie"] },
      { anime: /frieren/i, rarity: "UR", exact: ["flamme", "demon king", "himmel", "eisen", "heiter", "fern", "stark", "macht", "aura", "qual"] },
      { anime: /blue lock/i, rarity: "UR", exact: ["michael kaiser", "noel noa", "julian loki", "rin itoshi", "sae itoshi"] },
      { anime: /blue lock/i, rarity: "SSR", exact: ["yoichi isagi", "isagi yoichi", "seishiro nagi", "shoei baro", "meguru bachira", "hyoma chigiri", "ryusei shidou", "oliver aiku"] },
      { anime: /sakamoto days/i, rarity: "UR", exact: ["taro sakamoto", "sakamoto taro", "takamura", "nagumo", "kei uzuki", "x", "slur"] },
      { anime: /sakamoto days/i, rarity: "SSR", exact: ["shin asakura", "shishiba", "osaragi", "hyo", "kanaguri", "kindaka"] },
      { anime: /kaiju/i, rarity: "UR", exact: ["kafka hibino", "kaiju no 8", "kaiju no 9", "gen narumi", "mina ashiro", "soshiro hoshina", "kikoru shinomiya", "isao shinomiya"] },
      { anime: /vinland saga/i, rarity: "UR", exact: ["thorfinn", "thors", "askeladd", "thorkell", "canute"] },
      { anime: /kingdom/i, rarity: "SP", exact: ["ou ki", "wang qi"] },
      { anime: /kingdom/i, rarity: "UR", exact: ["shin", "li xin", "ri boku", "li mu", "ei sei", "ying zheng", "kan ki", "huan yi", "ou sen", "wang jian"] },
      { anime: /monster/i, rarity: "UR", exact: ["johan liebert"] },
      { anime: /monster/i, rarity: "SSR", exact: ["kenzo tenma", "heinrich lunge"] },
      { anime: /code geass/i, rarity: "UR", exact: ["lelouch lamperouge", "lelouch vi britannia", "c c", "suzaku kururugi"] },
      { anime: /hellsing/i, rarity: "SP", exact: ["alucard"] },
      { anime: /hellsing/i, rarity: "UR", exact: ["alexander anderson", "integra hellsing", "walter c dornez"] },
      { anime: /mob psycho/i, rarity: "SP", exact: ["shigeo kageyama", "mob"] },
      { anime: /mob psycho/i, rarity: "SSR", exact: ["arataka reigen", "dimple"] },
      { anime: /gurren lagann/i, rarity: "SP", exact: ["simon", "anti spiral"] },
      { anime: /gurren lagann/i, rarity: "UR", exact: ["kamina"] },
      { anime: /evangelion/i, rarity: "UR", exact: ["shinji ikari", "rei ayanami", "asuka langley", "kaworu nagisa", "gendo ikari"] },
      { anime: /fullmetal alchemist/i, rarity: "SP", exact: ["father"] },
      { anime: /fullmetal alchemist/i, rarity: "UR", exact: ["van hohenheim", "edward elric", "king bradley", "roy mustang"] },
      { anime: /fullmetal alchemist/i, rarity: "SSR", exact: ["alphonse elric"] },
      { anime: /hunter.*hunter/i, rarity: "SP", exact: ["meruem", "isaac netero", "netero"] },
      { anime: /hunter.*hunter/i, rarity: "UR", exact: ["gon freecss", "killua zoldyck", "hisoka morow", "chrollo lucilfer", "ging freecss"] },
      { anime: /overlord/i, rarity: "SP", exact: ["ainz ooal gown", "momonga"] },
      { anime: /overlord/i, rarity: "UR", exact: ["albedo", "shalltear bloodfallen", "touch me", "rubedo"] },
      { anime: /eminence in shadow|kage no jitsuryokusha/i, rarity: "SP", exact: ["cid kagenou", "shadow"] },
      { anime: /eminence in shadow|kage no jitsuryokusha/i, rarity: "UR", exact: ["alpha", "aurora"] },
      { anime: /shingeki|attack on titan/i, rarity: "UR", exact: ["eren yeager", "levi ackerman", "mikasa ackerman", "zeke yeager", "ymir fritz"] },
      { anime: /no guns life/i, rarity: "SSR", exact: ["juuzou inui", "juzo inui", "inui juuzou"] },
      { anime: /conan|case closed/i, rarity: "UR", exact: ["conan edogawa", "shinichi kudo", "kaito kuroba", "kaito kid", "shuichi akai", "tooru amuro", "rei furuya", "ai haibara", "shiho miyano", "gin", "vermouth"] },
      { anime: /conan|case closed/i, rarity: "SSR", exact: ["jinpei matsuda", "juzo megure", "heiji hattori", "ran mouri", "kogoro mouri", "wataru takagi", "miwako sato", "masumi sera", "makoto kyogoku", "rum"] }
    ];

    WORLD_RULES_V9.forEach((rule) => {
      if (Array.isArray(rule.exact)) {
        rule.exact = Array.from(new Set(rule.exact.map(normV9).filter(Boolean)));
      }
    });

    function collectNameTokens(val) {
      const out = [];
      const n = normV9(val);
      if (n) out.push(n);
      const parts = n ? n.split(" ") : [];
      if (parts.length === 2) {
        const rev = `${parts[1]} ${parts[0]}`;
        if (!out.includes(rev)) out.push(rev);
      }
      return out;
    }

    function matchWorldRuleV9(ch) {
      if (!ch) return null;
      const anime = String(ch.anime || "").trim().toLowerCase();
      const hasRealAnime = Boolean(anime && anime !== "anime legend");
      const native = String(ch.nativeName || "");
      const primaryNames = collectNameTokens(ch.name);
      const altOnly = [];
      if (Array.isArray(ch.altNames)) {
        ch.altNames.forEach((a) => {
          collectNameTokens(a).forEach((tok) => {
            if (!primaryNames.includes(tok) && !altOnly.includes(tok)) altOnly.push(tok);
          });
        });
      }
      const isEmilia = primaryNames.includes("emilia") && /re:zero|rezero/i.test(anime);

      // 1) تطابق الاسم الأساسي والياباني عبر جميع القواعد أولاً (لمنع انتحال الاسم البديل مثل Emilia -> Satella!)
      for (let i = 0; i < WORLD_RULES_V9.length; i++) {
        const r = WORLD_RULES_V9[i];
        if (r.anime && hasRealAnime && !r.anime.test(anime)) continue;
        if (r.anime && !hasRealAnime && (r.strictAnime || !r.nativeRe)) continue;
        if (r.nativeRe && native && r.nativeRe.test(native)) return r;
        if (r.exact) {
          for (let j = 0; j < primaryNames.length; j++) {
            if (!hasRealAnime && primaryNames[j].split(" ").length === 1) continue;
            if (r.exact.includes(primaryNames[j])) return r;
          }
        }
        if (r.re) {
          for (let j = 0; j < primaryNames.length; j++) {
            if (r.re.test(primaryNames[j])) return r;
          }
        }
      }

      // 2) الأسماء البديلة ثانياً مع منع Emilia من أخذ قاعدة Satella
      if (!altOnly.length || isEmilia) return null;
      for (let i = 0; i < WORLD_RULES_V9.length; i++) {
        const r = WORLD_RULES_V9[i];
        if (r.anime && hasRealAnime && !r.anime.test(anime)) continue;
        if (r.anime && !hasRealAnime) continue;
        if (r.exact) {
          for (let j = 0; j < altOnly.length; j++) {
            if (altOnly[j].split(" ").length === 1 && !r.strictAnime) continue;
            if (r.exact.includes(altOnly[j])) return r;
          }
        }
        if (r.re) {
          for (let j = 0; j < altOnly.length; j++) {
            if (r.re.test(altOnly[j])) return r;
          }
        }
      }
      return null;
    }

    const prevClsV9 = classifyStrictRarity;
    classifyStrictRarity = function (ch) {
      const m = matchWorldRuleV9(ch);
      if (m) return m.rarity;
      return prevClsV9.apply(this, arguments);
    };

    const prevAllowV9 = isAllowedAnimeCharacter;
    isAllowedAnimeCharacter = function (ch) {
      if (matchWorldRuleV9(ch)) return true;
      return prevAllowV9.apply(this, arguments);
    };

    window._monarchMatchWorldRuleV9 = matchWorldRuleV9;
  })();
  /* === التحديث 9 (الجزء 2): محرّك جلب أساطير العالم (أنمي + مانغا + مانهوا) === */
  (function initWorldLegendsFetcherV9() {
    const EXTRA_KEY = "monarch_extra_legends_v1";
    const META_V9_KEY = "monarch_world_engine_v9";
    const RARE_TIERS = new Set(["SP", "UR", "SSR"]);

    let busy = false;
    let cooldownUntil = 0;
    let sessionAdded = 0;

    // 1) ضربات مباشرة للشخصيات الأسطورية الأهم (أنمي + مانهوا + مانغا)
    const PRIORITY_STRIKES = [
      { q: "イム", animeRe: /one piece/i },
      { q: "Imu", animeRe: /one piece/i },
      { q: "Jaygarcia Saturn", animeRe: /one piece/i },
      { q: "Marcus Mars", animeRe: /one piece/i },
      { q: "Topman Warcury", animeRe: /one piece/i },
      { q: "Ethanbaron", animeRe: /one piece/i },
      { q: "Ju Peter", animeRe: /one piece/i },
      { q: "Figarland Garling", animeRe: /one piece/i },
      { q: "Rocks D. Xebec", animeRe: /one piece/i },
      { q: "Joy Boy", animeRe: /one piece/i },
      { q: "全王", animeRe: /dragon ball/i },
      { q: "大神官", animeRe: /dragon ball/i },
      { q: "Moro", animeRe: /dragon ball/i },
      { q: "Granolah", animeRe: /dragon ball/i },
      { q: "Gas", animeRe: /dragon ball/i },
      { q: "Shibai", animeRe: /naruto|boruto/i },
      { q: "Isshiki", animeRe: /naruto|boruto/i },
      { q: "Lucifero", animeRe: /black clover/i },
      { q: "Megicula", animeRe: /black clover/i },
      { q: "Lucius Zogratis", animeRe: /black clover/i },
      { q: "Antares", animeRe: /solo leveling|ore dake/i },
      { q: "Veldanava", animeRe: /slime/i },
      { q: "Darkness Devil", animeRe: /chainsaw/i },
      { q: "霊王", animeRe: /bleach/i },
      { q: "Kim Dokja", animeRe: /omniscient reader/i },
      { q: "Yoo Joonghyuk", animeRe: /omniscient reader/i },
      { q: "Arthur Leywin", animeRe: /beginning after the end/i },
      { q: "Kayden Break", animeRe: /eleceed/i },
      { q: "Chung Myung", animeRe: /blossoming blade|mount hua/i },
      { q: "Cheon Yeo-Woon", animeRe: /nano machine/i },
      { q: "Jin Mu-Won", animeRe: /northern blade/i },
      { q: "Jin Mori", animeRe: /god of high school/i },
      { q: "Cadis Etrama Di Raizel", animeRe: /noblesse/i },
      { q: "Gun Park", animeRe: /lookism/i },
      { q: "Frieren", animeRe: /frieren/i },
      { q: "Yoichi Isagi", animeRe: /blue lock/i },
      { q: "Xeno Goku", animeRe: /dragon ball/i },
      { q: "Aeos", animeRe: /dragon ball/i },
      { q: "Chronoa", animeRe: /dragon ball/i },
      { q: "Gustang Po Bidau", animeRe: /tower of god|kami no tou/i },
      { q: "Eduahn Khun", animeRe: /tower of god|kami no tou/i },
      { q: "Lo Po Bia Traumerei", animeRe: /tower of god|kami no tou/i },
      { q: "Jinsung Ha", animeRe: /tower of god|kami no tou/i },
      { q: "Nie Li", animeRe: /demons? and gods?|yaoshenji/i },
      { q: "Zhuo Fan", animeRe: /demonic emperor|magic emperor|mo huang/i },
      { q: "Wang Ling", animeRe: /immortal king|xian wang/i },
      { q: "Jin Runcandel", animeRe: /swordmaster'?s youngest son/i },
      { q: "Zephyr", animeRe: /doom breaker|suicidal battle god/i }
    ];

    // 2) قائمة أعظم أعمال الأنمي والمانغا والمانهوا المحترمة عالمياً
    const FRANCHISE_QUEUE = [
      { search: "ONE PIECE", type: "MANGA", maxPages: 12 },
      { search: "Dragon Ball", type: "ANIME", maxPages: 5 },
      { search: "Dragon Ball Super", type: "MANGA", maxPages: 5 },
      { search: "Dragon Ball Super", type: "ANIME", maxPages: 5 },
      { search: "Super Dragon Ball Heroes", type: "ANIME", maxPages: 4 },
      { search: "Dragon Ball GT", type: "ANIME", maxPages: 3 },
      { search: "Naruto", type: "MANGA", maxPages: 6 },
      { search: "Boruto", type: "MANGA", maxPages: 5 },
      { search: "Black Clover", type: "MANGA", maxPages: 6 },
      { search: "Bleach", type: "MANGA", maxPages: 6 },
      { search: "Jujutsu Kaisen", type: "MANGA", maxPages: 5 },
      { search: "Ore dake Level Up na Ken", type: "MANGA", maxPages: 5 },
      { search: "Omniscient Reader", type: "MANGA", maxPages: 5 },
      { search: "The Beginning After the End", type: "MANGA", maxPages: 4 },
      { search: "Kami no Tou", type: "MANGA", maxPages: 5 },
      { search: "The God of High School", type: "MANGA", maxPages: 4 },
      { search: "Noblesse", type: "MANGA", maxPages: 4 },
      { search: "Eleceed", type: "MANGA", maxPages: 4 },
      { search: "Legend of the Northern Blade", type: "MANGA", maxPages: 4 },
      { search: "Lookism", type: "MANGA", maxPages: 4 },
      { search: "Nano Machine", type: "MANGA", maxPages: 4 },
      { search: "Return of the Blossoming Blade", type: "MANGA", maxPages: 4 },
      { search: "SSS-Class Revival Hunter", type: "MANGA", maxPages: 3 },
      { search: "Trash of the Count's Family", type: "MANGA", maxPages: 3 },
      { search: "Overgeared", type: "MANGA", maxPages: 3 },
      { search: "Pick Me Up", type: "MANGA", maxPages: 3 },
      { search: "Demonic Emperor", type: "MANGA", maxPages: 3 },
      { search: "Swordmaster's Youngest Son", type: "MANGA", maxPages: 3 },
      { search: "Revenge of the Iron-Blooded Sword Hound", type: "MANGA", maxPages: 3 },
      { search: "Reaper of the Drifting Moon", type: "MANGA", maxPages: 3 },
      { search: "Chronicles of the Heavenly Demon", type: "MANGA", maxPages: 3 },
      { search: "Doom Breaker", type: "MANGA", maxPages: 3 },
      { search: "The World After the Fall", type: "MANGA", maxPages: 3 },
      { search: "Murim Login", type: "MANGA", maxPages: 3 },
      { search: "Tales of Demons and Gods", type: "MANGA", maxPages: 4 },
      { search: "Martial Peak", type: "MANGA", maxPages: 3 },
      { search: "Battle Through the Heavens", type: "MANGA", maxPages: 3 },
      { search: "Teenage Mercenary", type: "MANGA", maxPages: 3 },
      { search: "The Boxer", type: "MANGA", maxPages: 3 },
      { search: "Unordinary", type: "MANGA", maxPages: 3 },
      { search: "Hardcore Leveling Warrior", type: "MANGA", maxPages: 3 },
      { search: "Jungle Juice", type: "MANGA", maxPages: 3 },
      { search: "Second Life Ranker", type: "MANGA", maxPages: 3 },
      { search: "Tomb Raider King", type: "MANGA", maxPages: 3 },
      { search: "Tensei shitara Slime Datta Ken", type: "MANGA", maxPages: 5 },
      { search: "One-Punch Man", type: "MANGA", maxPages: 5 },
      { search: "Chainsaw Man", type: "MANGA", maxPages: 4 },
      { search: "Hunter x Hunter", type: "MANGA", maxPages: 5 },
      { search: "Kimetsu no Yaiba", type: "MANGA", maxPages: 4 },
      { search: "Sousou no Frieren", type: "MANGA", maxPages: 4 },
      { search: "Blue Lock", type: "MANGA", maxPages: 4 },
      { search: "Shuumatsu no Valkyrie", type: "MANGA", maxPages: 4 },
      { search: "Nanatsu no Taizai", type: "MANGA", maxPages: 4 },
      { search: "Berserk", type: "MANGA", maxPages: 4 },
      { search: "Fairy Tail", type: "MANGA", maxPages: 5 },
      { search: "Enen no Shouboutai", type: "MANGA", maxPages: 4 },
      { search: "Re:Zero", type: "ANIME", maxPages: 4 },
      { search: "Overlord", type: "ANIME", maxPages: 4 },
      { search: "Kage no Jitsuryokusha ni Naritakute!", type: "ANIME", maxPages: 3 },
      { search: "Mushoku Tensei", type: "ANIME", maxPages: 4 },
      { search: "Vinland Saga", type: "MANGA", maxPages: 4 },
      { search: "Kingdom", type: "MANGA", maxPages: 4 },
      { search: "Monster", type: "MANGA", maxPages: 3 },
      { search: "Code Geass: Hangyaku no Lelouch", type: "ANIME", maxPages: 3 },
      { search: "Hellsing", type: "MANGA", maxPages: 3 },
      { search: "Mob Psycho 100", type: "ANIME", maxPages: 3 },
      { search: "Fullmetal Alchemist", type: "MANGA", maxPages: 4 },
      { search: "Baki", type: "MANGA", maxPages: 4 },
      { search: "Boku no Hero Academia", type: "MANGA", maxPages: 5 },
      { search: "Fate/Grand Order", type: "ANIME", maxPages: 4 },
      { search: "Sakamoto Days", type: "MANGA", maxPages: 3 },
      { search: "Kaijuu 8-gou", type: "MANGA", maxPages: 3 },
      { search: "Dandadan", type: "MANGA", maxPages: 3 },
      { search: "Kagurabachi", type: "MANGA", maxPages: 2 },
      { search: "To Be Hero X", type: "ANIME", maxPages: 2 },
      { search: "Vagabond", type: "MANGA", maxPages: 3 }
    ];

    function readMetaV9() {
      try {
        const d = JSON.parse(localStorage.getItem(META_V9_KEY) || "{}");
        return {
          strikeIdx: Math.max(0, Number(d.strikeIdx) || 0),
          fIdx: Math.max(0, Number(d.fIdx) || 0),
          fPage: Math.max(1, Number(d.fPage) || 1),
          worldMangaPage: Math.max(1, Number(d.worldMangaPage) || 1),
          worldAnimePage: Math.max(1, Number(d.worldAnimePage) || 1),
          toggle: Number(d.toggle || 0)
        };
      } catch (_) {
        return { strikeIdx: 0, fIdx: 0, fPage: 1, worldMangaPage: 1, worldAnimePage: 1, toggle: 0 };
      }
    }
    function saveMetaV9(m) {
      try { localStorage.setItem(META_V9_KEY, JSON.stringify(m)); } catch (_) {}
    }

    function saveFoundV9(foundArr) {
      if (!foundArr.length) return;
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]"); } catch (_) {}
      const map = new Map((Array.isArray(existing) ? existing : []).map((x) => [Number(x.id), x]));
      foundArr.forEach((c) => {
        map.set(Number(c.id), { ...c, image: upgradeImageUrl(c.image), bioEn: String(c.bioEn || "").slice(0, 420) });
      });
      try { localStorage.setItem(EXTRA_KEY, JSON.stringify(Array.from(map.values()))); } catch (_) {}
      cachedRarityPools = null;
      saveCharCache();
      scheduleAlbumsAutoRefresh();
      sessionAdded += foundArr.length;
      const cntEl = document.getElementById("settingsCatalogCount");
      if (cntEl) cntEl.textContent = String(characterCatalog.size);
      if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
    }

    async function postAniV9(query, variables) {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables })
      });
      if (res.status === 429) {
        const wait = Math.max(15, Number(res.headers.get("Retry-After") || 25));
        cooldownUntil = Date.now() + wait * 1000;
        const err = new Error("RATE_LIMIT");
        err.wait = wait;
        throw err;
      }
      if (!res.ok) throw new Error("HTTP_" + res.status);
      return res.json();
    }

    function acceptCharNodeV9(nd, animeTitle, genres, outArr, acceptAnyRare = true, isAdult = false) {
      if (!nd?.id || !nd?.name?.full || isAdult) return false;
      const img = upgradeImageUrl(nd.image?.large || "");
      if (!img || img.includes("default.jpg")) return false;

      const obj = {
        id: Number(nd.id),
        name: nd.name.full.trim(),
        nativeName: nd.name.native || "",
        altNames: Array.isArray(nd.name.alternative) ? nd.name.alternative.filter(Boolean).slice(0, 5) : [],
        anime: animeTitle || "Anime Legend",
        image: img,
        isAdult: Boolean(isAdult),
        favorites: Number(nd.favourites || 0),
        genres: Array.isArray(genres) ? genres : ["Action"],
        bioEn: cleanDescription(nd.description).slice(0, 420) || `${nd.name.full.trim()} from ${animeTitle || "Anime"}.`
      };
      if (isBlockedFranchiseChar(obj)) return false;
      obj.rarity = classifyStrictRarity(obj);
      if (acceptAnyRare && !RARE_TIERS.has(obj.rarity)) return false;

      const prev = characterCatalog.get(obj.id);
      if (prev) {
        let changed = false;
        if ((RANK_POWER[obj.rarity] || 0) > (RANK_POWER[prev.rarity] || 0)) {
          prev.rarity = obj.rarity;
          prev.altNames = obj.altNames;
          prev.nativeName = obj.nativeName || prev.nativeName;
          changed = true;
        }
        if (obj.bioEn.length > (prev.bioEn || "").length && !/from Anime\./i.test(obj.bioEn)) {
          prev.bioEn = obj.bioEn;
          changed = true;
        }
        if (changed) outArr.push(prev);
        return changed;
      }

      characterCatalog.set(obj.id, obj);
      outArr.push(obj);
      return true;
    }

    const WL = {
      ar: {
        needNet: "📡 تحتاج للإنترنت لجلب أساطير جديدة",
        found: (n, p) => `🌑 +${n} أساطير (${p})`,
        scanned: (s) => `🌑 تم مسح ${s} — اضغط مجدداً للاستمرار`,
        retry: "⚠️ أعد المحاولة بعد لحظات",
        btnBusy: "⏳ جاري مسح الأنمي والمانهوا...",
        btnIdle: "🌑 استدعاء أساطير الأنمي والمانهوا"
      },
      en: {
        needNet: "📡 Internet required to fetch new legends",
        found: (n, p) => `🌑 +${n} Legends (${p})`,
        scanned: (s) => `🌑 Scanned ${s} — tap again`,
        retry: "⚠️ Please try again shortly",
        btnBusy: "⏳ Scanning Anime & Manhwa...",
        btnIdle: "🌑 Summon Anime & Manhwa Legends"
      },
      fr: {
        needNet: "📡 Connexion Internet requise pour charger des légendes",
        found: (n, p) => `🌑 +${n} Légendes (${p})`,
        scanned: (s) => `🌑 ${s} analysé — appuyez encore`,
        retry: "⚠️ Réessayez dans un instant",
        btnBusy: "⏳ Analyse Anime & Manhwa...",
        btnIdle: "🌑 Invoquer Légendes Anime & Manhwa"
      },
      ja: {
        needNet: "📡 新しいレジェンドの取得には通信が必要です",
        found: (n, p) => `🌑 +${n}体のレジェンド (${p})`,
        scanned: (s) => `🌑 ${s} をスキャン — 再タップで続行`,
        retry: "⚠️ しばらくしてから再試行してください",
        btnBusy: "⏳ アニメ＆漫画をスキャン中...",
        btnIdle: "🌑 世界のレジェンド召喚（アニメ＋漫画）"
      }
    };
    function wl(k, ...args) {
      const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "ar";
      const val = (WL[lang] && WL[lang][k]) || WL.en[k];
      return typeof val === "function" ? val(...args) : val;
    }

    async function runWorldLegendsStep(manual = false) {
      if (!navigator.onLine) {
        if (manual) showToast(wl("needNet"));
        return;
      }
      if (busy) return;
      if (!manual && (document.hidden || isGameplayBusy())) return;
      if (Date.now() < cooldownUntil) {
        if (manual) showToast(`⏳ ${Math.ceil((cooldownUntil - Date.now()) / 1000)}s`);
        return;
      }

      busy = true;
      renderWorldBtnV9();
      try {
        const meta = readMetaV9();
        const found = [];
        let stageNote = "";

        if (meta.strikeIdx < PRIORITY_STRIKES.length) {
          const batch = PRIORITY_STRIKES.slice(meta.strikeIdx, meta.strikeIdx + 4);
          const varDefs = batch.map((_, i) => `$q${i}: String`).join(", ");
          const fields = `id name { full native alternative } image { large } description(asHtml: false) favourites media(sort: POPULARITY_DESC, perPage: 8) { nodes { type format isAdult episodes chapters title { english romaji } genres } }`;
          const aliases = batch.map((_, i) => `p${i}: Page(page: 1, perPage: 15) { characters(search: $q${i}) { ${fields} } }`).join("\n");
          const vars = {};
          batch.forEach((b, i) => { vars[`q${i}`] = b.q; });

          const json = await postAniV9(`query (${varDefs}) { ${aliases} }`, vars);
          batch.forEach((b, i) => {
            const list = json?.data?.[`p${i}`]?.characters || [];
            list.forEach((nd) => {
              const matchedM = (nd.media?.nodes || []).find((m) => !m?.isAdult && b.animeRe.test(String(m?.title?.english || m?.title?.romaji || "")));
              if (matchedM) {
                const title = matchedM.title?.english || matchedM.title?.romaji || "Anime Legend";
                acceptCharNodeV9(nd, title, matchedM.genres || ["Action"], found, true, Boolean(matchedM.isAdult));
              }
            });
          });
          meta.strikeIdx += batch.length;
          stageNote = batch.map((b) => b.q).join(" / ");
        }
        else if (meta.fIdx < FRANCHISE_QUEUE.length) {
          const item = FRANCHISE_QUEUE[meta.fIdx];
          const q = `
            query ($search: String, $type: MediaType, $page: Int) {
              Media(search: $search, type: $type) {
                isAdult
                title { english romaji }
                genres
                characters(page: $page, perPage: 25, sort: FAVOURITES_DESC) {
                  pageInfo { hasNextPage }
                  nodes { id name { full native alternative } image { large } description(asHtml: false) favourites }
                }
              }
            }
          `;
          const json = await postAniV9(q, { search: item.search, type: item.type, page: meta.fPage });
          const media = json?.data?.Media;
          const title = media?.title?.english || media?.title?.romaji || item.search;
          const genres = media?.genres || ["Action"];
          const cData = media?.characters;
          if (!media?.isAdult && !BLOCKED_IMMORAL_SERIES_RE.test(title)) {
            (cData?.nodes || []).forEach((nd) => acceptCharNodeV9(nd, title, genres, found, true, Boolean(media?.isAdult)));
          }

          stageNote = `${title} (${item.type} #${meta.fPage})`;
          if (cData?.pageInfo?.hasNextPage && meta.fPage < item.maxPages) {
            meta.fPage++;
          } else {
            meta.fIdx++;
            meta.fPage = 1;
          }
        }
        else {
          const isManga = meta.toggle % 2 === 0;
          const page = isManga ? meta.worldMangaPage : meta.worldAnimePage;
          const mType = isManga ? "MANGA" : "ANIME";
          const q = `
            query ($page: Int, $type: MediaType) {
              Page(page: $page, perPage: 6) {
                pageInfo { hasNextPage }
                media(type: $type, isAdult: false, genre_in: ["Action", "Fantasy", "Supernatural"], sort: POPULARITY_DESC) {
                  isAdult
                  title { english romaji }
                  genres
                  characters(page: 1, perPage: 15, sort: FAVOURITES_DESC) {
                    nodes { id name { full native alternative } image { large } description(asHtml: false) favourites }
                  }
                }
              }
            }
          `;
          const json = await postAniV9(q, { page, type: mType });
          const pg = json?.data?.Page;
          (pg?.media || []).forEach((m) => {
            if (!m || m.isAdult) return;
            const title = m?.title?.english || m?.title?.romaji || "Anime Legend";
            if (BLOCKED_IMMORAL_SERIES_RE.test(title)) return;
            (m?.characters?.nodes || []).forEach((nd) => acceptCharNodeV9(nd, title, m?.genres || ["Action"], found, true, false));
          });
          stageNote = `${mType} #${page}`;
          if (isManga) meta.worldMangaPage = pg?.pageInfo?.hasNextPage ? meta.worldMangaPage + 1 : 1;
          else meta.worldAnimePage = pg?.pageInfo?.hasNextPage ? meta.worldAnimePage + 1 : 1;
          meta.toggle++;
        }

        saveMetaV9(meta);

        if (found.length > 0) {
          saveFoundV9(found);
          if (manual) {
            const preview = found.slice(0, 3).map((c) => `${c.name} (${c.rarity})`).join(" • ");
            showToast(wl("found", found.length, preview));
          }
        } else if (manual) {
          showToast(wl("scanned", stageNote));
        }
      } catch (err) {
        if (manual) {
          showToast(err?.message === "RATE_LIMIT" ? `⏳ AniList (${err.wait}s)` : wl("retry"));
        }
      } finally {
        busy = false;
        renderWorldBtnV9();
      }
    }

    function renderWorldBtnV9() {
      const codexView = document.getElementById("viewCodex");
      const grid = document.getElementById("codexGrid");
      if (!codexView || !grid) return;

      let btn = document.getElementById("btnFetchMegaLegends");
      if (btn && !btn.dataset.v9World) {
        btn.remove();
        btn = null;
      }
      if (!btn) {
        btn = document.createElement("button");
        btn.id = "btnFetchMegaLegends";
        btn.dataset.v9World = "1";
        btn.type = "button";
        grid.parentElement.insertBefore(btn, grid);
        btn.addEventListener("click", () => {
          if (typeof playSfx === "function") playSfx("click");
          runWorldLegendsStep(true);
        });
      }

      btn.disabled = busy;
      const left = busy ? wl("btnBusy") : wl("btnIdle");
      const right = sessionAdded > 0 ? `+${sessionAdded} 👑 • ∞` : "∞";
      btn.innerHTML = `<span>${left}</span><span class="dark-hunt-pill">${right}</span>`;
    }

    window._monarchRefreshWorldCodexBtn = renderWorldBtnV9;

    const searchEl = document.getElementById("codexSearch");
    if (searchEl && !searchEl.dataset.v9LiveSearch) {
      searchEl.dataset.v9LiveSearch = "1";
      let liveSearchTimer = null;
      searchEl.addEventListener("input", () => {
        clearTimeout(liveSearchTimer);
        const qTxt = (searchEl.value || "").trim();
        if (qTxt.length < 2 || !navigator.onLine) return;
        liveSearchTimer = setTimeout(async () => {
          if (Date.now() < cooldownUntil) return;
          try {
            const q = `
              query ($s: String) {
                Page(page: 1, perPage: 15) {
                  characters(search: $s) {
                    id name { full native alternative } image { large } description(asHtml: false) favourites
                    media(sort: POPULARITY_DESC, perPage: 5) { nodes { type format episodes chapters title { english romaji } genres } }
                  }
                }
              }
            `;
            const json = await postAniV9(q, { s: qTxt });
            const chars = json?.data?.Page?.characters || [];
            const found = [];
            chars.forEach((nd) => {
              const medias = nd.media?.nodes || [];
              const bestM = pickPrimaryMediaNode(medias);
              const title = bestM?.title?.english || bestM?.title?.romaji || "Anime Legend";
              const genres = bestM?.genres || ["Action"];
              let matchedTitle = title;
              let matchedGenres = genres;
              for (let k = 0; k < medias.length; k++) {
                const mTitle = medias[k]?.title?.english || medias[k]?.title?.romaji || "";
                const testObj = {
                  name: nd.name.full,
                  nativeName: nd.name.native || "",
                  altNames: nd.name.alternative || [],
                  anime: mTitle
                };
                if (window._monarchMatchWorldRuleV9 && window._monarchMatchWorldRuleV9(testObj)) {
                  matchedTitle = mTitle;
                  matchedGenres = medias[k]?.genres || genres;
                  break;
                }
              }
              acceptCharNodeV9(nd, matchedTitle, matchedGenres, found, true);
            });
            if (found.length > 0) saveFoundV9(found);
          } catch (_) {}
        }, 550);
      });
    }

    const prevCodexV9 = renderCodex;
    renderCodex = function () {
      prevCodexV9.apply(this, arguments);
      renderWorldBtnV9();
    };

    renderWorldBtnV9();
    setTimeout(() => runWorldLegendsStep(false), 3000);
    setInterval(() => runWorldLegendsStep(false), 42000);
  })();
  /* === الإصلاح 10: منع هبوط أساطير AniList (Romaji) إلى N + ترقية المخزون وحفظ altNames === */
  (function fixRomajiLegendsDowngradeV10() {
    const EXTRA_KEY = "monarch_extra_legends_v1";
    const getRtDb = () => (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);

    function normV10(s) {
      return String(s || "").trim().toLowerCase()
        .replace(/ou/g, "o").replace(/uu/g, "u").replace(/['’`.,\-_:()]/g, " ").replace(/\s+/g, " ").trim();
    }

    // قواعد الأسماء اليابانية (Romaji) وأسماء AniList المباشرة
    const ROMAJI_RULES_V10 = [
      // Chainsaw Man (الشياطين الأساسية)
      { names: ["Yami no Akuma", "Shi no Akuma"], anime: /chainsaw/i, rarity: "SP" },
      { names: ["Rakka no Akuma", "Shihai no Akuma", "Kiga no Akuma", "Juu no Akuma", "Sensou no Akuma"], anime: /chainsaw/i, rarity: "UR" },
      { names: ["Tenshi no Akuma", "Mirai no Akuma", "Jigoku no Akuma", "Chi no Akuma", "Bakuha no Akuma"], anime: /chainsaw/i, rarity: "SSR" },

      // Dragon Ball (سوبر شينرون، زين-أو، الكاهن الأعظم فقط في SP)
      { names: ["Super Shen Long", "Chou Shen Long", "Super Shenron", "Zenou", "Zen-Oh", "Daishinkan"], anime: /dragon ball/i, rarity: "SP" },
      { names: ["Helles", "Heles", "Gomah", "Vermoud", "Vermoudh", "Belmod", "Quitela", "Kiterra", "Iwne", "Iwan", "Mosco", "Mule", "Arak", "Arack", "Liquiir", "Liquir", "Sidra", "Shidora", "Rumsshi", "Ramushi", "Geene", "Giin"], anime: /dragon ball/i, rarity: "UR" },
      { names: ["Kyabe", "Cabba"], anime: /dragon ball/i, rarity: "SSR" },

      // Seven Deadly Sins & Four Knights (ملك الشياطين والإلهة العليا والفوضى)
      { names: ["Majin Ou", "Majin-ou", "Saikoushin", "Konton", "Chaos"], anime: /nanatsu|seven deadly|mokushiroku|four knights/i, rarity: "SP" },

      // Fire Force (المبشر)
      { names: ["Dendou-sha", "Dendousha"], anime: /fire force|enen/i, rarity: "SP" },

      // One Piece (إيمو في SP، والغوروسي وغارلينغ في UR)
      { names: ["Imu-sama", "Im-sama", "Imu Sei"], anime: /one piece/i, rarity: "SP" },
      { names: ["Figarland Garling Sei", "Garling Figarland", "Jaygarcia Saturn Sei", "Marcus Mars Sei", "Topman Warcury Sei", "Ethanbaron V. Nusjuro Sei", "Shepherd Ju Peter Sei"], anime: /one piece/i, rarity: "UR" },
      { names: ["Pica"], anime: /one piece/i, rarity: "SR" },

      // Bleach / Naruto / Manhwa
      { names: ["Reiou", "Reio"], anime: /bleach/i, rarity: "SP" },
      { names: ["Juubi", "Jubi", "Kyuubi", "Kyubi", "Hachibi"], anime: /naruto|boruto/i, rarity: "UR" },
      { names: ["Ichibi", "Nibi", "Sanbi", "Yonbi", "Gobi", "Rokubi", "Nanabi"], anime: /naruto|boruto/i, rarity: "SSR" },
      { names: ["Jun-Ho Seo", "Seo Jun-Ho"], anime: /frozen player|gwihwan/i, rarity: "SSR" }
    ];

    const ROMAJI_MAP = new Map();
    ROMAJI_RULES_V10.forEach((rule) => {
      rule.names.forEach((n) => {
        const k = normV10(n);
        if (!ROMAJI_MAP.has(k)) ROMAJI_MAP.set(k, []);
        ROMAJI_MAP.get(k).push(rule);
      });
    });

    function matchRomajiV10(ch) {
      if (!ch) return null;
      const anime = String(ch.anime || "").trim().toLowerCase();
      const hasAnime = anime && anime !== "anime legend";
      const candidates = [ch.name, ...(Array.isArray(ch.altNames) ? ch.altNames : [])].filter(Boolean);

      for (let c = 0; c < candidates.length; c++) {
        const k = normV10(candidates[c]);
        const isSingleWord = k.split(" ").length === 1;
        const rules = ROMAJI_MAP.get(k);
        if (!rules) continue;
        for (let i = 0; i < rules.length; i++) {
          const r = rules[i];
          if (!r.anime || (!hasAnime && !isSingleWord) || (hasAnime && r.anime.test(anime))) return r;
        }
      }
      return null;
    }

    // 1) حفظ altNames دائماً في registerCharacter وعدم حذفها عند إعادة التشغيل
    const prevReg = registerCharacter;
    registerCharacter = function (raw, shouldSave = true) {
      const obj = prevReg.call(this, raw, false);
      if (!obj) return null;
      if (Array.isArray(raw?.altNames) && raw.altNames.length) {
        obj.altNames = raw.altNames.filter(Boolean).slice(0, 6);
      }
      obj.rarity = classifyStrictRarity(obj);
      characterCatalog.set(obj.id, obj);
      if (shouldSave) saveCharCache();
      return obj;
    };

    // 2) جعل classifyStrictRarity يسترجع altNames و nativeName و genres تلقائياً من الكتالوج
    const prevClassifyV10 = classifyStrictRarity;
    classifyStrictRarity = function (ch) {
      if (!ch) return "N";
      let enriched = ch;
      if ((!Array.isArray(ch.altNames) || !ch.altNames.length || !ch.nativeName || !Array.isArray(ch.genres) || !ch.genres.length) && characterCatalog.size > 0) {
        const cid = Number(ch.charId || ch.id);
        let cat = cid ? characterCatalog.get(cid) : null;
        if (!cat && ch.name) {
          const nk = normV10(ch.name);
          for (const entry of characterCatalog.values()) {
            if (entry && normV10(entry.name) === nk) { cat = entry; break; }
          }
        }
        if (cat) {
          enriched = {
            ...ch,
            nativeName: ch.nativeName || cat.nativeName || "",
            altNames: (Array.isArray(ch.altNames) && ch.altNames.length) ? ch.altNames : (cat.altNames || []),
            genres: (Array.isArray(ch.genres) && ch.genres.length) ? ch.genres : (cat.genres || [])
          };
        }
      }

      const romajiHit = matchRomajiV10(enriched);
      if (romajiHit) return romajiHit.rarity;
      return prevClassifyV10.call(this, enriched);
    };

    const prevAllowV10 = isAllowedAnimeCharacter;
    isAllowedAnimeCharacter = function (ch) {
      if (isBlockedFranchiseChar(ch)) return false;
      if (matchRomajiV10(ch)) return true;
      return prevAllowV10.apply(this, arguments);
    };

    // 3) تنظيف الكتالوج والمخزون من السلاسل المحظورة (مثل Sonic X) ومطابقة التصنيف والأسماء البديلة
    function repairCatalogAndInventoryV10() {
      try {
        const extras = JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]");
        if (Array.isArray(extras)) {
          const filteredExtras = [];
          extras.forEach((ex) => {
            if (!ex?.id || isBlockedFranchiseChar(ex)) return;
            filteredExtras.push(ex);
            const cur = characterCatalog.get(Number(ex.id));
            if (cur) {
              if (Array.isArray(ex.altNames) && ex.altNames.length) cur.altNames = ex.altNames;
              if (ex.nativeName && !cur.nativeName) cur.nativeName = ex.nativeName;
              if (Array.isArray(ex.genres) && ex.genres.length && !cur.genres?.length) cur.genres = ex.genres;
            } else if (ex.image && !ex.image.includes("default.jpg")) {
              characterCatalog.set(Number(ex.id), ex);
            }
          });
          if (filteredExtras.length !== extras.length) {
            localStorage.setItem(EXTRA_KEY, JSON.stringify(filteredExtras));
          }
        }
      } catch (_) {}

      const byNorm = new Map();
      const purgeIds = [];
      characterCatalog.forEach((c, cid) => {
        if (!c || isBlockedFranchiseChar(c)) {
          purgeIds.push(cid);
          return;
        }
        c.rarity = classifyStrictRarity(c);
        if (c.name) byNorm.set(normV10(c.name), c);
      });
      purgeIds.forEach((cid) => characterCatalog.delete(cid));
      cachedRarityPools = null;

      let invChanged = purgeIds.length > 0;
      const beforeInvLen = state.inventory.length;
      state.inventory = state.inventory.filter((item) => item && !isBlockedFranchiseChar(item));
      if (state.inventory.length !== beforeInvLen) invChanged = true;

      const database = getRtDb();
      const svTs = window.firebase?.database?.ServerValue?.TIMESTAMP || Date.now();

      for (let i = 0; i < state.inventory.length; i++) {
        const item = state.inventory[i];
        if (!item) continue;
        const cid = Number(item.charId || item.id);
        const cat = (cid && characterCatalog.get(cid)) || byNorm.get(normV10(item.name));
        if (cat?.altNames?.length && !item.altNames?.length) item.altNames = cat.altNames;
        if (cat?.nativeName && !item.nativeName) item.nativeName = cat.nativeName;
        if (cat?.genres?.length && !item.genres?.length) item.genres = cat.genres;
        if (normV10(item.name) === "x" && /to be hero/i.test(cat?.anime || item.anime || "") && /diablo|sakamoto/i.test(String(item.bioEn || ""))) {
          item.bioEn = (cat?.bioEn && !/diablo|sakamoto/i.test(cat.bioEn)) ? cat.bioEn : "The mysterious undefeated #1 hero of To Be Hero X.";
          invChanged = true;
        }

        const realR = classifyStrictRarity({
          ...item,
          id: cat?.id || cid,
          anime: cat?.anime || item.anime || "",
          nativeName: cat?.nativeName || item.nativeName || "",
          altNames: cat?.altNames || item.altNames || [],
          favorites: Number(cat?.favorites || item.favorites || 0),
          genres: cat?.genres || item.genres || []
        });

        const wasLimited = Boolean(LIMITED_CAPS[item.rarity]);
        if (item.rarity !== realR) {
          item.rarity = realR;
          if (LIMITED_CAPS[realR]) {
            const cap = LIMITED_CAPS[realR];
            const targetId = cat?.id || cid;
            const owners = getCleanOwnersForChar(targetId, cap);
            let slot = null;
            owners.forEach((ow, s) => { if (ow.uid === state.uid && !slot) slot = Number(s); });
            if (!slot) {
              for (let s = 1; s <= cap; s++) if (!owners.has(String(s))) { slot = s; break; }
            }
            if (!slot) {
              // الخانة مملوكة بالكامل للاعب آخر -> نحذف النسخة المكررة بدلاً من إنشاء SP #1/1 ثانية
              state.inventory.splice(i, 1);
              if (state.challengeCards) {
                state.challengeCards[realR] = Number(state.challengeCards[realR] || 0) + 1;
              }
              invChanged = true;
              continue;
            }
            item.maxCopies = cap;
            item.serial = realR === "SP" ? 1 : slot;
            item.serials = [item.serial];
            item.copies = 1;
            item.count = 1;

            if (database && navigator.onLine && targetId) {
              const claimSlot = realR === "SP" ? 1 : slot;
              database.ref(`limitedCards/${targetId}/owners/${claimSlot}`).transaction((cur) => {
                if (cur && isValidOwner(cur) && cur.uid !== state.uid) return;
                return { uid: state.uid, name: state.name, claimedAt: svTs, lastActiveAt: svTs };
              }).catch(() => {});
            }
          } else {
            // إذا تراجعت البطاقة من نادرة محدودة إلى غير محدودة، نظّف الخانات المحجوزة محلياً وعلى السيرفر
            const targetId = cat?.id || cid;
            if (wasLimited && database && navigator.onLine && targetId) {
              database.ref(`limitedCards/${targetId}/owners`).once("value").then((snap) => {
                if (!snap.exists()) return;
                snap.forEach((child) => {
                  const v = child.val();
                  if (v && v.uid === state.uid) child.ref.remove().catch(() => {});
                });
              }).catch(() => {});
            }
            item.maxCopies = null;
            item.serial = null;
            item.serials = null;
            item.copies = Math.max(1, Number(item.copies || item.count || 1));
            item.count = item.copies;
          }
          invChanged = true;
        } else if (!LIMITED_CAPS[realR] && (item.serial != null || item.serials != null || item.maxCopies != null)) {
          item.maxCopies = null;
          item.serial = null;
          item.serials = null;
          invChanged = true;
        }
      }

      saveCharCache();
      if (invUpdatedOnlyFlag(invChanged)) flushSaveNow();
      if (document.getElementById("viewCards")?.classList.contains("active")) renderInventory(false);
      if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
    }
    function invUpdatedOnlyFlag(v) { return Boolean(v); }

    // بوابة التاج النهائية: منع أي شخصية غير أسطورية أو رياضية أو فرعية من أخذ رتبة SP
    const NON_APEX_SP_DOWNGRADES = new Set([
      "pochita", "arataka reigen", "reigen arataka", "dimple", "kamina",
      "yoichi isagi", "isagi yoichi", "michael kaiser", "noel noa", "julian loki",
      "emilia", "albedo", "shalltear bloodfallen", "rubedo", "touch me",
      "roy mustang", "mustang roy", "alphonse elric", "edward elric", "king bradley",
      "hisoka morow", "hisoka", "killua zoldyck", "gon freecss", "chrollo lucilfer", "ging freecss",
      "arthur boyle", "rei ayanami", "ayanami rei", "shinji ikari", "ikari shinji",
      "asuka langley", "kaworu nagisa", "gendo ikari", "mikasa ackerman", "eren yeager", "eren jaeger", "levi", "levi ackerman", "zeke yeager", "ymir fritz",
      "van hohenheim", "lelouch lamperouge", "lelouch vi britannia", "c c", "suzaku kururugi",
      "johan liebert", "kenzo tenma", "heinrich lunge", "alexander anderson", "integra hellsing", "walter c dornez"
    ]);
    const prevClassifyFinal = classifyStrictRarity;
    classifyStrictRarity = function (ch) {
      const r = prevClassifyFinal.call(this, ch);
      if (r === "SP" && ch) {
        const nk = normV10(ch.name || "");
        const parts = nk.split(" ");
        const rev = parts.length === 2 ? `${parts[1]} ${parts[0]}` : nk;
        if (NON_APEX_SP_DOWNGRADES.has(nk) || NON_APEX_SP_DOWNGRADES.has(rev)) {
          if (nk === "pochita" || nk === "arataka reigen" || nk === "reigen arataka" || nk === "dimple") return "SSR";
          return "UR";
        }
        const animeLow = String(ch.anime || "").toLowerCase();
        if (/blue lock|evangelion|code geass|monster|death note|classroom|dr\.?\s*stone|steins|ippo|shingeki|attack on titan|vinland/i.test(animeLow)) {
          return "UR";
        }
      }
      return r;
    };
    if (typeof globalThis !== "undefined") {
      globalThis.__monarchClassifyRarity = classifyStrictRarity;
    }

    repairCatalogAndInventoryV10();

    /* === التحديث 11: تصنيف عادل لشخصيات Dragon Ball (بما فيها العوالم الموازية) والمانهوا العالمية + تنقية المحتوى === */
    (function initFairRaritiesAndManhwaV11() {
      const norm11 = (s) => String(s || "").trim().toLowerCase()
        .replace(/ou/g, "o").replace(/uu/g, "u")
        .replace(/['’`.,\-_:()]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const DB_ANIME_RE = /dragon\s*ball|super dragon ball heroes|\bsdbh\b|xenoverse/i;
      const TOG_ANIME_RE = /tower of god|kami no to|sinui tap/i;
      const BLADE_ANIME_RE = /blossoming blade|mount hua|hwasan/i;
      const TDG_ANIME_RE = /tales of demons? and gods?|yaoshenji/i;
      const IMMORTAL_KING_RE = /immortal king|xian wang/i;

      const V11_RULES = [
        // Dragon Ball + Parallel Worlds (Super Dragon Ball Heroes / Xenoverse / GT / Super / Z / Daima)
        { names: ["Zeno", "Zen-Oh", "Daishinkan", "Grand Priest", "Super Shenron", "Chou Shen Long", "Super Shen Long", "Zalama"], anime: DB_ANIME_RE, rarity: "SP" },
        { names: ["Whis", "Vados", "Cus", "Marcarita", "Beerus", "Bills", "Champa"], anime: DB_ANIME_RE, rarity: "SP" },
        { names: ["Son Goku", "Goku", "Gokuu Son", "Son Gokuu", "Kakarot", "Goku: Xeno", "Goku: Xeno Son", "Son Goku: Xeno", "Xeno Goku", "CC Goku", "Vegeta", "Vegeta: Xeno", "Xeno Vegeta", "Gogeta", "Gogeta: Xeno", "Vegetto", "Vegito", "Vegetto: Xeno", "Xeno Vegito", "Broly", "Dark Broly", "Gohan", "Son Gohan", "Frieza", "Freeza", "Black Frieza", "Jiren", "Moro", "Granolah", "Gas", "Cell Max", "Goku Black", "Zamasu", "Fused Zamasu", "Aeos", "Chronoa", "Supreme Kai of Time", "Fu", "Fyuu", "Hearts", "Cumber", "Mechikabura", "Demigra", "Crimson Masked Saiyan", "Omega Shenron", "Yi Xing Long"], anime: DB_ANIME_RE, rarity: "SP" },
        { names: ["Piccolo", "Trunks", "Future Trunks", "Trunks: Xeno", "Xeno Trunks", "Gotenks", "Hit", "Toppo", "Dyspo", "Kefla", "Caulifla", "Kale", "Cell", "Perfect Cell", "Majin Buu", "Kid Buu", "Super Buu", "Boo", "Majin Boo", "Android 17", "Android 18", "Android 16", "Android 21", "Cyborg 17", "Cyborg 18", "Bardock", "Bardock: Xeno", "Time Breaker Bardock", "Cooler", "Golden Cooler", "Janemba", "Bojack", "Turles", "Mira", "Towa", "Gamma 1", "Gamma 2", "Dabura", "Paikuhan", "Pikkon", "Oob", "Uub", "Majuub", "King Vegeta", "Shroom", "Salsa", "Putine", "Gravy", "Fin", "Baby", "Super 17", "Ginyu"], anime: DB_ANIME_RE, rarity: "UR" },
        { names: ["Krillin", "Kuririn", "Tenshinhan", "Tien", "Tien Shinhan", "Yamcha", "Master Roshi", "Muten Roshi", "Kame-Sennin", "Goten", "Pan", "Raditz", "Nappa", "Zarbon", "Dodoria", "Recoome", "Burter", "Jeice", "Guldo", "Dr. Gero", "Tapion", "Videl", "Cabba", "Kyabe", "Frost", "Ribrianne", "Aniraza", "Toki Toki", "Annin", "Chi-Chi", "Chichi", "Android 19", "Nail", "Kami", "King Piccolo", "Piccolo Daimao", "King Cold"], anime: DB_ANIME_RE, rarity: "SSR" },
        { names: ["Mr. Satan", "Hercule", "Bulma", "Puar", "Oolong", "Yajirobe", "Chiaotzu", "Chaozu", "Launch", "Lunch", "Mai", "Bulla", "Bra"], anime: DB_ANIME_RE, rarity: "SR" },

        // Tower of God (Fixing all underrated Family Heads, High Rankers & Slayers)
        { names: ["Phantaminum", "Enryu", "Zahard", "Jahad", "King Zahard", "Urek Mazino", "Twenty-Fifth Baam", "Bam", "Baam", "Viole", "Jue Viole Grace", "Arie Hon", "Khun Eduan", "Eduan Khun", "Eduahn Khun", "Ha Yurin", "Eurasia Blossom", "Po Bidau Gustang", "Gustang Po Bidau", "Lo Po Bia Traumerei", "Traumerei Lo Po Bia", "Grace Mirchea Luslec", "Luslec", "Tu Perie Tperie", "Hendo Lok Bloodmadder", "Yeon Hana", "Ari Han", "Arlene Grace"], anime: TOG_ANIME_RE, rarity: "SP" },
        { names: ["Khun Aguero Agnis", "Aguero Agnis Khun", "Yuri Zahard", "Ha Yuri Zahard", "Kallavan", "White", "Hoaqin", "Evankhell", "Ha Jinsung", "Jin-Seong Ha", "Jinsung Ha", "Baylord Yama", "Lo Po Bia Yasratcha", "Yasratcha Lo Po Bia", "Khun Maschenny Zahard", "Maschenny Jahad Khun", "Karaka", "Hwaryun", "Hwa Ryun", "Androssi Zahard", "Endorsi", "Endorsi Zahard", "Rak Wraithraiser", "Baek Ryun", "Adori Zahard", "Enne Zahard", "Dowon", "Cha", "Lyborick", "Doom Baylord", "Paul Baylord", "Elaine", "Kaiser", "Anaak Zahard", "Ran Khun", "Khun Ran", "Sachi Faker"], anime: TOG_ANIME_RE, rarity: "UR" },
        { names: ["Wangnan Ja", "Ja Wangnan", "David Hockney", "Yeon Yihwa", "Ehwa Yeon", "Shibisu", "Hatz", "Beta", "Lero Ro", "Hansung Yu", "Yu Hansung", "Quant Blitz", "Evan Edrok", "Novick", "Daniel Hatchid"], anime: TOG_ANIME_RE, rarity: "SSR" },

        // Return of the Blossoming Blade
        { names: ["Chung Myung", "Cheon Ma", "Chun Ma", "Heavenly Demon"], anime: BLADE_ANIME_RE, rarity: "SP" },
        { names: ["Tang Bo", "Baek Cheon", "Yu Iseol", "Jang Ilso", "Im Sobyung", "Beop Jeong"], anime: BLADE_ANIME_RE, rarity: "UR" },
        { names: ["Jin Geum-Ryong", "Hyeon Jong", "Yoon Jong", "Jo Geol", "Hye Yeon", "Tang Soso", "Dang Zhan"], anime: BLADE_ANIME_RE, rarity: "SSR" },

        // Tales of Demons and Gods
        { names: ["Nie Li", "Li Nie", "Sage Emperor", "Sheng Di", "Kong Ming"], anime: TDG_ANIME_RE, rarity: "SP" },
        { names: ["Ye Ziyun", "Ziyun Ye", "Xiao Ning'er", "Ninger Xiao", "Xiao Ninger", "Duan Jian", "Yu Yan", "Ye Mo", "Wu Yazi", "Gu Bei", "Long Yuyin"], anime: TDG_ANIME_RE, rarity: "UR" },
        { names: ["Du Ze", "Ze Du", "Lu Piao", "Ye Zong", "Xiao Yu", "Ye Han", "Nie Hai"], anime: TDG_ANIME_RE, rarity: "SSR" },

        // The Daily Life of the Immortal King
        { names: ["Wang Ling", "Ling Wang"], anime: IMMORTAL_KING_RE, rarity: "SP" },
        { names: ["Sun Rong", "Rong Sun", "Froggy 2", "Erha", "Bai Zhe", "Jiang Liuying"], anime: IMMORTAL_KING_RE, rarity: "UR" },
        { names: ["Guo Hao", "Chen Chao", "Pan Shengcong", "Zhuo Yi"], anime: IMMORTAL_KING_RE, rarity: "SSR" },

        // Top Famous Manhwa & Manhua Worlds
        { names: ["Sung Jin-Woo", "Jin-Woo Sung", "Antares", "Ashborn", "Sung Suho"], anime: /solo leveling|ore dake/i, rarity: "SP" },
        { names: ["Igris", "Beru", "Bellion", "Thomas Andre", "Liu Zhigang", "Christopher Reed", "Cha Hae-In", "Go Gun-Hee"], anime: /solo leveling|ore dake/i, rarity: "UR" },
        { names: ["Kim Dokja", "Dokja Kim", "Yoo Joonghyuk", "Joonghyuk Yoo", "Secretive Plotter", "Oldest Dream"], anime: /omniscient reader/i, rarity: "SP" },
        { names: ["Han Sooyoung", "Sooyoung Han", "Yoo Sangah", "Jung Heewon", "Lee Hyunsung", "Uriel", "Persephone"], anime: /omniscient reader/i, rarity: "UR" },
        { names: ["Arthur Leywin", "Grey", "Agrona Vritra", "Kezess Indrath"], anime: /beginning after the end/i, rarity: "SP" },
        { names: ["Sylvie", "Regis", "Caera Denoir", "Seris Vritra", "Tessia Eralith", "Aldir", "Virion Eralith"], anime: /beginning after the end/i, rarity: "UR" },
        { names: ["Kayden Break", "Jiwoo Seo", "Seo Jiwoo", "Gestella"], anime: /eleceed/i, rarity: "SP" },
        { names: ["Kartein", "Pluton", "Jiyoung Yoo", "Andrei", "Schnauder", "Suffrey", "Astra"], anime: /eleceed/i, rarity: "UR" },
        { names: ["Cheon Yeo-Woon", "Yeo-Woon Cheon", "Chun Ma", "Blade God"], anime: /nano machine/i, rarity: "SP" },
        { names: ["Mun Ku", "Dan Ju-Chun", "Yi-Wha", "Ark", "Wang Yogun"], anime: /nano machine/i, rarity: "UR" },
        { names: ["Jin Mu-Won", "Mu-Won Jin", "Moyong Yul-Cheon", "Dam Soo-Cheon"], anime: /northern blade/i, rarity: "SP" },
        { names: ["Eun Ha-Seol", "Tang Mi-Ryeo", "Ha Jin-Wol", "Yeon So-So"], anime: /northern blade/i, rarity: "UR" },
        { names: ["Jin Mori", "Mori Jin", "Satan:666", "Mubong Park", "Maitreya"], anime: /god of high school/i, rarity: "SP" },
        { names: ["Daewi Han", "Mira Yoo", "Ilpyo Park", "Odin", "Tathagata", "Umar"], anime: /god of high school/i, rarity: "UR" },
        { names: ["Cadis Etrama Di Raizel", "Raizel", "Muzaka"], anime: /noblesse/i, rarity: "SP" },
        { names: ["Frankenstein", "Raskreia", "Gejutel", "Seira J. Loyard", "Regis K. Landegre"], anime: /noblesse/i, rarity: "UR" },
        { names: ["Gun Park", "Jong-Gun Park", "Goo Kim", "James Lee", "DG", "Gapryong Kim", "Daniel Park", "Hyung-Seok Park", "Kitae Kim"], anime: /lookism/i, rarity: "SP" },
        { names: ["Johan Seong", "Eli Jang", "Vasco", "Zack Lee", "Jake Kim", "Samuel Seo", "Sinu Han", "Tom Lee", "Charles Choi"], anime: /lookism/i, rarity: "UR" },
        { names: ["Zhuo Fan", "Zhou Fan", "Zhuo Yifan"], anime: /demonic emperor|magic emperor|mo huang/i, rarity: "SP" },
        { names: ["Gu Santong", "Chu Qingcheng", "Huangpu Tianyuan", "Danqing Shen"], anime: /demonic emperor|magic emperor|mo huang/i, rarity: "UR" },
        { names: ["Jin Runcandel", "Runcandel Jin"], anime: /swordmaster'?s youngest son/i, rarity: "SP" },
        { names: ["Luna Runcandel", "Cyron Runcandel", "Murakan", "Solderet"], anime: /swordmaster'?s youngest son/i, rarity: "UR" },
        { names: ["Vikir Van Baskerville", "Vikir"], anime: /sword hound|baskerville/i, rarity: "SP" },
        { names: ["Pyo-Wol", "Pyo Wol"], anime: /drifting moon/i, rarity: "SP" },
        { names: ["Zephyr"], anime: /doom breaker|suicidal battle god/i, rarity: "SP" },
        { names: ["Jaehwan", "Jae-Hwan"], anime: /world after the (fall|end)/i, rarity: "SP" },
        { names: ["Ijin Yu", "Yu Ijin"], anime: /teenage mercenary|mercenary enrollment/i, rarity: "SP" },
        { names: ["Yu"], anime: /the boxer/i, rarity: "SP" },
        { names: ["Aaron Tide", "J", "K"], anime: /the boxer/i, rarity: "UR" },
        { names: ["John", "John Doe", "Seraphina"], anime: /unordinary/i, rarity: "SP" },
        { names: ["Arlo", "Remi", "Blyke", "Vaughn"], anime: /unordinary/i, rarity: "UR" },
        { names: ["Hardcore Leveling Warrior", "Ethan Gong"], anime: /hardcore leveling warrior/i, rarity: "SP" },
        { names: ["Kim Gong-Ja", "Gong-Ja Kim", "Bae Hu-Ryeong"], anime: /sss-class/i, rarity: "SP" },
        { names: ["Cale Henituse", "Raon Miru"], anime: /trash of the count|lout of count/i, rarity: "SP" },
        { names: ["Shin Youngwoo", "Grid"], anime: /overgeared/i, rarity: "SP" },
        { names: ["Han Islat", "Loki"], anime: /pick me up/i, rarity: "SP" },
        { names: ["Yang Kai"], anime: /martial peak/i, rarity: "SP" },
        { names: ["Xiao Yan", "Yan Xiao"], anime: /battle through the heavens|doupo/i, rarity: "SP" },
        { names: ["Zhou Yuan", "Yuan Zhou"], anime: /yuan zun/i, rarity: "SP" }
      ];

      const V11_MAP = new Map();
      V11_RULES.forEach((rule) => {
        rule.names.forEach((n) => {
          const k = norm11(n);
          if (!V11_MAP.has(k)) V11_MAP.set(k, []);
          V11_MAP.get(k).push(rule);
        });
      });

      function matchLegendV11(ch) {
        if (!ch) return null;
        const anime = String(ch.anime || "").trim().toLowerCase();
        const hasAnime = Boolean(anime && anime !== "anime legend");
        const candidates = [ch.name, ...(Array.isArray(ch.altNames) ? ch.altNames : [])].filter(Boolean);
        for (let i = 0; i < candidates.length; i++) {
          const k = norm11(candidates[i]);
          if (!k) continue;
          const parts = k.split(" ");
          const keysToTry = [k];
          if (parts.length === 2) keysToTry.push(`${parts[1]} ${parts[0]}`);
          if (parts.length === 3) {
            keysToTry.push(`${parts[1]} ${parts[2]} ${parts[0]}`);
            keysToTry.push(`${parts[2]} ${parts[0]} ${parts[1]}`);
          }
          for (let tIdx = 0; tIdx < keysToTry.length; tIdx++) {
            const rules = V11_MAP.get(keysToTry[tIdx]);
            if (!rules) continue;
            const singleWord = keysToTry[tIdx].split(" ").length === 1;
            for (let rIdx = 0; rIdx < rules.length; rIdx++) {
              const r = rules[rIdx];
              if (!r.anime || (!hasAnime && !singleWord) || (hasAnime && r.anime.test(anime))) {
                return r;
              }
            }
          }
        }
        return null;
      }

      const prevClassifyBeforeV11 = classifyStrictRarity;
      classifyStrictRarity = function (ch) {
        if (!ch || isBlockedFranchiseChar(ch)) return "N";
        let enriched = ch;
        if ((!Array.isArray(ch.altNames) || !ch.altNames.length) && characterCatalog.size > 0) {
          const cid = Number(ch.charId || ch.id);
          const cat = cid ? characterCatalog.get(cid) : null;
          if (cat) {
            enriched = {
              ...ch,
              nativeName: ch.nativeName || cat.nativeName || "",
              altNames: (Array.isArray(ch.altNames) && ch.altNames.length) ? ch.altNames : (cat.altNames || []),
              genres: (Array.isArray(ch.genres) && ch.genres.length) ? ch.genres : (cat.genres || [])
            };
          }
        }

        const hit = matchLegendV11(enriched);
        if (hit) return hit.rarity;

        let base = prevClassifyBeforeV11.call(this, enriched);

        // موازنة تصنيفات المانهوا المشهورة لأن مفضلات AniList فيها أقل بـ 10 أضعاف من أنميات التلفاز
        if (isManhwaSeries(enriched.anime, [enriched])) {
          const fav = Number(enriched.favorites || 0);
          const bio = String(enriched.bioEn || "");
          const strongRole = MAJOR_ROLE_STORY_RE.test(bio) || COMBAT_ROLE_STORY_RE.test(bio);
          if (fav >= 300 || (fav >= 180 && strongRole)) {
            if (RANK_POWER[base] < RANK_POWER.UR) base = "UR";
          } else if (fav >= 75 || (fav >= 35 && strongRole)) {
            if (RANK_POWER[base] < RANK_POWER.SSR) base = "SSR";
          } else if (fav >= 15 || strongRole) {
            if (RANK_POWER[base] < RANK_POWER.SR) base = "SR";
          }
        }

        return base;
      };

      const prevAllowBeforeV11 = isAllowedAnimeCharacter;
      isAllowedAnimeCharacter = function (ch) {
        if (!ch || isBlockedFranchiseChar(ch)) return false;
        if (matchLegendV11(ch)) return true;
        return prevAllowBeforeV11.apply(this, arguments);
      };

      if (typeof globalThis !== "undefined") {
        globalThis.__monarchClassifyRarity = classifyStrictRarity;
        globalThis.__monarchIsAllowedAnimeChar = isAllowedAnimeCharacter;
      }

      // جلب تدريجي خفيف لأشهر أعمال المانهوا العالمية عند فتح الألبومات
      const FAMOUS_MANHWA_SEED_QUEUE = [
        "Solo Leveling", "Tower of God", "Omniscient Reader", "The Beginning After the End",
        "Eleceed", "Lookism", "Noblesse", "The God of High School",
        "Legend of the Northern Blade", "Nano Machine", "Return of the Blossoming Blade",
        "SSS-Class Revival Hunter", "Trash of the Count's Family", "Overgeared",
        "Pick Me Up", "Tales of Demons and Gods", "Demonic Emperor",
        "Swordmaster's Youngest Son", "Revenge of the Iron-Blooded Sword Hound",
        "Doom Breaker", "The World After the Fall", "Reaper of the Drifting Moon",
        "Teenage Mercenary", "The Boxer", "Unordinary", "Murim Login"
      ];
      let manhwaSeedingBusy = false;
      window._monarchEnsureFamousManhwaSeeded = async () => {
        if (manhwaSeedingBusy || !isRealOnline() || typeof fetchFullAlbumSeriesFromServer !== "function") return;
        manhwaSeedingBusy = true;
        try {
          let fetchedCount = 0;
          for (let i = 0; i < FAMOUS_MANHWA_SEED_QUEUE.length && fetchedCount < 3; i++) {
            const title = FAMOUS_MANHWA_SEED_QUEUE[i];
            const normT = normalizeAlbumSeries(title) || title;
            if (fetchedAlbumSeriesSet.has(normT)) continue;
            const existingChars = getAlbumCharactersForSeries(normT);
            if (existingChars.length >= 6) {
              fetchedAlbumSeriesSet.add(normT);
              continue;
            }
            const added = await fetchFullAlbumSeriesFromServer(title, false);
            fetchedCount++;
            if (added > 0 && typeof window._monarchRefreshAlbumsUi === "function") {
              window._monarchRefreshAlbumsUi();
            }
          }
        } finally {
          manhwaSeedingBusy = false;
        }
      };

      function repairCatalogAndInventoryV11() {
        const extrasKey = "monarch_extra_legends_v1";
        let changedCatalog = false;
        try {
          const extras = JSON.parse(localStorage.getItem(extrasKey) || "[]");
          if (Array.isArray(extras)) {
            const cleanExtras = extras.filter((ex) => ex && ex.id && !isBlockedFranchiseChar(ex));
            if (cleanExtras.length !== extras.length) {
              localStorage.setItem(extrasKey, JSON.stringify(cleanExtras));
            }
          }
        } catch (_) {}

        const purgeIds = [];
        characterCatalog.forEach((c, cid) => {
          if (!c || isBlockedFranchiseChar(c)) {
            purgeIds.push(cid);
            return;
          }
          const r = classifyStrictRarity(c);
          if (c.rarity !== r) {
            c.rarity = r;
            changedCatalog = true;
          }
        });
        purgeIds.forEach((cid) => {
          characterCatalog.delete(cid);
          changedCatalog = true;
        });
        if (changedCatalog) cachedRarityPools = null;

        let invDirty = purgeIds.length > 0;
        const prevLen = state.inventory.length;
        state.inventory = state.inventory.filter((it) => it && !isBlockedFranchiseChar(it));
        if (state.inventory.length !== prevLen) invDirty = true;

        const database = getRtDb();
        const svTs = window.firebase?.database?.ServerValue?.TIMESTAMP || Date.now();

        for (let i = 0; i < state.inventory.length; i++) {
          const item = state.inventory[i];
          if (!item) continue;
          const cid = Number(item.charId || item.id);
          const cat = cid ? characterCatalog.get(cid) : null;
          const realR = classifyStrictRarity({
            ...item,
            id: cat?.id || cid,
            anime: cat?.anime || item.anime || "",
            nativeName: cat?.nativeName || item.nativeName || "",
            altNames: cat?.altNames || item.altNames || [],
            favorites: Number(cat?.favorites || item.favorites || 0),
            genres: cat?.genres || item.genres || []
          });
          if (item.rarity !== realR) {
            item.rarity = realR;
            if (LIMITED_CAPS[realR]) {
              const cap = LIMITED_CAPS[realR];
              const targetId = cat?.id || cid;
              const owners = getCleanOwnersForChar(targetId, cap);
              let slot = null;
              owners.forEach((ow, s) => { if (ow.uid === state.uid && !slot) slot = Number(s); });
              if (!slot) {
                for (let s = 1; s <= cap; s++) if (!owners.has(String(s))) { slot = s; break; }
              }
              if (!slot) {
                state.inventory.splice(i, 1);
                if (state.challengeCards) state.challengeCards[realR] = Number(state.challengeCards[realR] || 0) + 1;
                invDirty = true;
                i--;
                continue;
              }
              item.maxCopies = cap;
              item.serial = realR === "SP" ? 1 : slot;
              item.serials = [item.serial];
              item.copies = 1;
              item.count = 1;
              if (database && navigator.onLine && targetId) {
                const claimSlot = realR === "SP" ? 1 : slot;
                database.ref(`limitedCards/${targetId}/owners/${claimSlot}`).transaction((cur) => {
                  if (cur && isValidOwner(cur) && cur.uid !== state.uid) return;
                  return { uid: state.uid, name: state.name, claimedAt: svTs, lastActiveAt: svTs };
                }).catch(() => {});
              }
            } else {
              item.maxCopies = null;
              item.serial = null;
              item.serials = null;
              item.copies = Math.max(1, Number(item.copies || item.count || 1));
              item.count = item.copies;
            }
            invDirty = true;
          }
        }

        // التأكد أن صورة البروفايل مقتصرة على البطاقات المملوكة فقط
        if (typeof globalThis.__monarchGetOwnedProfileAvatars === "function") {
          const ownedAvs = globalThis.__monarchGetOwnedProfileAvatars();
          const avKey = state.avatar && typeof canonicalImgKey === "function" ? (canonicalImgKey(state.avatar) || state.avatar) : state.avatar;
          const valid = ownedAvs.some((a) => {
            const k = typeof canonicalImgKey === "function" ? (canonicalImgKey(a.image) || a.image) : a.image;
            return a.image === state.avatar || (avKey && k === avKey);
          });
          if (!valid) {
            state.avatar = ownedAvs[0]?.image || "";
            invDirty = true;
          }
        }

        if (changedCatalog) saveCharCache();
        if (invDirty) {
          flushSaveNow();
          updateHud();
        }
        if (document.getElementById("viewCards")?.classList.contains("active")) renderInventory(false);
        if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
      }

      repairCatalogAndInventoryV11();
      setTimeout(repairCatalogAndInventoryV11, 2000);
    })();

    // ==================== محرّك الصور الأسطورية السريع والمُتحقق منه v9 (بدون مجسمات/فانكو/خلفيات سادة) ====================
    const EPIC_ART_CACHE_KEY = "monarch_epic_art_v9";
    const USER_PICKED_ART_KEY = "monarch_user_picked_art_v1";
    const KNOWN_SETTLED_CHAR_KEY = "monarch_settled_chars_v2";
    const V7_CLEAN_DONE_KEY = "monarch_v9_clean_done";
    const MAX_EPIC_GALLERY = 60;

    async function fetchWithTimeout(url, options = {}, timeoutMs = 2600) {
      const ctrl = typeof AbortController === "function" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, timeoutMs) : null;
      try {
        const opts = ctrl ? { ...options, signal: ctrl.signal } : options;
        return await fetch(url, opts);
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    let epicArtMap = {};
    let userPickedArtMap = {};
    let settledCharsMap = {};
    try { epicArtMap = JSON.parse(localStorage.getItem(EPIC_ART_CACHE_KEY) || "{}"); } catch (_) { epicArtMap = {}; }
    try { userPickedArtMap = JSON.parse(localStorage.getItem(USER_PICKED_ART_KEY) || "{}"); } catch (_) { userPickedArtMap = {}; }
    try { settledCharsMap = JSON.parse(localStorage.getItem(KNOWN_SETTLED_CHAR_KEY) || "{}"); } catch (_) { settledCharsMap = {}; }
    const epicArtInflights = new Map();

    // تسجيل الشخصيات التي اختارها اللاعب يدوياً أو المستقرة بالفعل في v7
    function seedSettledExistingChars() {
      let dirty = false;
      Object.keys(userPickedArtMap).forEach((cid) => {
        if (userPickedArtMap[cid]?.url && !settledCharsMap[cid]) {
          settledCharsMap[cid] = 1;
          dirty = true;
        }
      });
      characterCatalog.forEach((c, cid) => {
        if (!cid || !c) return;
        const rec = epicArtMap[cid];
        if (rec && Array.isArray(rec.gallery) && rec.gallery.length >= 2 && !settledCharsMap[cid]) {
          settledCharsMap[cid] = 1;
          dirty = true;
        }
      });
      if (dirty) persistSettledChars();
    }

    function persistSettledChars() {
      try {
        localStorage.setItem(KNOWN_SETTLED_CHAR_KEY, JSON.stringify(settledCharsMap));
      } catch (_) {}
    }

    function markCharSettled(cid) {
      const idNum = Number(cid);
      if (!idNum) return;
      if (!settledCharsMap[idNum]) {
        settledCharsMap[idNum] = 1;
        persistSettledChars();
      }
    }

    function shouldAutoApplyBestEpic(cid, _isNewArrival = false) {
      const idNum = Number(cid);
      if (!idNum) return false;
      if (userPickedArtMap[idNum]?.url) return false;
      return !settledCharsMap[idNum];
    }

    const FANDOM_WIKI_MAP = [
      [/beginning after the end|tbate/i, "tbate"],
      [/blossoming blade|mount hua/i, "return-of-the-mount-hua-sect"],
      [/one piece/i, "onepiece"],
      [/frieren/i, "frieren"],
      [/dragon ball/i, "dragonball"],
      [/naruto|boruto/i, "naruto"],
      [/bleach/i, "bleach"],
      [/jujutsu/i, "jujutsu-kaisen"],
      [/black clover/i, "blackclover"],
      [/solo leveling|ore dake/i, "solo-leveling"],
      [/omniscient reader/i, "omniscient-readers-viewpoint"],
      [/tower of god/i, "towerofgod"],
      [/northern blade/i, "legend-of-the-northern-blade"],
      [/nano machine/i, "nano-machine"],
      [/eleceed/i, "eleceed"],
      [/lookism/i, "lookism"],
      [/god of high school/i, "godofhighschool"],
      [/noblesse/i, "noblesse"],
      [/slime|tensura/i, "tensura"],
      [/one[- ]?punch/i, "onepunchman"],
      [/chainsaw/i, "chainsaw-man"],
      [/re:zero|rezero/i, "rezero"],
      [/shuumatsu|ragnarok/i, "record-of-ragnarok"],
      [/fairy tail/i, "fairytail"],
      [/fate/i, "typemoon"],
      [/fire force|enen no shobotai/i, "fire-force"],
      [/mushoku/i, "mushokutensei"],
      [/berserk/i, "berserk"],
      [/kingdom/i, "kingdom"],
      [/nanatsu|seven deadly|four knights|mokushiroku/i, "nanatsu-no-taizai"],
      [/blue lock/i, "bluelock"],
      [/sakamoto days/i, "sakamoto-days"],
      [/dandadan/i, "dandadan"],
      [/kagurabachi/i, "kagurabachi"],
      [/overlord/i, "overlordmaruyama"],
      [/eminence in shadow/i, "to-be-a-power-in-the-shadows"],
      [/hunter.*hunter/i, "hunterxhunter"],
      [/fullmetal alchemist/i, "fma"],
      [/shingeki|attack on titan/i, "attackontitan"],
      [/kimetsu|demon slayer/i, "kimetsu-no-yaiba"],
      [/kaiju/i, "kaiju-no-8"],
      [/mob psycho/i, "mob-psycho-100"],
      [/code geass/i, "codegeass"],
      [/hellsing/i, "hellsing"],
      [/vinland/i, "vinlandsaga"],
      [/conan|case closed/i, "detectiveconan"],
      [/vagabond/i, "vagabond"],
      [/no guns life/i, "no-guns-life"],
      [/sss-class/i, "sss-class-suicide-hunter"],
      [/overgeared/i, "overgeared"],
      [/trash of the count|lout of count/i, "lout-of-the-counts-family"],
      [/to be hero/i, "to-be-hero-x"],
      [/my hero|boku no hero/i, "bokunoheroacademia"],
      [/tokyo ghoul/i, "tokyoghoul"],
      [/death note/i, "deathnote"],
      [/jojo/i, "jojo"],
      [/gintama/i, "gintama"],
      [/sword art online/i, "swordartonline"],
      [/steins/i, "steins-gate"],
      [/dr\.?\s*stone/i, "dr-stone"],
      [/yu-?gi-?oh/i, "yugioh"],
      [/baki|grappler baki/i, "baki"],
      [/gurren lagann/i, "gurrenlagann"],
      [/evangelion/i, "evangelion"],
      [/monster\b/i, "monster"],
      [/ragna crimson/i, "ragna-crimson"],
      [/edens zero/i, "edenszero"],
      [/estate developer/i, "the-greatest-estate-developer"],
      [/pick me up/i, "pick-me-up-infinite-gacha"],
      [/ippo|hajime no ippo/i, "ippo"],
      [/irregular at magic|mahouka/i, "mahouka-koukou-no-rettousei"]
    ];

    const CHAR_ALIAS_SEARCH_MAP = {
      "cheong myeong": ["Chung Myung", "Cheong-Myeong"],
      "chung myung": ["Chung Myung", "Cheong-Myeong"],
      "dragon": ["Monkey D. Dragon", "Dragon"],
      "arthur leywin": ["Arthur Leywin", "King Grey"],
      "dokja kim": ["Kim Dokja", "Dokja Kim"],
      "junghyeok yu": ["Yoo Joonghyuk", "Junghyeok Yu"],
      "mu won jin": ["Jin Mu-Won", "Mu-Won Jin"],
      "yeo woon cheon": ["Cheon Yeo-Woon", "Yeo-Woon Cheon"],
      "im": ["Imu", "Saint Imu"],
      "zeno": ["Zeno", "Zen-Oh"],
      "beerus": ["Beerus", "Bills"],
      "whis": ["Whis"],
      "sung jin woo": ["Sung Jinwoo", "Sung Jin-Woo"],
      "jin u seong": ["Sung Jinwoo", "Sung Jin-Woo"],
      "monkey d luffy": ["Monkey D. Luffy", "Luffy"],
      "son goku": ["Goku", "Son Goku"],
      "gokuu son": ["Goku", "Son Goku", "Goku Son"],
      "goku son": ["Goku", "Son Goku"],
      "naruto uzumaki": ["Naruto Uzumaki", "Naruto"],
      "ichigo kurosaki": ["Ichigo Kurosaki", "Ichigo"],
      "satoru gojo": ["Satoru Gojo", "Gojo Satoru"],
      "ryomen sukuna": ["Sukuna", "Ryomen Sukuna"],
      "tanjirou kamado": ["Tanjiro Kamado", "Tanjiro"],
      "katsuki bakugou": ["Katsuki Bakugo", "Bakugo"],
      "shouto todoroki": ["Shoto Todoroki", "Todoroki"],
      "kallavan": ["Kallavan"]
    };

    const ANIME_STOPWORDS = new Set([
      "the", "of", "and", "in", "to", "a", "an", "for", "with", "on", "at", "by", "from", "into",
      "no", "wa", "ga", "ni", "wo", "ka", "shi", "part", "season", "movie", "ova", "special",
      "tv", "final", "arc", "edition", "new", "super", "shippuden", "shippuuden", "brotherhood",
      "z", "gt", "kai", "daima", "x", "ii", "iii", "iv", "v", "2nd", "3rd", "4th", "next", "generations"
    ]);

    const STORY_STOPWORDS = new Set([
      "about", "above", "after", "again", "against", "almost", "alone", "along", "already", "also",
      "although", "always", "among", "another", "anyone", "anything", "appear", "appears", "around",
      "because", "become", "becomes", "became", "before", "behind", "being", "below", "between",
      "both", "called", "cannot", "character", "could", "despite", "different", "does", "down",
      "during", "each", "early", "either", "enough", "even", "ever", "every", "everyone", "first",
      "from", "further", "generally", "great", "have", "having", "height", "here", "herself", "himself",
      "however", "into", "itself", "just", "known", "later", "least", "less", "like", "likes", "little",
      "live", "lives", "long", "made", "main", "make", "makes", "many", "more", "most", "much", "must",
      "name", "named", "never", "next", "none", "nothing", "often", "once", "only", "order", "other",
      "others", "over", "particular", "people", "person", "quite", "rather", "really", "same", "seems",
      "seen", "several", "should", "shown", "shows", "similar", "since", "some", "someone", "something",
      "sometimes", "soon", "still", "story", "such", "than", "that", "their", "them", "then", "there",
      "these", "they", "thing", "things", "this", "those", "though", "three", "through", "thus", "time",
      "times", "together", "under", "until", "upon", "usually", "very", "want", "wants", "well", "were",
      "what", "when", "where", "whether", "which", "while", "whose", "will", "with", "within", "without",
      "work", "works", "would", "years", "young", "anime", "manga", "manhwa", "series", "protagonist",
      "antagonist", "supporting", "strong", "powerful", "power", "world", "fight", "battle", "human"
    ]);

    const FRANCHISE_EQUIV_GROUPS = [
      [/dragon ball/i],
      [/one piece/i],
      [/naruto|boruto/i],
      [/bleach/i],
      [/jujutsu kaisen/i],
      [/solo leveling|ore dake level up/i],
      [/beginning after the end|tbate/i],
      [/blossoming blade|mount hua/i],
      [/slime|tensura/i],
      [/attack on titan|shingeki no kyojin/i],
      [/demon slayer|kimetsu no yaiba/i],
      [/fullmetal alchemist/i],
      [/hunter x hunter|hunter×hunter/i],
      [/seven deadly sins|nanatsu no taizai|mokushiroku/i],
      [/my hero academia|boku no hero/i],
      [/one punch man|one-punch man/i],
      [/detective conan|case closed/i],
      [/re:zero|rezero/i],
      [/fate\//i],
      [/jojo/i],
      [/evangelion/i],
      [/eminence in shadow|kage no jitsuryokusha/i],
      [/tower of god/i]
    ];

    function normRomaji(s) {
      return normV10(s || "")
        .replace(/uu/g, "u")
        .replace(/ou/g, "o")
        .replace(/oo/g, "o");
    }

    function getFandomWikiSubdomain(animeTitle) {
      const a = String(animeTitle || "").trim();
      if (!a) return "";
      for (let i = 0; i < FANDOM_WIKI_MAP.length; i++) {
        if (FANDOM_WIKI_MAP[i][0].test(a)) return FANDOM_WIKI_MAP[i][1];
      }
      return "";
    }

    function buildSearchVariants(charObj) {
      const cleanName = String(charObj?.name || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
      const norm = normV10(cleanName);
      const normAlt = normRomaji(cleanName);
      const out = [];
      const push = (v) => {
        const s = String(v || "").replace(/\s+/g, " ").trim();
        if (s && s.length >= 2 && !out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s);
      };
      if (CHAR_ALIAS_SEARCH_MAP[norm]) CHAR_ALIAS_SEARCH_MAP[norm].forEach(push);
      if (CHAR_ALIAS_SEARCH_MAP[normAlt]) CHAR_ALIAS_SEARCH_MAP[normAlt].forEach(push);
      push(cleanName);
      const collapsed = cleanName.replace(/uu/gi, "u").replace(/ou/gi, "o");
      if (collapsed.toLowerCase() !== cleanName.toLowerCase()) push(collapsed);
      if (Array.isArray(charObj?.altNames)) {
        charObj.altNames.slice(0, 3).forEach((al) => {
          if (/[a-zA-Z]/.test(al)) push(al);
        });
      }
      const words = cleanName.split(" ");
      if (words.length === 2) push(`${words[1]} ${words[0]}`);
      return out.slice(0, 5);
    }

    function getCoreSeriesTokens(seriesStr) {
      const n = normV10(seriesStr || "");
      if (!n) return [];
      const rawWords = n.split(" ").filter((w) => w.length >= 2 && !ANIME_STOPWORDS.has(w));
      return rawWords.length ? rawWords : n.split(" ").filter((w) => w.length >= 2);
    }

    function doesSeriesMatch(candTitlesList, targetAnime) {
      const targetStr = String(targetAnime || "").trim();
      if (!targetStr || /^anime legend$/i.test(targetStr)) return false;
      const list = (Array.isArray(candTitlesList) ? candTitlesList : [candTitlesList]).filter(Boolean);
      if (!list.length) return false;

      for (let g = 0; g < FRANCHISE_EQUIV_GROUPS.length; g++) {
        const group = FRANCHISE_EQUIV_GROUPS[g];
        if (group.some((rx) => rx.test(targetStr))) {
          return list.some((ct) => group.some((rx) => rx.test(String(ct))));
        }
      }

      const targetNorm = normV10(targetStr);
      const core = getCoreSeriesTokens(targetStr);
      if (!core.length) return false;

      return list.some((ct) => {
        const cn = normV10(ct);
        if (!cn) return false;
        if (cn === targetNorm || cn.includes(targetNorm) || targetNorm.includes(cn)) return true;
        const hits = core.filter((w) => cn.includes(w)).length;
        const needed = core.length === 1 ? 1 : Math.max(2, Math.ceil(core.length * 0.65));
        return hits >= needed;
      });
    }

    function extractStoryKeywords(text, excludeNameWords = []) {
      const ex = new Set(excludeNameWords.map((w) => normV10(w)));
      const words = normV10(text || "").split(" ");
      const out = new Set();
      words.forEach((w) => {
        if (w.length >= 4 && !STORY_STOPWORDS.has(w) && !ex.has(w) && !/^\d+$/.test(w)) {
          out.add(w);
        }
      });
      return out;
    }

    function doesCandidateNameMatch(cand, charObj) {
      const variants = buildSearchVariants(charObj);
      const targetNative = String(charObj?.nativeName || "").trim();
      const candNames = [
        cand?.name,
        cand?.canonicalName,
        ...(Array.isArray(cand?.altNames) ? cand.altNames : []),
        ...(Array.isArray(cand?.nicknames) ? cand.nicknames : [])
      ].filter(Boolean);
      const candNative = String(cand?.nativeName || "").trim();

      if (targetNative && candNative && targetNative === candNative) return { matched: true, exact: true };

      for (let i = 0; i < candNames.length; i++) {
        const cnRaw = String(candNames[i]).replace(/\s*\(.*?\)\s*/g, " ");
        const cn = normV10(cnRaw);
        const cnR = normRomaji(cnRaw);
        if (!cn) continue;
        for (let j = 0; j < variants.length; j++) {
          const vn = normV10(variants[j]);
          const vnR = normRomaji(variants[j]);
          if (!vn) continue;
          if (cn === vn || cnR === vnR) return { matched: true, exact: true };
          const vWords = vnR.split(" ").filter(Boolean);
          const cWords = cnR.split(" ").filter(Boolean);
          if (vWords.length === 2 && cWords.length === 2 && vWords[0] === cWords[1] && vWords[1] === cWords[0]) {
            return { matched: true, exact: true };
          }
          if (vWords.length >= 2 && vWords.every((w) => cWords.includes(w))) {
            return { matched: true, exact: false };
          }
          if (cWords.length === 1 && vWords.includes(cWords[0]) && cWords[0].length >= 4 && cand?.sameWikiExact !== false) {
            return { matched: true, exact: false };
          }
        }
      }
      return { matched: false, exact: false };
    }

    function verifyCandidateIdentity(cand, charObj) {
      if (!cand || !charObj) return { verified: false, score: -1000, storyHits: 0, animeMatched: false };
      const nameRes = doesCandidateNameMatch(cand, charObj);
      if (!nameRes.matched) return { verified: false, score: -1000, storyHits: 0, animeMatched: false };

      const targetAnime = String(charObj.anime || "");
      const candMediaList = [
        ...(Array.isArray(cand.mediaTitles) ? cand.mediaTitles : []),
        ...(cand.anime ? [cand.anime] : [])
      ].filter(Boolean);
      const animeMatched = candMediaList.length ? doesSeriesMatch(candMediaList, targetAnime) : false;

      const nameWords = normV10(charObj.name || "").split(" ").filter(Boolean);
      const targetBio = String(charObj.bioEn || "");
      const candBio = String(cand.bio || cand.about || cand.description || cand.extract || "");
      const targetKw = extractStoryKeywords(targetBio, nameWords);
      const candKw = extractStoryKeywords(candBio, nameWords);

      let storyHits = 0;
      if (targetKw.size > 0 && candKw.size > 0) {
        targetKw.forEach((kw) => {
          if (candKw.has(kw)) storyHits++;
        });
      }

      // التحقق الصارم بالأنمي + القصة الحقيقية للشخصية
      if (candMediaList.length > 0 && !animeMatched && storyHits < 3) {
        return { verified: false, score: -500, storyHits, animeMatched: false };
      }
      if (candMediaList.length === 0 && storyHits < 2) {
        return { verified: false, score: -300, storyHits, animeMatched: false };
      }
      if (targetKw.size >= 10 && candKw.size >= 10 && storyHits === 0 && !cand.sameWikiExact) {
        return { verified: false, score: -260, storyHits, animeMatched };
      }
      const shortName = normV10(charObj.name || "").length <= 5;
      if (shortName && targetKw.size >= 6 && candKw.size >= 6 && storyHits === 0 && !cand.nativeMatch && !nameRes.exact) {
        return { verified: false, score: -250, storyHits, animeMatched };
      }

      let score = nameRes.exact ? 35 : 22;
      if (animeMatched) score += 45;
      score += Math.min(54, storyHits * 12);

      const verified = animeMatched ? score >= 58 : (storyHits >= 2 && score >= 50);
      return { verified, score, storyHits, animeMatched };
    }

    const EPIC_FORM_REGEX = /gear[_ -]?5|gear[_ -]?five|gear[_ -]?4|gear[_ -]?fourth|snakeman|boundman|bounceman|ultra[_ -]?instinct|migatte|autonomous|ultra[_ -]?ego|super[_ -]?saiyan|ssj|ssjg|ssjb|ssbe|beast|baryon|six[_ -]?paths|sage[_ -]?mode|kurama|susanoo|bankai|horn[_ -]?of[_ -]?salvation|vastolorde|mugetsu|domain[_ -]?expansion|hollow[_ -]?purple|six[_ -]?eyes|infinity|shadow[_ -]?monarch|ashborn|arise|devil[_ -]?union|black[_ -]?asta|awakened|final[_ -]?form|true[_ -]?form|realmheart|asura|timeskip|post[_ -]?timeskip|adult|overlord|key[_ -]?visual|visual|full[_ -]?body|fullbody|infobox|portrait|poster|season[_ -]?\d|anime|aura|hd|dbl\d+|card_\d+_artwork/i;
    const BORING_BAD_REGEX = /chibi|sd[_ -]|mini[_ -]|pixel|sprite|silhouette|sketch|lineart|monochrome|grayscale|greyscale|bw[_ -]|black[_ -]?and[_ -]?white|\(manga\)|manga[_ -]?panel|manga[_ -]?cover|chapter[_ -]?\d|volume[_ -]?\d|chapter|childhood|1[_ -]?year|4[_ -]?years|young|kid[_ -]?goku|\(kid\)|boyhood|infant|incubator|toy|figure|figurine|banpresto|nendoroid|figma|pop[_ -]?up|funko|pop!|pop[_ -]?(?:vinyl|figure|animation|rocks|rides|moment|deluxe|super|metallic|chase)|vinyl[_ -]?figure|s\.?h\.?f(?:iguarts)?|figuarts|variable[_ -]?action|\bvah\b|portrait[_ -]?of[_ -]?pirates|p\.o\.p|megahouse|tamashii|bandai|ichiban|kuji|grandista|king[_ -]?of[_ -]?artist|\bwcf\b|world[_ -]?collectable|dxf|pvc|acrylic|keychain|standee|resin|gk[_ -]?statue|action[_ -]?figure|model[_ -]?kit|scale[_ -]?figure|prize[_ -]?figure|q[_ -]?posket|look[_ -]?up|vibration[_ -]?stars|battle[_ -]?record|extra[_ -]?battle|arts[_ -]?zero|figuarts[_ -]?zero|packaging|box[_ -]?art|blister|booster|deck|card[_ -]?game|tcg|unboxing|diorama|plastic|collectible|bobblehead|mug|t-?shirt|hoodie|poster[_ -]?pack|sticker|pin[_ -]?badge|bounty[_ -]?poster|op\d+-\d+|st\d+-\d+|prb\d+|collection|merch|plush|cosplay|statue|icon|flag|badge|logo|symbol|map|concept[_ -]?art|rough|meme|collage|chart|tier|comic|4koma|parody|reaction|wanted[_ -]?poster|quote|quotes|caption|wallpaper[_ -]?text|speech|dialogue|dialog|chat|tweet|tumblr|pinterest|fanmade|fan[_ -]?art|my[_ -]?love|grows|stronger|lyrics|subbed|subtitle|sp[_ -]?phrase|thumb[_ -]?apng|promo|trailer|opening|ending/i;

    function canonicalImgKey(url) {
      const clean = upgradeImageUrl(url);
      if (!clean) return "";
      if (/static\.wikia\.nocookie\.net/i.test(clean)) {
        return clean.replace(/\/revision\/latest.*$/i, "").split("?")[0].toLowerCase();
      }
      return clean.split("?")[0].split("#")[0].toLowerCase();
    }

    function dedupeImageUrls(urls) {
      const out = [];
      const seenKeys = new Set();
      (Array.isArray(urls) ? urls : []).forEach((u) => {
        const clean = upgradeImageUrl(u);
        if (!clean || !/^https?:/i.test(clean)) return;
        const key = canonicalImgKey(clean);
        if (!key || seenKeys.has(key)) return;
        seenKeys.add(key);
        out.push(clean);
      });
      return out;
    }

    function isKidVariantName(charObj) {
      const n = String(charObj?.name || "");
      return /\b(kid|child|young|boy|goten|pan|baby|chibi|gt|youth)\b/i.test(n);
    }

    function isKidArtUrl(urlOrTitle) {
      const s = String(urlOrTitle || "");
      return /(?:^|[^a-z])(kid[_ -]?goku|\(kid\)|youth|kid|child|childhood|young|chibi|boyhood|infant|baby|dragon[_ -]?ball[_ -]?gt|_gt)(?:[^a-z]|$)/i.test(s);
    }

    function isDragonBallChar(charObj) {
      if (!charObj) return false;
      if (/dragon ball/i.test(String(charObj.anime || ""))) return true;
      const n = normRomaji(charObj.name || "");
      return /^(goku|son goku|goku son|vegeta|gohan|son gohan|gohan son|broly|gogeta|vegito|vegetto|trunks|frieza|freeza|beerus|whis|piccolo|jiren|cell|majin buu|buu|hit|zamasu|goku black|bardock|cooler|janemba|krillin|kuririn|android 17|android 18|zeno|gotenks|kefla|toppo)$/.test(n);
    }

    function doesStrictFilenameMatchChar(titleOrUrl, variants, allowSingleWord = false) {
      const raw = decodeURIComponent(String(titleOrUrl || "")).replace(/^File:/i, "").replace(/\.[a-z0-9]{2,5}$/i, "");
      const nt = normRomaji(raw);
      const ntNoSpace = nt.replace(/\s+/g, "");
      if (!nt) return false;
      if (/\bvs\b|_vs_|_and_|&|\+/i.test(raw)) return false;

      const ntTokens = nt.split(" ").filter(Boolean);
      const list = Array.isArray(variants) ? variants : [variants];
      for (let i = 0; i < list.length; i++) {
        const vNorm = normRomaji(list[i] || "");
        if (!vNorm) continue;
        const vNoSpace = vNorm.replace(/\s+/g, "");
        if (vNoSpace.length >= 5 && ntNoSpace.includes(vNoSpace)) return true;

        const vWords = vNorm.split(" ").filter((w) => w.length >= 3);
        if (vWords.length >= 2) {
          const hits = vWords.filter((w) => ntTokens.includes(w) || (w.length >= 5 && nt.includes(w))).length;
          if (hits >= 2) return true;
        } else if (vWords.length === 1) {
          const w = vWords[0];
          const exactWordHit = ntTokens.includes(w);
          const longSubHit = w.length >= 5 && nt.includes(w);
          if ((allowSingleWord && (exactWordHit || longSubHit)) || (!allowSingleWord && exactWordHit && w.length >= 4)) {
            return true;
          }
        }
      }
      return false;
    }

    function scoreEpicUrlHeuristics(url, galleryIdx = 0, curUrl = "", charObj = null) {
      const u = String(url || "");
      const low = u.toLowerCase();
      let delta = 0;
      if (/dragon-ball-legends|dbz-dokkanbattle|dbl\d+-[a-z0-9]+|card_\d+_artwork/i.test(low)) delta += 44;
      else if (/safebooru\.donmai\.us|cdn\.donmai\.us|danbooru\.donmai\.us/i.test(low)) delta += 36;
      else if (/static\.wikia\.nocookie\.net/i.test(low)) delta += 30;
      else if (/upload\.wikimedia\.org/i.test(low)) delta += 16;
      else if (/myanimelist\.net|cdn\.myanimelist\.net/i.test(low)) delta += 15;
      else if (/media\.kitsu\.app|kitsu\.io/i.test(low)) delta += 12;
      else if (/anilist\.co/i.test(low)) delta += 4;

      if (EPIC_FORM_REGEX.test(low)) delta += 44;
      if (/gear[_ -]?5|gear[_ -]?five|nika|ultra[_ -]?instinct|migatte|ultra[_ -]?ego|super[_ -]?saiyan[_ -]?blue|super[_ -]?saiyan[_ -]?god|super[_ -]?saiyan[_ -]?4|ssj4|ssjb|ssjg|beast|baryon|mugetsu|domain[_ -]?expansion|shadow[_ -]?monarch|realmheart|final[_ -]?form|true[_ -]?form|dbl\d+.*u\.png|card_\d+_artwork/i.test(low)) {
        delta += 22;
      }
      if (charObj) {
        const cLow = normRomaji(charObj.name || "");
        if (/luffy/.test(cLow) && /gear|snakeman|boundman|nika|joyboy/.test(low)) delta += 28;
        if (/goku/.test(cLow) && /ultra|instinct|migatte|ssj|saiyan|god|blue|aura|dbl|card_\d+/.test(low)) delta += 32;
        if (/vegeta/.test(cLow) && /ego|blue|evolution|majin|ssj|saiyan|dbl|card_\d+/.test(low)) delta += 32;
        if (/gohan|broly|gogeta|vegito/.test(cLow) && /beast|ultimate|legendary|blue|ssj4|saiyan|dbl|card_\d+/.test(low)) delta += 32;
        if (/naruto/.test(cLow) && /baryon|six_paths|kurama|sage|hokage/.test(low)) delta += 28;
        if (/ichigo/.test(cLow) && /bankai|hollow|mugetsu|horn|tensa/.test(low)) delta += 28;
        if (/gojo/.test(cLow) && /domain|infinity|purple|hollow|six_eyes/.test(low)) delta += 28;
        if (/jinwoo|jin woo|jin u/.test(cLow) && /monarch|shadow|ashborn|arise/.test(low)) delta += 28;
        if (/arthur/.test(cLow) && /realmheart|asura|king|ether/.test(low)) delta += 26;
        if (!isKidVariantName(charObj) && isKidArtUrl(low)) delta -= 165;
      }
      if (BORING_BAD_REGEX.test(low)) delta -= 140;
      if (upgradeImageUrl(u) !== upgradeImageUrl(curUrl) && galleryIdx >= 0) {
        delta += 10 + Math.min(6, galleryIdx);
      }
      return delta;
    }

    // الحفاظ الدائم على الصورة الأصلية في النهاية + ترتيب كل الصور الأسطورية المكتشفة دون تقليصها إلى 5 فقط
    function selectTopEpicGallery(scoredItems, origImg = "", limit = MAX_EPIC_GALLERY) {
      const cleanOrig = upgradeImageUrl(origImg || "");
      const origKey = canonicalImgKey(cleanOrig);
      const sortedEpic = (Array.isArray(scoredItems) ? scoredItems : [])
        .filter((s) => s && s.url && s.score >= 12)
        .filter((s) => !origKey || canonicalImgKey(s.url) !== origKey)
        .sort((a, b) => b.score - a.score);

      const epicLimit = cleanOrig ? Math.max(1, limit - 1) : limit;
      const pickedEpics = dedupeImageUrls(sortedEpic.map((s) => s.url)).slice(0, epicLimit);

      if (cleanOrig && !pickedEpics.some((u) => canonicalImgKey(u) === origKey)) {
        pickedEpics.push(cleanOrig);
      }
      return pickedEpics.slice(0, limit);
    }

    function buildSafebooruQuery(charTag, mode = "favcount") {
      const cleanTag = String(charTag || "").trim().replace(/\s+/g, "_");
      if (!cleanTag) return "";
      // Safebooru/Danbooru بدون حساب يسمح بوسمين فقط كحد أقصى في البحث
      return mode === "solo" ? `${cleanTag} solo` : `${cleanTag} order:favcount`;
    }

    function filterSafebooruPost(p, charObj) {
      if (!p || p.is_deleted || p.rating !== "g") return false;
      if (Number(p.tag_count_character || 1) > 1) return false;
      const targetAnime = String(charObj?.anime || "").trim();
      if (!targetAnime || /^anime legend$/i.test(targetAnime)) return false;

      const copyList = String(p.tag_string_copyright || "").split(/\s+/).filter(Boolean).map((x) => x.replace(/_/g, " "));
      if (!doesSeriesMatch(copyList, targetAnime)) return false;

      const charTags = String(p.tag_string_character || "").split(/\s+/).filter(Boolean).map((x) => x.replace(/_\(.*\)$/g, "").replace(/_/g, " "));
      if (charTags.length && !charTags.some((ct) => doesCandidateNameMatch({ name: ct, sameWikiExact: true }, charObj).matched)) return false;

      const fullCharTags = String(p.tag_string_character || "");
      const genTags = String(p.tag_string_general || "");
      const combinedTags = `${fullCharTags} ${genTags}`;
      if (/(?:^|\s)(monochrome|greyscale|grayscale|sketch|chibi|comic|4koma|traditional_media|2boys|2girls|multiple_boys|multiple_girls|pixel_art|animated|video|meme|parody|text_focus|english_text|japanese_text|speech_bubble|word_balloon|cosplay)(?:\s|$)/i.test(combinedTags)) {
        return false;
      }
      if (!isKidVariantName(charObj) && /(?:^|\s)(kid_goku|son_goku_\(kid\)|child|kid|young|loli|shota|dragon_ball_\(1986\)|dragon_ball_gt)(?:\s|$)/i.test(combinedTags)) {
        return false;
      }
      const w = Number(p.image_width || 0);
      const h = Number(p.image_height || 0);
      const ratio = w / Math.max(1, h);
      if (w < 380 || h < 450 || ratio < 0.40 || ratio > 1.10) return false;
      const imgU = upgradeImageUrl(p.large_file_url || p.file_url || "");
      return Boolean(imgU && /\.(jpg|jpeg|png|webp)$/i.test(imgU) && !BORING_BAD_REGEX.test(imgU));
    }

    if (typeof globalThis !== "undefined") {
      globalThis.__monarchScoreEpicUrl = scoreEpicUrlHeuristics;
      globalThis.__monarchBuildSearchVariants = buildSearchVariants;
      globalThis.__monarchVerifyCandidateIdentity = verifyCandidateIdentity;
      globalThis.__monarchSelectTopEpicGallery = selectTopEpicGallery;
      globalThis.__monarchDedupeImageUrls = dedupeImageUrls;
      globalThis.__monarchShouldAutoApplyEpic = shouldAutoApplyBestEpic;
      globalThis.__monarchScoreCandidatePortrait = scoreCandidatePortrait;
      globalThis.__monarchStrictFileMatch = doesStrictFilenameMatchChar;
      globalThis.__monarchIsKidArt = isKidArtUrl;
      globalThis.__monarchBuildSafebooruQuery = buildSafebooruQuery;
      globalThis.__monarchFilterSafebooruPost = filterSafebooruPost;
      globalThis.__monarchBoringBadRegex = BORING_BAD_REGEX;
      globalThis.__monarchAnalyzePortraitPixels = analyzePortraitPixels;
      globalThis.__monarchFetchWithTimeout = fetchWithTimeout;
      globalThis.__monarchIsOnlineRequiredPack = isOnlineRequiredPack;
      globalThis.__monarchIsRealOnline = isRealOnline;
      globalThis.__monarchSetRtDbConnectedForTest = (val) => { isRtDbConnected = Boolean(val); rtDbConnectionInitialized = true; };
      globalThis.__monarchOpenMythicPack = openMythicPack;
      globalThis.__monarchExecuteRegularPackPurchase = executeRegularPackPurchase;
      globalThis.__monarchResolvePlayerSpCards = resolvePlayerSpCards;
      globalThis.__monarchGetCleanOwnersForChar = (cid, maxCopies) => getCleanOwnersForChar(cid, maxCopies);
      globalThis.__monarchGetAlbumCharactersForSeries = getAlbumCharactersForSeries;
      globalThis.__monarchBuildAnimeAlbumsList = buildAnimeAlbumsList;
      globalThis.__monarchFetchFullAlbumSeriesFromServer = fetchFullAlbumSeriesFromServer;
      globalThis.__monarchSetServerMarketCardsForTest = (arr) => { testServerMarketCardsOverride = Array.isArray(arr) ? arr : null; };
      globalThis.__monarchWarmOfflineImageCache = warmOfflineImageCache;
    }

    function persistEpicArtCache() {
      try {
        const keys = Object.keys(epicArtMap);
        if (keys.length > 900) {
          keys.sort((a, b) => (epicArtMap[a]?.at || 0) - (epicArtMap[b]?.at || 0))
            .slice(0, keys.length - 900)
            .forEach((k) => { delete epicArtMap[k]; });
        }
        localStorage.setItem(EPIC_ART_CACHE_KEY, JSON.stringify(epicArtMap));
      } catch (_) {}
    }

    function persistUserPickedArt() {
      try {
        localStorage.setItem(USER_PICKED_ART_KEY, JSON.stringify(userPickedArtMap));
      } catch (_) {}
    }

    function probePortraitNoCors(url, galleryIdx = 0, curUrl = "", charObj = null) {
      return new Promise((resolve) => {
        if (!url) return resolve(null);
        let done = false;
        const timer = setTimeout(() => { if (!done) { done = true; resolve(null); } }, 2200);
        const im = new Image();
        im.referrerPolicy = "no-referrer";
        im.decoding = "async";
        im.onload = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          const nw = im.naturalWidth || 0;
          const nh = im.naturalHeight || 0;
          if (nw < 200 || nh < 240) return resolve({ url, score: -90 });
          const ratio = nw / Math.max(1, nh);
          if (ratio < 0.36 || ratio > 1.12) return resolve({ url, score: -85 });

          let score = Math.min(34, (nw * nh) / 18000);
          if (ratio >= 0.42 && ratio <= 0.88) score += 38;
          else if (ratio <= 1.05) score += 18;
          score += scoreEpicUrlHeuristics(url, galleryIdx, curUrl, charObj);
          resolve({ url, score });
        };
        im.onerror = () => {
          if (!done) { done = true; clearTimeout(timer); resolve(null); }
        };
        im.src = url;
      });
    }

    // تحليل البكسل لاكتشاف الأبيض والأسود، الشفافية الآمنة (DBL/Dokkan)، والخلفيات السادة المصمتة (صفراء/بيضاء/رمادية/مُجسمات)
    function analyzePortraitPixels(px, cw, ch) {
      let transparentPx = 0;
      let whitePx = 0;
      let darkPx = 0;
      let grayPx = 0;
      let vividPx = 0;
      let satSum = 0;
      const rowBright = new Array(ch).fill(0);
      const rowOpaque = new Array(ch).fill(0);
      const colBright = new Array(cw).fill(0);
      const colOpaque = new Array(cw).fill(0);
      const borderSamples = [];
      const tot = cw * ch;

      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const idx = (y * cw + x) * 4;
          const aC = px[idx + 3];
          if (aC < 40) {
            transparentPx++;
            continue;
          }
          const rC = px[idx], gC = px[idx + 1], bC = px[idx + 2];
          const mx = Math.max(rC, gC, bC);
          const mn = Math.min(rC, gC, bC);
          const lum = 0.299 * rC + 0.587 * gC + 0.114 * bC;
          const sat = mx > 0 ? (mx - mn) / mx : 0;
          rowOpaque[y]++;
          colOpaque[x]++;
          if (lum > 234 && (mx - mn) < 24) {
            whitePx++;
            rowBright[y]++;
            colBright[x]++;
          }
          if (lum < 52) darkPx++;
          if (mx - mn < 14) grayPx++;
          if (sat >= 0.35 && mx > 60) vividPx++;
          satSum += sat;

          if (y < 3 || y >= ch - 3 || x < 3 || x >= cw - 3) {
            borderSamples.push([rC, gC, bC]);
          }
        }
      }

      const opaqueTot = tot - transparentPx;
      if (opaqueTot < 120) return { rejected: true, reason: "empty", scoreDelta: -180 };

      const whiteFrac = whitePx / opaqueTot;
      const darkFrac = darkPx / opaqueTot;
      const grayFrac = grayPx / opaqueTot;
      const vividFrac = vividPx / opaqueTot;
      const avgSat = satSum / opaqueTot;
      const transpFrac = transparentPx / tot;

      let hGutterBands = 0, inHGutter = false;
      for (let y = 4; y < ch - 4; y++) {
        const isGutter = rowOpaque[y] >= cw * 0.45 && (rowBright[y] / rowOpaque[y]) >= 0.88;
        if (isGutter && !inHGutter) { hGutterBands++; inHGutter = true; }
        else if (!isGutter) inHGutter = false;
      }
      let vGutterBands = 0, inVGutter = false;
      for (let x = 4; x < cw - 4; x++) {
        const isGutter = colOpaque[x] >= ch * 0.45 && (colBright[x] / colOpaque[x]) >= 0.88;
        if (isGutter && !inVGutter) { vGutterBands++; inVGutter = true; }
        else if (!isGutter) inVGutter = false;
      }

      // فحص تجانس ألوان الحواف الأربع: يرفض الخلفيات المصمتة (أبيض/أصفر/رمادي) وصور علب Funko POP والمجسمات
      let solidBorderFrac = 0;
      if (transpFrac < 0.12 && borderSamples.length >= 24) {
        const buckets = new Map();
        borderSamples.forEach(([r, g, b]) => {
          const bk = `${r >> 5}_${g >> 5}_${b >> 5}`;
          const prev = buckets.get(bk) || { count: 0, r: 0, g: 0, b: 0 };
          prev.count++; prev.r += r; prev.g += g; prev.b += b;
          buckets.set(bk, prev);
        });
        let topBucket = null;
        buckets.forEach((v) => { if (!topBucket || v.count > topBucket.count) topBucket = v; });
        if (topBucket) {
          const dr = topBucket.r / topBucket.count;
          const dg = topBucket.g / topBucket.count;
          const db = topBucket.b / topBucket.count;
          let matched = 0;
          borderSamples.forEach(([r, g, b]) => {
            if (Math.abs(r - dr) + Math.abs(g - dg) + Math.abs(b - db) <= 44) matched++;
          });
          solidBorderFrac = matched / borderSamples.length;
        }
      }

      if (avgSat < 0.13 || grayFrac > 0.76) {
        return { rejected: true, reason: "monochrome", scoreDelta: -220, avgSat, grayFrac };
      }
      if ((transpFrac < 0.12 && whiteFrac > 0.28) || hGutterBands >= 2 || vGutterBands >= 2) {
        return { rejected: true, reason: "white_or_manga", scoreDelta: -200, whiteFrac };
      }
      if (transpFrac < 0.12 && solidBorderFrac >= 0.62) {
        return { rejected: true, reason: "solid_cutout", scoreDelta: -195, solidBorderFrac };
      }

      let scoreDelta = 0;
      if (transpFrac < 0.12 && whiteFrac > 0.20) scoreDelta -= Math.round((whiteFrac - 0.20) * 110);
      if (avgSat >= 0.25) scoreDelta += 18;
      if (vividFrac >= 0.22) scoreDelta += 16;
      if (darkFrac >= 0.14 && avgSat >= 0.22) scoreDelta += 14;
      if (transpFrac >= 0.15 && vividFrac >= 0.20) scoreDelta += 14;
      return { rejected: false, reason: "ok", scoreDelta, avgSat, whiteFrac, solidBorderFrac, vividFrac, transpFrac };
    }

    async function scoreCandidatePortrait(url, galleryIdx = 0, curUrl = "", charObj = null) {
      const base = await probePortraitNoCors(url, galleryIdx, curUrl, charObj);
      if (!base || base.score < -15) return base;
      // فحص سريع عبر مصغّرة wsrv.nl (96px ~2KB بدلاً من تنزيل صورة 2MB كاملة)
      if (/anilist\.co|kitsu\.io|kitsu\.app|myanimelist\.net|static\.wikia\.nocookie\.net|wikimedia\.org|donmai\.us/i.test(url)) {
        const fetchBlobFast = async (targetU, timeoutMs = 1900) => {
          try {
            const r = await fetchWithTimeout(targetU, { mode: "cors", referrerPolicy: "no-referrer" }, timeoutMs);
            return r.ok ? await r.blob() : null;
          } catch (_) {
            return null;
          }
        };
        try {
          let blob = !/wsrv\.nl/i.test(url)
            ? await fetchBlobFast(`https://wsrv.nl/?url=${encodeURIComponent(url)}&w=96&output=webp`, 1900)
            : await fetchBlobFast(url, 1800);
          if (!blob) {
            blob = await fetchBlobFast(url, 1700);
          }
          if (blob && blob.size > 400) {
            const objU = URL.createObjectURL(blob);
            await new Promise((res) => {
              const cim = new Image();
              cim.onload = () => {
                try {
                  const cw = 40, ch = 54;
                  const cvs = document.createElement("canvas");
                  cvs.width = cw;
                  cvs.height = ch;
                  const ctx = cvs.getContext("2d", { willReadFrequently: true });
                  ctx.drawImage(cim, 0, 0, cw, ch);
                  const px = ctx.getImageData(0, 0, cw, ch).data;
                  const stats = analyzePortraitPixels(px, cw, ch);
                  if (stats.rejected) base.score = stats.scoreDelta;
                  else base.score += stats.scoreDelta;
                } catch (_) {}
                URL.revokeObjectURL(objU);
                res();
              };
              cim.onerror = () => { URL.revokeObjectURL(objU); res(); };
              cim.src = objU;
            });
          }
        } catch (_) {}
      }
      return base;
    }

    async function fetchCanonicalAniListBatch(ids) {
      if (!Array.isArray(ids) || !ids.length || !navigator.onLine) return new Map();
      const out = new Map();
      for (let i = 0; i < ids.length; i += 45) {
        const chunk = ids.slice(i, i + 45);
        try {
          const res = await fetchWithTimeout("https://graphql.anilist.co", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              query: `query ($ids: [Int]) { Page(perPage: 50) { characters(id_in: $ids) { id name { full native alternative } image { large } description(asHtml: false) } } }`,
              variables: { ids: chunk }
            })
          }, 2600);
          if (!res.ok) continue;
          const list = (await res.json())?.data?.Page?.characters || [];
          list.forEach((c) => {
            const img = upgradeImageUrl(c?.image?.large || "");
            if (c?.id && img && !/default\.jpg/i.test(img)) {
              out.set(Number(c.id), {
                image: img,
                bioEn: cleanDescription(c.description || "")
              });
            }
          });
        } catch (_) {}
      }
      return out;
    }

    async function ensureCanonicalAnchorForChar(charObj) {
      if (!charObj || !charObj.id || !navigator.onLine) return "";
      const cid = Number(charObj.id);
      if (userPickedArtMap[cid]?.url) return "";
      const cur = upgradeImageUrl(charObj.image || "");
      const needsBio = !charObj.bioEn || /is a character from|^.* from .*\.$/i.test(charObj.bioEn);
      const needsOrig = !charObj.origImage || !/anilist\.co/i.test(charObj.origImage);
      const needsRestore = !cur || /default\.jpg/i.test(cur);
      if (!needsBio && !needsRestore && !needsOrig) return "";

      const mp = await fetchCanonicalAniListBatch([cid]);
      const data = mp.get(cid);
      if (!data) return "";

      let changed = false;
      if (data.bioEn && data.bioEn.length > String(charObj.bioEn || "").length) {
        charObj.bioEn = data.bioEn;
        changed = true;
      }
      if (data.image && (!charObj.origImage || !/anilist\.co/i.test(charObj.origImage))) {
        charObj.origImage = data.image;
        const cat = characterCatalog.get(cid);
        if (cat) cat.origImage = data.image;
        changed = true;
      }
      if (needsRestore && data.image && !userPickedArtMap[cid]?.url) {
        const restored = await applyChosenEpicUrl(cid, data.image, [], false);
        return restored || data.image;
      }
      if (changed) saveCharCache();
      return "";
    }

    function getEpicFandomQueries(charObj, variants, searchRound = 0) {
      const cLow = normRomaji(charObj?.name || "");
      const out = [];
      if (/goku/.test(cLow)) {
        if (searchRound === 0) out.push("Ultra Instinct Goku", "Mastered Ultra Instinct Goku", "Super Saiyan Blue Goku", "Super Saiyan Goku");
        else out.push("Super Saiyan 4 Goku", "Super Saiyan God Goku", "Super Saiyan 3 Goku", "Goku Kaioken");
      } else if (/luffy/.test(cLow)) {
        if (searchRound === 0) out.push("Luffy Gear 5", "Gear 5 Infobox", "Luffy Gear 4", "Snakeman Luffy");
        else out.push("Luffy Post Timeskip", "Luffy Boundman", "Luffy Wano", "Luffy Onigashima");
      } else if (/naruto/.test(cLow)) {
        out.push("Naruto Baryon Mode", "Naruto Six Paths", "Naruto Kurama Mode", "Naruto Sage Mode");
      } else if (/ichigo/.test(cLow)) {
        out.push("Ichigo Bankai", "Ichigo Mugetsu", "Ichigo Horn of Salvation", "Ichigo Fullbring");
      } else if (/gojo/.test(cLow)) {
        out.push("Satoru Gojo Anime", "Gojo Domain", "Gojo Hollow Purple", "Satoru Gojo Infobox");
      } else if (/sukuna/.test(cLow)) {
        out.push("Sukuna Anime", "Ryomen Sukuna Infobox", "Sukuna Heian", "Sukuna Shibuya");
      } else if (/jinwoo|jin woo|jin u/.test(cLow)) {
        out.push("Sung Jin-Woo", "Sung Jinwoo Anime", "Shadow Monarch Sung Jinwoo", "Sung Jin-Woo Solo Leveling");
      } else if (/vegeta/.test(cLow)) {
        out.push("Ultra Ego Vegeta", "Super Saiyan Blue Vegeta", "Majin Vegeta", "Super Saiyan 4 Vegeta");
      } else if (/zoro/.test(cLow)) {
        out.push("Zoro King of Hell", "Roronoa Zoro Asura", "Roronoa Zoro Anime", "Roronoa Zoro Wano");
      } else if (/arthur leywin/.test(cLow)) {
        out.push("Arthur Leywin Realmheart", "Arthur Leywin Infobox", "Arthur Leywin Aether");
      } else if (/tanjiro/.test(cLow)) {
        out.push("Tanjiro Sun Breathing", "Tanjiro Hinokami Kagura", "Tanjiro Kamado Anime");
      }
      const base = variants[0] || charObj?.name || "";
      if (base) {
        if (searchRound > 0) out.push(`${base} Visual`, `${base} Awakened`, `${base} Key Visual`, `${base} Poster`);
        else out.push(`${base} Anime`, `${base} Infobox`, `${base} Fullbody`);
      }
      return out.slice(0, 5);
    }

    async function fetchDragonBallLegendsAndDokkanArt(charObj, variants, searchRound = 0) {
      const found = [];
      if (!isDragonBallChar(charObj)) return found;
      const cLow = normRomaji(charObj?.name || "");
      const allowKid = isKidVariantName(charObj);

      const pushDbUrl = (u) => {
        const clean = upgradeImageUrl(String(u || "").replace(/\/revision\/latest\/scale-to-width-down\/\d+[^?]*/i, "/revision/latest"));
        if (!clean || !/^https?:/i.test(clean)) return;
        if (/\.svg($|\?)|\.gif($|\?)|thumb\.png|thumb_apng|sp_phrase|icon|badge|flag|logo|banner|stepup|anniversary/i.test(clean)) return;
        if (!allowKid && isKidArtUrl(clean)) return;
        if (!found.some((x) => canonicalImgKey(x) === canonicalImgKey(clean))) found.push(clean);
      };

      let queries = [];
      if (/goku black|black goku/.test(cLow)) {
        queries = ["Goku Black Rosé", "Super Saiyan Rosé Goku Black", "Fused Zamasu"];
      } else if (/goku/.test(cLow)) {
        queries = searchRound === 0
          ? ["Ultra Instinct", "Mastered Ultra Instinct", "Super Saiyan Blue Goku", "Super Saiyan Goku"]
          : ["Super Saiyan 4 Goku", "Super Saiyan God Goku", "Super Saiyan 3 Goku", "Kaioken Goku"];
      } else if (/vegeta/.test(cLow)) {
        queries = searchRound === 0
          ? ["Super Saiyan God SS Evolved Vegeta", "Ultra Ego Vegeta", "Super Saiyan Blue Vegeta", "Majin Vegeta"]
          : ["Super Saiyan 4 Vegeta", "Super Saiyan God Vegeta", "Super Vegeta"];
      } else if (/gohan/.test(cLow)) {
        queries = ["Gohan Beast", "Ultimate Gohan", "Super Saiyan 2 Gohan"];
      } else if (/broly/.test(cLow)) {
        queries = ["Legendary Super Saiyan Broly", "Full Power Super Saiyan Broly", "Broly"];
      } else if (/gogeta/.test(cLow)) {
        queries = ["Super Saiyan Blue Gogeta", "Super Saiyan 4 Gogeta", "Super Gogeta"];
      } else if (/vegito|vegetto/.test(cLow)) {
        queries = ["Super Saiyan Blue Vegito", "Super Vegito"];
      } else {
        queries = [variants[0] || charObj.name];
      }

      const activeQueries = queries.slice(0, searchRound > 0 ? 4 : 3);
      const offset = searchRound * 4;

      // 1) Dragon Ball Legends & Dokkan Battle بالتوازي لسرعة فائقة
      const dblTasks = activeQueries.map(async (q) => {
        try {
          const url = `https://dragon-ball-legends.fandom.com/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=5&gsroffset=${offset}&prop=pageimages|images&piprop=original|thumbnail&pithumbsize=750&imlimit=10&format=json&origin=*`;
          const res = await fetchWithTimeout(url, {}, 2600);
          if (!res.ok) return;
          const json = await res.json();
          const pages = Object.values(json?.query?.pages || {})
            .filter((p) => {
              const pt = String(p?.title || "");
              if (/step-?up|anniversary|summon|banner|rising|event|story|co-op|equipment|category:|template:/i.test(pt)) return false;
              if (!/\((UL|SP|EX)\)/i.test(pt)) return false;
              if (!allowKid && /\b(kid|gt|child|youth|daima)\b/i.test(pt)) return false;
              if (/\b(goku black|zamasu)\b/i.test(pt) && !/black|zamasu/.test(cLow)) return false;
              if (/\b(gogeta|vegito)\b/i.test(pt) && !/gogeta|vegito/.test(cLow)) return false;
              return true;
            })
            .sort((a, b) => (/\(UL\)/i.test(b.title) ? 1 : 0) - (/\(UL\)/i.test(a.title) ? 1 : 0) || ((a.index || 99) - (b.index || 99)));

          const dblTitles = [];
          pages.slice(0, 3).forEach((p) => {
            const orig = p?.original?.source || "";
            const th = p?.thumbnail?.source || "";
            if (/DBL\d+/i.test(orig) || Number(p?.original?.height || 0) > Number(p?.original?.width || 0)) {
              pushDbUrl(th || orig);
            }
            (p?.images || []).forEach((im) => {
              if (/File:DBL\d+/i.test(im?.title || "")) dblTitles.push(im.title);
            });
          });
          if (dblTitles.length) {
            const iRes = await fetchWithTimeout(`https://dragon-ball-legends.fandom.com/api.php?action=query&titles=${encodeURIComponent(dblTitles.slice(0, 8).join("|"))}&prop=imageinfo&iiprop=url|size&iiurlwidth=750&format=json&origin=*`, {}, 2500);
            if (iRes.ok) {
              const iJson = await iRes.json();
              Object.values(iJson?.query?.pages || {}).forEach((fp) => {
                const ii = fp?.imageinfo?.[0];
                if (ii && Number(ii.height || 0) >= 320 && Number(ii.width || 0) <= Number(ii.height || 1) * 1.05) {
                  pushDbUrl(ii.thumburl || ii.url);
                }
              });
            }
          }
        } catch (_) {}
      });

      const dokkanTasks = activeQueries.slice(0, 2).map(async (aq) => {
        try {
          const q = `${aq} LR`;
          const url = `https://dbz-dokkanbattle.fandom.com/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=5&gsroffset=${offset}&prop=images&imlimit=20&format=json&origin=*`;
          const res = await fetchWithTimeout(url, {}, 2600);
          if (!res.ok) return;
          const json = await res.json();
          const artTitles = [];
          Object.values(json?.query?.pages || {}).forEach((p) => {
            const pt = String(p?.title || "");
            if (/\+|&|category:|template:|disambiguation|campaign|summon|event/i.test(pt)) return;
            if (!allowKid && /\b(kid|gt|child|youth|daima)\b/i.test(pt)) return;
            if (/\b(goku black|zamasu)\b/i.test(pt) && !/black|zamasu/.test(cLow)) return;
            if (/\b(gogeta|vegito)\b/i.test(pt) && !/gogeta|vegito/.test(cLow)) return;
            (p?.images || []).forEach((im) => {
              const tName = String(im?.title || "");
              if (/File:Card \d+ artwork(?:_\d+)?\.(png|jpe?g|webp)$/i.test(tName) && !artTitles.includes(tName)) {
                artTitles.push(tName);
              }
            });
          });
          if (artTitles.length) {
            const iRes = await fetchWithTimeout(`https://dbz-dokkanbattle.fandom.com/api.php?action=query&titles=${encodeURIComponent(artTitles.slice(0, 8).join("|"))}&prop=imageinfo&iiprop=url|size&iiurlwidth=750&format=json&origin=*`, {}, 2500);
            if (iRes.ok) {
              const iJson = await iRes.json();
              Object.values(iJson?.query?.pages || {}).forEach((fp) => {
                const ii = fp?.imageinfo?.[0];
                if (ii && Number(ii.width || 0) >= 280 && Number(ii.height || 0) >= 340 && Number(ii.width || 0) <= Number(ii.height || 1) * 1.05) {
                  pushDbUrl(ii.thumburl || ii.url);
                }
              });
            }
          }
        } catch (_) {}
      });

      await Promise.allSettled([...dblTasks, ...dokkanTasks]);
      return found;
    }

    async function fetchFandomPortraits(charObj, variants, searchRound = 0) {
      const sub = getFandomWikiSubdomain(charObj?.anime);
      if (!sub || !variants.length) return [];
      const found = [];
      const allowKid = isKidVariantName(charObj);
      const pushUrl = (u) => {
        const clean = upgradeImageUrl(String(u || "").replace(/\/revision\/latest\/scale-to-width-down\/\d+[^?]*/i, "/revision/latest"));
        if (!clean || !/^https?:/i.test(clean)) return;
        if (/\.svg($|\?)|\.gif($|\?)|site-logo|placeholder|stub|flag|badge|icon/i.test(clean) || BORING_BAD_REGEX.test(clean)) return;
        if (!allowKid && isKidArtUrl(clean)) return;
        if (!found.some((x) => canonicalImgKey(x) === canonicalImgKey(clean))) found.push(clean);
      };

      const verifiedPageFiles = [];
      const rawFileSearchTitles = [];
      let verifiedWikiChar = false;

      // 1) التحقق من صفحة الشخصية الرئيسية على نفس الويكي
      const normVarAll = variants.map((v) => normRomaji(v)).join(" ");
      for (let vi = 0; vi < Math.min(2, variants.length); vi++) {
        try {
          const q = variants[vi];
          let pages = [];
          try {
            const url = `https://${sub}.fandom.com/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=5&prop=pageimages|extracts|images&exintro=1&explaintext=1&exchars=500&piprop=original|thumbnail&pithumbsize=750&imlimit=30&format=json&origin=*`;
            const res = await fetchWithTimeout(url, {}, 2600);
            if (res.ok) {
              const json = await res.json();
              pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
            }
          } catch (_) {}

          if (!pages.length) {
            try {
              const tUrl = `https://${sub}.fandom.com/api.php?action=query&titles=${encodeURIComponent(variants.slice(0, 3).join("|"))}&redirects=1&prop=pageimages|extracts|images&exintro=1&explaintext=1&exchars=500&piprop=original|thumbnail&pithumbsize=750&imlimit=30&format=json&origin=*`;
              const tRes = await fetchWithTimeout(tUrl, {}, 2400);
              if (tRes.ok) {
                const tJson = await tRes.json();
                pages = Object.values(tJson?.query?.pages || {}).filter((p) => p && !p.missing);
              }
            } catch (_) {}
          }
          if (!pages.length) continue;

          let bestPage = null;
          for (let pi = 0; pi < pages.length; pi++) {
            const p = pages[pi];
            const pt = String(p?.title || "");
            if (/\/gallery$|episode|chapter|list of|relationships|category:|template:/i.test(pt)) continue;
            const check = verifyCandidateIdentity({
              name: pt,
              anime: charObj.anime,
              bio: p?.extract || "",
              sameWikiExact: normRomaji(pt) === normRomaji(variants[0] || charObj.name || "")
            }, charObj);
            if (check.verified) {
              bestPage = p;
              break;
            }
          }
          if (!bestPage) continue;
          verifiedWikiChar = true;

          if (bestPage.original?.source) pushUrl(bestPage.original.source);
          if (bestPage.thumbnail?.source) pushUrl(bestPage.thumbnail.source);
          (bestPage.images || []).forEach((im) => { if (im?.title) verifiedPageFiles.push(im.title); });

          const subPages = [`${bestPage.title}/Gallery`, `${bestPage.title}/Image Gallery`];
          await Promise.allSettled(subPages.map(async (sp) => {
            try {
              const gRes = await fetchWithTimeout(`https://${sub}.fandom.com/api.php?action=parse&page=${encodeURIComponent(sp)}&prop=images&format=json&origin=*`, {}, 2300);
              if (gRes.ok) {
                const gJson = await gRes.json();
                const gImgs = gJson?.parse?.images;
                if (Array.isArray(gImgs) && gImgs.length) {
                  gImgs.slice().reverse().slice(0, 40).forEach((fn) => verifiedPageFiles.push(String(fn).startsWith("File:") ? fn : `File:${fn}`));
                }
              }
            } catch (_) {}
          }));
          break;
        } catch (_) {}
      }

      if (!verifiedWikiChar) return found;

      // 2) بحث متوازٍ في ملفات الويكي + allimages لسرعة قصوى
      const epicQueries = getEpicFandomQueries(charObj, variants, searchRound);
      const srOffset = searchRound * 6;
      const fileTasks = epicQueries.map(async (eq) => {
        try {
          const fRes = await fetchWithTimeout(`https://${sub}.fandom.com/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(eq)}&srlimit=8&sroffset=${srOffset}&format=json&origin=*`, {}, 2400);
          if (fRes.ok) {
            const fJson = await fRes.json();
            (fJson?.query?.search || []).forEach((item) => {
              if (item?.title) rawFileSearchTitles.push(item.title);
            });
          }
        } catch (_) {}
      });

      const prefixSeed = variants[searchRound % variants.length] || variants[0] || "";
      if (prefixSeed) {
        fileTasks.push((async () => {
          try {
            const aiPrefix = prefixSeed.replace(/\s+/g, "_");
            const aiRes = await fetchWithTimeout(`https://${sub}.fandom.com/api.php?action=query&list=allimages&aiprefix=${encodeURIComponent(aiPrefix)}&ailimit=20&format=json&origin=*`, {}, 2300);
            if (aiRes.ok) {
              const aiJson = await aiRes.json();
              (aiJson?.query?.allimages || []).forEach((imgItem) => {
                const tTitle = imgItem?.title || (imgItem?.name ? `File:${imgItem.name}` : "");
                if (tTitle && doesStrictFilenameMatchChar(tTitle, variants, true) && !BORING_BAD_REGEX.test(tTitle) && (allowKid || !isKidArtUrl(tTitle))) {
                  rawFileSearchTitles.push(tTitle);
                }
              });
            }
          } catch (_) {}
        })());
      }
      await Promise.allSettled(fileTasks);

      // حظر أسماء شخصيات أخرى مشهورة قد تتسلل من صفحات القتالات أو القوائم (مثل Blackbeard على Luffy)
      const rivalMismatch = (rawTitle) => {
        const lowT = normRomaji(String(rawTitle || "").replace(/^File:/i, "").replace(/\.[a-z0-9]{2,5}$/i, ""));
        if (/\bluffy\b/.test(normVarAll) && /\b(blackbeard|teach|kurohige|kaido|kaidou|big mom|linlin|akainu|sakazuki|doflamingo|crocodile|katakuri|enel|eneru|zoro|sanji|nami|usopp|chopper|robin|franky|brook|jinbe|shanks)\b/.test(lowT) && !/\b(blackbeard|teach|zoro|sanji|shanks|kaido)\b/.test(normVarAll)) {
          return true;
        }
        return false;
      };

      const cleanTitleCheck = (t, allowSingle) => {
        if (!t || !/\.(png|jpe?g|webp)$/i.test(t)) return false;
        const nt = normRomaji(t);
        if (BORING_BAD_REGEX.test(t) || /site-|logo|icon|badge|flag|stub|arrow|button|wiki|\bvs\b|_vs_| and |episode|stat|infocard|crew|group|lineup|comparison|merch|product|box/i.test(nt)) return false;
        if (rivalMismatch(t)) return false;
        if (!allowKid && isKidArtUrl(t)) return false;
        return doesStrictFilenameMatchChar(t, variants, allowSingle);
      };

      const singleWordName = normRomaji(variants[0] || charObj?.name || "").split(" ").filter(Boolean).length <= 1;
      const prioritizedTitles = Array.from(new Set([
        ...rawFileSearchTitles.filter((t) => cleanTitleCheck(t, singleWordName)),
        ...verifiedPageFiles.filter((t) => cleanTitleCheck(t, singleWordName))
      ]))
        .sort((a, b) => (EPIC_FORM_REGEX.test(b) ? 1 : 0) - (EPIC_FORM_REGEX.test(a) ? 1 : 0))
        .slice(0, 20);

      if (prioritizedTitles.length) {
        try {
          const infoUrl = `https://${sub}.fandom.com/api.php?action=query&titles=${encodeURIComponent(prioritizedTitles.join("|"))}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=750&format=json&origin=*`;
          const iRes = await fetchWithTimeout(infoUrl, {}, 2500);
          if (iRes.ok) {
            const iJson = await iRes.json();
            Object.values(iJson?.query?.pages || {}).forEach((fp) => {
              const ii = fp?.imageinfo?.[0];
              if (!ii) return;
              const w = Number(ii.thumbwidth || ii.width || 0);
              const h = Number(ii.thumbheight || ii.height || 0);
              if (w >= 240 && h >= 280 && w <= h * 1.12) {
                pushUrl(ii.thumburl || ii.url);
              }
            });
          }
        } catch (_) {}
      }
      return found;
    }

    let lastSafebooruAt = 0;
    async function fetchDanbooruEpicPortraits(charObj, variants, searchRound = 0) {
      const found = [];
      const targetAnime = String(charObj?.anime || "").trim();
      if (!targetAnime || /^anime legend$/i.test(targetAnime)) return found;
      try {
        const waitMs = Math.max(0, 180 - (Date.now() - lastSafebooruAt));
        if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
        lastSafebooruAt = Date.now();

        const tagCandidates = [];
        variants.slice(0, 4).forEach((v) => {
          const cleaned = String(v || "").toLowerCase().replace(/[^a-z0-9\s._-]/g, "").trim().replace(/\s+/g, "_");
          if (cleaned && cleaned.length >= 3 && !tagCandidates.includes(cleaned)) tagCandidates.push(cleaned);
          const parts = cleaned.split("_").filter(Boolean);
          if (parts.length === 2) {
            const rev = `${parts[1]}_${parts[0]}`;
            if (!tagCandidates.includes(rev)) tagCandidates.push(rev);
          }
        });
        if (/goku/.test(normRomaji(charObj?.name || "")) && !tagCandidates.includes("son_goku")) {
          tagCandidates.unshift("son_goku");
        }
        if (/jinwoo|jin woo|jin u/.test(normRomaji(charObj?.name || "")) && !tagCandidates.includes("sung_jin-woo")) {
          tagCandidates.unshift("sung_jin-woo");
        }

        const pageNum = Math.max(1, searchRound + 1);
        const collectedPosts = [];
        const sbUrls = [];
        tagCandidates.slice(0, 2).forEach((cTag) => {
          const q1 = buildSafebooruQuery(cTag, "favcount");
          const q2 = buildSafebooruQuery(cTag, "solo");
          if (q1) sbUrls.push(`https://safebooru.donmai.us/posts.json?tags=${encodeURIComponent(q1)}&page=${pageNum}&limit=20`);
          if (q2) sbUrls.push(`https://safebooru.donmai.us/posts.json?tags=${encodeURIComponent(q2)}&page=${pageNum}&limit=20`);
        });

        await Promise.allSettled(sbUrls.map(async (url) => {
          try {
            const res = await fetchWithTimeout(url, {}, 2500);
            if (!res.ok) return;
            const posts = await res.json();
            if (!Array.isArray(posts) || !posts.length) return;
            posts.forEach((p) => {
              if (filterSafebooruPost(p, charObj)) collectedPosts.push(p);
            });
          } catch (_) {}
        }));

        collectedPosts
          .sort((a, b) => (((b.fav_count || 0) * 3) + (b.score || 0)) - (((a.fav_count || 0) * 3) + (a.score || 0)))
          .forEach((p) => {
            const imgU = upgradeImageUrl(p.large_file_url || p.file_url || "");
            if (imgU && !found.some((x) => canonicalImgKey(x) === canonicalImgKey(imgU))) {
              found.push(imgU);
            }
          });
      } catch (_) {}
      return found;
    }

    async function fetchAniListAltPortraits(charObj, variants) {
      const out = [];
      try {
        const q = variants[0];
        if (!q) return out;
        const res = await fetchWithTimeout("https://graphql.anilist.co", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            query: `query ($search: String) { Page(page: 1, perPage: 8) { characters(search: $search, sort: FAVOURITES_DESC) { id name { full native alternative } description(asHtml: false) image { large } media(perPage: 5) { nodes { title { english romaji } } } } } }`,
            variables: { search: q }
          })
        }, 2500);
        if (!res.ok) return out;
        const list = (await res.json())?.data?.Page?.characters || [];
        list.forEach((c) => {
          const img = upgradeImageUrl(c?.image?.large || "");
          if (!img || /default\.jpg/i.test(img)) return;
          const mediaTitles = (c?.media?.nodes || []).flatMap((m) => [m?.title?.english, m?.title?.romaji]).filter(Boolean);
          const check = verifyCandidateIdentity({
            name: c?.name?.full || "",
            nativeName: c?.name?.native || "",
            altNames: Array.isArray(c?.name?.alternative) ? c.name.alternative : [],
            mediaTitles,
            bio: cleanDescription(c?.description || "")
          }, charObj);
          if (check.verified && !out.includes(img)) out.push(img);
        });
      } catch (_) {}
      return out;
    }

    async function fetchVerifiedMalPortraits(charObj, variants, curImg) {
      const found = [];
      for (let vi = 0; vi < Math.min(2, variants.length); vi++) {
        try {
          const qRes = await fetchWithTimeout(`https://api.jikan.moe/v4/characters?q=${encodeURIComponent(variants[vi])}&order_by=favorites&sort=desc&limit=8`, {}, 2500);
          if (qRes.status === 429) {
            break;
          }
          if (!qRes.ok) continue;
          const qJson = await qRes.json();
          const candidates = Array.isArray(qJson?.data) ? qJson.data : [];
          const nameMatched = candidates.filter((c) => doesCandidateNameMatch({
            name: c?.name || "",
            nativeName: c?.name_kanji || "",
            nicknames: Array.isArray(c?.nicknames) ? c.nicknames : []
          }, charObj).matched).slice(0, 2);

          for (let ci = 0; ci < nameMatched.length; ci++) {
            const c = nameMatched[ci];
            if (!c?.mal_id) continue;
            await new Promise((r) => setTimeout(r, 180));
            const fullRes = await fetchWithTimeout(`https://api.jikan.moe/v4/characters/${c.mal_id}/full`, {}, 2400);
            if (fullRes.status === 429) {
              break;
            }
            if (!fullRes.ok) continue;
            const fullData = (await fullRes.json())?.data;
            if (!fullData) continue;

            const mediaTitles = [
              ...(Array.isArray(fullData.anime) ? fullData.anime.map((a) => a?.anime?.title) : []),
              ...(Array.isArray(fullData.manga) ? fullData.manga.map((m) => m?.manga?.title) : [])
            ].filter(Boolean);

            const check = verifyCandidateIdentity({
              name: fullData.name || c.name || "",
              nativeName: fullData.name_kanji || c.name_kanji || "",
              nicknames: Array.isArray(fullData.nicknames) ? fullData.nicknames : [],
              mediaTitles,
              bio: fullData.about || c.about || ""
            }, charObj);

            if (!check.verified) continue;

            const malMain = upgradeImageUrl(fullData.images?.jpg?.image_url || fullData.images?.webp?.image_url || "");
            if (malMain && malMain !== curImg && !malMain.includes("questionmark") && !found.includes(malMain)) {
              found.push(malMain);
            }

            await new Promise((r) => setTimeout(r, 180));
            const pRes = await fetchWithTimeout(`https://api.jikan.moe/v4/characters/${c.mal_id}/pictures`, {}, 2400);
            if (pRes.ok) {
              const pJson = await pRes.json();
              const pics = Array.isArray(pJson?.data) ? pJson.data : [];
              pics.slice().reverse().slice(0, 12).forEach((p) => {
                const u = upgradeImageUrl(p?.jpg?.image_url || p?.webp?.image_url || "");
                if (u && !u.includes("questionmark") && !found.includes(u)) found.push(u);
              });
            }
            if (found.length >= 10) return found;
          }
        } catch (_) {}
      }
      return found;
    }

    async function fetchVerifiedKitsuPortraits(charObj, variants, curImg) {
      const found = [];
      for (let vi = 0; vi < Math.min(2, variants.length); vi++) {
        try {
          const kRes = await fetchWithTimeout(`https://kitsu.io/api/edge/characters?filter[name]=${encodeURIComponent(variants[vi])}&include=mediaCharacters.media&page[limit]=5`, {}, 2400);
          if (!kRes.ok) continue;
          const kJson = await kRes.json();
          const incMedia = new Map();
          const incMediaChars = new Map();
          (kJson?.included || []).forEach((inc) => {
            if (inc?.type === "anime" || inc?.type === "manga") {
              const tt = [inc.attributes?.canonicalTitle, inc.attributes?.titles?.en, inc.attributes?.titles?.en_jp].filter(Boolean);
              incMedia.set(inc.id, tt);
            } else if (inc?.type === "mediaCharacters") {
              const mId = inc?.relationships?.media?.data?.id;
              if (mId) incMediaChars.set(inc.id, mId);
            }
          });

          (kJson?.data || []).forEach((k) => {
            const attr = k?.attributes || {};
            const mcLinks = k?.relationships?.mediaCharacters?.data || [];
            const mediaTitles = [];
            mcLinks.forEach((mc) => {
              const mId = incMediaChars.get(mc?.id);
              const tt = mId ? incMedia.get(mId) : null;
              if (Array.isArray(tt)) tt.forEach((tStr) => { if (!mediaTitles.includes(tStr)) mediaTitles.push(tStr); });
            });
            const check = verifyCandidateIdentity({
              name: attr.canonicalName || attr.name || "",
              altNames: Array.isArray(attr.otherNames) ? attr.otherNames : [],
              mediaTitles,
              bio: cleanDescription(attr.description || "")
            }, charObj);
            if (!check.verified) return;
            const ku = upgradeImageUrl(attr.image?.original || attr.image?.large || "");
            if (ku && ku !== curImg && !found.includes(ku)) found.push(ku);
          });
          if (found.length >= 4) break;
        } catch (_) {}
      }
      return found;
    }

    async function fetchVerifiedWikipediaPortraits(charObj, variants) {
      const found = [];
      if (!variants.length) return found;
      try {
        const searchQ = `${variants[0]} ${String(charObj.anime || "").replace(/^Anime Legend$/i, "")}`.trim();
        const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchQ)}&gsrlimit=4&prop=pageimages|extracts&exintro=1&explaintext=1&exchars=650&piprop=original|thumbnail&pithumbsize=700&format=json&origin=*`;
        const res = await fetchWithTimeout(url, {}, 2400);
        if (!res.ok) return found;
        const json = await res.json();
        const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
        pages.forEach((p) => {
          const check = verifyCandidateIdentity({
            name: String(p?.title || "").replace(/\s*\(.*?\)\s*/g, " ").trim(),
            anime: p?.extract || "",
            bio: p?.extract || ""
          }, charObj);
          if (!check.verified) return;
          const img = upgradeImageUrl(p?.original?.source || p?.thumbnail?.source || "");
          if (img && !/\.svg($|\?)/i.test(img) && !BORING_BAD_REGEX.test(img) && !found.includes(img)) found.push(img);
        });
      } catch (_) {}
      return found;
    }

    async function applyChosenEpicUrl(cid, bestUrl, gallery, markUserPicked = false) {
      if (!cid || !bestUrl) return "";
      const cleanBest = upgradeImageUrl(bestUrl);
      const cleanGallery = dedupeImageUrls(gallery || []).slice(0, MAX_EPIC_GALLERY);
      const cat = characterCatalog.get(Number(cid));
      const oldImg = upgradeImageUrl(cat?.image || "");
      if (markUserPicked) {
        userPickedArtMap[Number(cid)] = { url: cleanBest, at: Date.now() };
        persistUserPickedArt();
      }
      markCharSettled(cid);
      if (cat) {
        if (!cat.origImage) cat.origImage = oldImg || cleanBest;
        cat.image = cleanBest;
        if (cleanGallery.length) cat.epicGallery = cleanGallery;
        saveCatalogItemsToVault([cat]);
      }
      let invUpdated = false;
      state.inventory.forEach((item) => {
        if (item && Number(item.charId || item.id) === Number(cid)) {
          if (oldImg && upgradeImageUrl(state.avatar) === oldImg) state.avatar = cleanBest;
          if (!item.origImage) item.origImage = cat?.origImage || item.image || cleanBest;
          item.image = cleanBest;
          if (cleanGallery.length) item.epicGallery = cleanGallery;
          invUpdated = true;
        }
      });
      if (oldImg && upgradeImageUrl(state.avatar) === oldImg) {
        state.avatar = cleanBest;
        invUpdated = true;
      }
      if (typeof window._monarchGetCachedImgBlob === "function") {
        window._monarchGetCachedImgBlob(cleanBest).catch(() => {});
      }
      saveCharCache();
      if (invUpdated) {
        flushSaveNow();
        updateHud();
        if (document.getElementById("viewCards")?.classList.contains("active")) renderInventory(false);
      }
      if (typeof window._monarchRefreshAlbumsUi === "function") window._monarchRefreshAlbumsUi();
      if (document.getElementById("viewCodex")?.classList.contains("active")) renderCodex();
      if (document.getElementById("viewShop")?.classList.contains("active") && typeof renderShop === "function") renderShop();
      return cleanBest;
    }

    async function fetchVerifiedEpicGallery(charObj, forceRefresh = false, searchRound = 0, existingGallery = []) {
      if (!charObj || !charObj.id || isBlockedFranchiseChar(charObj)) return [];
      const cid = Number(charObj.id);
      const cached = epicArtMap[cid];
      if (!forceRefresh && cached && cached.v === 9 && Array.isArray(cached.gallery) && cached.gallery.length >= 2) {
        const ttl = 1000 * 60 * 60 * 24 * 14;
        if (Date.now() - (cached.at || 0) < ttl) return cached.gallery.slice(0, MAX_EPIC_GALLERY);
      }
      if (!navigator.onLine || typeof fetch !== "function") return [];
      if (!forceRefresh && epicArtInflights.has(cid)) return epicArtInflights.get(cid);

      const job = (async () => {
        try {
          const variants = buildSearchVariants(charObj);
          if (!variants.length) return charObj.origImage ? [charObj.origImage] : [];

          const fallbackCur = (charObj.origImage && /anilist\.co/i.test(charObj.origImage) ? upgradeImageUrl(charObj.origImage) : "")
            || (/anilist\.co/i.test(charObj.image || "") ? upgradeImageUrl(charObj.image) : "")
            || upgradeImageUrl(charObj.image || "");

          // جلب جميع المصادر الرئيسية بالتوازي لسرعة استجابة مضاعفة عدة مرات
          const primaryTasks = [
            fetchCanonicalAniListBatch([cid]),
            isDragonBallChar(charObj) ? fetchDragonBallLegendsAndDokkanArt(charObj, variants, searchRound) : Promise.resolve([]),
            fetchDanbooruEpicPortraits(charObj, variants, searchRound),
            fetchFandomPortraits(charObj, variants, searchRound),
            fetchVerifiedKitsuPortraits(charObj, variants, fallbackCur)
          ];
          const [canonRes, dbRes, sbRes, fandomRes, kitsuRes] = await Promise.allSettled(primaryTasks);

          const canonical = canonRes.status === "fulfilled" ? canonRes.value?.get(cid) : null;
          if (canonical?.bioEn && (!charObj.bioEn || canonical.bioEn.length > String(charObj.bioEn).length)) {
            charObj.bioEn = canonical.bioEn;
          }
          const origAnchor = canonical?.image
            || (charObj.origImage && /anilist\.co/i.test(charObj.origImage) ? upgradeImageUrl(charObj.origImage) : "")
            || (/anilist\.co/i.test(charObj.image || "") ? upgradeImageUrl(charObj.image) : "");
          if (origAnchor) {
            charObj.origImage = origAnchor;
            const catRef = characterCatalog.get(cid);
            if (catRef) catRef.origImage = origAnchor;
          }
          const curImg = origAnchor || fallbackCur;

          const rawCandidates = [];
          if (dbRes.status === "fulfilled" && Array.isArray(dbRes.value)) dbRes.value.forEach((u) => rawCandidates.push(u));
          if (sbRes.status === "fulfilled" && Array.isArray(sbRes.value)) sbRes.value.forEach((u) => rawCandidates.push(u));
          if (fandomRes.status === "fulfilled" && Array.isArray(fandomRes.value)) fandomRes.value.forEach((u) => rawCandidates.push(u));
          if (kitsuRes.status === "fulfilled" && Array.isArray(kitsuRes.value)) kitsuRes.value.forEach((u) => rawCandidates.push(u));

          // مصادر احتياطية بالتوازي فقط عند قلة النتائج
          if (rawCandidates.length < 6) {
            const extraRes = await Promise.allSettled([
              fetchVerifiedMalPortraits(charObj, variants, curImg),
              fetchAniListAltPortraits(charObj, variants),
              searchRound === 0 ? fetchVerifiedWikipediaPortraits(charObj, variants) : Promise.resolve([])
            ]);
            extraRes.forEach((r) => {
              if (r.status === "fulfilled" && Array.isArray(r.value)) r.value.forEach((u) => rawCandidates.push(u));
            });
          }

          const origKey = canonicalImgKey(origAnchor || curImg);
          const mergedPool = dedupeImageUrls([
            ...rawCandidates,
            ...(Array.isArray(existingGallery) ? existingGallery : []),
            ...(Array.isArray(cached?.gallery) ? cached.gallery : [])
          ]).filter((u) => !origKey || canonicalImgKey(u) !== origKey);

          const existingKeySet = new Set((Array.isArray(existingGallery) ? existingGallery : []).map(canonicalImgKey));
          // فحص أعلى 8 صور مرشحة بالتوازي لتسريع الأداء ومنع ثقل الجهاز
          const freshScored = mergedPool.length
            ? await Promise.all(mergedPool.slice(0, 8).map((u, idx) => scoreCandidatePortrait(u, idx, curImg, charObj)))
            : [];

          const remainderScored = mergedPool.slice(8).map((u, idx) => ({
            url: u,
            score: existingKeySet.has(canonicalImgKey(u))
              ? (32 + scoreEpicUrlHeuristics(u, idx + 8, curImg, charObj))
              : (16 + scoreEpicUrlHeuristics(u, idx + 8, curImg, charObj))
          }));

          const orderedGallery = selectTopEpicGallery([...freshScored, ...remainderScored], origAnchor || curImg, MAX_EPIC_GALLERY);
          if (!orderedGallery.length && (origAnchor || curImg)) orderedGallery.push(origAnchor || curImg);

          const activeClean = upgradeImageUrl(charObj.image || "");
          const matchedActiveIdx = orderedGallery.findIndex((u) => upgradeImageUrl(u) === activeClean);
          const curIdx = matchedActiveIdx >= 0 ? matchedActiveIdx : 0;

          epicArtMap[cid] = {
            v: 9,
            gallery: orderedGallery,
            idx: curIdx,
            round: Math.max(searchRound, Number(cached?.round || 0)),
            origImage: origAnchor || curImg,
            at: Date.now()
          };
          persistEpicArtCache();

          const catObj = characterCatalog.get(cid);
          if (catObj) {
            if (origAnchor) catObj.origImage = origAnchor;
            catObj.epicGallery = orderedGallery;
            saveCatalogItemsToVault([catObj]);
          }
          // حفظ الصورة النشطة فقط محلياً لتفادي تنزيل عشرات الصور دفعة واحدة وإثقال الهاتف
          const activeImgToWarm = orderedGallery[curIdx] || orderedGallery[0];
          if (activeImgToWarm && typeof window._monarchGetCachedImgBlob === "function") {
            window._monarchGetCachedImgBlob(activeImgToWarm).catch(() => {});
          }

          return orderedGallery;
        } catch (_) {
          return [];
        } finally {
          epicArtInflights.delete(cid);
        }
      })();

      if (!forceRefresh) epicArtInflights.set(cid, job);
      return job;
    }

    function renderEpicStrip(charObj, modal, btnEl = null) {
      const strip = modal?.querySelector("#epicGalleryStrip") || document.getElementById("epicGalleryStrip");
      if (!strip || !charObj?.id) return;
      const cid = Number(charObj.id);
      const rec = epicArtMap[cid];
      const gallery = (Array.isArray(rec?.gallery) && rec.gallery.length)
        ? rec.gallery.slice(0, MAX_EPIC_GALLERY)
        : (Array.isArray(charObj.epicGallery) && charObj.epicGallery.length ? charObj.epicGallery.slice(0, MAX_EPIC_GALLERY) : []);

      if (gallery.length < 2) {
        strip.style.display = "none";
        strip.innerHTML = "";
        return;
      }

      const activeClean = upgradeImageUrl(charObj.image || "");
      const origClean = upgradeImageUrl(charObj.origImage || rec?.origImage || "");
      const recIdx = Math.max(0, gallery.findIndex((u) => upgradeImageUrl(u) === activeClean));
      const fb = makeFallbackSvg(charObj.name, charObj.rarity || "SSR");
      const origLabel = pickLang({ ar: "الأصل", en: "Orig", fr: "Orig", ja: "元画像" });

      strip.style.display = "grid";
      strip.innerHTML = gallery.map((u, idx) => {
        const isOrig = Boolean(origClean && canonicalImgKey(u) === canonicalImgKey(origClean));
        const tagText = isOrig ? origLabel : `#${idx + 1}`;
        return `
        <button type="button" class="epic-thumb-btn${idx === recIdx ? " active" : ""}" data-epic-idx="${idx}" title="${tagText}">
          <img referrerpolicy="no-referrer" src="${resolveImgForOffline(u)}" data-orig-src="${upgradeImageUrl(u)}" alt="" onerror="this.onerror=null;this.src='${fb}'" />
          <span class="epic-thumb-num${isOrig ? " orig-tag" : ""}">${tagText}</span>
        </button>`;
      }).join("");

      strip.querySelectorAll("[data-epic-idx]").forEach((tBtn) => {
        tBtn.addEventListener("click", () => {
          const pickedIdx = Number(tBtn.dataset.epicIdx);
          if (typeof window._monarchSelectEpicIndex === "function") {
            window._monarchSelectEpicIndex(charObj, pickedIdx, modal, btnEl);
          }
        });
      });
    }

    function syncEpicBtnLabel(charObj, btn) {
      if (!btn || !charObj?.id) return;
      const rec = epicArtMap[Number(charObj.id)];
      if (rec && Array.isArray(rec.gallery) && rec.gallery.length >= 2) {
        const activeClean = upgradeImageUrl(charObj.image || "");
        const idxMatch = rec.gallery.findIndex((u) => upgradeImageUrl(u) === activeClean);
        const curNum = (idxMatch >= 0 ? idxMatch : (Number(rec.idx || 0) % rec.gallery.length)) + 1;
        btn.textContent = `${t("btn_epic_art")} (${curNum}/${rec.gallery.length})`;
      } else {
        btn.textContent = t("btn_epic_art");
      }
    }

    async function selectEpicArtAt(charObj, nextIdx, modal, btnEl = null) {
      if (!charObj || !charObj.id) return;
      const cid = Number(charObj.id);
      const rec = epicArtMap[cid];
      const gallery = (Array.isArray(rec?.gallery) && rec.gallery.length) ? rec.gallery.slice(0, MAX_EPIC_GALLERY) : [];
      if (!gallery.length) return;

      const safeIdx = ((Number(nextIdx) % gallery.length) + gallery.length) % gallery.length;
      const chosenUrl = gallery[safeIdx];
      epicArtMap[cid] = {
        v: 9,
        gallery,
        idx: safeIdx,
        round: Number(rec?.round || 0),
        origImage: charObj.origImage || rec?.origImage || "",
        at: Date.now()
      };
      persistEpicArtCache();
      await applyChosenEpicUrl(cid, chosenUrl, gallery, true);

      if (modal) {
        const poster = modal.querySelector(".dossier-poster");
        if (poster) {
          poster.referrerPolicy = "no-referrer";
          poster.dataset.origSrc = upgradeImageUrl(chosenUrl);
          poster.src = resolveImgForOffline(chosenUrl);
        }
      }
      syncEpicBtnLabel(charObj, btnEl || document.getElementById("btnCycleEpicArt"));
      renderEpicStrip(charObj, modal, btnEl);
      showToast(`✨ ${charObj.name} (${safeIdx + 1}/${gallery.length})`);
    }

    // تنظيف بيانات v2..v8 القديمة عند الإقلاع مع الحفاظ التام على اختيارات اللاعب اليدوية
    async function repairCorruptedPortraitsOnce() {
      try {
        ["monarch_epic_art_v2", "monarch_epic_art_v3", "monarch_epic_art_v4", "monarch_epic_art_v5", "monarch_epic_art_v6", "monarch_epic_art_v7", "monarch_epic_art_v8", "monarch_settled_chars_v1"].forEach((k) => {
          localStorage.removeItem(k);
        });
      } catch (_) {}
      if (!navigator.onLine || localStorage.getItem(V7_CLEAN_DONE_KEY) === "1") return;

      const suspectIds = new Set();
      state.inventory.forEach((item) => {
        const cid = Number(item?.charId || item?.id);
        if (cid && !userPickedArtMap[cid]?.url && (!item?.image || !/anilist\.co/i.test(item.image) || /default\.jpg|questionmark/i.test(item.image))) {
          suspectIds.add(cid);
        }
      });
      characterCatalog.forEach((cat, cid) => {
        if (cid && !userPickedArtMap[cid]?.url && (!cat?.image || !/anilist\.co/i.test(cat.image) || /default\.jpg|questionmark/i.test(cat.image))) {
          suspectIds.add(Number(cid));
        }
      });

      if (!suspectIds.size) {
        try { localStorage.setItem(V7_CLEAN_DONE_KEY, "1"); } catch (_) {}
        return;
      }

      const restoredMap = await fetchCanonicalAniListBatch(Array.from(suspectIds).slice(0, 140));
      restoredMap.forEach((data, cid) => {
        if (!userPickedArtMap[cid]?.url && data?.image) {
          const cat = characterCatalog.get(cid);
          if (cat) {
            cat.origImage = data.image;
            cat.image = data.image;
            cat.epicGallery = undefined;
          }
          state.inventory.forEach((it) => {
            if (it && Number(it.charId || it.id) === Number(cid)) {
              it.origImage = data.image;
              it.image = data.image;
            }
          });
          delete settledCharsMap[cid];
        }
      });
      persistSettledChars();
      saveCharCache();
      flushSaveNow();
      try { localStorage.setItem(V7_CLEAN_DONE_KEY, "1"); } catch (_) {}
    }

    const epicArtQueue = [];
    const newArrivalEpicQueue = [];
    let activeWorkers = 0;
    const MAX_CONCURRENT_WORKERS = 2;
    let schedulerArmed = false;
    if (typeof globalThis !== "undefined") {
      globalThis.__monarchGetEpicWorkerConfig = () => ({ MAX_CONCURRENT_WORKERS, bgCap: 35, delayMs: 450 });
    }

    function queueNewCharEpicUpgrade(charObj) {
      if (suppressAutoEpicQueue || !charObj || !charObj.id || isBlockedFranchiseChar(charObj)) return;
      const cid = Number(charObj.id);
      if (!shouldAutoApplyBestEpic(cid, true)) {
        markCharSettled(cid);
        return;
      }
      if (!newArrivalEpicQueue.some((x) => Number(x.id) === cid)) {
        newArrivalEpicQueue.push(charObj);
      }
      pumpEpicWorkers();
    }

    function seedEpicArtQueue() {
      const ownedIds = new Set(state.inventory.map((c) => Number(c?.charId || c?.id)).filter(Boolean));
      const candidates = Array.from(characterCatalog.values())
        .filter((c) => c && !isBlockedFranchiseChar(c))
        .filter((c) => {
          const rec = epicArtMap[c.id];
          return !rec || rec.v !== 9 || !Array.isArray(rec.gallery) || rec.gallery.length < 2;
        })
        .sort((a, b) => {
          const ownDiff = (ownedIds.has(Number(b.id)) ? 1 : 0) - (ownedIds.has(Number(a.id)) ? 1 : 0);
          if (ownDiff !== 0) return ownDiff;
          return ((RANK_POWER[b.rarity] || 0) - (RANK_POWER[a.rarity] || 0)) || ((b.favorites || 0) - (a.favorites || 0));
        })
        .slice(0, 35);
      candidates.forEach((c) => {
        if (!epicArtQueue.some((x) => x.id === c.id)) epicArtQueue.push(c);
      });
    }

    async function processOneEpicChar(charObj, isArrival) {
      if (!charObj || !charObj.id) return;
      const cid = Number(charObj.id);
      try {
        const gal = await fetchVerifiedEpicGallery(charObj, Boolean(isArrival), 0, []);
        if (gal.length && shouldAutoApplyBestEpic(cid, true)) {
          await applyChosenEpicUrl(cid, gal[0], gal, false);
          const modal = document.getElementById("cardModal");
          if (modal && !modal.classList.contains("hidden") && lastDossierArgs && Number(lastDossierArgs.cardOrChar?.charId || lastDossierArgs.cardOrChar?.id) === cid) {
            const poster = modal.querySelector(".dossier-poster");
            if (poster) {
              poster.referrerPolicy = "no-referrer";
              poster.dataset.origSrc = upgradeImageUrl(gal[0]);
              poster.src = resolveImgForOffline(gal[0]);
            }
            renderEpicStrip(characterCatalog.get(cid) || charObj, modal, document.getElementById("btnCycleEpicArt"));
            syncEpicBtnLabel(characterCatalog.get(cid) || charObj, document.getElementById("btnCycleEpicArt"));
          }
        }
      } catch (_) {}
      markCharSettled(cid);
    }

    function pumpEpicWorkers() {
      if (!isRealOnline()) {
        if (!schedulerArmed) {
          schedulerArmed = true;
          setTimeout(() => { schedulerArmed = false; pumpEpicWorkers(); }, 5000);
        }
        return;
      }
      if (document.hidden || isGameplayBusy() || document.querySelector(".mpro-overlay")) {
        if (!schedulerArmed && (newArrivalEpicQueue.length || epicArtQueue.length)) {
          schedulerArmed = true;
          setTimeout(() => { schedulerArmed = false; pumpEpicWorkers(); }, 3500);
        }
        return;
      }
      while (activeWorkers < MAX_CONCURRENT_WORKERS) {
        const arrivalChar = newArrivalEpicQueue.shift();
        const bgChar = arrivalChar ? null : (!document.hidden ? epicArtQueue.shift() : null);
        const target = arrivalChar || bgChar;
        if (!target) break;
        activeWorkers++;
        processOneEpicChar(target, Boolean(arrivalChar)).finally(() => {
          activeWorkers = Math.max(0, activeWorkers - 1);
          if (newArrivalEpicQueue.length || (!document.hidden && epicArtQueue.length)) {
            setTimeout(pumpEpicWorkers, 450);
          }
        });
      }
    }

    window._monarchRunNextEpicStep = async function () {
      const arrivalChar = newArrivalEpicQueue.shift();
      const target = arrivalChar || epicArtQueue.shift();
      if (target) await processOneEpicChar(target, Boolean(arrivalChar));
    };

    window._monarchRenderEpicStrip = renderEpicStrip;
    window._monarchSyncEpicBtnLabel = syncEpicBtnLabel;
    window._monarchEnsureAuthenticPortrait = ensureCanonicalAnchorForChar;
    window._monarchUpgradeEpicArt = async () => "";
    window._monarchQueueNewCharEpic = queueNewCharEpicUpgrade;
    window._monarchMarkCharSettled = markCharSettled;
    window._monarchShouldAutoApplyBestEpic = shouldAutoApplyBestEpic;
    window._monarchApplyChosenEpic = applyChosenEpicUrl;
    window._monarchFetchVerifiedEpicGallery = fetchVerifiedEpicGallery;
    window._monarchSelectEpicIndex = selectEpicArtAt;

    window._monarchFindBetterEpicArt = async function (charObj, modal, btnCycle = null, btnRefresh = null) {
      if (!charObj || !charObj.id) return;
      if (!navigator.onLine) {
        return showToast(pickLang({
          ar: "📡 يلزم الاتصال بالإنترنت للبحث عن صور أفضل",
          en: "📡 Internet connection required to search for better art",
          fr: "📡 Connexion requise pour rechercher de meilleures images",
          ja: "📡 より良い画像を検索するにはネット接続が必要です"
        }));
      }
      const cid = Number(charObj.id);
      const rBtn = btnRefresh || document.getElementById("btnRefreshBetterArt");
      const cBtn = btnCycle || document.getElementById("btnCycleEpicArt");
      if (rBtn) {
        rBtn.disabled = true;
        rBtn.textContent = t("btn_refresh_loading");
      }
      try {
        const prevRec = epicArtMap[cid];
        const prevGallery = Array.isArray(prevRec?.gallery) ? prevRec.gallery.slice() : (Array.isArray(charObj.epicGallery) ? charObj.epicGallery.slice() : []);
        const prevKeySet = new Set(prevGallery.map(canonicalImgKey));
        const nextRound = (prevRec && prevRec.v === 9 ? Number(prevRec.round || 0) + 1 : 0);

        const gal = await fetchVerifiedEpicGallery(charObj, true, nextRound, prevGallery);
        const origKey = canonicalImgKey(charObj.origImage || prevRec?.origImage || "");
        const newUrls = gal.filter((u) => {
          const k = canonicalImgKey(u);
          return k && k !== origKey && !prevKeySet.has(k);
        });
        const bestNewOrTop = newUrls[0] || gal.find((u) => canonicalImgKey(u) !== origKey) || gal[0];
        if (bestNewOrTop) {
          const pickedIdx = Math.max(0, gal.findIndex((u) => canonicalImgKey(u) === canonicalImgKey(bestNewOrTop)));
          epicArtMap[cid] = {
            v: 9,
            gallery: gal,
            idx: pickedIdx,
            round: nextRound,
            origImage: charObj.origImage || prevRec?.origImage || "",
            at: Date.now()
          };
          persistEpicArtCache();
          await applyChosenEpicUrl(cid, bestNewOrTop, gal, true);
          if (modal) {
            const poster = modal.querySelector(".dossier-poster");
            if (poster) {
              poster.referrerPolicy = "no-referrer";
              poster.dataset.origSrc = upgradeImageUrl(bestNewOrTop);
              poster.src = resolveImgForOffline(bestNewOrTop);
            }
          }
          syncEpicBtnLabel(charObj, cBtn);
          renderEpicStrip(charObj, modal, cBtn);
          const msg = newUrls.length
            ? pickLang({
                ar: `🔥 تم العثور على ${newUrls.length} صورة أسطورية جديدة وتحديث البطاقة (${pickedIdx + 1}/${gal.length})`,
                en: `🔥 Found ${newUrls.length} better art(s) & updated (${pickedIdx + 1}/${gal.length})`,
                fr: `🔥 ${newUrls.length} nouvelles images trouvées (${pickedIdx + 1}/${gal.length})`,
                ja: `🔥 新たに${newUrls.length}枚の高画質画像を取得 (${pickedIdx + 1}/${gal.length})`
              })
            : pickLang({
                ar: `✨ تم ترتيب أفضل ${gal.length} صورة متاحة للشخصية`,
                en: `✨ Ranked top ${gal.length} images available`,
                fr: `✨ Meilleures ${gal.length} images classées`,
                ja: `✨ 利用可能なベスト${gal.length}枚を更新しました`
              });
          showToast(msg);
        }
      } finally {
        if (rBtn) {
          rBtn.disabled = false;
          rBtn.textContent = t("btn_refresh_art");
        }
      }
    };

    window._monarchCycleEpicArt = async function (charObj, modal, btnEl = null) {
      if (!charObj || !charObj.id) return;
      const cid = Number(charObj.id);
      const btn = btnEl || document.getElementById("btnCycleEpicArt");
      if (btn) {
        btn.disabled = true;
        btn.textContent = t("btn_epic_loading");
      }

      try {
        let rec = epicArtMap[cid];
        const hasGallery = rec && Array.isArray(rec.gallery) && rec.gallery.length >= 2;
        const activeClean = upgradeImageUrl(charObj.image || "");
        const idxMatch = hasGallery ? rec.gallery.findIndex((u) => upgradeImageUrl(u) === activeClean) : -1;

        // إذا كانت هذه هي الصورة الأخيرة في المعرض أو ليس لدينا معرض كافٍ، نقوم تلقائياً بالبحث والتعمق لجلب صور أسطورية جديدة!
        if (!hasGallery || (idxMatch >= 0 && idxMatch >= rec.gallery.length - 1)) {
          if (navigator.onLine && typeof window._monarchFindBetterEpicArt === "function") {
            await window._monarchFindBetterEpicArt(charObj, modal, btn, btn);
            return;
          }
        }

        if (!hasGallery && navigator.onLine) {
          await fetchVerifiedEpicGallery(charObj, true, 0, []);
          rec = epicArtMap[cid];
        }

        const gallery = (Array.isArray(rec?.gallery) && rec.gallery.length) ? rec.gallery.slice(0, MAX_EPIC_GALLERY) : [];
        if (gallery.length < 2) {
          syncEpicBtnLabel(charObj, btn);
          renderEpicStrip(charObj, modal, btn);
          const singleMsg = pickLang({
            ar: `🖼️ ${charObj.name}: تتوفر صورة موثقة حالياً؛ جاري البحث عن المزيد (1/1)`,
            en: `🖼️ ${charObj.name}: 1 verified portrait; searching for more (1/1)`,
            fr: `🖼️ ${charObj.name} : 1 image vérifiée ; recherche en cours (1/1)`,
            ja: `🖼️ ${charObj.name}: 確認済み画像1枚。さらに検索中 (1/1)`
          });
          showToast(singleMsg);
          if (navigator.onLine && typeof window._monarchFindBetterEpicArt === "function") {
            await window._monarchFindBetterEpicArt(charObj, modal, btn, btn);
          }
          return;
        }

        const baseIdx = idxMatch >= 0 ? idxMatch : Number(rec.idx || 0);
        const nextIdx = (baseIdx + 1) % gallery.length;
        await selectEpicArtAt(charObj, nextIdx, modal, btn);
      } finally {
        if (btn) btn.disabled = false;
      }
    };

    seedSettledExistingChars();

    // رصد تلقائي لأي شخصية أو نادرة جديدة تُضاف لاحقاً إلى الفهرس لمنحها أفضل صورة فخمة فورياً (ما لم يكن جلباً جماعياً للألبوم)
    const origCatalogSetFn = characterCatalog.set.bind(characterCatalog);
    characterCatalog.set = function (key, val) {
      const idKey = Number(key);
      const isNew = !characterCatalog.has(key);
      const ret = origCatalogSetFn(key, val);
      if (val && idKey && !val.origImage && val.image) val.origImage = upgradeImageUrl(val.image);
      if (!suppressAutoEpicQueue && isNew && val && idKey && shouldAutoApplyBestEpic(idKey, true)) {
        queueNewCharEpicUpgrade(val);
      }
      return ret;
    };

    // تنظيف فوري لمفاتيح v2..v8 القديمة عند الإقلاع
    try {
      ["monarch_epic_art_v2", "monarch_epic_art_v3", "monarch_epic_art_v4", "monarch_epic_art_v5", "monarch_epic_art_v6", "monarch_epic_art_v7", "monarch_epic_art_v8", "monarch_settled_chars_v1"].forEach((k) => {
        localStorage.removeItem(k);
      });
    } catch (_) {}

    window.addEventListener("online", () => {
      repairCorruptedPortraitsOnce().catch(() => {});
      seedEpicArtQueue();
      pumpEpicWorkers();
    });

    // تشغيل هادئ بعد استقرار الواجهة لجلب الصور الأسطورية تلقائياً دون إبطاء اللعبة
    setTimeout(async () => {
      await repairCorruptedPortraitsOnce().catch(() => {});
      seedEpicArtQueue();
      pumpEpicWorkers();
    }, 2200);
  })();

  /* === التحديث 11: نظام الدردشة المباشرة بين اللاعبين + البحث بالاسم + تخزين المحادثات === */
  (function initOnlineChatSystem() {
    const CHAT_STORE_KEY = "monarch_saved_chats_v1";
    const getRtDb = () => (typeof db !== "undefined" && db) || (window.firebase?.database ? firebase.database() : null);

    let savedChats = {};
    let activeChatPeer = null;
    let searchQuery = "";
    let searchResults = [];
    let searchDone = false;
    let inboxBound = false;
    let activeRoomRef = null;
    let activeRoomCb = null;

    const escHtml = (val) => String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    function loadSavedChats() {
      try {
        const parsed = JSON.parse(localStorage.getItem(CHAT_STORE_KEY) || "{}");
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          savedChats = parsed;
          return savedChats;
        }
      } catch (_) {}
      savedChats = {};
      return savedChats;
    }

    function persistSavedChats() {
      try {
        localStorage.setItem(CHAT_STORE_KEY, JSON.stringify(savedChats));
      } catch (_) {}
    }

    function getChatPairId(uid1, uid2) {
      const a = String(uid1 || "").trim();
      const b = String(uid2 || "").trim();
      if (!a || !b) return "";
      return [a, b].sort().join("__");
    }

    function totalUnreadCount() {
      return Object.values(savedChats || {}).reduce((sum, th) => sum + Number(th?.unread || 0), 0);
    }

    function refreshChatTabBadge() {
      const btn = document.getElementById("btnOnlineTabChat");
      if (!btn) return;
      const unread = totalUnreadCount();
      btn.innerHTML = `${t("online_tab_chat")}${unread > 0 ? ` <span style="display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:0.68rem;font-weight:900;margin-inline-start:4px;">${unread > 99 ? "99+" : unread}</span>` : ""}`;
    }

    function ensureOnlineChatUi() {
      const onlineView = document.getElementById("viewOnline");
      if (!onlineView) return false;

      const subTabs = onlineView.querySelector(".sub-tab")?.parentElement;
      if (subTabs && !document.getElementById("btnOnlineTabChat")) {
        const btn = document.createElement("button");
        btn.id = "btnOnlineTabChat";
        btn.type = "button";
        btn.className = "sub-tab";
        btn.dataset.online = "chat";
        btn.addEventListener("click", () => switchOnlineSubTab("chat"));
        subTabs.appendChild(btn);
      }
      refreshChatTabBadge();

      const leadersPane = document.getElementById("onlineLeadersPane");
      if (!document.getElementById("onlineChatPane")) {
        const pane = document.createElement("div");
        pane.id = "onlineChatPane";
        pane.className = "online-pane panel-card";
        if (leadersPane && leadersPane.parentElement === onlineView) {
          leadersPane.insertAdjacentElement("afterend", pane);
        } else {
          onlineView.appendChild(pane);
        }
      }
      bindInboxListener();
      return true;
    }

    function saveChatThread(peer, msgObj = null, markRead = false) {
      if (!peer || !peer.uid) return null;
      const pid = String(peer.uid);
      const cur = savedChats[pid] || {
        peerUid: pid,
        peerName: peer.name || "Player",
        peerAvatar: peer.avatar || "",
        lastText: "",
        lastSenderUid: "",
        updatedAt: Date.now(),
        unread: 0,
        messages: []
      };
      if (peer.name) cur.peerName = peer.name;
      if (peer.avatar) cur.peerAvatar = peer.avatar;

      if (msgObj && msgObj.text) {
        const msgs = Array.isArray(cur.messages) ? cur.messages : [];
        const msgId = String(msgObj.id || `${msgObj.ts}_${msgObj.senderUid}`);
        if (!msgs.some((m) => String(m.id) === msgId)) {
          msgs.push({
            id: msgId,
            senderUid: String(msgObj.senderUid || ""),
            senderName: String(msgObj.senderName || ""),
            text: String(msgObj.text || ""),
            ts: Number(msgObj.ts || Date.now())
          });
          msgs.sort((a, b) => Number(a.ts || 0) - Number(b.ts || 0));
          cur.messages = msgs.slice(-120);
        }
        cur.lastText = String(msgObj.text || "");
        cur.lastSenderUid = String(msgObj.senderUid || "");
        cur.updatedAt = Math.max(Number(cur.updatedAt || 0), Number(msgObj.ts || Date.now()));
      }
      if (markRead) cur.unread = 0;
      savedChats[pid] = cur;
      persistSavedChats();
      refreshChatTabBadge();
      return cur;
    }

    function deleteSavedChat(peerUid) {
      const pid = String(peerUid || "");
      if (!pid) return;
      delete savedChats[pid];
      if (activeChatPeer?.uid === pid) {
        detachActiveRoom();
        activeChatPeer = null;
      }
      persistSavedChats();
      refreshChatTabBadge();
      const database = getRtDb();
      if (database && navigator.onLine && state?.uid) {
        database.ref(`userChats/${state.uid}/${pid}`).remove().catch(() => {});
      }
      renderChatPane();
    }

    async function searchPlayersByName(queryStr) {
      const cleanQ = String(queryStr || "").trim().toLowerCase();
      if (!cleanQ) {
        searchResults = [];
        searchDone = false;
        return [];
      }

      const byUid = new Map();
      const pushCandidate = (p) => {
        if (!p || !p.uid || String(p.uid) === String(state?.uid)) return;
        const nm = String(p.name || "").trim();
        if (!nm || !nm.toLowerCase().includes(cleanQ)) return;
        if (!byUid.has(String(p.uid))) {
          byUid.set(String(p.uid), {
            uid: String(p.uid),
            name: nm,
            avatar: p.avatar || "",
            trophies: Number(p.trophies || 0),
            online: typeof isLeaderboardPlayerOnline === "function" ? isLeaderboardPlayerOnline(p) : false
          });
        }
      };

      (Array.isArray(leaderboardPlayersCache) ? leaderboardPlayersCache : []).forEach(pushCandidate);
      Object.values(savedChats || {}).forEach((th) => {
        if (th?.peerUid && th?.peerName) {
          pushCandidate({ uid: th.peerUid, name: th.peerName, avatar: th.peerAvatar || "" });
        }
      });

      const database = getRtDb();
      if (database && navigator.onLine) {
        try {
          const snap = await database.ref("players").once("value");
          if (snap && typeof snap.forEach === "function") {
            snap.forEach((child) => {
              const v = typeof child.val === "function" ? child.val() : child;
              if (v && (v.uid || child.key)) {
                pushCandidate({ ...v, uid: v.uid || child.key });
              }
            });
          } else if (snap && typeof snap.val === "function" && snap.val()) {
            Object.entries(snap.val()).forEach(([k, v]) => {
              if (v) pushCandidate({ ...v, uid: v.uid || k });
            });
          }
        } catch (_) {}
      }

      searchResults = Array.from(byUid.values())
        .sort((a, b) => (Number(b.online) - Number(a.online)) || (b.trophies - a.trophies))
        .slice(0, 20);
      searchDone = true;
      return searchResults;
    }

    function detachActiveRoom() {
      if (activeRoomRef && activeRoomCb && typeof activeRoomRef.off === "function") {
        try { activeRoomRef.off("value", activeRoomCb); } catch (_) {}
      }
      activeRoomRef = null;
      activeRoomCb = null;
    }

    function bindActiveRoom(peer) {
      detachActiveRoom();
      const database = getRtDb();
      if (!database || !state?.uid || !peer?.uid) return;
      const pairId = getChatPairId(state.uid, peer.uid);
      if (!pairId) return;

      activeRoomRef = database.ref(`chats/${pairId}/messages`).limitToLast(60);
      activeRoomCb = (snap) => {
        if (!snap || typeof snap.exists !== "function" || !snap.exists()) return;
        const raw = snap.val() || {};
        const arr = Object.entries(raw)
          .map(([k, v]) => ({
            id: v?.id || k,
            senderUid: String(v?.senderUid || ""),
            senderName: String(v?.senderName || ""),
            text: String(v?.text || ""),
            ts: Number(v?.ts || 0)
          }))
          .filter((m) => m.text)
          .sort((a, b) => a.ts - b.ts);

        arr.forEach((m) => saveChatThread(peer, m, true));
        if (savedChats[peer.uid]) {
          savedChats[peer.uid].unread = 0;
          persistSavedChats();
        }
        database.ref(`userChats/${state.uid}/${peer.uid}/unread`).set(0).catch(() => {});
        refreshChatTabBadge();
        if (activeChatPeer?.uid === peer.uid && document.getElementById("onlineChatPane")?.classList.contains("active")) {
          renderChatPane();
        }
      };
      activeRoomRef.on("value", activeRoomCb);
    }

    function bindInboxListener() {
      if (inboxBound) return;
      const database = getRtDb();
      if (!database || !state?.uid) return;
      inboxBound = true;
      database.ref(`userChats/${state.uid}`).on("value", (snap) => {
        if (!snap || (typeof snap.exists === "function" && !snap.exists())) return;
        const val = typeof snap.val === "function" ? (snap.val() || {}) : {};
        Object.entries(val).forEach(([peerUid, info]) => {
          if (!info || !peerUid) return;
          const prev = savedChats[peerUid] || {
            peerUid,
            peerName: info.peerName || "Player",
            peerAvatar: info.peerAvatar || "",
            messages: []
          };
          prev.peerName = info.peerName || prev.peerName || "Player";
          prev.peerAvatar = info.peerAvatar || prev.peerAvatar || "";
          if (info.lastText) prev.lastText = String(info.lastText);
          if (info.lastSenderUid) prev.lastSenderUid = String(info.lastSenderUid);
          if (info.updatedAt) prev.updatedAt = Math.max(Number(prev.updatedAt || 0), Number(info.updatedAt || 0));
          prev.unread = (activeChatPeer?.uid === peerUid) ? 0 : Math.max(0, Number(info.unread || 0));
          savedChats[peerUid] = prev;
        });
        persistSavedChats();
        refreshChatTabBadge();
        if (document.getElementById("onlineChatPane")?.classList.contains("active") && !activeChatPeer) {
          renderChatPane();
        }
      });
    }

    function openPeerConversation(peer) {
      if (!peer || !peer.uid || String(peer.uid) === String(state?.uid)) return;
      const cleanPeer = {
        uid: String(peer.uid),
        name: String(peer.name || "Player"),
        avatar: String(peer.avatar || "")
      };
      activeChatPeer = cleanPeer;
      saveChatThread(cleanPeer, null, true);
      const database = getRtDb();
      if (database && navigator.onLine && state?.uid) {
        database.ref(`userChats/${state.uid}/${cleanPeer.uid}/unread`).set(0).catch(() => {});
        bindActiveRoom(cleanPeer);
      }
      renderChatPane();
    }

    async function sendChatMessage(rawText) {
      if (!activeChatPeer || !activeChatPeer.uid) return false;
      const txt = String(rawText || "").trim().slice(0, 400);
      if (!txt) return false;
      const now = Date.now();
      const msgObj = {
        id: `m_${now}_${Math.random().toString(36).slice(2, 7)}`,
        senderUid: String(state?.uid || "me"),
        senderName: String(state?.name || "Player"),
        text: txt,
        ts: now
      };
      saveChatThread(activeChatPeer, msgObj, true);

      const database = getRtDb();
      if (database && navigator.onLine && state?.uid) {
        const pairId = getChatPairId(state.uid, activeChatPeer.uid);
        if (pairId) {
          database.ref(`chats/${pairId}/messages`).push(msgObj).catch(() => {});
          database.ref(`userChats/${state.uid}/${activeChatPeer.uid}`).set({
            peerUid: activeChatPeer.uid,
            peerName: activeChatPeer.name,
            peerAvatar: activeChatPeer.avatar || "",
            lastText: txt,
            lastSenderUid: state.uid,
            updatedAt: now,
            unread: 0
          }).catch(() => {});
          database.ref(`userChats/${activeChatPeer.uid}/${state.uid}`).transaction((cur) => ({
            peerUid: state.uid,
            peerName: state.name || "Player",
            peerAvatar: state.avatar || "",
            lastText: txt,
            lastSenderUid: state.uid,
            updatedAt: now,
            unread: Number(cur?.unread || 0) + 1
          })).catch(() => {});
        }
      }
      renderChatPane();
      return true;
    }

    function fmtChatTime(ts) {
      if (!ts) return "";
      try {
        const d = new Date(Number(ts));
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        return `${hh}:${mm}`;
      } catch (_) {
        return "";
      }
    }

    function renderChatPane() {
      const pane = document.getElementById("onlineChatPane");
      if (!pane) return;
      refreshChatTabBadge();

      if (activeChatPeer) {
        const thread = savedChats[activeChatPeer.uid] || { peerUid: activeChatPeer.uid, peerName: activeChatPeer.peerName || activeChatPeer.name, messages: [] };
        const msgs = Array.isArray(thread.messages) ? thread.messages : [];
        const peerAv = activeChatPeer.avatar || thread.peerAvatar || "";
        const cachedPeer = (leaderboardPlayersCache || []).find((p) => p.uid === activeChatPeer.uid);
        const isOn = cachedPeer && typeof isLeaderboardPlayerOnline === "function" ? isLeaderboardPlayerOnline(cachedPeer) : false;

        pane.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:10px;border-bottom:1px solid #334155;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <button type="button" id="btnChatBack" class="mpro-btn" style="padding:5px 9px;font-size:0.75rem;">${t("chat_back")}</button>
              ${peerAv
                ? `<img referrerpolicy="no-referrer" src="${resolveImgForOffline(peerAv)}" alt="" style="width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:top center;border:1.5px solid #38bdf8;flex-shrink:0;" />`
                : `<div class="hud-avatar-fallback" style="width:36px;height:36px;font-size:1rem;">👤</div>`}
              <div style="min-width:0;">
                <div style="font-weight:900;font-size:0.9rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(activeChatPeer.name)}</div>
                <div style="font-size:0.7rem;color:${isOn ? "#4ade80" : "#94a3b8"};">${isOn ? t("lb_online") : t("lb_offline")}</div>
              </div>
            </div>
            <button type="button" id="btnChatClearThread" class="mpro-btn" style="padding:5px 8px;font-size:0.72rem;background:rgba(239,68,68,0.18);border-color:rgba(239,68,68,0.45);color:#fca5a5;">${t("chat_clear_btn")}</button>
          </div>

          ${!navigator.onLine ? `<div style="font-size:0.74rem;color:#fbbf24;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);border-radius:8px;padding:6px 10px;margin-bottom:8px;">${t("chat_offline_note")}</div>` : ""}

          <div id="chatMessagesList" style="height:265px;overflow-y:auto;padding:8px;background:#090d16;border:1px solid #1e293b;border-radius:12px;display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
            ${
              msgs.length
                ? msgs.map((m) => {
                    const mine = String(m.senderUid) === String(state?.uid);
                    return `
                      <div style="display:flex;flex-direction:column;align-items:${mine ? "flex-end" : "flex-start"};">
                        <div style="max-width:82%;padding:8px 11px;border-radius:12px;font-size:0.84rem;line-height:1.4;word-break:break-word;background:${mine ? "linear-gradient(135deg,#0284c7,#2563eb)" : "#1e293b"};color:#f8fafc;border:1px solid ${mine ? "rgba(56,189,248,0.45)" : "#334155"};">
                          <div>${escHtml(m.text)}</div>
                          <div style="font-size:0.65rem;color:${mine ? "rgba(224,242,254,0.8)" : "#94a3b8"};margin-top:3px;text-align:end;" class="ltr-num">${fmtChatTime(m.ts)}</div>
                        </div>
                      </div>
                    `;
                  }).join("")
                : `<p class="muted-text" style="text-align:center;margin:auto;">${t("chat_no_msgs")}</p>`
            }
          </div>

          <div style="display:flex;gap:8px;align-items:center;">
            <input type="text" id="chatMsgInput" maxlength="400" placeholder="${t("chat_type_ph")}" style="flex:1;padding:9px 12px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.85rem;" />
            <button type="button" id="btnChatSendMsg" class="mpro-btn" style="padding:9px 14px;">${t("chat_send")}</button>
          </div>
        `;

        const box = pane.querySelector("#chatMessagesList");
        if (box) box.scrollTop = box.scrollHeight;

        pane.querySelector("#btnChatBack")?.addEventListener("click", () => {
          detachActiveRoom();
          activeChatPeer = null;
          renderChatPane();
        });
        pane.querySelector("#btnChatClearThread")?.addEventListener("click", () => {
          deleteSavedChat(activeChatPeer.uid);
        });
        const submitMsg = () => {
          const inp = pane.querySelector("#chatMsgInput");
          if (!inp) return;
          const v = inp.value;
          if (!v.trim()) return;
          inp.value = "";
          sendChatMessage(v);
        };
        pane.querySelector("#btnChatSendMsg")?.addEventListener("click", submitMsg);
        pane.querySelector("#chatMsgInput")?.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submitMsg();
          }
        });
        return;
      }

      const threads = Object.values(savedChats || {}).sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));

      pane.innerHTML = `
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
          <input type="text" id="chatSearchPlayerInput" value="${escHtml(searchQuery)}" placeholder="${t("chat_search_ph")}" style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:0.84rem;" />
          <button type="button" id="btnChatSearchPlayer" class="mpro-btn">${t("chat_search_btn")}</button>
        </div>

        ${
          searchDone
            ? `<div style="margin-bottom:12px;">
                <div style="font-weight:800;font-size:0.8rem;color:#38bdf8;margin-bottom:6px;">${t("chat_search_results")} (${searchResults.length})</div>
                ${
                  searchResults.length
                    ? searchResults.map((p, idx) => `
                        <div class="mpro-card" data-chat-pick-res="${idx}" style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:6px;">
                          ${p.avatar
                            ? `<img referrerpolicy="no-referrer" src="${resolveImgForOffline(p.avatar)}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;object-position:top center;border:1.5px solid #38bdf8;flex-shrink:0;" />`
                            : `<div class="hud-avatar-fallback" style="width:40px;height:40px;font-size:1.1rem;">👤</div>`}
                          <div style="flex:1;min-width:0;">
                            <div style="font-weight:800;font-size:0.86rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(p.name)}</div>
                            <div style="font-size:0.72rem;color:${p.online ? "#4ade80" : "#94a3b8"};">${p.online ? t("lb_online") : t("lb_offline")} • 🏆 <span class="ltr-num">${fmtCompact(p.trophies || 0)}</span></div>
                          </div>
                          <button type="button" class="mpro-btn" style="padding:5px 10px;font-size:0.74rem;">${t("chat_btn")}</button>
                        </div>
                      `).join("")
                    : `<p class="muted-text" style="margin:6px 0;font-size:0.78rem;">${t("chat_no_results")}</p>`
                }
              </div>`
            : ""
        }

        <div style="font-weight:900;font-size:0.84rem;color:#fbbf24;margin-bottom:8px;">${t("chat_saved_title")} (<span class="ltr-num">${threads.length}</span>)</div>
        ${
          threads.length
            ? threads.map((th) => {
                const preview = th.lastText
                  ? `${th.lastSenderUid === state?.uid ? `${t("chat_you")}: ` : ""}${th.lastText}`
                  : t("chat_no_msgs");
                return `
                  <div class="mpro-card" data-chat-open-uid="${escHtml(th.peerUid)}" style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:7px;">
                    ${th.peerAvatar
                      ? `<img referrerpolicy="no-referrer" src="${resolveImgForOffline(th.peerAvatar)}" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top center;border:1.5px solid #f59e0b;flex-shrink:0;" />`
                      : `<div class="hud-avatar-fallback" style="width:44px;height:44px;font-size:1.1rem;">👤</div>`}
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                        <span style="font-weight:800;font-size:0.88rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(th.peerName || "Player")}</span>
                        <span style="font-size:0.68rem;color:#94a3b8;" class="ltr-num">${fmtChatTime(th.updatedAt)}</span>
                      </div>
                      <div style="font-size:0.75rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${escHtml(preview)}</div>
                    </div>
                    ${Number(th.unread || 0) > 0 ? `<span style="min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#ef4444;color:#fff;font-size:0.7rem;font-weight:900;display:inline-flex;align-items:center;justify-content:center;">${th.unread}</span>` : ""}
                    <button type="button" data-chat-del-uid="${escHtml(th.peerUid)}" class="mpro-btn" style="padding:5px 8px;font-size:0.72rem;background:rgba(239,68,68,0.16);border-color:rgba(239,68,68,0.4);color:#fca5a5;">🗑️</button>
                  </div>
                `;
              }).join("")
            : `<p class="muted-text" style="text-align:center;padding:18px 8px;">${t("chat_empty_saved")}</p>`
        }
      `;

      const runSearch = async () => {
        const inp = pane.querySelector("#chatSearchPlayerInput");
        searchQuery = inp ? inp.value : "";
        await searchPlayersByName(searchQuery);
        renderChatPane();
      };
      pane.querySelector("#btnChatSearchPlayer")?.addEventListener("click", runSearch);
      pane.querySelector("#chatSearchPlayerInput")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          runSearch();
        }
      });

      pane.querySelectorAll("[data-chat-pick-res]").forEach((row) => {
        row.addEventListener("click", () => {
          const p = searchResults[Number(row.dataset.chatPickRes)];
          if (p) openPeerConversation(p);
        });
      });

      pane.querySelectorAll("[data-chat-open-uid]").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("[data-chat-del-uid]")) return;
          const uid = row.dataset.chatOpenUid;
          const th = savedChats[uid];
          if (th) openPeerConversation({ uid: th.peerUid, name: th.peerName, avatar: th.peerAvatar });
        });
      });

      pane.querySelectorAll("[data-chat-del-uid]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteSavedChat(btn.dataset.chatDelUid);
        });
      });
    }

    loadSavedChats();
    window._monarchEnsureOnlineChatUi = ensureOnlineChatUi;
    window._monarchRenderOnlineChatPane = renderChatPane;
    window._monarchRefreshChatUi = () => {
      refreshChatTabBadge();
      if (document.getElementById("onlineChatPane")?.classList.contains("active")) {
        renderChatPane();
      }
    };
    window._monarchOpenChatWithPeer = (peer) => {
      if (!peer || !peer.uid) return;
      if (typeof switchMainTab === "function") switchMainTab("viewOnline");
      ensureOnlineChatUi();
      if (typeof switchOnlineSubTab === "function") switchOnlineSubTab("chat");
      openPeerConversation(peer);
    };

    if (typeof globalThis !== "undefined") {
      globalThis.__monarchChatApi = {
        getChatPairId,
        searchPlayersByName,
        getSavedChats: () => ({ ...savedChats }),
        saveChatThread,
        deleteSavedChat,
        openPeerConversation,
        sendChatMessage,
        getActivePeer: () => activeChatPeer,
        ensureOnlineChatUi
      };
    }

    if (typeof document !== "undefined") {
      ensureOnlineChatUi();
    }
    if (typeof window !== "undefined") {
      window.addEventListener("online", bindInboxListener);
    }
  })();

})();

function forceOfflineEnterApp() {
  const btnStart = document.getElementById("btnStartGame");
  const startScreen = document.getElementById("startScreen");
  const appShell = document.getElementById("appShell");
  if (!btnStart || btnStart.dataset.offlineBound === "1") return;
  btnStart.dataset.offlineBound = "1";
  btnStart.addEventListener("click", () => {
    if (startScreen) { startScreen.classList.add("hidden"); startScreen.style.display = "none"; }
    if (appShell) { appShell.classList.remove("hidden"); appShell.style.display = ""; }
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", forceOfflineEnterApp);
else forceOfflineEnterApp();
window.addEventListener("load", forceOfflineEnterApp);
