/* global script.js — ASTRA-97 Recovery OS
   Progressive enhancement. All pages usable without JS.
   Runs only on data-page="404" for the interactive console.
   On other pages: marks body.js, then returns.
*/
(function () {
  "use strict";

  /* ── 0. Mark JS active ── */
  document.body.classList.add("js");

  var page = document.body.dataset.page;

  /* ── Virtual 1997 family file system ── */
  var FS = {
    "C:\\": {
      type: "DIR",
      children: {
        "HOME": { type: "DIR", link: "/" },
        "SYSTEM": { type: "DIR" },
        "TEMP": { type: "DIR" },
        "README.TXT": { type: "TXT", size: "2,048", content:
          "ASTRA-97 Family Computer — README.TXT\r\n" +
          "======================================\r\n" +
          "Installed: December 1996\r\n" +
          "Owner: The Astra Family\r\n" +
          "\r\n" +
          "This machine runs the ASTRA-97 Recovery OS.\r\n" +
          "If you are reading this, the boot disk had\r\n" +
          "a problem but the recovery tools are working.\r\n" +
          "\r\n" +
          "Quick reference:\r\n" +
          "  DIR       - List directory\r\n" +
          "  CD <name> - Change directory\r\n" +
          "  TYPE <f>  - Read a text file\r\n" +
          "  FIND <t>  - Search files\r\n" +
          "  RESTORE   - Restore a recoverable shortcut\r\n" +
          "  UNDELETE  - Scan for recoverable clusters\r\n" +
          "  HOME      - Return to C:\\HOME\\\r\n" +
          "  HELP      - This reference\r\n" +
          "  CLS       - Clear screen\r\n" +
          "  SOUND     - Toggle PC speaker beeps\r\n" +
          "\r\n" +
          "Hidden tip: type SECRET at the prompt.\r\n"
        },
        "DIALUP.LOG": { type: "LOG", size: "14,336", content:
          "ASTRA-97 Dial-Up Connection Log\r\n" +
          "================================\r\n" +
          "1997-01-04 21:14  connected  28.8k  48m 32s\r\n" +
          "1997-01-05 20:58  connected  28.8k  22m 11s\r\n" +
          "1997-01-07 09:30  FAILED     busy signal\r\n" +
          "1997-01-07 09:31  connected  28.8k  61m 04s\r\n" +
          "1997-01-08 21:44  connected  28.8k  18m 55s\r\n" +
          "...\r\n" +
          "Total sessions: 412  |  Total online: 198h 44m\r\n"
        },
        "OLD_SHORTCUT.LNK": {
          type: "LNK", size: "512", status: "RECOVERABLE",
          content:
            "Internet Shortcut — C:\\HOME\\\r\n" +
            "Target: http://www.astra-family.example/\r\n" +
            "Status: RECOVERABLE\r\n" +
            "\r\n" +
            "This shortcut points back to the\r\n" +
            "working home directory. Use RESTORE\r\n" +
            "to repair the broken cluster chain."
        },
        "CORRUPT.SYS": { type: "SYS", size: "?????", status: "CORRUPT", content:
          "CORRUPT.SYS — Cluster chain broken\r\n" +
          "====================================\r\n" +
          "\xFF\xFE�\x00r\x00r\x00o\x00r\x00 ...\r\n" +
          "[DATA UNREADABLE — sectors 0x1F44-0x1F67 lost]\r\n" +
          "[Recovery attempt: failed]\r\n"
        }
      }
    }
  };

  /* Current virtual directory */
  var CWD = "C:\\";

  /* Real navigable pages */
  var REAL_PAGES = [
    { name: "ABOUT.HTM",   path: "/about.html",   desc: "Operator profile",    type: "PAGE", size: "1,024" },
    { name: "NOTES.HTM",   path: "/notes.html",   desc: "System reminders",   type: "PAGE", size: "1,024" },
    { name: "ARCHIVE.HTM", path: "/archive.html", desc: "Historic records",   type: "PAGE", size: "1,024" }
  ];

  /* ── 1. readPath ── */
  function readPath() {
    var raw = window.location.pathname + window.location.search;
    var decoded;
    try { decoded = decodeURIComponent(raw); } catch (e) { decoded = raw; }
    if (!decoded || decoded === "/") return "C:\\UNNAMED.DAT";
    var pts = Array.from(decoded);
    if (pts.length > 60) decoded = pts.slice(0, 60).join("");
    var upper = decoded.toUpperCase();
    var dos = upper.replace(/\//g, "\\").replace(/[^A-Z0-9\\._\-]/g, "_");
    if (dos.charAt(0) === "\\") dos = "C:" + dos;
    else if (dos.indexOf("C:\\") !== 0) dos = "C:\\" + dos;
    if (dos.slice(-1) === "\\") dos += "UNNAMED.DAT";
    return dos;
  }

  /* ── 2. Terminal logger ── */
  var LOG_MAX = 50;
  var logLines = [];
  var termOut = null;

  function log(text) {
    logLines.push(text);
    if (logLines.length > LOG_MAX) logLines = logLines.slice(-LOG_MAX);
    if (termOut) {
      termOut.textContent = logLines.join("\n");
      termOut.scrollTop = termOut.scrollHeight;
    }
  }

  function cls() {
    logLines = [];
    if (termOut) termOut.textContent = "";
  }

  function announce(msg) {
    var el = document.getElementById("live-arb");
    if (el) el.textContent = msg;
  }

  /* ── 3. Sound ── */
  var soundOn = false;
  var actx = null;

  function beep(freq, dur) {
    if (!soundOn) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!actx && Ctx) actx = new Ctx();
      if (!actx) return;
      if (actx.state === "suspended") actx.resume();
      var osc = actx.createOscillator();
      var g   = actx.createGain();
      osc.type = "square";
      osc.frequency.value = freq || 440;
      g.gain.setValueAtTime(0.04, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (dur || 0.08));
      osc.connect(g);
      g.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + (dur || 0.08));
    } catch (e) { /* silent */ }
  }

  /* ── 4. String similarity for UNDELETE ── */
  function similarity(a, b) {
    if (!a || !b) return 0;
    a = a.toUpperCase(); b = b.toUpperCase();
    var longer = a.length > b.length ? a : b;
    var shorter = a.length > b.length ? b : a;
    if (!longer.length) return 100;
    var hits = 0;
    for (var i = 0; i < shorter.length - 1; i++) {
      if (longer.indexOf(shorter.substr(i, 2)) !== -1) hits++;
    }
    return Math.min(99, Math.max(5, Math.round((hits / Math.max(1, longer.length - 1)) * 100)));
  }

  /* ── 5. File explorer builder ── */
  var selectedRow = null;
  var shortcutRestored = false;

  function buildExplorer(pathLabel) {
    var tbody = document.getElementById("explorer-body");
    var pathEl = document.getElementById("explorer-path");
    var statusEl = document.getElementById("explorer-status");
    if (!tbody) return;

    // Static explorer entries for 404 recovery
    var entries = [
      { name: "README.TXT",        type: "TXT",  size: "2,048",  status: "OK",          statusClass: "status-ok",   detail: "readme" },
      { name: "DIALUP.LOG",        type: "LOG",  size: "14,336", status: "OK",           statusClass: "status-ok",   detail: "dialup" },
      { name: "OLD_SHORTCUT.LNK",  type: "LNK",  size: "512",    status: "RECOVERABLE",  statusClass: "status-rec",  detail: "shortcut", recoverable: true },
      { name: "CORRUPT.SYS",       type: "SYS",  size: "?????",  status: "CORRUPT",      statusClass: "status-miss", detail: "corrupt" },
      { name: "[MISSING FILE]",    type: "DAT",  size: "?????",  status: "NOT FOUND",    statusClass: "status-miss", detail: "missing" }
    ];
    // Add real page links
    REAL_PAGES.forEach(function (p) {
      entries.push({ name: p.name, type: p.type, size: p.size, status: "OK", statusClass: "status-ok", detail: "page", page: p });
    });

    if (pathEl) pathEl.textContent = pathLabel || "C:\\";
    if (statusEl) statusEl.textContent = entries.length + " items";

    tbody.innerHTML = "";
    entries.forEach(function (entry, idx) {
      var tr = document.createElement("tr");
      tr.className = "selectable";
      tr.setAttribute("tabindex", "0");
      tr.setAttribute("role", "row");
      tr.setAttribute("aria-label", entry.name + " — " + entry.status);
      tr.dataset.detail = entry.detail;
      tr.dataset.name = entry.name;
      if (entry.recoverable) tr.dataset.recoverable = "1";
      if (entry.page) tr.dataset.pagePath = entry.page.path;

      tr.innerHTML =
        '<td class="name">' + escHtml(entry.name) + '</td>' +
        '<td class="type">' + escHtml(entry.type) + '</td>' +
        '<td class="size">' + escHtml(entry.size) + '</td>' +
        '<td class="' + entry.statusClass + '">' + escHtml(entry.status) + '</td>';

      tr.addEventListener("click", function () { selectRow(tr, entry); });
      tr.addEventListener("dblclick", function () { inspectEntry(tr, entry); });
      tr.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inspectEntry(tr, entry); }
        if (e.key === "ArrowDown") { var next = tr.nextElementSibling; if (next) next.focus(); }
        if (e.key === "ArrowUp")   { var prev = tr.previousElementSibling; if (prev) prev.focus(); }
      });

      tbody.appendChild(tr);
    });
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function selectRow(tr, entry) {
    if (selectedRow) selectedRow.classList.remove("selected");
    selectedRow = tr;
    tr.classList.add("selected");
    tr.focus();
    beep(600, 0.04);
  }

  function inspectEntry(tr, entry) {
    selectRow(tr, entry);
    var detail = document.getElementById("file-detail");
    var nameEl = document.getElementById("file-detail-name");
    var contentEl = document.getElementById("file-detail-content");
    var restoreBtn = document.getElementById("btn-restore");
    if (!detail) return;

    detail.classList.add("visible");
    detail.scrollIntoView({ behavior: "smooth", block: "nearest" });

    if (entry.detail === "page" && entry.page) {
      nameEl.textContent = entry.name + " — LINK";
      contentEl.textContent = "Name   : " + entry.name + "\nType   : " + entry.page.type + "\nSize   : " + entry.page.size + "\nStatus : OK\nTarget : " + entry.page.path + "\n\nThis file is intact. Click the link below to open it.";
      contentEl.innerHTML = contentEl.textContent.replace(
        entry.page.path,
        '<a href="' + entry.page.path + '" style="color:var(--amber);">' + entry.page.path + '</a>'
      );
      if (restoreBtn) restoreBtn.classList.add("is-hidden");
      return;
    }

    if (entry.detail === "shortcut" && !shortcutRestored) {
      nameEl.textContent = "OLD_SHORTCUT.LNK — RECOVERABLE";
      contentEl.textContent = FS["C:\\"].children["OLD_SHORTCUT.LNK"].content;
      if (restoreBtn) {
        restoreBtn.classList.remove("is-hidden");
        restoreBtn.textContent = "✓ Restore Shortcut to C:\\HOME\\";
      }
      return;
    }

    if (entry.detail === "shortcut" && shortcutRestored) {
      nameEl.textContent = "OLD_SHORTCUT.LNK — RESTORED";
      contentEl.textContent = "Shortcut successfully restored.\nTarget: C:\\HOME\\ (linked to /)\nStatus: OK\n\nYou can now follow the shortcut to the home directory.";
      if (restoreBtn) restoreBtn.classList.add("is-hidden");
      return;
    }

    if (entry.detail === "readme") {
      nameEl.textContent = "README.TXT";
      contentEl.textContent = FS["C:\\"].children["README.TXT"].content;
      if (restoreBtn) restoreBtn.classList.add("is-hidden");
      return;
    }

    if (entry.detail === "dialup") {
      nameEl.textContent = "DIALUP.LOG";
      contentEl.textContent = FS["C:\\"].children["DIALUP.LOG"].content;
      if (restoreBtn) restoreBtn.classList.add("is-hidden");
      return;
    }

    if (entry.detail === "corrupt") {
      nameEl.textContent = "CORRUPT.SYS — UNREADABLE";
      contentEl.textContent = FS["C:\\"].children["CORRUPT.SYS"].content;
      if (restoreBtn) restoreBtn.classList.add("is-hidden");
      return;
    }

    if (entry.detail === "missing") {
      var mp = document.getElementById("missing-path");
      var missingName = mp ? mp.textContent : "UNKNOWN.DAT";
      nameEl.textContent = missingName + " — NOT FOUND";
      contentEl.textContent =
        "Name   : " + missingName + "\nType   : UNKNOWN\nSize   : ?????\nDate   : ??-??-??\nStatus : NOT FOUND\n\nThe cluster chain for this file is broken.\nDirectory entry survived; data sectors are gone.\nUse UNDELETE to scan for recoverable fragments.";
      if (restoreBtn) restoreBtn.classList.add("is-hidden");
      return;
    }
  }

  /* ── 6. Command processor ── */
  function exec(raw) {
    if (!raw) return;
    var trimmed = raw.trim();
    if (!trimmed) return;
    if (Array.from(trimmed).length > 60) trimmed = Array.from(trimmed).slice(0, 60).join("");

    beep(680, 0.045);
    log("C:\\> " + trimmed);

    var parts = trimmed.toUpperCase().split(/\s+/);
    var verb = parts[0];
    var arg  = parts.slice(1).join(" ");
    var argRaw = trimmed.slice(verb.length).trim();

    switch (verb) {

      case "DIR":
        log("Volume in drive C is ASTRA-97");
        log("Directory of C:\\");
        log("");
        log("README   TXT      2,048  12-04-96  OK");
        log("DIALUP   LOG     14,336  01-07-97  OK");
        log("OLD_SHO~ LNK        512  03-15-97  RECOVERABLE");
        log("CORRUPT  SYS      ?????  ??-??-??  CORRUPT");
        log("[MISSIN~ DAT]     ?????  ??-??-??  NOT FOUND");
        REAL_PAGES.forEach(function (p) {
          log(padRight(p.name, 10) + " PAGE     " + padLeft(p.size, 6) + "  --  OK");
        });
        log("");
        log("6 file(s) recovered   361,448 bytes free");
        break;

      case "TYPE": {
        var fname = arg || argRaw.toUpperCase();
        if (!fname) { log("Required parameter missing. Usage: TYPE <filename>"); break; }
        if (fname === "README.TXT")  { logBlock(FS["C:\\"].children["README.TXT"].content); break; }
        if (fname === "DIALUP.LOG")  { logBlock(FS["C:\\"].children["DIALUP.LOG"].content); break; }
        if (fname === "OLD_SHORTCUT.LNK") { logBlock(FS["C:\\"].children["OLD_SHORTCUT.LNK"].content); break; }
        if (fname === "CORRUPT.SYS") { log("Error reading CORRUPT.SYS — sectors unreadable."); break; }
        var pg = findPage(fname);
        if (pg) { log("File: " + pg.name + "  |  Target: " + pg.path + "  |  Status: OK"); break; }
        log("File not found: " + fname);
        break;
      }

      case "FIND": {
        if (!arg) { log("Usage: FIND <text>"); break; }
        log("Searching C:\\ for \"" + arg + "\" ...");
        var hits = 0;
        ["README.TXT","DIALUP.LOG","OLD_SHORTCUT.LNK"].forEach(function (fn) {
          var c = FS["C:\\"].children[fn];
          if (c && c.content && c.content.toUpperCase().indexOf(arg.toUpperCase()) !== -1) {
            log("  Found in " + fn);
            hits++;
          }
        });
        REAL_PAGES.forEach(function (p) {
          if (p.name.indexOf(arg.toUpperCase()) !== -1 || p.desc.toUpperCase().indexOf(arg.toUpperCase()) !== -1) {
            log("  Found: " + p.name + " (" + p.path + ")");
            hits++;
          }
        });
        log(hits ? hits + " match(es) found." : "No matches found.");
        break;
      }

      case "CD":
        if (!arg || arg === "\\") { log("C:\\"); }
        else if (arg === "HOME")  { window.location.href = "/"; }
        else { log("Invalid directory: " + arg); }
        break;

      case "RESTORE":
        if (!shortcutRestored) {
          shortcutRestored = true;
          log("");
          log("Restoring OLD_SHORTCUT.LNK ...");
          log("Reading cluster 0x1F12 ... OK");
          log("Writing to C:\\HOME\\ ...");
          log("SUCCESS: Shortcut restored to C:\\HOME\\");
          log("You can now navigate HOME.");
          announce("Shortcut restored. HOME is now accessible.");
          beep(880, 0.12);
          // Update table row display
          var rows = document.querySelectorAll("#explorer-body tr");
          rows.forEach(function (r) {
            if (r.dataset.name === "OLD_SHORTCUT.LNK") {
              var cells = r.querySelectorAll("td");
              if (cells[3]) { cells[3].className = "status-ok"; cells[3].textContent = "RESTORED"; }
            }
          });
        } else {
          log("OLD_SHORTCUT.LNK is already restored.");
        }
        break;

      case "UNDELETE": {
        var missing = document.getElementById("missing-path");
        var mp = missing ? missing.textContent : "UNKNOWN.DAT";
        log("+----------------------------------------------------+");
        log("|           RECOVERED FRAGMENT SCAN                  |");
        log("+----------------------------------------------------+");
        REAL_PAGES.slice(0, 3).forEach(function (p) {
          var pct = similarity(mp, p.name);
          var note = pct < 20 ? " (weak)" : "";
          var line = "| " + padRight(p.name + note, 24) + padLeft(pct + "% match", 10) + "  " + padRight(p.path, 14) + " |";
          log(line);
        });
        log("+----------------------------------------------------+");
        log("Nothing more can be recovered. Try HOME.");
        break;
      }

      case "HOME":
        window.location.href = "/";
        break;

      case "HELP": {
        var id = "cmd-help";
        log("ASTRA-97 Recovery OS — Available Commands");
        log("=========================================");
        log("  DIR              List directory");
        log("  TYPE <file>      Display file contents");
        log("  FIND <text>      Search files");
        log("  CD <dir>         Change directory");
        log("  RESTORE          Restore OLD_SHORTCUT.LNK");
        log("  UNDELETE         Scan for recoverable fragments");
        log("  HOME             Return to C:\\HOME\\");
        log("  CLS              Clear screen");
        log("  SOUND ON|OFF     Toggle PC speaker beeps");
        log("  SECRET           ???");
        log("  HELP             This message");
        log("");
        log("Keyboard: / = focus prompt, Esc = clear, F5 = Retry");
        log("          F1 = Help, F3 = Dir, F10 = Home");
        break;
      }

      case "CLS":
        cls();
        break;

      case "SOUND":
        soundOn = arg === "ON" ? true : arg === "OFF" ? false : !soundOn;
        updateSoundBtn();
        log("Sound is now " + (soundOn ? "ON" : "OFF") + ".");
        beep(520, 0.07);
        break;

      case "SECRET":
        log("");
        log("**** HIDDEN ENTRY FOUND ****");
        log("FAMILY_97.BMP — PERSONAL PHOTO");
        log("====================================");
        log("Date: August 1997");
        log("Resolution: 320x240 pixels");
        log("Note: Everyone is squinting at the sun.");
        log("      Still, it is the best summer.");
        log("Status: Intact. The memory cluster is safe.");
        log("");
        log("**** END OF HIDDEN ENTRY ****");
        beep(440, 0.08);
        beep(880, 0.08);
        break;

      default:
        log("Bad command or file name: " + verb);
        log("Type HELP or press the HOME button.");
        beep(220, 0.14);
        break;
    }
  }

  function padRight(s, n) { s = String(s); while (s.length < n) s += " "; return s.slice(0, n); }
  function padLeft (s, n) { s = String(s); while (s.length < n) s = " " + s; return s; }
  function logBlock(text) { text.split(/\r?\n/).forEach(function (l) { log(l); }); }
  function findPage(name) {
    for (var i = 0; i < REAL_PAGES.length; i++) {
      if (REAL_PAGES[i].name.toUpperCase() === name.toUpperCase()) return REAL_PAGES[i];
    }
    return null;
  }
  function updateSoundBtn() {
    var btn = document.getElementById("sound-btn");
    if (!btn) return;
    btn.textContent = soundOn ? "SOUND ON" : "SOUND OFF";
    btn.setAttribute("aria-pressed", soundOn ? "true" : "false");
  }

  /* ── Boot sequence ── */
  function runBoot(onDone) {
    var bar = document.getElementById("boot-bar");
    var pct = 0;
    var iv = setInterval(function () {
      pct += 12;
      if (bar) {
        bar.style.width = Math.min(pct, 100) + "%";
        var prog = bar.closest("[role=progressbar]");
        if (prog) prog.setAttribute("aria-valuenow", Math.min(pct, 100));
      }
      if (pct >= 100) {
        clearInterval(iv);
        setTimeout(onDone, 300);
      }
    }, 90);
  }

  function showMainContent() {
    var boot = document.getElementById("boot-screen");
    if (boot) boot.classList.add("is-hidden");
    var ep = document.getElementById("error-panel");
    if (ep) ep.classList.remove("is-hidden");
  }

  /* ── Visit counter ── */
  function markVisit() {
    try {
      var v = parseInt(localStorage.getItem("astra97_visits") || "0", 10) + 1;
      localStorage.setItem("astra97_visits", v);
      if (v >= 3) {
        var boot = document.getElementById("boot-screen");
        if (boot) {
          var el = document.createElement("span");
          el.className = "boot-line ok";
          el.textContent = "Disk label: DISK_404 — Read " + v + " time(s). Welcome back, operator.";
          boot.appendChild(el);
        }
      }
      return v;
    } catch (e) { return 1; }
  }

  /* ── Retry counter (sessionStorage) ── */
  var retryCount = 0;
  function getRetry() {
    try { retryCount = parseInt(sessionStorage.getItem("astra97_retries") || "0", 10); } catch (e) {}
  }
  function bumpRetry() {
    retryCount++;
    try { sessionStorage.setItem("astra97_retries", retryCount); } catch (e) {}
  }

  /* ── Init 404 page ── */
  function init404() {
    termOut = document.getElementById("terminal-out");
    var cmdInput = document.getElementById("cmd-input");
    var form = document.getElementById("prompt-form");
    var soundBtn = document.getElementById("sound-btn");
    var retryBtn = document.getElementById("btn-retry");
    var skipBtn  = document.getElementById("btn-skip-boot");
    var closeDetailBtn = document.getElementById("btn-close-detail");
    var restoreBtn = document.getElementById("btn-restore");

    /* Show missing path */
    var mp = document.getElementById("missing-path");
    if (mp) mp.textContent = readPath();

    /* Boot sequence */
    var errorPanel = document.getElementById("error-panel");
    if (errorPanel) errorPanel.classList.add("is-hidden");

    getRetry();
    var visits = markVisit();

    /* Skip boot / press any key */
    var booted = false;
    function finishBoot() {
      showMainContent();
      buildExplorer("C:\\");
      log("ASTRA-97 Recovery OS — Type HELP for commands.");
      if (retryCount >= 3) {
        log("");
        log("Note: You have retried " + retryCount + " time(s).");
        log("Have you tried turning it off and on again?");
      }
    }
    function doBoot(immediate) {
      if (booted) return;
      booted = true;
      if (immediate) {
        finishBoot();
      } else {
        runBoot(finishBoot);
      }
    }

    /* Reduced motion: skip animation entirely */
    var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      if (skipBtn) skipBtn.classList.add("is-hidden");
      /* Remove animation classes */
      document.querySelectorAll(".boot-line.anim").forEach(function (el) { el.classList.remove("anim"); });
      doBoot(true);
    } else {
      if (skipBtn) {
        skipBtn.addEventListener("click", function () { doBoot(true); });
        skipBtn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") doBoot(true); });
      }
      /* Auto-advance after animation delay */
      setTimeout(function () { doBoot(false); }, 2200);
    }

    /* Command form */
    if (form && cmdInput) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = cmdInput.value;
        cmdInput.value = "";
        exec(v);
      });
    }

    /* Quick-command buttons */
    document.querySelectorAll(".cmd-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { exec(btn.dataset.cmd || ""); });
    });

    /* Sound toggle */
    if (soundBtn) {
      soundBtn.addEventListener("click", function () { exec("SOUND"); });
    }

    /* Retry button — fixed: use <button> not <a href="">, so no page reload */
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        bumpRetry();
        beep(300, 0.12);
        if (retryCount === 1) {
          log("Drive not ready. Retrying...");
          announce("Drive not ready. Retrying.");
        } else if (retryCount === 2) {
          log("Still not there.");
          announce("Still not there.");
        } else {
          log("Have you tried blowing on the disk?");
          retryBtn.textContent = "[ Blow on disk ]";
          announce("Have you tried blowing on the disk?");
        }
      });
    }

    /* Back button (only if history available) */
    if (window.history && window.history.length > 1) {
      var actionRow = document.querySelector(".action-row");
      if (actionRow) {
        var backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn";
        backBtn.id = "btn-back";
        backBtn.textContent = "[ Back ]";
        backBtn.addEventListener("click", function () { window.history.back(); });
        actionRow.insertBefore(backBtn, actionRow.firstChild);
      }
    }

    /* File detail panel close */
    if (closeDetailBtn) {
      closeDetailBtn.addEventListener("click", function () {
        var d = document.getElementById("file-detail");
        if (d) d.classList.remove("visible");
      });
    }

    /* Restore shortcut */
    if (restoreBtn) {
      restoreBtn.addEventListener("click", function () {
        exec("RESTORE");
        var d = document.getElementById("file-detail");
        if (d) d.classList.remove("visible");
      });
    }

    /* Keyboard shortcuts */
    document.addEventListener("keydown", function (e) {
      var tag = document.activeElement ? document.activeElement.tagName : "";
      var inInput = tag === "INPUT" || tag === "TEXTAREA";

      if (e.key === "/" && !inInput) { e.preventDefault(); if (cmdInput) cmdInput.focus(); }
      if (e.key === "Escape") {
        if (inInput && cmdInput) { cmdInput.value = ""; }
        var d = document.getElementById("file-detail");
        if (d && d.classList.contains("visible")) { d.classList.remove("visible"); }
      }
      if (e.key === "F1")  { e.preventDefault(); exec("HELP"); }
      if (e.key === "F3")  { e.preventDefault(); exec("DIR"); }
      if (e.key === "F5")  { e.preventDefault(); if (retryBtn) retryBtn.click(); }
      if (e.key === "F10") { e.preventDefault(); exec("HOME"); }
    });

    /* Status bar updates */
    var statusRight = document.getElementById("status-right");
    if (statusRight) {
      setInterval(function () {
        var now = new Date();
        statusRight.textContent = now.toLocaleTimeString();
      }, 1000);
    }
  }

  /* ── Entry point ── */
  if (page === "404") {
    init404();
  }

})();
