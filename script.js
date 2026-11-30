const BASE = "";

/* global script.js — ASTRA-97 Recovery OS
       Consolidated single-file version with embedded CSS
       Progressive enhancement. All pages usable without JS.
       Runs on data-page="404" for the interactive console.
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
            "HOME": { type: "DIR", link: BASE + "/" },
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
              "Hidden tip: type SECRET at the prompt.\r"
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
              "Total sessions: 412  |  Total online: 198h 44m\r"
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
              "\xFF\xFE\u0072\u0072\u006F\u0072\u0020\u002E\u0020\u002E\u0020\u002E\r\n" +
              "[DATA UNREADABLE — sectors 0x1F44-0x1F67 lost]\r\n" +
              "[Recovery attempt: failed]\r"
            }
          }
        }
      };

      /* Current virtual directory */
      var CWD = "C:\\";

      /* Real navigable pages — integrated content */
      var REAL_PAGES = [
        { name: "ABOUT.HTM",   path: BASE + "/about.html",   desc: "Operator profile",    type: "PAGE", size: "1,024" },
        { name: "NOTES.HTM",   path: BASE + "/notes.html",   desc: "System reminders",   type: "PAGE", size: "1,024" },
        { name: "ARCHIVE.HTM", path: BASE + "/archive.html", desc: "Historic records",   type: "PAGE", size: "1,024" }
      ];

      /* Section content for TYPE command */
      var PAGE_CONTENT = {
        "ABOUT.HTM": "ABOUT.HTM — ASTRA-97 Family PC Profile\n" +
          "========================\n" +
          "This machine is an ASTRA-97 family desktop computer, purchased in December 1996 and still running strong. It has served as the family's gateway to the early web, keeper of school projects, and guardian of the household budget spreadsheet.\n" +
          "The operator maintains this directory with care. If you found your way here from a broken link, the main directory is always a safe return.",

        "NOTES.HTM": "NOTES.HTM — Operator Reminders\n" +
          "========================\n" +
          "Operator reminders, left in the C:\\HOME\\ directory where they won't get lost:\n" +
          "- Keep floppy disks away from the monitor speaker.\n" +
          "- Defragment the hard drive every Sunday evening.\n" +
          "- The modem dials at 28.8k — do not pick up the phone while connected.\n" +
          "- Back up family photos to Zip disk before every update.\n" +
          "- If the machine freezes, hold Ctrl+Alt+Del. Wait three seconds. Try again.",

        "ARCHIVE.HTM": "ARCHIVE.HTM — Historic Records\n" +
          "========================\n" +
          "Files from earlier years, kept for memory's sake:\n" +
          "- RESUME_94.DOC — The job application that worked. Filed for posterity.\n" +
          "- SCHOOL_PROJ\ — Science fair entry, second place. We still think it deserved first.\n" +
          "- TAXFORM_95.WKS — Lotus 1-2-3 spreadsheet. The numbers still add up.\n" +
          "- FAMILY_97.BMP — Scanned photo, 320×240 pixels. Everyone is squinting at the sun.\n" +
          "- DIALUP.LOG — Eighteen months of connection logs. Peak hour: 9:14 PM."
      };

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

        /* Static explorer entries for 404 recovery */
        var entries = [
          { name: "README.TXT",        type: "TXT",  size: "2,048",  status: "OK",          statusClass: "status-ok",   detail: "readme" },
          { name: "DIALUP.LOG",        type: "LOG",  size: "14,336", status: "OK",           statusClass: "status-ok",   detail: "dialup" },
          { name: "OLD_SHORTCUT.LNK",  type: "LNK",  size: "512",    status: "RECOVERABLE",  statusClass: "status-rec",  detail: "shortcut", recoverable: true },
          { name: "CORRUPT.SYS",       type: "SYS",  size: "?????",  status: "CORRUPT",      statusClass: "status-miss", detail: "corrupt" },
          { name: "[MISSING FILE]",    type: "DAT",  size: "?????",  status: "NOT FOUND",    statusClass: "status-miss", detail: "missing" }
        ];
        /* Add real page links */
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

        detail._returnFocus = tr;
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
              log(padRight(padRight(p.name, 10), 10) + " PAGE     " + padLeft(padLeft(p.size, 6), 6) + "  --  OK");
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
            if (fname === "ABOUT.HTM")   { logBlock(PAGE_CONTENT["ABOUT.HTM"]); break; }
            if (fname === "NOTES.HTM")   { logBlock(PAGE_CONTENT["NOTES.HTM"]); break; }
            if (fname === "ARCHIVE.HTM") { logBlock(PAGE_CONTENT["ARCHIVE.HTM"]); break; }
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
            else if (arg === "HOME")  { window.location.assign(BASE + "/"); }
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
              /* Update table row display */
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
            log("|          RECOVERED FRAGMENT SCAN                  |");
            log("+----------------------------------------------------+");
            REAL_PAGES.slice(0, 3).forEach(function (p) {
              var pct = similarity(mp, p.name);
              var note = pct < 20 ? " (weak)" : "";
              var line = "| " + padRight(padRight(p.name + note, 24), 24) + padLeft(padLeft(pct + "% match", 10), 10) + "  " + padRight(padRight(p.path, 14), 14) + " |";
              log(line);
            });
            log("+----------------------------------------------------+");
            log("Nothing more can be recovered. Try HOME.");
            break;
          }

          case "HOME":
            window.location.assign(BASE + "/");
            break;

          case "HELP": {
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
      var bootIntervalId = 0;
      var bootDoneTimeoutId = 0;
      var autoBootTimeoutId = 0;

      function runBoot(onDone) {
        var bar = document.getElementById("boot-bar");
        var pct = 0;
        if (bootIntervalId) clearInterval(bootIntervalId);
        bootIntervalId = setInterval(function () {
          pct += 12;
          if (bar) {
            bar.style.width = Math.min(pct, 100) + "%";
            var prog = bar.closest("[role=progressbar]");
            if (prog) prog.setAttribute("aria-valuenow", Math.min(pct, 100));
          }
          if (pct >= 100) {
            clearInterval(bootIntervalId);
            bootIntervalId = 0;
            bootDoneTimeoutId = setTimeout(function () {
              bootDoneTimeoutId = 0;
              onDone();
            }, 300);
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
        var abortBtn = document.getElementById("btn-abort");
        var aboutBtn = document.getElementById("btn-about");
        var aboutOverlay = document.getElementById("about-overlay");
        var aboutPanel = document.getElementById("about-panel");
        var closeAboutBtn = document.getElementById("btn-close-about");

        function closeAboutPanel() {
          if (!aboutOverlay || aboutOverlay.classList.contains("is-hidden")) return false;
          aboutOverlay.classList.add("is-hidden");
          if (aboutBtn) aboutBtn.focus();
          return true;
        }

        if (aboutBtn && aboutOverlay && aboutPanel && closeAboutBtn) {
          aboutBtn.addEventListener("click", function () {
            aboutOverlay.classList.remove("is-hidden");
            closeAboutBtn.focus();
          });
          closeAboutBtn.addEventListener("click", closeAboutPanel);
          aboutOverlay.addEventListener("pointerdown", function (event) {
            if (event.target === aboutOverlay) closeAboutPanel();
          });
          aboutPanel.addEventListener("keydown", function (event) {
            if (event.key !== "Tab") return;
            var focusable = aboutPanel.querySelectorAll("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])");
            if (!focusable.length) return;
            var first = focusable[0];
            var last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          });
        }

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
          if (autoBootTimeoutId) {
            clearTimeout(autoBootTimeoutId);
            autoBootTimeoutId = 0;
          }
          if (immediate) {
            if (bootIntervalId) { clearInterval(bootIntervalId); bootIntervalId = 0; }
            if (bootDoneTimeoutId) { clearTimeout(bootDoneTimeoutId); bootDoneTimeoutId = 0; }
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
          autoBootTimeoutId = setTimeout(function () {
            autoBootTimeoutId = 0;
            doBoot(false);
          }, 2200);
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

        /* Retry button */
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

        /* Root working-directory links */
        var homeLink = document.getElementById("btn-home");
        if (homeLink) {
          homeLink.addEventListener("click", function (event) {
            event.preventDefault();
            window.location.assign(BASE + "/");
          });
        }

        /* Abort the currently active interaction or operation */
        if (abortBtn) {
          abortBtn.addEventListener("click", function () {
            if (closeAboutPanel()) {
              log("OPERATION ABORTED");
              announce("Operation aborted.");
              return;
            }

            var detail = document.getElementById("file-detail");
            if (detail && detail.classList.contains("visible")) {
              detail.classList.remove("visible");
              if (detail._returnFocus) detail._returnFocus.focus();
              log("OPERATION ABORTED");
              announce("Operation aborted.");
              return;
            }

            if (window.__astraDinoAbort) {
              var dinoAborted = window.__astraDinoAbort();
              if (dinoAborted) {
                log("OPERATION ABORTED");
                announce("Operation aborted.");
                return;
              }
            }

            var bootActive = !booted || bootIntervalId || bootDoneTimeoutId || autoBootTimeoutId;
            if (bootActive) {
              if (autoBootTimeoutId) { clearTimeout(autoBootTimeoutId); autoBootTimeoutId = 0; }
              if (bootIntervalId) { clearInterval(bootIntervalId); bootIntervalId = 0; }
              if (bootDoneTimeoutId) { clearTimeout(bootDoneTimeoutId); bootDoneTimeoutId = 0; }
              booted = true;
              showMainContent();
              buildExplorer("C:\\");
              log("OPERATION ABORTED");
              announce("Operation aborted.");
              return;
            }

            if (cmdInput) cmdInput.value = "";
            log("OPERATION ABORTED");
            announce("Operation aborted. No active operation.");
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
            if (d) {
              d.classList.remove("visible");
              if (d._returnFocus) d._returnFocus.focus();
            }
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
            if (aboutOverlay && !aboutOverlay.classList.contains("is-hidden")) {
              e.preventDefault();
              closeAboutPanel();
              return;
            }
            if (inInput && cmdInput) { cmdInput.value = ""; }
            var d = document.getElementById("file-detail");
            if (d && d.classList.contains("visible")) {
              d.classList.remove("visible");
              if (d._returnFocus) d._returnFocus.focus();
            }
          }
          if (e.key === "F1")  { e.preventDefault(); if (!inInput) exec("HELP"); }
          if (e.key === "F3")  { e.preventDefault(); if (!inInput) exec("DIR"); }
          if (e.key === "F5")  { e.preventDefault(); if (!inInput && retryBtn) retryBtn.click(); }
          if (e.key === "F10") { e.preventDefault(); if (!inInput) exec("HOME"); }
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

/* ── 404 Dino Run: accessible, self-contained game controller ── */
(() => {
  "use strict";

  const canvas = document.getElementById("dinoCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 880;
  const H = 170;
  const GROUND = 132;
  const DINO_X = 82;
  const DINO_SCALE = 0.62;
  const reducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const scoreEl = document.getElementById("dino-score");
  const bestEl = document.getElementById("dino-best");
  const stateEl = document.getElementById("dino-state");
  const liveEl = document.getElementById("dino-live");
  const startBtn = document.getElementById("dino-start");
  const jumpBtn = document.getElementById("dino-jump");
  const pauseBtn = document.getElementById("dino-pause");
  const restartBtn = document.getElementById("dino-restart");

  function readBest() {
    try {
      const value = Number.parseInt(window.localStorage.getItem("dinoBest") || "0", 10);
      return Number.isFinite(value) && value >= 0 ? value : 0;
    } catch (_) { return 0; }
  }
  function saveBest(value) {
    try { window.localStorage.setItem("dinoBest", String(value)); } catch (_) { /* Storage may be blocked. */ }
  }

  let state = "ready"; // ready | running | paused | gameover
  let score = 0;
  let best = readBest();
  let dinoBottom = GROUND;
  let velocityY = 0;
  let grounded = true;
  let obstacles = [];
  let frame = 0;
  let spawnIn = 95;
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let gameSpeed = 5;

  const colors = {
    background: "#11110D",
    ground: "#8C6A24",
    dino: "#FFB000",
    obstacle: "#FF654F",
    muted: "#A88430",
    text: "#F5DFA3"
  };

  function announce(message) {
    if (liveEl) liveEl.textContent = message;
  }

  function updateHud() {
    if (scoreEl) scoreEl.textContent = "SCORE: " + score;
    if (bestEl) bestEl.textContent = "BEST: " + best;
    if (stateEl) stateEl.textContent = "STATUS: " + state.toUpperCase();
    if (pauseBtn) {
      pauseBtn.textContent = state === "paused" ? "RESUME" : "PAUSE";
      pauseBtn.setAttribute("aria-pressed", state === "paused" ? "true" : "false");
      pauseBtn.disabled = state === "ready" || state === "gameover";
    }
    if (startBtn) startBtn.disabled = state === "running";
    if (jumpBtn) jumpBtn.disabled = state !== "running";
  }

  function roundRect(x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawDino() {
    // The connected 4–0–4 glyphs form the body; the limbs and tail
    // extend from the lettering so the digits read as one creature.
    const jumpOffset = GROUND - dinoBottom;
    const runPhase = reducedMotion ? 0 : Math.sin(frame * 0.22) * 3;
    ctx.save();
    ctx.translate(DINO_X, GROUND - (105 * DINO_SCALE) - jumpOffset);
    ctx.scale(DINO_SCALE, DINO_SCALE);
    ctx.strokeStyle = colors.dino;
    ctx.fillStyle = colors.dino;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Head and neck flow into the first 4.
    ctx.beginPath();
    ctx.moveTo(17, 45); ctx.quadraticCurveTo(8, 30, 18, 18);
    ctx.quadraticCurveTo(28, 8, 43, 16); ctx.lineTo(50, 27);
    ctx.stroke();

    // The digits are joined as one calligraphic body mark.
    ctx.font = "700 68px ui-monospace, \"Courier New\", Courier, monospace";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("404", 18, 91);

    // Small eye, tail, and two legs anchor the silhouette to the ground.
    ctx.fillStyle = colors.background;
    ctx.beginPath(); ctx.arc(28, 22, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colors.dino;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(119, 63); ctx.quadraticCurveTo(137, 55, 145, 43);
    ctx.moveTo(43, 88); ctx.lineTo(37 + runPhase, 105); ctx.lineTo(25 + runPhase, 105);
    ctx.moveTo(92, 88); ctx.lineTo(99 - runPhase, 105); ctx.lineTo(112 - runPhase, 105);
    ctx.stroke();
    ctx.restore();
  }

  function drawObstacle(obstacle) {
    const x = obstacle.x;
    const y = GROUND - obstacle.height;
    ctx.save();
    ctx.strokeStyle = colors.obstacle;
    ctx.fillStyle = "rgba(255,101,79,0.12)";
    ctx.lineWidth = 3;
    // Broken CSS/container outline rather than a conventional cactus.
    ctx.setLineDash([9, 5]);
    roundRect(x, y, obstacle.width, obstacle.height, 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colors.obstacle;
    ctx.font = "bold 8px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(obstacle.label, x + obstacle.width / 2, y + Math.min(23, obstacle.height - 5));
    ctx.beginPath();
    ctx.moveTo(x - 7, y + obstacle.height * 0.58);
    ctx.lineTo(x + obstacle.width + 7, y + obstacle.height * 0.58);
    ctx.stroke();
    ctx.restore();
  }

  function drawScene() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, W, H);

    // Subtle static scan markers; no flicker or parallax.
    ctx.strokeStyle = "rgba(168,132,48,0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 44) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND - 1); ctx.stroke();
    }

    ctx.strokeStyle = colors.ground;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, GROUND + 2); ctx.lineTo(W, GROUND + 2); ctx.stroke();
    ctx.fillStyle = colors.muted;
    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("C:\\RECOVERY\\RUN.EXE", 12, 18);

    drawDino();
    obstacles.forEach(drawObstacle);

    if (state !== "running") {
      ctx.fillStyle = "rgba(17,17,13,0.78)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.fillStyle = colors.dino;
      ctx.font = "bold 21px ui-monospace, monospace";
      const heading = state === "ready" ? "404 DINO RUN" : state === "paused" ? "PAUSED" : "404 — DINOSAUR NOT FOUND";
      ctx.fillText(heading, W / 2, 70);
      ctx.fillStyle = colors.text;
      ctx.font = "13px ui-monospace, monospace";
      const sub = state === "ready" ? "Press START GAME to begin" : state === "paused" ? "Press P or RESUME to continue" : "Press RESTART to try again";
      ctx.fillText(sub, W / 2, 96);
    }
  }

  function updateScore() {
    if (score > best) {
      best = score;
      saveBest(best);
    }
    updateHud();
  }

  function jump() {
    if (state !== "running" || !grounded) return;
    velocityY = 12;
    grounded = false;
  }

  function spawnObstacle() {
    const variants = [
      { width: 19, height: 34, label: "404" },
      { width: 24, height: 46, label: "CSS" },
      { width: 18, height: 55, label: "500" },
      { width: 29, height: 38, label: "ERR" }
    ];
    const variant = variants[Math.floor(Math.random() * variants.length)];
    obstacles.push({ x: W + 12, ...variant, scored: false });
  }

  function overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function endGame() {
    if (state !== "running") return;
    state = "gameover";
    updateScore();
    updateHud();
    announce("Game over. Final score " + score + ". Press Restart to play again.");
    drawScene();
  }

  function tick(delta) {
    const step = Math.min(delta / 16.67, 2.2);
    frame += 1;
    elapsed += delta;
    gameSpeed = Math.min(10.5, 5 + score * 0.12);

    if (!grounded) {
      dinoBottom -= velocityY * step;
      velocityY -= 0.82 * step;
      if (dinoBottom >= GROUND) {
        dinoBottom = GROUND;
        velocityY = 0;
        grounded = true;
      }
    }

    spawnIn -= step;
    if (spawnIn <= 0) {
      spawnObstacle();
      const baseGap = Math.max(62, 105 - score * 0.7);
      spawnIn = baseGap + Math.random() * 35;
    }

    const dinoBox = {
      left: DINO_X + (12 * DINO_SCALE),
      right: DINO_X + (145 * DINO_SCALE),
      top: dinoBottom - (97 * DINO_SCALE),
      bottom: dinoBottom
    };
    for (let i = obstacles.length - 1; i >= 0; i -= 1) {
      const obstacle = obstacles[i];
      obstacle.x -= gameSpeed * step;
      const obstacleBox = {
        left: obstacle.x + 2,
        right: obstacle.x + obstacle.width - 2,
        top: GROUND - obstacle.height + 2,
        bottom: GROUND
      };
      if (overlaps(dinoBox, obstacleBox)) {
        endGame();
        return;
      }
      if (!obstacle.scored && obstacle.x + obstacle.width < DINO_X) {
        obstacle.scored = true;
        score += 1;
        updateScore();
      }
      if (obstacle.x + obstacle.width < -5) obstacles.splice(i, 1);
    }
  }

  function frameLoop(timestamp) {
    if (state !== "running") { rafId = 0; return; }
    if (!lastTime) lastTime = timestamp;
    const delta = timestamp - lastTime;
    lastTime = timestamp;
    tick(delta);
    drawScene();
    if (state === "running") rafId = window.requestAnimationFrame(frameLoop);
    else rafId = 0;
  }

  function startLoop() {
    if (rafId) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(frameLoop);
  }

  function startGame() {
    if (state === "running") return;
    if (state === "paused") {
      state = "running";
      updateHud();
      announce("Game resumed.");
      startLoop();
      return;
    }
    score = 0;
    dinoBottom = GROUND;
    velocityY = 0;
    grounded = true;
    obstacles = [];
    frame = 0;
    elapsed = 0;
    spawnIn = 75;
    gameSpeed = 5;
    state = "running";
    updateHud();
    announce("Game started. Jump over the error bars.");
    drawScene();
    startLoop();
  }

  function togglePause() {
    if (state === "running") {
      state = "paused";
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      updateHud();
      drawScene();
      announce("Game paused.");
    } else if (state === "paused") {
      startGame();
    }
  }

  function restartGame() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    state = "ready";
    score = 0;
    dinoBottom = GROUND;
    velocityY = 0;
    grounded = true;
    obstacles = [];
    frame = 0;
    spawnIn = 75;
    updateHud();
    drawScene();
    announce("Game reset. Press Start Game to play again.");
    startGame();
  }

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
  }

  startBtn.addEventListener("click", startGame);
  jumpBtn.addEventListener("click", jump);
  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", restartGame);
  canvas.addEventListener("pointerdown", () => { if (state === "running") jump(); });

  window.addEventListener("keydown", (event) => {
    if (isTypingTarget(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === "p") {
      event.preventDefault();
      togglePause();
    } else if (key === "r") {
      event.preventDefault();
      restartGame();
    } else if (event.code === "Space" || key === "arrowup" || key === "w") {
      if (state === "ready") return;
      if (state === "running") {
        event.preventDefault();
        jump();
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "running") togglePause();
  });

  window.__astraDinoAbort = function () {
    if (state !== "running" && state !== "paused") return false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    state = "ready";
    score = 0;
    dinoBottom = GROUND;
    velocityY = 0;
    grounded = true;
    obstacles = [];
    frame = 0;
    elapsed = 0;
    spawnIn = 75;
    updateHud();
    drawScene();
    announce("Operation aborted. Dino Run stopped.");
    return true;
  };

  updateHud();
  drawScene();
})();
