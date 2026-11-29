(function () {
  "use strict";

  // Jokes shown at the bottom of the drawer after the missing item is put back.
  const BOTTOM_OF_DRAWER = [
    "A dead battery that still believes in you.",
    "One chopstick without its partner.",
    "A takeout menu from 2019.",
    "A warranty for something you no longer own.",
    "A rubber band that lost its snap.",
    "A key that fits no lock.",
    "A matchbook with a single strike.",
    "A pen that ran out of ink.",
    "A loose button from a lost coat.",
    "A receipt for a purchase you forgot."
  ];

  var page = document.body.dataset.page;

  // Home page: secret compartment dialog (easter egg).
  function initHome() {
    var secret = document.getElementById("secret");
    var secretOpen = document.getElementById("secret-open");

    // No native dialog support: hide the trigger and do nothing else.
    if (typeof secret.showModal !== "function") {
      if (secretOpen) {
        secretOpen.classList.add("is-hidden");
      }
      return;
    }

    var lastActive = null;
    var keyBuffer = "";

    function openSecret() {
      if (secret.open) {
        return;
      }
      lastActive = document.activeElement;
      secret.showModal();
    }

    function restoreFocus() {
      if (lastActive && document.contains(lastActive)) {
        lastActive.focus();
      }
      lastActive = null;
    }

    secretOpen.addEventListener("click", openSecret);
    secret.addEventListener("close", restoreFocus);

    document.addEventListener("keydown", function (event) {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      var target = event.target;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }
      if (event.key === "?") {
        openSecret();
        return;
      }
      var ch = event.key.toLowerCase();
      if (/^[a-z]$/.test(ch)) {
        keyBuffer = (keyBuffer + ch).slice(-4);
        if (keyBuffer === "junk") {
          keyBuffer = "";
          openSecret();
        }
      }
    });
  }

  if (page === "404") {
    // Mark the page as JS-capable so the drawer graphic and drag
    // instruction only show when interaction is actually available.
    document.body.classList.add("js");

    // One boolean state variable: is the missing item already back inside?
    // Prevents putBack from running twice on rapid clicks or drags.
    var isInside = false;
    // Index of the last joke shown, so the next reset never repeats it.
    var lastJokeIndex = null;

    var fallenItem = document.getElementById("fallen-item");
    var drawer = document.getElementById("drawer");
    var liveRegion = document.getElementById("live");
    var drawerJoke = document.getElementById("drawer-joke");
    var tryAgainBtn = document.querySelector("button.btn");
    var successMsg = document.querySelector("#main > p.is-hidden");

    // Read the missing URL from the address bar, safely.
    function readPath() {
      var raw = window.location.pathname + window.location.search;
      var text;
      try {
        text = decodeURIComponent(raw);
      } catch (err) {
        text = raw;
      }
      if (!text) {
        text = "an unnamed page";
      }
      // Truncate by code points (not bytes) so emoji and unicode stay whole.
      var chars = Array.from(text);
      if (chars.length > 80) {
        text = chars.slice(0, 80).join("") + "\u2026";
      }
      return text;
    }

    // Create the draggable slip that holds the missing URL.
    function renderSlip(text) {
      fallenItem.textContent = "";
      var slip = document.createElement("button");
      slip.type = "button";
      slip.className = "slip slip--fallen";
      slip.textContent = text;
      slip.setAttribute("aria-label", "Put " + text + " back in the drawer");
      fallenItem.appendChild(slip);
      enableDrag(slip);
      return slip;
    }

    // Hit-test the pointer against the drawer's bounding box.
    function isOverDrawer(x, y) {
      var rect = drawer.getBoundingClientRect();
      return (
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom
      );
    }

    // Wire pointer drag behavior onto the fallen slip.
    function enableDrag(slip) {
      var startX = 0;
      var startY = 0;
      var hasMoved = false;
      var dragged = false;

      function onPointerDown(event) {
        slip.setPointerCapture(event.pointerId);
        startX = event.clientX;
        startY = event.clientY;
        hasMoved = false;
        dragged = false;
        slip.style.setProperty("--drag-x", "0px");
        slip.style.setProperty("--drag-y", "0px");
        drawer.classList.remove("is-over");
      }

      function onPointerMove(event) {
        if (!slip.hasPointerCapture(event.pointerId)) {
          return;
        }
        var dx = event.clientX - startX;
        var dy = event.clientY - startY;
        if (!hasMoved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          hasMoved = true;
          dragged = true;
        }
        if (dragged) {
          slip.style.setProperty("--drag-x", dx + "px");
          slip.style.setProperty("--drag-y", dy + "px");
          if (isOverDrawer(event.clientX, event.clientY)) {
            drawer.classList.add("is-over");
          } else {
            drawer.classList.remove("is-over");
          }
        }
      }

      function endDrag() {
        slip.style.setProperty("--drag-x", "0px");
        slip.style.setProperty("--drag-y", "0px");
        drawer.classList.remove("is-over");
        hasMoved = false;
        dragged = false;
      }

      function onPointerUp(event) {
        if (!slip.hasPointerCapture(event.pointerId)) {
          return;
        }
        slip.releasePointerCapture(event.pointerId);
        var over = isOverDrawer(event.clientX, event.clientY);

        if (dragged) {
          // Swallow the synthetic click that follows a drag so putBack
          // never fires twice (once from pointerup, once from click).
          slip.addEventListener(
            "click",
            function swallowClick(ev) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              slip.removeEventListener("click", swallowClick);
            },
            true
          );
          if (over) {
            putBack();
          }
        } else {
          // A tap (never passed 6px) puts the item back too.
          putBack();
        }

        endDrag();
      }

      function onPointerCancel(event) {
        if (!slip.hasPointerCapture(event.pointerId)) {
          return;
        }
        slip.releasePointerCapture(event.pointerId);
        endDrag();
      }

      // Keyboard: Enter and Space fire click on a real <button>.
      slip.addEventListener("click", function () {
        if (!dragged) {
          putBack();
        }
      });

      slip.addEventListener("pointerdown", onPointerDown);
      slip.addEventListener("pointermove", onPointerMove);
      slip.addEventListener("pointerup", onPointerUp);
      slip.addEventListener("pointercancel", onPointerCancel);
      slip.addEventListener("lostpointercapture", onPointerCancel);
    }

    // Put the missing item back: close the drawer, announce success,
    // show a random joke, reveal "Try again", move focus there.
    function putBack() {
      if (isInside) {
        return;
      }
      isInside = true;

      drawer.classList.add("is-closed");
      drawer.classList.remove("is-over");

      var slip = fallenItem.querySelector(".slip--fallen");
      if (slip) {
        slip.remove();
      }

      liveRegion.textContent = successMsg.textContent;
      successMsg.classList.remove("is-hidden");

      // Pick a random joke, never the same one twice in a row.
      var jokeIndex = Math.floor(Math.random() * BOTTOM_OF_DRAWER.length);
      while (BOTTOM_OF_DRAWER.length > 1 && jokeIndex === lastJokeIndex) {
        jokeIndex = Math.floor(Math.random() * BOTTOM_OF_DRAWER.length);
      }
      lastJokeIndex = jokeIndex;
      drawerJoke.textContent = BOTTOM_OF_DRAWER[jokeIndex];
      drawerJoke.classList.remove("is-hidden");

      tryAgainBtn.classList.remove("is-hidden");
      tryAgainBtn.focus();
    }

    // Reset the drawer for another try: reopen, hide success/joke/button,
    // clear the live region, render a new slip, focus it.
    function reset() {
      if (!isInside) {
        return;
      }
      isInside = false;

      drawer.classList.remove("is-closed");
      successMsg.classList.add("is-hidden");
      drawerJoke.classList.add("is-hidden");
      tryAgainBtn.classList.add("is-hidden");
      liveRegion.textContent = "";

      var newSlip = renderSlip(readPath());
      newSlip.focus();
    }

    // Wire up "Try again" and draw the first slip.
    tryAgainBtn.addEventListener("click", reset);
    renderSlip(readPath());
  }

  if (page === "home") {
    initHome();
  }
})();
