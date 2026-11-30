(function () {
  "use strict";

  var $ = function (selector) { return document.querySelector(selector); };
  var $$ = function (selector) { return Array.prototype.slice.call(document.querySelectorAll(selector)); };
  var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection || {};
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var compactScreen = matchMedia("(max-width: 52rem)").matches || matchMedia("(pointer: coarse)").matches;
  var lowHardware = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);
  var slowNetwork = /^(slow-2g|2g)$/.test(connection.effectiveType || "");
  var dataSaver = !!connection.saveData;
  var lightweight = reducedMotion || compactScreen || lowHardware || slowNetwork || dataSaver;

  if (lightweight) document.body.classList.add("performance-lite");

  // Use a capped backing buffer so canvas effects don't allocate at full phone DPR.
  var canvas = $("#fx");
  var ctx = canvas && !lightweight && canvas.getContext ? canvas.getContext("2d", { alpha: true }) : null;
  var particles = [];
  var frame = 0;
  var colors = ["#a58cff", "#c9b8ff", "#ff7d4a", "#ffd2b8", "#ffffff"];
  var canvasScale = Math.min(window.devicePixelRatio || 1, 1.25);

  function resizeCanvas() {
    if (!ctx) return;
    var width = Math.max(1, Math.floor(innerWidth * canvasScale));
    var height = Math.max(1, Math.floor(innerHeight * canvasScale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
    }
  }
  resizeCanvas();
  addEventListener("resize", resizeCanvas, { passive: true });

  function drawParticles() {
    frame = 0;
    if (!ctx || document.hidden) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.vx *= 0.985;
      p.life -= 0.025;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 2, 2);
    }
    ctx.globalAlpha = 1;
    if (particles.length) frame = requestAnimationFrame(drawParticles);
  }

  function burst(x, y, requested) {
    if (!ctx || lightweight || document.hidden) return;
    var count = Math.min(requested, 90 - particles.length);
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1 + Math.random() * 3;
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.8 + Math.random() * 0.2,
        color: colors[(Math.random() * colors.length) | 0]
      });
    }
    if (!frame && particles.length) frame = requestAnimationFrame(drawParticles);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (ctx) ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
  });

  // Music stays opt-in: only its dedicated control starts playback.
  var audio = $("#au");
  var soundButton = $("#snd");
  var soundText = $("#sndtxt");
  function updateSound(playing) {
    soundButton.classList.toggle("playing", playing);
    soundButton.setAttribute("aria-pressed", String(playing));
    soundText.textContent = playing ? "Tensionado Soapdish" : "Play music";
  }
  soundButton.addEventListener("click", function () {
    if (audio.paused) {
      audio.play().then(function () { updateSound(true); }).catch(function () {
        soundText.textContent = "Music unavailable";
      });
    } else {
      audio.pause();
      updateSound(false);
    }
  });
  audio.addEventListener("ended", function () { updateSound(false); });

  // Use a smaller encode on phones and low-spec machines; honor explicit motion/data limits.
  var video = $(".vid");
  if (video) {
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    if (reducedMotion || dataSaver || slowNetwork) {
      video.remove();
    } else {
      video.autoplay = true;
      video.preload = "auto";
      var useMobileEncode = compactScreen || lowHardware || connection.effectiveType === "3g";
      video.src = (useMobileEncode && video.dataset.mobileSrc) || video.dataset.src;
      video.addEventListener("loadeddata", function () { $("#home").classList.add("has-video"); }, { once: true });
      video.addEventListener("error", function () { video.remove(); });
      video.load();
      var playRequest = video.play();
      if (playRequest && playRequest.catch) playRequest.catch(function () { video.remove(); });
    }
  }

  // Ambient sparks/rain are omitted on mobile, reduced-motion, and low-spec devices.
  if (!lightweight) {
    var sparks = $("#sparks");
    var rain = $("#rain");
    for (var k = 0; k < 8; k++) {
      var spark = document.createElement("i");
      spark.style.left = Math.random() * 100 + "%";
      spark.style.animationDuration = 9 + Math.random() * 7 + "s";
      spark.style.animationDelay = -Math.random() * 10 + "s";
      spark.style.setProperty("--dx", (Math.random() - 0.5) * 5 + "rem");
      sparks.appendChild(spark);
    }
    for (var r = 0; r < 12; r++) {
      var streak = document.createElement("i");
      streak.style.left = Math.random() * 110 + "%";
      streak.style.animationDuration = 1.8 + Math.random() * 1.7 + "s";
      streak.style.animationDelay = -Math.random() * 2 + "s";
      streak.style.opacity = 0.2 + Math.random() * 0.35;
      rain.appendChild(streak);
    }
  }

  var pull = $("#pull");
  pull.addEventListener("click", function (event) {
    event.stopPropagation();
    pull.classList.add("pulled");
    var hero = $("#home");
    hero.classList.add("boom");
    if (!reducedMotion && !lightweight) {
      var rect = pull.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 38);
      setTimeout(function () { burst(innerWidth * 0.5, innerHeight * 0.35, 30); }, 130);
    }
    setTimeout(function () {
      hero.classList.remove("boom");
      pull.classList.remove("pulled");
    }, 700);
  });

  // Preserve the click spark on capable desktops without starting audio.
  if (!lightweight) document.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 || event.target.closest("button,a,input,textarea,select,label")) return;
    burst(event.clientX, event.clientY, 12);
  }, { passive: true });

  var cursor = $("#cur");
  var pointerFrame = 0;
  var pointerEvent = null;
  var hero = $("#home");
  if (!lightweight && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", function (event) {
      pointerEvent = event;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(function () {
        pointerFrame = 0;
        var e = pointerEvent;
        cursor.style.opacity = "1";
        cursor.style.transform = "translate(" + (e.clientX - 13) + "px," + (e.clientY - 13) + "px)";
        hero.style.setProperty("--ox", ((e.clientX / innerWidth) - 0.5) * 30 + "px");
        hero.style.setProperty("--oy", ((e.clientY / innerHeight) - 0.5) * 18 + "px");
        var target = e.target.closest(".cell,.card,.tiles div");
        if (target) {
          var box = target.getBoundingClientRect();
          target.style.setProperty("--mx", e.clientX - box.left + "px");
          target.style.setProperty("--my", e.clientY - box.top + "px");
        }
      });
    }, { passive: true });
    document.addEventListener("pointerover", function (event) {
      cursor.classList.toggle("big", !!event.target.closest("a,button"));
    }, { passive: true });
  }

  // One scroll frame updates the header, progress bar, and back-to-top control.
  var header = $("#hd");
  var topButton = $("#top");
  var progress = $("#prog");
  var scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    header.classList.toggle("solid", scrollY > 40);
    topButton.classList.toggle("show", scrollY > innerHeight * 0.6);
    var max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  }
  addEventListener("scroll", function () {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();
  topButton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reducedMotion || lightweight ? "auto" : "smooth" });
  });

  // Section highlight.
  var navLinks = $$("#nav a");
  var sectionIds = ["home", "expertise", "work", "about", "contact"];
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link, index) { link.classList.toggle("on", index === sectionIds.indexOf(entry.target.id)); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sectionIds.forEach(function (id) { sectionObserver.observe($("#" + id)); });
  }

  // Project filters and counts reflect the five cards in the markup.
  var filterButtons = $$("#filters button");
  var cards = $$("#grid .card");
  var ghost = $("#ghost");
  var emptyMessage = null;
  function matchesFilter(card, filter) {
    return filter === "all" || (" " + card.dataset.c + " ").indexOf(" " + filter + " ") !== -1;
  }
  filterButtons.forEach(function (button) {
    var count = cards.filter(function (card) { return matchesFilter(card, button.dataset.f); }).length;
    var sup = button.querySelector("sup");
    if (sup) sup.textContent = count < 10 ? "0" + count : String(count);
    button.addEventListener("click", function () {
      var filter = button.dataset.f;
      var visibleCount = 0;
      filterButtons.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("on", active);
        item.setAttribute("aria-pressed", String(active));
      });
      cards.forEach(function (card) {
        card.hidden = !matchesFilter(card, filter);
        if (!card.hidden) visibleCount++;
      });
      ghost.hidden = filter !== "all";
      if (emptyMessage) { emptyMessage.remove(); emptyMessage = null; }
      if (!visibleCount) {
        emptyMessage = document.createElement("p");
        emptyMessage.className = "none";
        emptyMessage.textContent = "Nothing in this category yet.";
        $("#grid").appendChild(emptyMessage);
      }
    });
  });

  // Mobile navigation.
  var menu = $("#menu");
  function closeMenu() {
    header.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.textContent = "Menu";
  }
  menu.addEventListener("click", function () {
    var open = header.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close" : "Menu";
  });
  navLinks.forEach(function (link) { link.addEventListener("click", closeMenu); });
  addEventListener("keydown", function (event) { if (event.key === "Escape") closeMenu(); });

  // Keep the Manila clock aligned without frequent timer wakeups.
  var clock = $("#clk");
  function updateClock() {
    clock.textContent = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit"
    }) + " PHT";
  }
  updateClock();
  setInterval(updateClock, 60000);

  // Reveal-on-scroll is skipped on low-power and reduced-motion devices.
  if (!lightweight && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
          setTimeout(function () { entry.target.classList.remove("rv", "in"); }, 700);
        }
      });
    }, { threshold: 0.12 });
    $$(".h,.cell,.chips,.work-top>div,.filters,.card,.ghost,.about p,.tiles div,.links li,.code").forEach(function (element, index) {
      element.style.setProperty("--d", Math.min(index % 5, 3) * 45 + "ms");
      element.classList.add("rv");
      revealObserver.observe(element);
    });
  }

  // Contact recipient setup value: replace before publishing a real email address.
  var contactEmail = "you@domain.com";
  var form = $("#mail");
  var status = form.querySelector(".ok");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!contactEmail || contactEmail === "you@domain.com") {
      status.textContent = "The contact email still needs setup. Please use one of the social links above.";
      return;
    }
    var data = new FormData(form);
    var subject = "Hello mvtt — " + data.get("name");
    var body = "Name: " + data.get("name") + "\nEmail: " + data.get("email") + "\n\n" + data.get("message");
    location.href = "mailto:" + contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    status.textContent = "Your mail app should open with the message ready to send.";
  });
})();
