/* Simple month-view calendar — vanilla JS, no dependencies. */
(function () {
  "use strict";

  var STORAGE_KEY = "calendar.events";
  var MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // --- State ---------------------------------------------------------------
  var today = new Date();
  var viewYear = today.getFullYear();
  var viewMonth = today.getMonth(); // 0-11
  var events = loadEvents();

  // --- DOM refs ------------------------------------------------------------
  var grid = document.getElementById("grid");
  var monthLabel = document.getElementById("monthLabel");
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

  // --- Rendering -----------------------------------------------------------
  function renderCalendar() {
    monthLabel.textContent = MONTH_NAMES[viewMonth] + " " + viewYear;
    grid.innerHTML = "";

    var firstWeekday = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    // Leading blanks so day 1 lands under its weekday.
    for (var b = 0; b < firstWeekday; b++) {
      var blank = document.createElement("div");
      blank.className = "cell cell--blank";
      grid.appendChild(blank);
    }

    for (var d = 1; d <= daysInMonth; d++) {
      grid.appendChild(buildDayCell(d));
    }
  }

  function buildDayCell(day) {
    var key = dateKey(viewYear, viewMonth, day);
    var cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");

    if (
      day === today.getDate() &&
      viewMonth === today.getMonth() &&
      viewYear === today.getFullYear()
    ) {
      cell.classList.add("cell--today");
    }

    var num = document.createElement("span");
    num.className = "cell__num";
    num.textContent = day;
    cell.appendChild(num);

    var list = document.createElement("div");
    list.className = "cell__events";
    eventsForDay(key).forEach(function (ev) {
      list.appendChild(buildChip(ev));
    });
    cell.appendChild(list);

    // Click empty space in the cell -> add a new event on that day.
    cell.addEventListener("click", function () { openModal(null, key); });

    return cell;
  }

  function buildChip(ev) {
    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "event-chip";
    chip.title = ev.title + (ev.notes ? "\n" + ev.notes : "");

    if (ev.time) {
      var t = document.createElement("span");
      t.className = "event-chip__time";
      t.textContent = ev.time;
      chip.appendChild(t);
    }
    chip.appendChild(document.createTextNode(ev.title));

    chip.addEventListener("click", function (e) {
      e.stopPropagation(); // don't trigger the cell's "add" handler
      openModal(ev, ev.date);
    });
    return chip;
  }

  // --- Modal ---------------------------------------------------------------
  function openModal(ev, dateForNew) {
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
    // Expect YYYY-MM-DD and a real calendar date.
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

  // --- Wire up events ------------------------------------------------------
  document.getElementById("prevBtn").addEventListener("click", function () { goMonth(-1); });
  document.getElementById("nextBtn").addEventListener("click", function () { goMonth(1); });
  document.getElementById("todayBtn").addEventListener("click", goToday);
  document.getElementById("addBtn").addEventListener("click", function () { openModal(null, null); });

  form.addEventListener("submit", handleSubmit);
  deleteBtn.addEventListener("click", handleDelete);

  // Close via any [data-close] element (backdrop, X, Cancel).
  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) closeModal();
  });

  // Close on Escape.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // --- Go ------------------------------------------------------------------
  renderCalendar();
})();
