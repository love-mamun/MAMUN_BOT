(function () {
  "use strict";

  const I18N = {
    en: {
      brand: "MAMUN_BOT",
      navOverview: "Overview",
      navCommands: "Commands",
      navModeration: "Moderation",
      navSchedules: "Schedules & AI",
      restartBot: "Restart Bot",
      stopBot: "Stop Bot",
      signOut: "Sign Out",
      openConsole: "Open Admin Console",
      backPublic: "Public Profile",
      langToggle: "বাংলা",
      themeLight: "Light",
      themeDark: "Dark",
      roleSubtitle: "Developer | Bot Maker | Technology Enthusiast",
      contactMe: "Contact Me",
      claimTitle: "First-Run Admin Setup",
      claimDesc: "Create an admin passcode (minimum 6 characters) to protect the live bot dashboard.",
      loginTitle: "Admin Console Sign In",
      loginDesc: "Enter your admin passcode or ADMIN_PASSCODE environment secret.",
      passcodeLabel: "Admin Passcode",
      confirmLabel: "Confirm Passcode",
      claimBtn: "Set Passcode & Unlock",
      loginBtn: "Unlock Console",
      cancelBtn: "Cancel",
      workerState: "Bot Worker",
      cookieHealth: "Cookie Health",
      activityToday: "Today Activity",
      infraStatus: "Storage & Gemini",
      cookiePanelTitle: "Cookie Health & Zero-Downtime Hot-Swap",
      cookiePanelDesc: "Paste a fresh FB3STATE JSON array, Base64 appstate, or cookie string to verify and apply live without redeploying.",
      cookieInputLabel: "FB3STATE Cookie Payload",
      testCookieBtn: "Test Cookie",
      applyCookieBtn: "Verify & Hot-Swap",
      configPanelTitle: "Bot Identity & Language",
      botNameLabel: "Bot Name",
      prefixLabel: "Command Prefix",
      defaultLangLabel: "Default Reply Language",
      saveConfigBtn: "Save Config",
      chartTitle: "7-Day Message & Command Volume",
      topCommandsTitle: "Top Commands Today",
      topUsersTitle: "Most Active Members Today",
      conflictsTitle: "Passive Listener Conflict Guard",
      conflictsDesc: "Modules that reply to plain keywords without a prefix can double-reply when active together.",
      commandsTableTitle: "Registered Command & Event Modules",
      searchCommandsPlaceholder: "Search command, file, or category...",
      moderationTitle: "Group Shield, Flood Gate & Welcome Rules",
      threadSelectLabel: "Select Group Thread ID",
      addThreadLabel: "Or Enter Thread ID",
      addThreadBtn: "Load Thread",
      saveThreadBtn: "Save Group Rules",
      warningsTitle: "Member Warnings",
      clearWarnBtn: "Clear",
      schedulesTitle: "Scheduled Broadcasts & Prayer Timers",
      schedulesDesc: "Schedules run in Asia/Dhaka time when the Messenger worker is online.",
      addScheduleBtn: "Create Schedule",
      aiSandboxTitle: "Gemini 4 Hydrogen Sandbox",
      aiSandboxDesc: "Uses the server-side GEMINI_API_KEY configured in your environment.",
      askAiBtn: "Test AI Reply",
      ttsSandboxTitle: "Gemini Voice Note (WAV TTS) Tester",
      playTtsBtn: "Generate Voice WAV",
      enable: "Enable",
      disable: "Disable",
      passiveOn: "Passive On",
      passiveOff: "Passive Off",
      deleteBtn: "Delete",
      noData: "No records yet.",
      allCategories: "All Categories",
      ytPanelTitle: "YouTube Cookies & Direct Stream Tester",
      ytPanelDesc: "Paste Netscape cookies.txt or browser JSON cookies to bypass YouTube cloud blocks without restarting.",
      ytInputLabel: "YOUTUBE_COOKIES Payload (Netscape or JSON)",
      ytTestUrlLabel: "Optional Test YouTube URL",
      ytTestBtn: "Test Stream",
      ytApplyBtn: "Save Cookies",
      ytClearBtn: "Clear",
      statusMap: {
        running: "Online",
        waiting_cookie: "Waiting for Cookie",
        stopped: "Stopped",
        restarting: "Restarting",
        initializing: "Initializing",
        error: "Worker Error",
        ok: "Valid Session",
        session_expired: "Session Expired",
        missing_c_user: "Missing c_user",
        missing_xs: "Missing xs",
        empty_appstate: "Missing Cookie",
        uninitialized: "Not Loaded"
      }
    },
    bn: {
      brand: "MAMUN_BOT",
      navOverview: "ওভারভিউ",
      navCommands: "কমান্ড",
      navModeration: "মডারেশন",
      navSchedules: "শিডিউল ও AI",
      restartBot: "বট রিস্টার্ট",
      stopBot: "বট থামান",
      signOut: "লগ আউট",
      openConsole: "এডমিন কনসোল খুলুন",
      backPublic: "পাবলিক প্রোফাইল",
      langToggle: "English",
      themeLight: "লাইট",
      themeDark: "ডার্ক",
      roleSubtitle: "ডেভেলপার | বট মেকার | প্রযুক্তি অনুরাগী",
      contactMe: "যোগাযোগ করুন",
      claimTitle: "প্রথমবার এডমিন পাসকোড সেটআপ",
      claimDesc: "লাইভ ড্যাশবোর্ড সুরক্ষিত রাখতে কমপক্ষে ৬ অক্ষরের এডমিন পাসকোড তৈরি করুন।",
      loginTitle: "এডমিন কনসোল লগইন",
      loginDesc: "আপনার এডমিন পাসকোড অথবা ADMIN_PASSCODE দিন।",
      passcodeLabel: "এডমিন পাসকোড",
      confirmLabel: "পাসকোড নিশ্চিত করুন",
      claimBtn: "পাসকোড সেট করে আনলক করুন",
      loginBtn: "কনসোল আনলক করুন",
      cancelBtn: "বাতিল",
      workerState: "বট ওয়ার্কার",
      cookieHealth: "কুকি অবস্থা",
      activityToday: "আজকের অ্যাক্টিভিটি",
      infraStatus: "স্টোরেজ ও জেমিনি",
      cookiePanelTitle: "কুকি ডায়াগনস্টিকস ও জিরো-ডাউনটাইম হট-সোয়াপ",
      cookiePanelDesc: "নতুন FB3STATE JSON, Base64 অথবা কুকি স্ট্রিং দিয়ে রি-ডিপ্লয় ছাড়াই লাইভ যাচাই ও আপডেট করুন।",
      cookieInputLabel: "FB3STATE কুকি ডেটা",
      testCookieBtn: "কুকি যাচাই",
      applyCookieBtn: "যাচাই ও হট-সোয়াপ",
      configPanelTitle: "বটের নাম ও ভাষা সেটিংস",
      botNameLabel: "বটের নাম",
      prefixLabel: "কমান্ড প্রিফিক্স",
      defaultLangLabel: "ডিফল্ট রিপ্লাই ভাষা",
      saveConfigBtn: "সেভ করুন",
      chartTitle: "৭ দিনের মেসেজ ও কমান্ড গ্রাফ",
      topCommandsTitle: "আজকের শীর্ষ কমান্ড",
      topUsersTitle: "আজকের সক্রিয় সদস্য",
      conflictsTitle: "প্যাসিভ লিসেনার কনফ্লিক্ট গার্ড",
      conflictsDesc: "প্রিফিক্স ছাড়া কিওয়ার্ডে রিপ্লাই দেওয়া একাধিক মডিউল চালু থাকলে ডাবল রিপ্লাই হতে পারে।",
      commandsTableTitle: "সকল কমান্ড ও প্যাসিভ ইভেন্ট মডিউল",
      searchCommandsPlaceholder: "কমান্ড, ফাইল বা ক্যাটাগরি খুঁজুন...",
      moderationTitle: "গ্রুপ শিল্ড, ফ্লাড গার্ড ও ওয়েলকাম সেটিংস",
      threadSelectLabel: "গ্রুপ থ্রেড আইডি নির্বাচন করুন",
      addThreadLabel: "অথবা নতুন থ্রেড আইডি লিখুন",
      addThreadBtn: "লোড করুন",
      saveThreadBtn: "গ্রুপ রুল সেভ করুন",
      warningsTitle: "সদস্যদের ওয়ার্নিং তালিকা",
      clearWarnBtn: "মুছুন",
      schedulesTitle: "শিডিউল ব্রডকাস্ট ও নামাজের রিমাইন্ডার",
      schedulesDesc: "মেসেঞ্জার ওয়ার্কার চালু থাকলে ঢাকা টাইমজোনে অটোমেটিক পাঠানো হয়।",
      addScheduleBtn: "নতুন শিডিউল তৈরি করুন",
      aiSandboxTitle: "Gemini 4 Hydrogen টেস্টার",
      aiSandboxDesc: "সার্ভারে সেট করা GEMINI_API_KEY ব্যবহার করে নিরাপদে উত্তর পরীক্ষা করুন।",
      askAiBtn: "AI রিপ্লাই টেস্ট",
      ttsSandboxTitle: "Gemini ভয়েস নোট (WAV TTS) টেস্টার",
      playTtsBtn: "ভয়েস WAV তৈরি করুন",
      enable: "চালু করুন",
      disable: "বন্ধ করুন",
      passiveOn: "প্যাসিভ চালু",
      passiveOff: "প্যাসিভ বন্ধ",
      deleteBtn: "মুছুন",
      noData: "এখনো কোনো ডেটা নেই।",
      allCategories: "সকল ক্যাটাগরি",
      ytPanelTitle: "ইউটিউব কুকি ও ডিরেক্ট স্ট্রিম টেস্টার",
      ytPanelDesc: "ক্লাউড ব্লক এড়িয়ে ডিরেক্ট ভিডিও/অডিও ডাউনলোডের জন্য Netscape cookies.txt বা JSON কুকি দিন।",
      ytInputLabel: "YOUTUBE_COOKIES ডেটা (Netscape বা JSON)",
      ytTestUrlLabel: "টেস্ট ইউটিউব লিংক (ঐচ্ছিক)",
      ytTestBtn: "স্ট্রিম টেস্ট",
      ytApplyBtn: "কুকি সেভ",
      ytClearBtn: "মুছুন",
      statusMap: {
        running: "অনলাইন",
        waiting_cookie: "কুকির অপেক্ষায়",
        stopped: "বন্ধ আছে",
        restarting: "রিস্টার্ট হচ্ছে",
        initializing: "শুরু হচ্ছে",
        error: "ত্রুটি",
        ok: "কুকি সচল",
        session_expired: "কুকি মেয়াদোত্তীর্ণ",
        missing_c_user: "c_user নেই",
        missing_xs: "xs নেই",
        empty_appstate: "কুকি দেওয়া নেই",
        uninitialized: "লোড হয়নি"
      }
    }
  };

  const state = {
    lang: "en",
    theme: "light",
    token: null, // Strictly kept in JS memory (never localStorage/sessionStorage)
    tab: "overview",
    publicStatus: null,
    overview: null,
    commandsData: null,
    commandSearch: "",
    commandCategoryFilter: "ALL",
    threads: [],
    selectedThreadId: "",
    schedules: [],
    notice: null,
    aiResult: "",
    ttsAudioSrc: "",
    cookieFeedback: null,
    ytFeedback: null,
    showAuthModal: false
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function statusLabel(code) {
    const map = (I18N[state.lang] && I18N[state.lang].statusMap) || I18N.en.statusMap;
    return map[code] || code || "unknown";
  }

  function statusClass(code) {
    if (code === "running" || code === "ok" || code === "postgresql") return "status-ok";
    if (code === "waiting_cookie" || code === "restarting" || code === "initializing" || code === "postgresql-pending") {
      return "status-warn";
    }
    if (
      code === "session_expired" ||
      code === "missing_c_user" ||
      code === "missing_xs" ||
      code === "error" ||
      code === "stopped"
    ) {
      return "status-danger";
    }
    return "status-muted";
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null) continue;
        if (k === "className") node.className = v;
        else if (k === "textContent") node.textContent = String(v);
        else if (k === "checked") node.checked = Boolean(v);
        else if (k === "value") node.value = String(v);
        else if (k === "disabled") node.disabled = Boolean(v);
        else if (k.startsWith("on") && typeof v === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (Array.isArray(children)) {
      for (const child of children) {
        if (child === null || child === undefined) continue;
        if (typeof child === "string" || typeof child === "number") {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    } else if (typeof children === "string" || typeof children === "number") {
      node.textContent = String(children);
    }
    return node;
  }

  function setNotice(message, type = "ok") {
    state.notice = { message, type };
    render();
  }

  async function api(url, opts = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    if (state.token) {
      headers.Authorization = `Bearer ${state.token}`;
    }
    const res = await fetch(url, {
      method: opts.method || "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid server response" }));
    if (res.status === 401 && state.token) {
      state.token = null;
      state.showAuthModal = true;
      render();
    }
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.data = data;
      throw err;
    }
    return data;
  }

  async function loadPublicStatus() {
    try {
      state.publicStatus = await api("/api/public/status");
    } catch (err) {
      setNotice(err.message, "error");
    }
    render();
  }

  async function loadAllAdminData() {
    if (!state.token) return;
    const [overview, commandsData, threadsRes, schedulesRes] = await Promise.all([
      api("/api/admin/overview"),
      api("/api/admin/commands"),
      api("/api/admin/threads"),
      api("/api/admin/schedules")
    ]);
    state.overview = overview;
    state.commandsData = commandsData;
    state.threads = threadsRes.threads || [];
    if (!state.selectedThreadId && state.threads.length > 0) {
      state.selectedThreadId = state.threads[0].threadID;
    }
    state.schedules = schedulesRes.schedules || [];
    render();
  }

  function toggleTheme() {
    state.theme = state.theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    render();
  }

  function toggleLang() {
    state.lang = state.lang === "en" ? "bn" : "en";
    render();
  }

  // ---- Auth Modal ----
  function renderAuthModal() {
    if (!state.showAuthModal) return null;
    const claimed = Boolean(state.publicStatus && state.publicStatus.claimed);
    const passInput = el("input", {
      type: "password",
      className: "input",
      autocomplete: claimed ? "current-password" : "new-password",
      placeholder: "••••••"
    });
    const confirmInput = el("input", {
      type: "password",
      className: "input",
      autocomplete: "new-password",
      placeholder: "••••••"
    });
    const errText = el("p", { className: "status-danger hidden", style: "margin: 8px 0 0; font-size: 13px;" });

    const submitForm = async (e) => {
      e.preventDefault();
      errText.classList.add("hidden");
      const passcode = passInput.value;
      if (!claimed) {
        if (passcode.length < 6) {
          errText.textContent = "Passcode must be at least 6 characters.";
          errText.classList.remove("hidden");
          return;
        }
        if (passcode !== confirmInput.value) {
          errText.textContent = "Passcodes do not match.";
          errText.classList.remove("hidden");
          return;
        }
      }
      try {
        const endpoint = claimed ? "/api/admin/login" : "/api/admin/claim";
        const res = await api(endpoint, { method: "POST", body: { passcode } });
        state.token = res.token;
        state.showAuthModal = false;
        state.notice = null;
        await loadPublicStatus();
        await loadAllAdminData();
      } catch (err) {
        errText.textContent = err.message;
        errText.classList.remove("hidden");
      }
    };

    const form = el("form", { onSubmit: submitForm }, [
      el("div", { className: "field" }, [
        el("label", { textContent: t("passcodeLabel") }),
        passInput
      ]),
      !claimed
        ? el("div", { className: "field" }, [
            el("label", { textContent: t("confirmLabel") }),
            confirmInput
          ])
        : null,
      errText,
      el("div", { className: "row-actions", style: "margin-top: 16px; justify-content: flex-end;" }, [
        el("button", {
          type: "button",
          className: "btn",
          textContent: t("cancelBtn"),
          onClick: () => {
            state.showAuthModal = false;
            render();
          }
        }),
        el("button", {
          type: "submit",
          className: "btn btn-primary",
          textContent: claimed ? t("loginBtn") : t("claimBtn")
        })
      ])
    ]);

    return el("div", { className: "modal-backdrop" }, [
      el("div", { className: "modal-box", role: "dialog", "aria-modal": "true" }, [
        el("h2", { className: "modal-title", textContent: claimed ? t("loginTitle") : t("claimTitle") }),
        el("p", { className: "panel-desc", textContent: claimed ? t("loginDesc") : t("claimDesc") }),
        form
      ])
    ]);
  }

  // ---- Public Landing View ----
  function renderPublicView() {
    const pub = state.publicStatus || {};
    const workerText = statusLabel(pub.workerState || "initializing");
    const cookieText = statusLabel(pub.cookieStatus || "uninitialized");

    return el("div", { className: "public-shell" }, [
      el("header", { className: "topbar" }, [
        el("div", { className: "topbar-brand", textContent: t("brand") }),
        el("nav", { className: "topbar-nav", "aria-label": "Owner Links" }, [
          el("a", {
            className: "nav-link",
            href: "https://www.facebook.com/hunterking42",
            target: "_blank",
            rel: "noopener noreferrer",
            textContent: "Facebook"
          }),
          el("a", {
            className: "nav-link",
            href: "https://github.com/love-mamun/MAMUN_BOT",
            target: "_blank",
            rel: "noopener noreferrer",
            textContent: "GitHub"
          }),
          el("a", {
            className: "nav-link",
            href: "mailto:almamunking72@gmail.com",
            textContent: t("contactMe")
          })
        ]),
        el("button", {
          type: "button",
          className: "btn btn-primary",
          textContent: t("openConsole"),
          onClick: () => {
            state.showAuthModal = true;
            render();
          }
        })
      ]),
      el("div", { className: "subbar" }, [
        el("div", {
          className: "subbar-meta",
          textContent: `${pub.botName || "Al Mamun khan (@hunterking42)"} · Prefix: ${pub.prefix || "/"}`
        }),
        el("div", { className: "subbar-controls" }, [
          el("button", { type: "button", className: "btn btn-sm", textContent: t("langToggle"), onClick: toggleLang }),
          el("button", {
            type: "button",
            className: "btn btn-sm",
            textContent: state.theme === "light" ? t("themeDark") : t("themeLight"),
            onClick: toggleTheme
          })
        ])
      ]),
      el("main", { className: "public-main" }, [
        el("section", { className: "profile-card" }, [
          el("div", { className: "profile-head" }, [
            el("div", { className: "avatar-box" }, [
              el("img", {
                className: "avatar-img",
                src: "/public/assets/owner-avatar.jpg",
                alt: "Al Mamun khan avatar"
              })
            ]),
            el("div", null, [
              el("h1", { className: "profile-title", textContent: "Al Mamun khan" }),
              el("p", { className: "profile-subtitle", textContent: `${t("roleSubtitle")} · FB: @hunterking42` })
            ])
          ]),
          el("div", { className: "meta-line" }, [
            el("span", { textContent: `${t("workerState")}: ` }),
            el("span", { className: statusClass(pub.workerState), textContent: workerText }),
            el("span", { textContent: " · " }),
            el("span", { textContent: `${t("cookieHealth")}: ` }),
            el("span", { className: statusClass(pub.cookieStatus), textContent: cookieText }),
            el("span", { textContent: " · " }),
            el("span", { className: "mono", textContent: `${pub.commandCount || 0} cmds` })
          ]),
          el("div", { className: "profile-links" }, [
            el("a", {
              href: "https://www.facebook.com/hunterking42",
              target: "_blank",
              rel: "noopener noreferrer",
              textContent: "Facebook (@hunterking42)"
            }),
            el("a", {
              href: "https://github.com/love-mamun/MAMUN_BOT",
              target: "_blank",
              rel: "noopener noreferrer",
              textContent: "GitHub Repository"
            }),
            el("a", { href: "mailto:almamunking72@gmail.com", textContent: t("contactMe") })
          ]),
          el("div", { className: "profile-actions" }, [
            el("span", {
              className: "status-muted mono",
              textContent: `Storage: ${pub.persistenceMode || "local-snapshot"} · Gemini AI: ${pub.geminiConfigured ? "Ready" : "Missing key"}`
            }),
            el("button", {
              type: "button",
              className: "btn btn-primary",
              textContent: t("openConsole"),
              onClick: () => {
                state.showAuthModal = true;
                render();
              }
            })
          ])
        ])
      ])
    ]);
  }

  // ---- Tab 1: Overview & Cookie Health ----
  function renderOverviewTab() {
    const ov = state.overview;
    if (!ov) return el("div", { className: "panel", textContent: "Loading..." });

    const cookieInput = el("textarea", {
      className: "textarea",
      placeholder: '[{"key":"c_user","value":"...","domain":"facebook.com"},{"key":"xs","value":"..."}]'
    });

    const handleTestCookie = async () => {
      try {
        const res = await api("/api/admin/cookie/test", {
          method: "POST",
          body: { rawCookie: cookieInput.value }
        });
        state.cookieFeedback = {
          ok: res.valid,
          text: `${res.message} (Entries: ${res.count}${res.uid ? ` · UID: ${res.uid}` : ""})`
        };
        render();
      } catch (err) {
        state.cookieFeedback = { ok: false, text: err.message };
        render();
      }
    };

    const handleApplyCookie = async () => {
      try {
        const res = await api("/api/admin/cookie/apply", {
          method: "POST",
          body: { rawCookie: cookieInput.value }
        });
        state.cookieFeedback = { ok: true, text: res.message };
        setNotice(res.message, "ok");
        await loadAllAdminData();
      } catch (err) {
        state.cookieFeedback = { ok: false, text: err.message };
        render();
      }
    };

    const botNameInput = el("input", { className: "input", value: ov.config.botName });
    const prefixInput = el("input", { className: "input mono", value: ov.config.prefix });
    const langSelect = el("select", { className: "select" }, [
      el("option", { value: "en", textContent: "English (en)" }),
      el("option", { value: "bn", textContent: "বাংলা (bn)" })
    ]);
    langSelect.value = ov.config.language || "en";

    const handleSaveConfig = async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/config", {
          method: "PATCH",
          body: {
            botName: botNameInput.value,
            prefix: prefixInput.value,
            language: langSelect.value
          }
        });
        setNotice("Global bot configuration updated.", "ok");
        await loadAllAdminData();
      } catch (err) {
        setNotice(err.message, "error");
      }
    };

    const series = (ov.analytics && ov.analytics.series) || [];
    const maxVal = series.reduce((m, r) => Math.max(m, r.messages + r.commands), 1);

    const kpis = el("div", { className: "kpi-grid" }, [
      el("div", { className: "panel" }, [
        el("div", { className: "kpi-label", textContent: t("workerState") }),
        el("div", { className: `kpi-value ${statusClass(ov.worker.state)}`, textContent: statusLabel(ov.worker.state) }),
        el("div", {
          className: "kpi-sub mono",
          textContent: `PID: ${ov.worker.pid || "—"} · Restarts: ${ov.worker.restarts}`
        })
      ]),
      el("div", { className: "panel" }, [
        el("div", { className: "kpi-label", textContent: t("cookieHealth") }),
        el("div", { className: `kpi-value ${statusClass(ov.cookie.status)}`, textContent: statusLabel(ov.cookie.status) }),
        el("div", {
          className: "kpi-sub mono",
          textContent: `Source: ${ov.cookie.source} · Keys: ${ov.cookie.count}`
        })
      ]),
      el("div", { className: "panel" }, [
        el("div", { className: "kpi-label", textContent: t("activityToday") }),
        el("div", {
          className: "kpi-value mono",
          textContent: `${ov.analytics.messagesToday} / ${ov.analytics.commandsToday}`
        }),
        el("div", {
          className: "kpi-sub",
          textContent: `Msgs / Cmds · ${ov.analytics.activeThreadsToday} active groups`
        })
      ]),
      el("div", { className: "panel" }, [
        el("div", { className: "kpi-label", textContent: t("infraStatus") }),
        el("div", {
          className: `kpi-value ${ov.geminiConfigured ? "status-ok" : "status-warn"}`,
          textContent: ov.geminiConfigured ? "Gemini Ready" : "Key Missing"
        }),
        el("div", {
          className: "kpi-sub mono",
          textContent: `DB: ${ov.persistenceMode} · ${ov.counts.commands} cmds (${ov.counts.conflicts} conflicts)`
        })
      ])
    ]);

    const cookieRows = (ov.cookie.keys || []).slice(0, 8).map((k) =>
      el("tr", null, [
        el("td", { className: "mono", textContent: k.key }),
        el("td", { className: "mono", textContent: k.domain }),
        el("td", { className: k.present ? "status-ok" : "status-danger", textContent: k.present ? "Present" : "Empty" })
      ])
    );

    const cookiePanel = el("section", { className: "panel" }, [
      el("div", { className: "panel-head" }, [
        el("h2", { className: "panel-title", textContent: t("cookiePanelTitle") }),
        el("span", { className: `mono ${statusClass(ov.cookie.status)}`, textContent: statusLabel(ov.cookie.status) })
      ]),
      el("p", { className: "panel-desc", textContent: t("cookiePanelDesc") }),
      el("p", { className: "panel-desc status-warn", textContent: ov.cookie.duplicateWarning }),
      el("div", { className: "field" }, [
        el("label", { textContent: t("cookieInputLabel") }),
        cookieInput
      ]),
      el("div", { className: "row-actions" }, [
        el("button", { type: "button", className: "btn", textContent: t("testCookieBtn"), onClick: handleTestCookie }),
        el("button", { type: "button", className: "btn btn-primary", textContent: t("applyCookieBtn"), onClick: handleApplyCookie })
      ]),
      state.cookieFeedback
        ? el("div", {
            className: `output-box ${state.cookieFeedback.ok ? "status-ok" : "status-danger"}`,
            textContent: state.cookieFeedback.text
          })
        : null,
      cookieRows.length > 0
        ? el("div", { className: "table-wrap", style: "margin-top: 14px;" }, [
            el("table", { className: "data-table" }, [
              el("thead", null, [
                el("tr", null, [el("th", { textContent: "Key" }), el("th", { textContent: "Domain" }), el("th", { textContent: "State" })])
              ]),
              el("tbody", null, cookieRows)
            ])
          ])
        : null
    ]);

    const configPanel = el("section", { className: "panel" }, [
      el("div", { className: "panel-head" }, [
        el("h2", { className: "panel-title", textContent: t("configPanelTitle") })
      ]),
      el("form", { onSubmit: handleSaveConfig }, [
        el("div", { className: "field" }, [el("label", { textContent: t("botNameLabel") }), botNameInput]),
        el("div", { className: "form-grid" }, [
          el("div", { className: "field" }, [el("label", { textContent: t("prefixLabel") }), prefixInput]),
          el("div", { className: "field" }, [el("label", { textContent: t("defaultLangLabel") }), langSelect])
        ]),
        el("button", { type: "submit", className: "btn btn-primary", textContent: t("saveConfigBtn") })
      ]),
      el("div", { style: "margin-top: 20px; border-top: 1px solid var(--border); padding-top: 14px;" }, [
        el("h3", { className: "panel-title", style: "margin-bottom: 10px;", textContent: t("chartTitle") }),
        series.length === 0
          ? el("div", { className: "empty-state", textContent: t("noData") })
          : el(
              "div",
              { className: "chart-list" },
              series.map((s) => {
                const total = s.messages + s.commands;
                const pct = Math.max(4, Math.round((total / maxVal) * 100));
                return el("div", { className: "chart-row" }, [
                  el("span", { className: "mono", textContent: s.date }),
                  el("div", { className: "chart-track" }, [
                    el("div", { className: "chart-fill", style: `width: ${pct}%;` })
                  ]),
                  el("span", { className: "mono", textContent: `${s.messages} / ${s.commands}` })
                ]);
              })
            )
      ])
    ]);

    const topCmdRows = (ov.analytics.topCommands || []).map((c) =>
      el("tr", null, [
        el("td", { className: "mono", textContent: `${ov.config.prefix}${c.name}` }),
        el("td", { className: "mono", textContent: c.count })
      ])
    );

    const topUserRows = (ov.analytics.topUsers || []).map((u) =>
      el("tr", null, [
        el("td", { textContent: u.name }),
        el("td", { className: "mono", textContent: u.uid }),
        el("td", { className: "mono", textContent: u.count })
      ])
    );

    const leaderboardRow = el("div", { className: "equal-col" }, [
      el("section", { className: "panel" }, [
        el("h2", { className: "panel-title", style: "margin-bottom: 10px;", textContent: t("topCommandsTitle") }),
        topCmdRows.length === 0
          ? el("div", { className: "empty-state", textContent: t("noData") })
          : el("table", { className: "data-table" }, [
              el("thead", null, [el("tr", null, [el("th", { textContent: "Command" }), el("th", { textContent: "Uses" })])]),
              el("tbody", null, topCmdRows)
            ])
      ]),
      el("section", { className: "panel" }, [
        el("h2", { className: "panel-title", style: "margin-bottom: 10px;", textContent: t("topUsersTitle") }),
        topUserRows.length === 0
          ? el("div", { className: "empty-state", textContent: t("noData") })
          : el("table", { className: "data-table" }, [
              el("thead", null, [
                el("tr", null, [el("th", { textContent: "Member" }), el("th", { textContent: "UID" }), el("th", { textContent: "Msgs" })])
              ]),
              el("tbody", null, topUserRows)
            ])
      ])
    ]);

    const ytMeta = ov.youtubeCookie || { configured: false, source: "none", count: 0 };
    const ytCookieInput = el("textarea", {
      className: "textarea",
      placeholder: "# Netscape HTTP Cookie File  OR  [{\"name\":\"SID\",\"value\":\"...\",\"domain\":\".youtube.com\"}]"
    });
    const ytTestUrlInput = el("input", {
      className: "input mono",
      placeholder: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    });
    const handleTestYtCookie = async () => {
      try {
        const res = await api("/api/admin/youtube-cookie/test", {
          method: "POST",
          body: { rawCookie: ytCookieInput.value, testUrl: ytTestUrlInput.value }
        });
        state.ytFeedback = {
          ok: Boolean(res.valid),
          text: res.valid
            ? `Stream Ready via ${res.engine} · "${res.title}" (${res.formatCount} formats${res.cookieCount ? ` · ${res.cookieCount} cookies` : ""})`
            : `Blocked (${res.engine}): ${res.message || "Provide fresh YouTube cookies"}`
        };
        render();
      } catch (err) {
        state.ytFeedback = { ok: false, text: err.message };
        render();
      }
    };
    const handleApplyYtCookie = async () => {
      try {
        const res = await api("/api/admin/youtube-cookie/apply", {
          method: "POST",
          body: { rawCookie: ytCookieInput.value }
        });
        state.ytFeedback = { ok: true, text: res.message };
        setNotice(res.message, "ok");
        await loadAllAdminData();
      } catch (err) {
        state.ytFeedback = { ok: false, text: err.message };
        render();
      }
    };
    const handleClearYtCookie = async () => {
      try {
        const res = await api("/api/admin/youtube-cookie", { method: "DELETE" });
        state.ytFeedback = { ok: true, text: res.message };
        await loadAllAdminData();
      } catch (err) {
        state.ytFeedback = { ok: false, text: err.message };
        render();
      }
    };

    const ytPanel = el("section", { className: "panel" }, [
      el("div", { className: "panel-head" }, [
        el("h2", { className: "panel-title", textContent: t("ytPanelTitle") }),
        el("span", {
          className: `mono ${ytMeta.configured ? "status-ok" : "status-muted"}`,
          textContent: ytMeta.configured ? `${ytMeta.source} · ${ytMeta.count} entries` : "Not Configured"
        })
      ]),
      el("p", { className: "panel-desc", textContent: t("ytPanelDesc") }),
      el("div", { className: "field" }, [el("label", { textContent: t("ytTestUrlLabel") }), ytTestUrlInput]),
      el("div", { className: "field" }, [el("label", { textContent: t("ytInputLabel") }), ytCookieInput]),
      el("div", { className: "row-actions" }, [
        el("button", { type: "button", className: "btn", textContent: t("ytTestBtn"), onClick: handleTestYtCookie }),
        el("button", { type: "button", className: "btn btn-primary", textContent: t("ytApplyBtn"), onClick: handleApplyYtCookie }),
        ytMeta.configured && ytMeta.source !== "env"
          ? el("button", { type: "button", className: "btn btn-danger", textContent: t("ytClearBtn"), onClick: handleClearYtCookie })
          : null
      ]),
      state.ytFeedback
        ? el("div", {
            className: `output-box ${state.ytFeedback.ok ? "status-ok" : "status-danger"}`,
            textContent: state.ytFeedback.text
          })
        : null
    ]);

    return el("div", null, [kpis, el("div", { className: "two-col" }, [cookiePanel, configPanel]), ytPanel, leaderboardRow]);
  }

  // ---- Tab 2: Commands & Passive Conflict Guard ----
  function renderCommandsTab() {
    const data = state.commandsData;
    if (!data) return el("div", { className: "panel", textContent: "Loading..." });

    const q = state.commandSearch.trim().toLowerCase();
    const catFilter = state.commandCategoryFilter || "ALL";
    const categories = Array.from(new Set((data.commands || []).map((c) => c.category || "General"))).sort();
    const filterCmds = (term, cat) =>
      (data.commands || []).filter((c) => {
        const matchCat = cat === "ALL" || (c.category || "General") === cat;
        const matchTerm =
          !term ||
          c.name.toLowerCase().includes(term) ||
          c.file.toLowerCase().includes(term) ||
          (c.category || "").toLowerCase().includes(term);
        return matchCat && matchTerm;
      });
    const list = filterCmds(q, catFilter);

    const toggleCmd = async (cmd, patch) => {
      try {
        await api(`/api/admin/commands/${encodeURIComponent(cmd.name)}`, {
          method: "PATCH",
          body: patch
        });
        await loadAllAdminData();
      } catch (err) {
        setNotice(err.message, "error");
      }
    };

    const conflictRows = (data.conflicts || []).map((cf) =>
      el("tr", null, [
        el("td", { className: "mono", textContent: cf.keyword }),
        el("td", { className: "mono", textContent: cf.modules.map((m) => m.file).join(" · ") }),
        el("td", { textContent: state.lang === "bn" ? cf.recommendationBn : cf.recommendationEn })
      ])
    );

    const conflictPanel = el("section", { className: "panel" }, [
      el("div", { className: "panel-head" }, [
        el("h2", { className: "panel-title", textContent: t("conflictsTitle") }),
        el("span", { className: "mono status-warn", textContent: `${conflictRows.length} overlaps` })
      ]),
      el("p", { className: "panel-desc", textContent: t("conflictsDesc") }),
      conflictRows.length === 0
        ? el("div", { className: "empty-state", textContent: t("noData") })
        : el("div", { className: "table-wrap" }, [
            el("table", { className: "data-table" }, [
              el("thead", null, [
                el("tr", null, [
                  el("th", { textContent: "Keyword" }),
                  el("th", { textContent: "Modules" }),
                  el("th", { textContent: "Guidance" })
                ])
              ]),
              el("tbody", null, conflictRows)
            ])
          ])
    ]);

    const renderCmdRow = (cmd) =>
      el("tr", null, [
        el("td", { className: "mono", textContent: cmd.name }),
        el("td", { textContent: cmd.category }),
        el("td", { className: "mono", textContent: cmd.file }),
        el("td", {
          className: cmd.disabled ? "status-danger" : "status-ok",
          textContent: cmd.disabled ? "Disabled" : "Active"
        }),
        el("td", null, [
          cmd.hasPassive
            ? el("span", {
                className: cmd.passiveEnabled ? "status-warn" : "status-muted",
                textContent: cmd.passiveEnabled ? "Passive On" : "Passive Off"
              })
            : el("span", { className: "status-muted", textContent: "Prefix Only" })
        ]),
        el("td", null, [
          el("div", { className: "row-actions" }, [
            el("button", {
              type: "button",
              className: "btn btn-sm",
              textContent: cmd.disabled ? t("enable") : t("disable"),
              onClick: () => toggleCmd(cmd, { disabled: !cmd.disabled })
            }),
            cmd.hasPassive
              ? el("button", {
                  type: "button",
                  className: "btn btn-sm",
                  textContent: cmd.passiveEnabled ? t("passiveOff") : t("passiveOn"),
                  onClick: () => toggleCmd(cmd, { passiveEnabled: !cmd.passiveEnabled })
                })
              : null
          ])
        ])
      ]);

    const tbody = el("tbody", null, list.map(renderCmdRow));
    const titleNode = el("h2", { className: "panel-title", textContent: `${t("commandsTableTitle")} (${list.length})` });

    const redrawRows = () => {
      const filtered = filterCmds(state.commandSearch.trim().toLowerCase(), state.commandCategoryFilter || "ALL");
      titleNode.textContent = `${t("commandsTableTitle")} (${filtered.length})`;
      tbody.textContent = "";
      for (const cmd of filtered) {
        tbody.appendChild(renderCmdRow(cmd));
      }
    };

    const catSelect = el(
      "select",
      {
        className: "select",
        style: "width: auto; min-width: 185px;",
        onChange: (e) => {
          state.commandCategoryFilter = e.target.value;
          redrawRows();
        }
      },
      [
        el("option", { value: "ALL", textContent: t("allCategories") }),
        ...categories.map((cat) => el("option", { value: cat, textContent: cat }))
      ]
    );
    catSelect.value = state.commandCategoryFilter || "ALL";

    const searchInput = el("input", {
      className: "input",
      style: "width: 240px; max-width: 100%;",
      value: state.commandSearch,
      placeholder: t("searchCommandsPlaceholder"),
      onInput: (e) => {
        state.commandSearch = e.target.value;
        redrawRows();
      }
    });

    const commandsPanel = el("section", { className: "panel" }, [
      el("div", { className: "panel-head" }, [
        titleNode,
        el("div", { className: "row-actions" }, [catSelect, searchInput])
      ]),
      el("div", { className: "table-wrap" }, [
        el("table", { className: "data-table" }, [
          el("thead", null, [
            el("tr", null, [
              el("th", { textContent: "Command" }),
              el("th", { textContent: "Category" }),
              el("th", { textContent: "File" }),
              el("th", { textContent: "Status" }),
              el("th", { textContent: "Listener" }),
              el("th", { textContent: "Actions" })
            ])
          ]),
          tbody
        ])
      ])
    ]);

    return el("div", null, [conflictPanel, commandsPanel]);
  }

  // ---- Tab 3: Group Moderation & Threads ----
  function renderModerationTab() {
    const activeThread = state.threads.find((th) => th.threadID === state.selectedThreadId) || {
      threadID: state.selectedThreadId || "",
      lang: "auto",
      aiEnabled: true,
      shield: { enabled: true, antiLink: false, aiModeration: false, maxWarnings: 3, linkWhitelist: [] },
      flood: { enabled: true, maxMessages: 8, windowSec: 15 },
      welcome: { enabled: false, messageBn: "", messageEn: "" },
      warnings: []
    };

    const threadSelect = el(
      "select",
      {
        className: "select",
        onChange: (e) => {
          state.selectedThreadId = e.target.value;
          render();
        }
      },
      state.threads.length === 0
        ? [el("option", { value: "", textContent: "No configured groups yet — enter Thread ID" })]
        : state.threads.map((th) =>
            el("option", { value: th.threadID, textContent: `${th.threadName || "Group"} (${th.threadID})` })
          )
    );
    threadSelect.value = state.selectedThreadId;

    const customTidInput = el("input", { className: "input mono", placeholder: "e.g. 789123456789" });
    const loadTidBtn = el("button", {
      type: "button",
      className: "btn",
      textContent: t("addThreadBtn"),
      onClick: async () => {
        const tid = customTidInput.value.trim();
        if (!tid) return;
        await api(`/api/admin/threads/${encodeURIComponent(tid)}`, { method: "PUT", body: {} });
        state.selectedThreadId = tid;
        await loadAllAdminData();
      }
    });

    const langSel = el("select", { className: "select" }, [
      el("option", { value: "auto", textContent: "Auto (Follow Message)" }),
      el("option", { value: "bn", textContent: "Bangla (bn)" }),
      el("option", { value: "en", textContent: "English (en)" })
    ]);
    langSel.value = activeThread.lang || "auto";

    const aiChk = el("input", { type: "checkbox", checked: activeThread.aiEnabled !== false });
    const shieldChk = el("input", { type: "checkbox", checked: activeThread.shield?.enabled !== false });
    const antiLinkChk = el("input", { type: "checkbox", checked: Boolean(activeThread.shield?.antiLink) });
    const aiModChk = el("input", { type: "checkbox", checked: Boolean(activeThread.shield?.aiModeration) });
    const maxWarnIn = el("input", { type: "number", className: "input mono", value: activeThread.shield?.maxWarnings || 3 });
    const whitelistIn = el("input", {
      className: "input mono",
      value: (activeThread.shield?.linkWhitelist || []).join(", ")
    });

    const floodChk = el("input", { type: "checkbox", checked: activeThread.flood?.enabled !== false });
    const floodMsgsIn = el("input", { type: "number", className: "input mono", value: activeThread.flood?.maxMessages || 8 });
    const floodWinIn = el("input", { type: "number", className: "input mono", value: activeThread.flood?.windowSec || 15 });

    const welcomeChk = el("input", { type: "checkbox", checked: Boolean(activeThread.welcome?.enabled) });
    const welcomeBnIn = el("input", { className: "input", value: activeThread.welcome?.messageBn || "" });
    const welcomeEnIn = el("input", { className: "input", value: activeThread.welcome?.messageEn || "" });

    const saveThread = async (e) => {
      e.preventDefault();
      const tid = state.selectedThreadId || customTidInput.value.trim();
      if (!tid) {
        setNotice("Select or enter a Thread ID first.", "warn");
        return;
      }
      try {
        await api(`/api/admin/threads/${encodeURIComponent(tid)}`, {
          method: "PUT",
          body: {
            lang: langSel.value,
            aiEnabled: aiChk.checked,
            shield: {
              enabled: shieldChk.checked,
              antiLink: antiLinkChk.checked,
              aiModeration: aiModChk.checked,
              maxWarnings: Math.max(1, Number(maxWarnIn.value || 3)),
              linkWhitelist: whitelistIn.value
                .split(",")
                .map((x) => x.trim().toLowerCase())
                .filter(Boolean)
            },
            flood: {
              enabled: floodChk.checked,
              maxMessages: Math.max(3, Number(floodMsgsIn.value || 8)),
              windowSec: Math.max(5, Number(floodWinIn.value || 15))
            },
            welcome: {
              enabled: welcomeChk.checked,
              messageBn: welcomeBnIn.value,
              messageEn: welcomeEnIn.value
            }
          }
        });
        state.selectedThreadId = tid;
        setNotice(`Updated moderation rules for Thread ${tid}.`, "ok");
        await loadAllAdminData();
      } catch (err) {
        setNotice(err.message, "error");
      }
    };

    const warnRows = (activeThread.warnings || []).map((w) =>
      el("tr", null, [
        el("td", { className: "mono", textContent: w.userID }),
        el("td", { className: "mono", textContent: w.count }),
        el("td", { textContent: (w.history && w.history[0] && w.history[0].reason) || "Policy violation" }),
        el("td", null, [
          el("button", {
            type: "button",
            className: "btn btn-sm btn-danger",
            textContent: t("clearWarnBtn"),
            onClick: async () => {
              await api(
                `/api/admin/threads/${encodeURIComponent(activeThread.threadID)}/warnings/${encodeURIComponent(w.userID)}`,
                { method: "DELETE" }
              );
              await loadAllAdminData();
            }
          })
        ])
      ])
    );

    return el("div", null, [
      el("section", { className: "panel" }, [
        el("h2", { className: "panel-title", style: "margin-bottom: 12px;", textContent: t("moderationTitle") }),
        el("div", { className: "form-grid" }, [
          el("div", { className: "field" }, [el("label", { textContent: t("threadSelectLabel") }), threadSelect]),
          el("div", { className: "field" }, [
            el("label", { textContent: t("addThreadLabel") }),
            el("div", { className: "row-actions" }, [customTidInput, loadTidBtn])
          ])
        ]),
        el("form", { onSubmit: saveThread }, [
          el("div", { className: "form-grid" }, [
            el("div", { className: "field" }, [el("label", { textContent: "Group Language" }), langSel]),
            el("div", { className: "field" }, [el("label", { textContent: "Max Warnings Before Kick" }), maxWarnIn])
          ]),
          el("div", { className: "form-grid" }, [
            el("div", null, [
              el("label", { className: "checkbox-row" }, [aiChk, el("span", { textContent: "Allow Gemini AI Commands" })]),
              el("label", { className: "checkbox-row" }, [shieldChk, el("span", { textContent: "Enable Group Shield" })]),
              el("label", { className: "checkbox-row" }, [antiLinkChk, el("span", { textContent: "Block Unapproved Links (Anti-Link)" })]),
              el("label", { className: "checkbox-row" }, [aiModChk, el("span", { textContent: "AI Scam / Harassment Screening" })])
            ]),
            el("div", null, [
              el("label", { className: "checkbox-row" }, [floodChk, el("span", { textContent: "Adaptive Anti-Spam Flood Gate" })]),
              el("div", { className: "form-grid", style: "margin-top: 8px;" }, [
                el("div", { className: "field" }, [el("label", { textContent: "Max Msgs" }), floodMsgsIn]),
                el("div", { className: "field" }, [el("label", { textContent: "Window (sec)" }), floodWinIn])
              ])
            ])
          ]),
          el("div", { className: "field" }, [el("label", { textContent: "Whitelisted Link Domains (comma-separated)" }), whitelistIn]),
          el("label", { className: "checkbox-row" }, [welcomeChk, el("span", { textContent: "Send Bilingual Welcome Banner on Member Join" })]),
          el("div", { className: "form-grid" }, [
            el("div", { className: "field" }, [el("label", { textContent: "Welcome Message (Bangla)" }), welcomeBnIn]),
            el("div", { className: "field" }, [el("label", { textContent: "Welcome Message (English)" }), welcomeEnIn])
          ]),
          el("button", { type: "submit", className: "btn btn-primary", textContent: t("saveThreadBtn") })
        ])
      ]),
      el("section", { className: "panel" }, [
        el("h2", { className: "panel-title", style: "margin-bottom: 10px;", textContent: t("warningsTitle") }),
        warnRows.length === 0
          ? el("div", { className: "empty-state", textContent: t("noData") })
          : el("table", { className: "data-table" }, [
              el("thead", null, [
                el("tr", null, [
                  el("th", { textContent: "User UID" }),
                  el("th", { textContent: "Warnings" }),
                  el("th", { textContent: "Last Reason" }),
                  el("th", { textContent: "Action" })
                ])
              ]),
              el("tbody", null, warnRows)
            ])
      ])
    ]);
  }

  // ---- Tab 4: Schedules, Prayer Timers & Gemini AI / TTS Sandbox ----
  function renderSchedulesTab() {
    const tidIn = el("input", { className: "input mono", value: state.selectedThreadId || "", placeholder: "Group Thread ID" });
    const titleIn = el("input", { className: "input", placeholder: "Daily Greeting / Prayer Alert" });
    const typeSel = el("select", { className: "select" }, [
      el("option", { value: "cron", textContent: "Recurring Cron (Asia/Dhaka)" }),
      el("option", { value: "prayer", textContent: "5x Daily Prayer Alert (Aladhan)" }),
      el("option", { value: "once", textContent: "One-Time Broadcast" })
    ]);
    const cronIn = el("input", { className: "input mono", value: "0 8 * * *", placeholder: "0 8 * * *" });
    const cityIn = el("input", { className: "input", value: "Dhaka" });
    const msgBnIn = el("input", { className: "input", placeholder: "বাংলা বার্তা..." });
    const msgEnIn = el("input", { className: "input", placeholder: "English message..." });

    const handleCreateSchedule = async (e) => {
      e.preventDefault();
      try {
        const type = typeSel.value;
        await api("/api/admin/schedules", {
          method: "POST",
          body: {
            threadID: tidIn.value.trim(),
            title: titleIn.value.trim() || (type === "prayer" ? `Prayer Alert (${cityIn.value})` : "Scheduled Reminder"),
            type,
            cronExpr: type === "cron" ? cronIn.value.trim() : null,
            runAt: type === "once" ? new Date(Date.now() + 10 * 60000).toISOString() : null,
            city: cityIn.value.trim() || "Dhaka",
            messageBn: msgBnIn.value.trim(),
            messageEn: msgEnIn.value.trim()
          }
        });
        setNotice("Schedule added.", "ok");
        await loadAllAdminData();
      } catch (err) {
        setNotice(err.message, "error");
      }
    };

    const schedRows = state.schedules.map((s) =>
      el("tr", null, [
        el("td", { textContent: s.title }),
        el("td", { className: "mono", textContent: s.threadID }),
        el("td", { className: "mono", textContent: s.type === "cron" ? s.cronExpr : s.type === "prayer" ? `Prayer (${s.city})` : "Once" }),
        el("td", { className: s.enabled ? "status-ok" : "status-muted", textContent: s.enabled ? "Enabled" : "Paused" }),
        el("td", null, [
          el("div", { className: "row-actions" }, [
            el("button", {
              type: "button",
              className: "btn btn-sm",
              textContent: s.enabled ? t("disable") : t("enable"),
              onClick: async () => {
                await api(`/api/admin/schedules/${encodeURIComponent(s.id)}`, {
                  method: "PATCH",
                  body: { enabled: !s.enabled }
                });
                await loadAllAdminData();
              }
            }),
            el("button", {
              type: "button",
              className: "btn btn-sm btn-danger",
              textContent: t("deleteBtn"),
              onClick: async () => {
                await api(`/api/admin/schedules/${encodeURIComponent(s.id)}`, { method: "DELETE" });
                await loadAllAdminData();
              }
            })
          ])
        ])
      ])
    );

    // AI Sandbox
    const aiPromptIn = el("textarea", {
      className: "textarea",
      placeholder: "Ask Gemini 4 Hydrogen in Bangla or English..."
    });
    const aiLangSel = el("select", { className: "select" }, [
      el("option", { value: "auto", textContent: "Auto" }),
      el("option", { value: "bn", textContent: "বাংলা" }),
      el("option", { value: "en", textContent: "English" })
    ]);
    const handleAiTest = async () => {
      try {
        const res = await api("/api/admin/ai-test", {
          method: "POST",
          body: { prompt: aiPromptIn.value, langMode: aiLangSel.value }
        });
        state.aiResult = res.text;
        render();
      } catch (err) {
        state.aiResult = err.message;
        render();
      }
    };

    // TTS Sandbox
    const ttsIn = el("input", { className: "input", placeholder: "Assalamu Alaikum! Enter Bangla or English text..." });
    const voiceSel = el("select", { className: "select" }, [
      el("option", { value: "Kore", textContent: "Kore" }),
      el("option", { value: "Puck", textContent: "Puck" }),
      el("option", { value: "Charon", textContent: "Charon" }),
      el("option", { value: "Aoede", textContent: "Aoede" })
    ]);
    const handleTtsTest = async () => {
      try {
        const res = await api("/api/admin/tts-test", {
          method: "POST",
          body: { text: ttsIn.value, voiceName: voiceSel.value }
        });
        state.ttsAudioSrc = `data:${res.mimeType};base64,${res.audioBase64}`;
        render();
      } catch (err) {
        setNotice(err.message, "error");
      }
    };

    return el("div", null, [
      el("section", { className: "panel" }, [
        el("h2", { className: "panel-title", textContent: t("schedulesTitle") }),
        el("p", { className: "panel-desc", textContent: t("schedulesDesc") }),
        el("form", { onSubmit: handleCreateSchedule, style: "margin-bottom: 16px;" }, [
          el("div", { className: "form-grid" }, [
            el("div", { className: "field" }, [el("label", { textContent: "Thread ID" }), tidIn]),
            el("div", { className: "field" }, [el("label", { textContent: "Title" }), titleIn]),
            el("div", { className: "field" }, [el("label", { textContent: "Schedule Type" }), typeSel]),
            el("div", { className: "field" }, [el("label", { textContent: "Cron Expr / City" }), el("div", { className: "row-actions" }, [cronIn, cityIn])]),
            el("div", { className: "field" }, [el("label", { textContent: "Message (Bangla)" }), msgBnIn]),
            el("div", { className: "field" }, [el("label", { textContent: "Message (English)" }), msgEnIn])
          ]),
          el("button", { type: "submit", className: "btn btn-primary", textContent: t("addScheduleBtn") })
        ]),
        schedRows.length === 0
          ? el("div", { className: "empty-state", textContent: t("noData") })
          : el("div", { className: "table-wrap" }, [
              el("table", { className: "data-table" }, [
                el("thead", null, [
                  el("tr", null, [
                    el("th", { textContent: "Title" }),
                    el("th", { textContent: "Thread" }),
                    el("th", { textContent: "Trigger" }),
                    el("th", { textContent: "Status" }),
                    el("th", { textContent: "Actions" })
                  ])
                ]),
                el("tbody", null, schedRows)
              ])
            ])
      ]),
      el("div", { className: "equal-col" }, [
        el("section", { className: "panel" }, [
          el("h2", { className: "panel-title", textContent: t("aiSandboxTitle") }),
          el("p", { className: "panel-desc", textContent: t("aiSandboxDesc") }),
          el("div", { className: "field" }, [el("label", { textContent: "Language Mode" }), aiLangSel]),
          el("div", { className: "field" }, [el("label", { textContent: "Prompt" }), aiPromptIn]),
          el("button", { type: "button", className: "btn btn-primary", textContent: t("askAiBtn"), onClick: handleAiTest }),
          state.aiResult ? el("div", { className: "output-box", textContent: state.aiResult }) : null
        ]),
        el("section", { className: "panel" }, [
          el("h2", { className: "panel-title", textContent: t("ttsSandboxTitle") }),
          el("p", { className: "panel-desc", textContent: t("aiSandboxDesc") }),
          el("div", { className: "field" }, [el("label", { textContent: "Voice" }), voiceSel]),
          el("div", { className: "field" }, [el("label", { textContent: "Spoken Text" }), ttsIn]),
          el("button", { type: "button", className: "btn btn-primary", textContent: t("playTtsBtn"), onClick: handleTtsTest }),
          state.ttsAudioSrc ? el("audio", { controls: "true", src: state.ttsAudioSrc }) : null
        ])
      ])
    ]);
  }

  // ---- Authenticated Admin Shell ----
  function renderAdminView() {
    const ov = state.overview;
    const restartBot = async () => {
      try {
        await api("/api/admin/bot/restart", { method: "POST" });
        setNotice("Bot worker restart triggered.", "ok");
        setTimeout(loadAllAdminData, 800);
      } catch (err) {
        setNotice(err.message, "error");
      }
    };
    const stopBot = async () => {
      try {
        await api("/api/admin/bot/stop", { method: "POST" });
        setNotice("Bot worker stopped.", "warn");
        await loadAllAdminData();
      } catch (err) {
        setNotice(err.message, "error");
      }
    };

    const navItem = (id, label) =>
      el("button", {
        type: "button",
        className: `nav-link${state.tab === id ? " active" : ""}`,
        textContent: label,
        onClick: () => {
          state.tab = id;
          render();
        }
      });

    let bodyNode = null;
    if (state.tab === "overview") bodyNode = renderOverviewTab();
    else if (state.tab === "commands") bodyNode = renderCommandsTab();
    else if (state.tab === "moderation") bodyNode = renderModerationTab();
    else bodyNode = renderSchedulesTab();

    return el("div", null, [
      el("header", { className: "topbar" }, [
        el("div", { className: "topbar-brand", textContent: t("brand") }),
        el("nav", { className: "topbar-nav", "aria-label": "Admin Navigation" }, [
          navItem("overview", t("navOverview")),
          navItem("commands", t("navCommands")),
          navItem("moderation", t("navModeration")),
          navItem("schedules", t("navSchedules"))
        ]),
        el("button", {
          type: "button",
          className: "btn btn-primary",
          textContent: t("restartBot"),
          onClick: restartBot
        })
      ]),
      el("div", { className: "subbar" }, [
        el("div", {
          className: "subbar-meta",
          textContent: ov
            ? `${ov.config.botName} · Prefix ${ov.config.prefix} · Worker: ${statusLabel(ov.worker.state)}`
            : "Loading runtime..."
        }),
        el("div", { className: "subbar-controls" }, [
          el("button", { type: "button", className: "btn btn-sm", textContent: t("stopBot"), onClick: stopBot }),
          el("button", { type: "button", className: "btn btn-sm", textContent: t("langToggle"), onClick: toggleLang }),
          el("button", {
            type: "button",
            className: "btn btn-sm",
            textContent: state.theme === "light" ? t("themeDark") : t("themeLight"),
            onClick: toggleTheme
          }),
          el("button", {
            type: "button",
            className: "btn btn-sm",
            textContent: t("signOut"),
            onClick: () => {
              state.token = null;
              state.overview = null;
              state.notice = null;
              render();
            }
          })
        ])
      ]),
      el("main", { className: "container" }, [
        state.notice
          ? el("div", {
              className: `notice notice-${state.notice.type === "error" ? "error" : state.notice.type === "warn" ? "warn" : "ok"}`,
              textContent: state.notice.message
            })
          : null,
        bodyNode
      ])
    ]);
  }

  function render() {
    const root = document.getElementById("app");
    if (!root) return;
    root.textContent = "";
    root.appendChild(state.token ? renderAdminView() : renderPublicView());
    const modal = renderAuthModal();
    if (modal) root.appendChild(modal);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.setAttribute("data-theme", state.theme);
    render();
    loadPublicStatus();
  });
})();
