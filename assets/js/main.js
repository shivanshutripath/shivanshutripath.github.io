// Everything on the site that needs a script. Each part below is independent:
// if one fails, the others still run and nothing stays hidden.
(function () {
  const root = document.documentElement;

  // boot.js adds "motion" unless the visitor prefers reduced motion.
  const motion = root.classList.contains("motion");
  clearTimeout(window.motionFailsafe);

  function run(part) {
    try {
      part();
    } catch (error) {
      // Animations hide things before showing them, so on any error drop the
      // class that does the hiding.
      root.classList.remove("motion");
      console.error(error);
    }
  }

  // --------------------------------------------------------------------------
  // Sections rise into place as they scroll into view
  // --------------------------------------------------------------------------
  run(function reveal() {
    if (!motion) return;

    const targets = Array.from(
      document.querySelectorAll(".section, .work, .project")
    );
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (target) {
        target.classList.add("is-in");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        // Things that arrive together follow each other by a beat.
        let order = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.style.setProperty("--reveal-delay", order * 80 + "ms");
          order += 1;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );

    targets.forEach(function (target) {
      observer.observe(target);
    });
  });

  // --------------------------------------------------------------------------
  // Light / dark switch. The page starts dark; boot.js applies a saved choice.
  // --------------------------------------------------------------------------
  run(function theme() {
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) return;

    const themeColor = document.querySelector('meta[name="theme-color"]');

    function current() {
      return root.dataset.theme === "light" ? "light" : "dark";
    }

    function describe() {
      const next = current() === "dark" ? "light" : "dark";
      button.setAttribute("aria-label", "Switch to " + next + " theme");
      button.title = "Switch to " + next + " theme";
      if (themeColor) {
        themeColor.content = current() === "dark" ? "#101113" : "#f8f8f6";
      }
    }

    function apply(next) {
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch (error) {
        // Private windows may refuse storage; the switch still works here.
      }
      describe();
    }

    button.hidden = false;
    describe();

    button.addEventListener("click", function () {
      const next = current() === "dark" ? "light" : "dark";

      if (!motion || !document.startViewTransition) {
        apply(next);
        return;
      }

      // The new colours spread out in a circle from the button.
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.classList.add("theme-switching");
      const transition = document.startViewTransition(function () {
        apply(next);
      });
      transition.ready
        .then(function () {
          root.animate(
            {
              clipPath: [
                "circle(0px at " + x + "px " + y + "px)",
                "circle(" + radius + "px at " + x + "px " + y + "px)",
              ],
            },
            {
              duration: 550,
              easing: "cubic-bezier(0.4, 0, 0.2, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(function () {});
      transition.finished.finally(function () {
        root.classList.remove("theme-switching");
      });
    });
  });

  // --------------------------------------------------------------------------
  // Header: menu words that roll over, and the name's hover effect
  // --------------------------------------------------------------------------
  run(function header() {
    if (!motion) return;

    // Each word is doubled; on hover one rolls out and its copy rolls in.
    document.querySelectorAll(".nav a").forEach(function (link) {
      const word = link.textContent.trim();
      const flip = document.createElement("span");
      flip.className = "flip";
      const first = document.createElement("span");
      first.className = "flip__line";
      first.textContent = word;
      const second = first.cloneNode(true);
      second.setAttribute("aria-hidden", "true");
      flip.append(first, second);
      link.textContent = "";
      link.append(flip);
    });

    // The name gets a wrapper that knows its own text, which the stylesheet
    // uses to draw the displaced slices.
    const brand = document.querySelector(".brand");
    const first = brand && brand.firstChild;
    if (first && first.nodeType === Node.TEXT_NODE && first.textContent.trim()) {
      const text = first.textContent.trim();
      const span = document.createElement("span");
      span.className = "brand__text";
      span.dataset.text = text;
      span.textContent = text;
      brand.replaceChild(span, first);
    }
  });

  // --------------------------------------------------------------------------
  // Page titles settle letter by letter out of stand-in letters
  // --------------------------------------------------------------------------
  run(function decodeTitle() {
    if (!motion) return;

    const title = document.querySelector(".page-title");
    if (!title) return;

    const text = title.textContent.trim();
    const lower = "abcdefghiklmnoprstuvxyz";
    const upper = lower.toUpperCase();

    // Screen readers get the title once, not letter by letter.
    title.setAttribute("aria-label", text);
    title.textContent = "";
    const glyphs = Array.from(text).map(function (letter) {
      const glyph = document.createElement("span");
      glyph.className = "glyph";
      glyph.setAttribute("aria-hidden", "true");
      glyph.textContent = letter;
      title.append(glyph);
      return glyph;
    });

    const hold = 180; // before the first letter settles
    const step = 55; // between one letter settling and the next
    const flicker = 60; // how often an unsettled letter changes
    const start = performance.now();
    let lastFlicker = 0;

    function frame(now) {
      const elapsed = now - start;
      const change = now - lastFlicker >= flicker;
      if (change) lastFlicker = now;
      let busy = false;

      glyphs.forEach(function (glyph, index) {
        const letter = glyph.textContent;
        if (!letter.trim()) return;
        if (elapsed >= hold + index * step) {
          glyph.removeAttribute("data-noise");
          return;
        }
        busy = true;
        if (change || !glyph.dataset.noise) {
          const pool = letter === letter.toUpperCase() ? upper : lower;
          glyph.dataset.noise = pool[Math.floor(Math.random() * pool.length)];
        }
      });

      if (busy) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  });

  // --------------------------------------------------------------------------
  // Typed text: elements marked data-typed are written out with a cursor.
  // The real text stays in the page throughout, so it can always be read by
  // assistive technology, and a click, key press, or scroll finishes at once.
  // --------------------------------------------------------------------------
  run(function typed() {
    if (!motion) return;

    const jobs = Array.from(document.querySelectorAll("[data-typed]")).map(
      function (element) {
        // Move the real content into one wrapper...
        const copy = document.createElement("span");
        copy.className = "typed__copy";
        while (element.firstChild) copy.append(element.firstChild);

        // ...and build a decorative copy of it on top.
        const overlay = document.createElement("span");
        overlay.className = "typed__overlay";
        overlay.setAttribute("aria-hidden", "true");
        overlay.append(copy.cloneNode(true));
        overlay.firstChild.className = "";
        overlay.querySelectorAll("a").forEach(function (link) {
          link.tabIndex = -1;
        });

        // Every word in the copy becomes a pair: letters shown, letters to come.
        // A word keeps the space after it, so that the underline of a link
        // does not show between words that have not been typed yet.
        const words = [];
        const walker = document.createTreeWalker(overlay, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);
        textNodes.forEach(function (node) {
          const pieces = document.createDocumentFragment();
          const text = node.textContent.replace(/\s+/g, " ");
          text.split(/(\S+ ?)/).forEach(function (piece) {
            if (!piece) return;
            const word = document.createElement("span");
            word.className = "typed__word";
            const shown = document.createElement("span");
            const waiting = document.createElement("span");
            waiting.className = "typed__off";
            waiting.textContent = piece;
            word.append(shown, waiting);
            pieces.append(word);
            words.push({ shown: shown, waiting: waiting, text: piece, count: 0 });
          });
          node.replaceWith(pieces);
        });

        const cursor = document.createElement("span");
        cursor.className = "typed__cursor";
        overlay.append(cursor);

        element.append(copy, overlay);
        element.classList.add("typed", "typed--running");

        const total = words.reduce(function (sum, word) {
          return sum + word.text.length;
        }, 0);

        return {
          element: element,
          overlay: overlay,
          cursor: cursor,
          words: words,
          total: total,
          // Short lines take about half a second, long ones at most 1.5 s.
          duration: Math.min(1500, Math.max(450, total * 20)),
          typedSoFar: 0,
          wordIndex: 0,
          done: false,
        };
      }
    );
    if (!jobs.length) return;

    function placeCursor(job) {
      const word = job.words[Math.min(job.wordIndex, job.words.length - 1)];
      if (!word) return;
      const useShown = word.count > 0;
      const rects = (useShown ? word.shown : word.waiting).getClientRects();
      if (!rects.length) return;
      const rect = useShown ? rects[rects.length - 1] : rects[0];
      const box = job.overlay.getBoundingClientRect();
      job.cursor.style.left =
        (useShown ? rect.right : rect.left) - box.left + 2 + "px";
      job.cursor.style.top = rect.top - box.top + rect.height * 0.12 + "px";
      job.cursor.style.height = rect.height * 0.8 + "px";
    }

    function typeTo(job, target) {
      while (job.typedSoFar < target && job.wordIndex < job.words.length) {
        const word = job.words[job.wordIndex];
        const take = Math.min(
          word.text.length - word.count,
          target - job.typedSoFar
        );
        word.count += take;
        job.typedSoFar += take;
        word.shown.textContent = word.text.slice(0, word.count);
        word.waiting.textContent = word.text.slice(word.count);
        if (word.count === word.text.length && job.typedSoFar < job.total) {
          job.wordIndex += 1;
        }
      }
      placeCursor(job);
    }

    function finish(job) {
      if (job.done) return;
      job.done = true;
      typeTo(job, job.total);
      // Show the real text again; keep only the cursor for a moment longer.
      job.element.classList.remove("typed--running");
      job.overlay.classList.add("typed__overlay--done");
      setTimeout(function () {
        job.overlay.remove();
      }, 2200);
    }

    function start(job, delay) {
      const begin = performance.now() + delay;
      function frame(now) {
        if (job.done) return;
        const progress = Math.max(0, (now - begin) / job.duration);
        if (progress >= 1) {
          finish(job);
          return;
        }
        typeTo(job, Math.floor(job.total * progress));
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    jobs.forEach(function (job, index) {
      placeCursor(job);
      start(job, 350 + index * 200);
    });

    function finishAll() {
      jobs.forEach(finish);
    }
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (type) {
      window.addEventListener(type, finishAll, { once: true, passive: true });
    });
    // The cursor is placed by measurement, so drop it if the layout changes.
    window.addEventListener(
      "resize",
      function () {
        finishAll();
        jobs.forEach(function (job) {
          job.overlay.remove();
        });
      },
      { once: true }
    );
  });

  // --------------------------------------------------------------------------
  // Home: each research interest drifts across its own lane
  // --------------------------------------------------------------------------
  run(function lanes() {
    if (!motion) return;

    const list = document.querySelector(".lanes");
    if (!list) return;

    const copies = 12; // two halves of six, so the loop has no seam
    const speeds = [22, 17, 25, 19, 23]; // pixels per second, lane by lane

    const built = Array.from(list.querySelectorAll("a")).map(function (link) {
      const phrase = link.textContent.trim();
      // Assistive technology reads the interest once, not twelve times.
      link.setAttribute("aria-label", phrase);
      link.textContent = "";
      link.classList.add("lane");

      const tracks = ["dim", "lit"].map(function (kind) {
        const layer = document.createElement("span");
        layer.className = "lane__layer lane__layer--" + kind;
        layer.setAttribute("aria-hidden", "true");
        const track = document.createElement("span");
        track.className = "lane__track";
        for (let i = 0; i < copies; i += 1) {
          const copy = document.createElement("span");
          copy.className = "lane__phrase";
          copy.textContent = phrase;
          track.append(copy);
        }
        layer.append(track);
        link.append(layer);
        return track;
      });

      return { link: link, track: tracks[0] };
    });

    // Start once the fonts are in, so the speed is worked out from the real
    // width of the text and both layers set off together.
    let started = false;
    function start() {
      if (started) return;
      started = true;
      built.forEach(function (lane, index) {
        const half = lane.track.scrollWidth / 2;
        const seconds = half / speeds[index % speeds.length];
        lane.link.style.setProperty("--lane-time", seconds.toFixed(1) + "s");
        lane.link.classList.add("lane--running");
      });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
    setTimeout(start, 1500);

    // No need to keep them moving while they are off screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        list.classList.toggle("lanes--resting", !entries[0].isIntersecting);
      }).observe(list);
    }
  });

  // --------------------------------------------------------------------------
  // Rows light up under the pointer (the glow itself is in the stylesheet)
  // --------------------------------------------------------------------------
  run(function glow() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const rows = ".pub, .work, .cv > li, .rows > li";
    // The glow layer reaches 1rem beyond the row on each side.
    const overhang = parseFloat(getComputedStyle(root).fontSize) || 16;
    let latest = null;
    let waiting = false;

    document.addEventListener(
      "pointermove",
      function (event) {
        latest = event;
        if (waiting) return;
        waiting = true;
        requestAnimationFrame(function () {
          waiting = false;
          const target = latest.target;
          const row = target && target.closest ? target.closest(rows) : null;
          if (!row) return;
          const box = row.getBoundingClientRect();
          row.style.setProperty(
            "--mx",
            latest.clientX - box.left + overhang + "px"
          );
          row.style.setProperty("--my", latest.clientY - box.top + "px");
        });
      },
      { passive: true }
    );
  });

  // --------------------------------------------------------------------------
  // News: show the newest items and offer the rest on request
  // --------------------------------------------------------------------------
  run(function news() {
    const list = document.querySelector("[data-news-limit]");
    if (!list) return;

    const limit = Number(list.dataset.newsLimit) || 6;
    const items = Array.from(list.children);
    if (items.length <= limit) return;

    const older = items.slice(limit);
    older.forEach(function (item) {
      item.hidden = true;
    });

    const button = document.createElement("button");
    button.type = "button";
    button.className = "more-button";
    button.textContent = "Show all " + items.length + " news items";
    list.after(button);

    button.addEventListener("click", function () {
      older.forEach(function (item) {
        item.hidden = false;
      });
      button.remove();
      // Hand keyboard focus to the first newly shown item.
      older[0].tabIndex = -1;
      older[0].focus({ preventScroll: true });
    });
  });

  // --------------------------------------------------------------------------
  // Publication type filters
  // --------------------------------------------------------------------------
  run(function filters() {
    const bar = document.querySelector("[data-pub-filters]");
    if (!bar) return;

    const buttons = Array.from(bar.querySelectorAll("button[data-filter]"));
    const entries = Array.from(document.querySelectorAll("[data-pub-type]"));
    const groups = Array.from(document.querySelectorAll("[data-pub-group]"));
    const status = document.querySelector("[data-pub-status]");

    function matches(entry, type) {
      return type === "all" || entry.dataset.pubType === type;
    }

    // Put the number of papers on each button.
    buttons.forEach(function (button) {
      const count = entries.filter(function (entry) {
        return matches(entry, button.dataset.filter);
      }).length;
      const badge = document.createElement("span");
      badge.className = "filters__count";
      badge.textContent = count;
      button.append(badge);
    });

    function apply(type) {
      let shown = 0;
      entries.forEach(function (entry) {
        const match = matches(entry, type);
        entry.hidden = !match;
        if (match) shown += 1;
      });

      // Number the visible papers in descending order: newest = highest.
      const visible = entries.filter(function (entry) {
        return !entry.hidden;
      });
      visible.forEach(function (entry, position) {
        const number = entry.querySelector(".pub__num");
        if (number) number.textContent = "[" + (visible.length - position) + "]";
      });

      // Hide a year group when nothing inside it is visible.
      groups.forEach(function (group) {
        group.hidden =
          group.querySelectorAll("[data-pub-type]:not([hidden])").length === 0;
      });

      if (status) {
        status.textContent =
          type === "all"
            ? "Showing all " + entries.length + " papers."
            : "Showing " + shown + " of " + entries.length + " papers.";
      }
    }

    bar.addEventListener("click", function (event) {
      const button = event.target.closest("button[data-filter]");
      if (!button) return;

      buttons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });

      apply(button.dataset.filter);
    });

    apply("all");
  });

  // --------------------------------------------------------------------------
  // Research: highlight the project being read in the list on the left
  // --------------------------------------------------------------------------
  run(function projectIndex() {
    const index = document.querySelector("[data-index]");
    if (!index || !("IntersectionObserver" in window)) return;

    const links = Array.from(index.querySelectorAll('a[href^="#"]'));
    const targets = links
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
      })
      .filter(Boolean);
    if (!targets.length) return;

    const visible = new Set();

    function mark() {
      // The first project on screen, in page order, is the one being read.
      const active = targets.find(function (target) {
        return visible.has(target);
      });
      links.forEach(function (link) {
        const on = active && link.getAttribute("href") === "#" + active.id;
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    const observer = new IntersectionObserver(
      function (changes) {
        changes.forEach(function (change) {
          if (change.isIntersecting) visible.add(change.target);
          else visible.delete(change.target);
        });
        mark();
      },
      { rootMargin: "-20% 0px -55% 0px" }
    );

    targets.forEach(function (target) {
      observer.observe(target);
    });
  });
})();
