/* Simple month-view calendar — vanilla JS, no dependencies. */
(function () {
  "use strict";

  var STORAGE_KEY = "calendar.events";
  var MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  var DOW_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
  var WEEKDAY_NAMES = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
  ];

  // --- State ---------------------------------------------------------------
  var today = new Date();
  var viewYear = today.getFullYear();
  var viewMonth = today.getMonth(); // 0-11
  var showWeekends = true;
  var events = loadEvents();

  // --- DOM refs ------------------------------------------------------------
  var grid = document.getElementById("grid");
  var monthLabel = document.getElementById("monthLabel");
  var miniLabel = document.getElementById("miniLabel");
  var miniGrid = document.getElementById("miniGrid");
  var sidebar = document.getElementById("sidebar");
  var modal = document.getElementById("modal");
  var modalTitle = document.getElementById("modalTitle");
  var form = document.getElementById("eventForm");
  var fId = document.getElementById("eventId");
  var fTitle = document.getElementById("title");
  var fDate = document.getElementById("date");
  var fTime = document.getElementById("time");
  var fNotes = document.getElementById("notes");
  var deleteBtn = document.getElementById("deleteBtn");

  // --- Storage -------------------------------------------------------------
  function loadEvents() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn("Could not read events; starting empty.", e);
      return [];
    }
  }

  function saveEvents() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (e) {
      console.warn("Could not save events.", e);
    }
  }

  // --- Date helpers --------------------------------------------------------
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  // Build a YYYY-MM-DD key from numeric parts (local date, no TZ shift).
  function dateKey(year, month0, day) {
    return year + "-" + pad(month0 + 1) + "-" + pad(day);
  }

  // First cell of the month grid: the Sunday on/before the 1st.
  function startOfCalendar(year, month0) {
    var first = new Date(year, month0, 1);
    var d = new Date(first);
    d.setDate(1 - first.getDay());
    return d;
  }

  function isToday(y, m, day) {
    return day === today.getDate() && m === today.getMonth() && y === today.getFullYear();
  }

  function eventsForDay(key) {
    return events
      .filter(function (ev) { return ev.date === key; })
      .sort(function (a, b) {
        // Untimed events first, then by time ascending.
        if (!a.time && !b.time) return 0;
        if (!a.time) return -1;
        if (!b.time) return 1;
        return a.time < b.time ? -1 : a.time > b.time ? 1 : 0;
      });
  }

  // --- Rendering: main grid ------------------------------------------------
  function renderCalendar() {
    monthLabel.textContent = MONTH_NAMES[viewMonth] + " " + viewYear;
    grid.innerHTML = "";

    var start = startOfCalendar(viewYear, viewMonth);
    for (var i = 0; i < 42; i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      if (!showWeekends && (d.getDay() === 0 || d.getDay() === 6)) continue;
      grid.appendChild(buildDayCell(d));
    }

    renderMini();
  }

  function buildDayCell(d) {
    var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    var key = dateKey(y, m, day);

    var dayEvents = eventsForDay(key);

    var cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "listitem");
    cell.setAttribute("aria-label",
      WEEKDAY_NAMES[d.getDay()] + ", " + MONTH_NAMES[m] + " " + day + " " + y +
      (isToday(y, m, day) ? " (today)" : "") + ", " +
      (dayEvents.length === 0 ? "no events" :
        dayEvents.length === 1 ? "1 event" : dayEvents.length + " events"));
    if (m !== viewMonth) cell.classList.add("cell--other");

    var num = document.createElement("div");
    num.className = "cell__num";
    if (isToday(y, m, day)) num.classList.add("cell__num--today");
    num.textContent = day;
    cell.appendChild(num);

    var list = document.createElement("div");
    list.className = "cell__events";
    dayEvents.forEach(function (ev) { list.appendChild(buildChip(ev)); });
    cell.appendChild(list);

    cell.addEventListener("click", function () { openModal(null, key); });
    return cell;
  }

  function buildChip(ev) {
    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "event-chip";
    chip.title = ev.title + (ev.notes ? "\n" + ev.notes : "");

    if (ev.time) {
      // Timed event: colored dot + time + title (transparent, Google style).
      chip.classList.add("event-chip--timed");
      var dot = document.createElement("span");
      dot.className = "event-chip__dot";
      chip.appendChild(dot);
      var time = document.createElement("span");
      time.className = "event-chip__time";
      time.textContent = ev.time;
      chip.appendChild(time);
    }

    var label = document.createElement("span");
    label.className = "event-chip__label";
    label.textContent = ev.title;
    chip.appendChild(label);

    chip.addEventListener("click", function (e) {
      e.stopPropagation(); // don't trigger the cell's "add" handler
      openModal(ev, ev.date);
    });
    return chip;
  }

  // --- Rendering: sidebar mini calendar ------------------------------------
  function renderMini() {
    miniLabel.textContent = MONTH_NAMES[viewMonth] + " " + viewYear;
    miniGrid.innerHTML = "";

    DOW_LETTERS.forEach(function (letter) {
      var el = document.createElement("div");
      el.className = "mini__dow";
      el.textContent = letter;
      miniGrid.appendChild(el);
    });

    var start = startOfCalendar(viewYear, viewMonth);
    for (var i = 0; i < 42; i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini__day";
      if (m !== viewMonth) btn.classList.add("mini__day--other");
      if (isToday(y, m, day)) btn.classList.add("mini__day--today");
      btn.textContent = day;
      (function (ky) {
        btn.addEventListener("click", function () { openModal(null, ky); });
      })(dateKey(y, m, day));
      miniGrid.appendChild(btn);
    }
  }

  // --- Modal ---------------------------------------------------------------
  var lastFocused = null;

  function openModal(ev, dateForNew) {
    lastFocused = document.activeElement;
    clearErrors();
    if (ev) {
      modalTitle.textContent = "Edit event";
      fId.value = ev.id;
      fTitle.value = ev.title;
      fDate.value = ev.date;
      fTime.value = ev.time || "";
      fNotes.value = ev.notes || "";
      deleteBtn.hidden = false;
    } else {
      modalTitle.textContent = "Add event";
      form.reset();
      fId.value = "";
      fDate.value = dateForNew || dateKey(viewYear, viewMonth, today.getDate());
      deleteBtn.hidden = true;
    }
    modal.hidden = false;
    fTitle.focus();
  }

  function closeModal() {
    modal.hidden = true;
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function setError(fieldId, message) {
    var small = document.querySelector('[data-error-for="' + fieldId + '"]');
    if (small) small.textContent = message || "";
    var field = document.getElementById(fieldId);
    if (field && field.closest(".field")) {
      field.closest(".field").classList.toggle("field--invalid", !!message);
    }
  }

  function clearErrors() {
    ["title", "date", "time"].forEach(function (id) { setError(id, ""); });
  }

  // --- Validation ----------------------------------------------------------
  function validateForm() {
    clearErrors();
    var ok = true;

    var title = fTitle.value.trim();
    if (!title) {
      setError("title", "Title is required.");
      ok = false;
    }

    var date = fDate.value;
    if (!date) {
      setError("date", "Date is required.");
      ok = false;
    } else if (!isValidDate(date)) {
      setError("date", "Please enter a valid date.");
      ok = false;
    }

    var time = fTime.value;
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setError("time", "Time must be HH:MM (24-hour).");
      ok = false;
    }

    return ok;
  }

  function isValidDate(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (!m) return false;
    var y = +m[1], mo = +m[2], da = +m[3];
    if (mo < 1 || mo > 12 || da < 1 || da > 31) return false;
    var dt = new Date(y, mo - 1, da);
    return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === da;
  }

  function genId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "ev-" + Date.now() + "-" + Math.floor(Math.random() * 1e6);
  }

  // --- Form submit / delete ------------------------------------------------
  function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    var data = {
      title: fTitle.value.trim(),
      date: fDate.value,
      time: fTime.value || "",
      notes: fNotes.value.trim()
    };

    var id = fId.value;
    if (id) {
      var idx = events.findIndex(function (ev) { return ev.id === id; });
      if (idx !== -1) events[idx] = Object.assign({}, events[idx], data);
    } else {
      data.id = genId();
      events.push(data);
    }

    saveEvents();
    closeModal();
    renderCalendar();
  }

  function handleDelete() {
    var id = fId.value;
    if (id) {
      events = events.filter(function (ev) { return ev.id !== id; });
      saveEvents();
    }
    closeModal();
    renderCalendar();
  }

  // --- Navigation ----------------------------------------------------------
  function goMonth(delta) {
    var d = new Date(viewYear, viewMonth + delta, 1);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    renderCalendar();
  }

  function goToday() {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    renderCalendar();
  }

  // --- View dropdown -------------------------------------------------------
  var viewBtn = document.getElementById("viewBtn");
  var viewMenu = document.getElementById("viewMenu");
  var toast = document.getElementById("toast");
  var toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2200);
  }

  function openMenu() {
    viewMenu.hidden = false;
    viewBtn.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    viewMenu.hidden = true;
    viewBtn.setAttribute("aria-expanded", "false");
  }

  viewBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (viewMenu.hidden) openMenu(); else closeMenu();
  });

  // View options: only Month has a real grid; others show a toast.
  Array.prototype.forEach.call(viewMenu.querySelectorAll(".menu__item"), function (item) {
    item.addEventListener("click", function () {
      var view = item.getAttribute("data-view");
      closeMenu();
      if (view === "Month") return;
      showToast(view + " view isn't built yet — showing Month.");
    });
  });

  // "Show weekends" toggle actually changes the layout.
  document.getElementById("chkWeekends").addEventListener("change", function (e) {
    showWeekends = e.target.checked;
    document.body.classList.toggle("no-weekends", !showWeekends);
    renderCalendar();
  });

  // Decorative toggles (no declined/completed concept in this app).
  ["chkDeclined", "chkCompleted"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function (e) {
      showToast((e.target.checked ? "Showing " : "Hiding ") +
        (id === "chkDeclined" ? "declined events" : "completed tasks") + " (demo only).");
    });
  });

  // Close the menu when clicking elsewhere.
  document.addEventListener("click", function (e) {
    if (!viewMenu.hidden && !viewMenu.contains(e.target) && e.target !== viewBtn) {
      closeMenu();
    }
  });

  // --- Wire up events ------------------------------------------------------
  document.getElementById("prevBtn").addEventListener("click", function () { goMonth(-1); });
  document.getElementById("nextBtn").addEventListener("click", function () { goMonth(1); });
  document.getElementById("miniPrev").addEventListener("click", function () { goMonth(-1); });
  document.getElementById("miniNext").addEventListener("click", function () { goMonth(1); });
  document.getElementById("todayBtn").addEventListener("click", goToday);
  document.getElementById("addBtn").addEventListener("click", function () { openModal(null, null); });
  document.getElementById("menuBtn").addEventListener("click", function () {
    sidebar.classList.toggle("is-hidden");
  });

  form.addEventListener("submit", handleSubmit);
  deleteBtn.addEventListener("click", handleDelete);

  // Close via any [data-close] element (backdrop, X, Cancel).
  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) closeModal();
  });

  // Close on Escape.
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!modal.hidden) closeModal();
    if (!viewMenu.hidden) closeMenu();
  });

  // --- Go ------------------------------------------------------------------
  renderCalendar();
})();
