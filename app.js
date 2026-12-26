// UI wiring only — all weather logic lives in logic.js (tested with node).
(function () {
  "use strict";
  var destSel = document.getElementById("destination");
  var monthSel = document.getElementById("month");
  var typeSel = document.getElementById("tripType");
  var result = document.getElementById("result");
  var MONTHS = ["January","February","March","April","May","June","July",
                "August","September","October","November","December"];
  var destinations = [];

  MONTHS.forEach(function (name, i) {
    var o = document.createElement("option");
    o.value = i + 1; o.textContent = name; monthSel.appendChild(o);
  });
  monthSel.value = String(new Date().getMonth() + 1);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }

  function render() {
    var dest = destinations.filter(function (d) { return d.slug === destSel.value; })[0];
    if (!dest) return;
    var plan = window.TripWeather.planTrip(dest, Number(monthSel.value), typeSel.value);
    var r = plan.row, v = plan.verdict;
    var stats = [
      [r.highC + "°C / " + r.highF + "°F", "avg daytime high"],
      [r.lowC + "°C / " + r.lowF + "°F", "avg night low"],
      [r.rainMm + " mm", "rain over ~" + Math.round(r.rainDays) + " days"],
      [r.humidity + "%", "avg humidity"],
      [r.sunHours + " h", "sunshine per day"]
    ].map(function (s) {
      return '<div class="stat"><b>' + esc(s[0]) + "</b><span>" + esc(s[1]) + "</span></div>";
    }).join("");
    var notes = v.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
    var packing = plan.packing.map(function (p) {
      return "<li>" + esc(p.item) + ' <span class="why">— ' + esc(p.why) + "</span></li>";
    }).join("");
    var chips = plan.bestMonths.map(function (m) {
      return '<button type="button" class="chip" data-month="' + m.m + '">' +
             esc(m.month) + " · comfort " + m.comfort + "/10</button>";
    }).join("");
    result.innerHTML =
      '<div class="card"><div class="verdict">' + esc(plan.destination) + " in " +
      esc(plan.month) + ": " + esc(v.label) +
      '<span class="score">comfort ' + v.score + "/10</span></div>" +
      "<p>" + esc(v.summary) + "</p>" +
      '<div class="stats">' + stats + "</div>" +
      (notes ? "<ul>" + notes + "</ul>" : "") +
      '<p><a href="' + esc(plan.guideUrl) + '">Full ' + esc(plan.destination) + " " +
      esc(plan.month) + " climate guide on WorldWeatherWeb</a></p></div>" +
      '<div class="card"><h2>Packing list</h2><ul class="packing">' + packing + "</ul></div>" +
      '<div class="card"><h2>Best months for ' + esc(plan.destination) +
      '</h2><div class="chips">' + chips + "</div></div>";
    result.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        monthSel.value = chip.getAttribute("data-month"); render();
      });
    });
  }

  fetch("data.json").then(function (res) { return res.json(); }).then(function (data) {
    destinations = data.destinations;
    destinations.forEach(function (d) {
      var o = document.createElement("option");
      o.value = d.slug;
      o.textContent = d.destination + " (" + d.country + ")";
      destSel.appendChild(o);
    });
    destSel.value = "bali";
    render();
  }).catch(function () {
    result.innerHTML = '<div class="card">Could not load data.json. ' +
      "Serve this folder over HTTP (e.g. <code>python3 -m http.server</code>) " +
      "rather than opening the file directly.</div>";
  });

  [destSel, monthSel, typeSel].forEach(function (el) {
    el.addEventListener("change", render);
  });
})();
