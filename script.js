(function () {
  "use strict";

  // Mark JS capability on body
  document.body.classList.add("js");

  var REAL_PAGES = [
    { name: "ABOUT.HTM", path: "/about.html", desc: "Operator background and records" },
    { name: "NOTES.HTM", path: "/notes.html", desc: "Technical system reminders" },
    { name: "ARCHIVE.HTM", path: "/archive.html", desc: "Historic records and cluster logs" },
    { name: "INDEX.HTM", path: "/", desc: "Drive root directory" }
  ];

  // 1. readPath(): pathname + search, safe decodeURIComponent, 60 code points via Array.from, uppercase, DOS-style name with backslashes, odd characters to "_", empty path to A:\UNNAMED.HTM. textContent only.
  function readPath() {
    var raw = window.location.pathname + window.location.search;
    var decoded;
    try {
      decoded = decodeURIComponent(raw);
    } catch (e) {
      decoded = raw;
    }

    if (!decoded || decoded === "/") {
      return "A:\\UNNAMED.HTM";
    }

    // Limit to 60 code points
    var pts = Array.from(decoded);
    if (pts.length > 60) {
      decoded = pts.slice(0, 60).join("");
    }

    // Uppercase
    decoded = decoded.toUpperCase();

    // Convert forward slashes to backslashes
    var dosPath = decoded.replace(/\//g, "\\");

    // Replace odd characters (not A-Z, 0-9, backslash, period, hyphen, underscore) with "_"
    dosPath = dosPath.replace(/[^A-Z0-9\\._-]/g, "_");

    // Ensure leading A:\
    if (dosPath.charAt(0) === "\\") {
      dosPath = "A:" + dosPath;
    } else if (dosPath.indexOf("A:\\") !== 0) {
      dosPath = "A:\\" + dosPath;
    }

    // If it ends with backslash, append UNNAMED.HTM
    if (dosPath.slice(-1) === "\\") {
      dosPath += "UNNAMED.HTM";
    }

    return dosPath;
  }

  // Calculate similarity between two strings
  function similarity(s1, s2) {
    var longer = s1.length > s2.length ? s1 : s2;
    var shorter = s1.length > s2.length ? s2 : s1;
    if (longer.length === 0) return 1.0;
    
    // Count common character bigrams
    var matches = 0;
    for (var i = 0; i < shorter.length - 1; i++) {
      if (longer.indexOf(shorter.substr(i, 2)) !== -1) {
        matches++;
      }
    }
    var score = Math.round((matches / Math.max(1, longer.length - 1)) * 100);
    return Math.min(99, Math.max(12, score));
  }

  // Audio synthesis: WebAudio beeps under 0.15s, created only after user gesture
  var soundEnabled = false;
  var audioCtx = null;

  function playBeep(freq, dur) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        var AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          audioCtx = new AudioContextClass();
        }
      }
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.value = freq || 440;
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.08));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.08));
    } catch (e) {
      // Audio not supported or blocked
    }
  }

  // Only run interactive terminal and 404 handlers if data-page="404"
  var page = document.body.dataset.page;
  if (page !== "404") {
    return;
  }

  // DOM Elements
  var terminalOut = document.getElementById("terminal-out");
  var cmdInput = document.getElementById("cmd-input");
  var promptForm = document.getElementById("prompt-form");
  var soundBtn = document.getElementById("sound-btn");
  var btnRetry = document.getElementById("btn-retry");
  var bootSeq = document.querySelector(".boot-sequence");

  // Output logging (role="log", aria-live="polite", capped at 50 lines)
  var lineBuffer = [];

  function printLine(text) {
    lineBuffer.push(text);
    if (lineBuffer.length > 50) {
      lineBuffer.shift();
    }
    if (terminalOut) {
      terminalOut.textContent = lineBuffer.join("\n");
      terminalOut.scrollTop = terminalOut.scrollHeight;
    }
  }

  function clearTerminal() {
    lineBuffer = [];
    if (terminalOut) {
      terminalOut.textContent = "";
    }
  }

  // 6. Visit counter in localStorage (try/catch, never required). Visit 3+ adds one boot line
  try {
    var visits = parseInt(localStorage.getItem("disk404_visits") || "0", 10) + 1;
    localStorage.setItem("disk404_visits", visits.toString());
    if (visits >= 3 && bootSeq) {
      var visitP = document.createElement("p");
      visitP.className = "boot-line";
      visitP.textContent = "Disk label: DISK_404. This disk has been read " + visits + " times. Welcome back, operator.";
      bootSeq.appendChild(visitP);
    }
  } catch (e) {
    // Storage restricted
  }

  // 4. Retry counter in sessionStorage (try/catch)
  var retryCount = 0;
  try {
    retryCount = parseInt(sessionStorage.getItem("disk404_retries") || "0", 10);
  } catch (e) {
    retryCount = 0;
  }

  function updateRetryDisplay() {
    if (!btnRetry) return;
    if (retryCount === 1) {
      printLine("Drive not ready. Retrying.");
    } else if (retryCount === 2) {
      printLine("Still not there.");
    } else if (retryCount >= 3) {
      printLine("Have you tried blowing on the disk?");
      btnRetry.textContent = "Blow on disk";
    }
  }

  if (btnRetry) {
    btnRetry.addEventListener("click", function (e) {
      try {
        retryCount++;
        sessionStorage.setItem("disk404_retries", retryCount.toString());
      } catch (err) {
        // Storage restricted
      }
      playBeep(300, 0.12);
      updateRetryDisplay();
    });
  }

  // 5. Back button only if history.length > 1
  if (window.history && window.history.length > 1) {
    var actionRow = document.querySelector(".action-row");
    if (actionRow) {
      var backBtn = document.createElement("a");
      backBtn.href = "javascript:history.back()";
      backBtn.className = "link-btn";
      backBtn.id = "btn-back";
      backBtn.textContent = "Back";
      backBtn.addEventListener("click", function (e) {
        e.preventDefault();
        window.history.back();
      });
      actionRow.insertBefore(backBtn, actionRow.firstChild);
    }
  }

  // 8. Mixtape check
  var rawPath = (window.location.pathname + window.location.search).toLowerCase();
  var isMixtape = rawPath.indexOf("mixtape") !== -1;
  var dosMissingFile = readPath();

  // Initial boot message
  printLine("Cluster lost (error 404): " + dosMissingFile);
  printLine("Size: ?????  Date: ??-??-??  Status: UNRECOVERED");
  printLine("Type HELP for commands, or press HOME.");

  // Command handlers
  function execCommand(rawCmd) {
    if (!rawCmd) return;
    var trimmed = rawCmd.trim();
    if (!trimmed) return;
    if (trimmed.length > 40) {
      trimmed = trimmed.substring(0, 40);
    }

    playBeep(600, 0.05);
    printLine("A:\\> " + trimmed);

    var upper = trimmed.toUpperCase();
    var parts = upper.split(/\s+/);
    var verb = parts[0];
    var arg = parts.slice(1).join(" ");

    switch (verb) {
      case "DIR":
        printLine("Volume in drive A has no label.");
        printLine("Directory of A:\\");
        if (isMixtape) {
          for (var t = 1; t <= 9; t++) {
            printLine("TRACK0" + t + "  WAV     41,943,040  08-14-85   4:04p");
          }
          printLine("TRACK10   WAV        ?????  lost cluster");
          printLine("LINER     TXT          512  Liner notes: " + dosMissingFile);
          printLine("       11 File(s)    377,487,872 bytes");
        } else {
          REAL_PAGES.forEach(function (p) {
            printLine(p.name.padEnd(10, " ") + "       1,024  08-14-85   4:04p");
          });
          printLine("LOSTFILE  ???        ?????  Cluster lost (error 404)");
          printLine("        5 File(s)          4,096 bytes");
        }
        break;

      case "TYPE":
        if (!arg) {
          printLine("Required parameter missing. Usage: TYPE <filename>");
        } else if (arg === "LINER.TXT" && isMixtape) {
          printLine("--- LINER NOTES ---");
          printLine("Missing Track: " + dosMissingFile);
          printLine("Side A played fine. Side B lost sector 10.");
        } else {
          var found = null;
          REAL_PAGES.forEach(function (p) {
            if (p.name === arg || p.name.indexOf(arg) === 0) {
              found = p;
            }
          });
          if (found) {
            printLine("Displaying " + found.name + ": " + found.desc);
            printLine("Access at " + found.path);
          } else {
            printLine("File not found - " + arg);
          }
        }
        break;

      case "HOME":
        window.location.href = "/";
        break;

      case "HELP":
        printLine("Supported commands:");
        printLine("  DIR          - List files in current directory");
        printLine("  TYPE <name>  - Display contents of text file");
        printLine("  FIND <text>  - Search catalog for matching text");
        printLine("  UNDELETE     - Attempt sector fragment recovery");
        printLine("  HOME         - Return to root directory (/)");
        printLine("  CLS          - Clear screen");
        printLine("  SOUND ON/OFF - Toggle audio beeps");
        break;

      case "FIND":
        if (!arg) {
          printLine("FIND: Parameter format not correct. Usage: FIND <text>");
        } else {
          printLine("Scanning sectors for: " + arg);
          var matches = 0;
          REAL_PAGES.forEach(function (p) {
            if (p.name.indexOf(arg) !== -1 || p.desc.toUpperCase().indexOf(arg) !== -1) {
              printLine("Match found in " + p.name + " (" + p.path + ")");
              matches++;
            }
          });
          if (matches === 0) {
            printLine("No sectors match search query.");
          }
        }
        break;

      case "UNDELETE":
        printLine("+--------------------------------------------------+");
        printLine("|             RECOVERED FRAGMENTS                  |");
        printLine("+--------------------------------------------------+");
        var targetUpper = dosMissingFile.toUpperCase();
        REAL_PAGES.slice(0, 3).forEach(function (p) {
          var matchPct = similarity(targetUpper, p.name);
          var note = matchPct < 25 ? " [weak match]" : "";
          var line = "| " + p.name.padEnd(12, " ") + ("(" + matchPct + "% match) ").padEnd(15, " ") + p.path.padEnd(17, " ") + note;
          printLine(line.padEnd(51, " ") + "|");
        });
        printLine("+--------------------------------------------------+");
        printLine("Nothing more can be recovered. Try HOME.");
        break;

      case "CLS":
        clearTerminal();
        break;

      case "SOUND":
        if (arg === "ON") {
          soundEnabled = true;
        } else if (arg === "OFF") {
          soundEnabled = false;
        } else {
          soundEnabled = !soundEnabled;
        }
        if (soundBtn) {
          soundBtn.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
        }
        printLine("Sound is now " + (soundEnabled ? "ON" : "OFF") + ".");
        playBeep(520, 0.08);
        break;

      default:
        printLine("Bad command or file name");
        printLine("Type HELP, or press the HOME button.");
        playBeep(180, 0.12);
        break;
    }
  }

  // Wire prompt form submit
  if (promptForm && cmdInput) {
    promptForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = cmdInput.value;
      cmdInput.value = "";
      execCommand(val);
    });
  }

  // Wire command buttons
  var cmdBtns = document.querySelectorAll(".cmd-btn");
  cmdBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cmd = btn.dataset.cmd;
      if (cmd) {
        execCommand(cmd);
      }
    });
  });

  // Sound toggle button
  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      execCommand("SOUND");
    });
  }

  // 9. Keyboard shortcuts: "/" focuses prompt when no input focused, Esc clears it
  document.addEventListener("keydown", function (e) {
    var tag = document.activeElement ? document.activeElement.tagName : "";
    var isInput = tag === "INPUT" || tag === "TEXTAREA" || (document.activeElement && document.activeElement.isContentEditable);

    if (e.key === "/" && !isInput) {
      e.preventDefault();
      if (cmdInput) {
        cmdInput.focus();
        cmdInput.select();
      }
    } else if (e.key === "Escape") {
      if (cmdInput) {
        cmdInput.value = "";
      }
    } else if (e.key === "F1") {
      e.preventDefault();
      execCommand("HELP");
    } else if (e.key === "F3") {
      e.preventDefault();
      execCommand("DIR");
    } else if (e.key === "F10") {
      e.preventDefault();
      execCommand("HOME");
    }
  });

})();
