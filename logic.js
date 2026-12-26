// Trip Weather Planner logic — pure functions, no DOM, no dependencies.
// Works in the browser (window.TripWeather) and in Node (module.exports),
// so the same code the page runs is what `node --test` verifies.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TripWeather = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var TRIP_TYPES = ["honeymoon", "city-break", "beach", "family"];

  function comfortVerdict(row) {
    // row: {comfort 1-10, highC, lowC, rainMm, rainDays, humidity, sunHours}
    var score = row.comfort;
    var label, summary;
    if (score >= 8) { label = "Excellent"; summary = "Near-ideal sightseeing weather: comfortable temperatures and little rain to plan around."; }
    else if (score >= 6) { label = "Good"; summary = "Pleasant overall, with one or two things to pack or plan around."; }
    else if (score >= 4) { label = "Mixed"; summary = "Workable, but expect real trade-offs — check the rain and temperature notes before booking."; }
    else if (score >= 2) { label = "Challenging"; summary = "Tough conditions for most travellers; consider a different month if your dates are flexible."; }
    else { label = "Harsh"; summary = "The hardest month of the year here — only go if the trip itself, not the weather, is the point."; }
    var notes = [];
    if (row.highC >= 32) notes.push("Very hot days (avg high " + row.highC + "°C) — plan midday breaks and shade.");
    else if (row.highC >= 28) notes.push("Hot days (avg high " + row.highC + "°C).");
    if (row.lowC <= 0) notes.push("Freezing nights (avg low " + row.lowC + "°C).");
    else if (row.lowC <= 5) notes.push("Cold nights (avg low " + row.lowC + "°C) — layers matter after dark.");
    if (row.rainDays >= 15) notes.push("Rain on ~" + Math.round(row.rainDays) + " days this month — build wet-weather options into the itinerary.");
    else if (row.rainDays >= 8) notes.push("Rain on ~" + Math.round(row.rainDays) + " days — keep one flexible day.");
    if (row.humidity >= 80 && row.highC >= 27) notes.push("Hot and humid (" + row.humidity + "% avg humidity) — breathable fabrics, slower pace.");
    if (row.sunHours >= 9) notes.push("Long sunny days (~" + row.sunHours + " sunshine hours/day).");
    else if (row.sunHours <= 4) notes.push("Short, grey days (~" + row.sunHours + " sunshine hours/day).");
    return { score: score, label: label, summary: summary, notes: notes };
  }

  function packingList(row, tripType) {
    var items = [];
    function add(item, why) { items.push({ item: item, why: why }); }
    // temperature layers
    if (row.highC >= 28) add("Light, breathable clothing (linen/cotton)", "avg high " + row.highC + "°C");
    else if (row.highC >= 21) add("T-shirts and light layers", "avg high " + row.highC + "°C");
    else if (row.highC >= 14) add("Long sleeves and a mid-weight jacket", "avg high " + row.highC + "°C");
    else if (row.highC >= 6) add("Warm coat, sweater layers", "avg high " + row.highC + "°C");
    else add("Insulated winter coat, thermal base layers", "avg high only " + row.highC + "°C");
    if (row.lowC <= 2) add("Hat, gloves and warm socks", "avg low " + row.lowC + "°C");
    else if (row.lowC <= 10 && row.highC >= 18) add("A layer for evenings", "nights drop to ~" + row.lowC + "°C");
    if (row.highC - row.lowC >= 12) add("Layers you can add/remove through the day", "big day-night swing (" + row.lowC + "–" + row.highC + "°C)");
    // rain
    if (row.rainMm >= 150 || row.rainDays >= 15) {
      add("Proper waterproof jacket (not just water-resistant)", row.rainMm + " mm rain over ~" + Math.round(row.rainDays) + " days");
      add("Waterproof shoe covers or spare shoes", "streets stay wet in the wettest months");
    } else if (row.rainMm >= 60 || row.rainDays >= 8) {
      add("Compact umbrella and a light rain shell", row.rainMm + " mm rain over ~" + Math.round(row.rainDays) + " days");
    } else if (row.rainDays >= 4) {
      add("Small travel umbrella, just in case", "~" + Math.round(row.rainDays) + " rainy days");
    }
    // sun / humidity
    if (row.sunHours >= 7 || row.highC >= 27) add("Sunscreen, sunglasses and a hat", "~" + row.sunHours + " sunshine hours/day");
    if (row.humidity >= 80) add("Anti-chafe balm and moisture-wicking underwear", row.humidity + "% avg humidity");
    if (row.highC >= 30) add("Refillable water bottle and electrolytes", "heat management on sightseeing days");
    // trip-type extras
    if (tripType === "honeymoon") {
      add("One dressier outfit for a special dinner", "honeymoon evenings out");
      add("A small day bag that fits a camera/phone and water", "long days exploring together");
    } else if (tripType === "beach") {
      add("Swimwear (two sets, so one is always dry)", "beach days");
      add("Reef-safe sunscreen and a dry bag", "sand and salt water");
    } else if (tripType === "family") {
      add("Spare change of clothes in hand luggage for each child", "family travel insurance");
      add("Snacks and entertainment for transit days", "family travel");
    } else {
      add("Comfortable walking shoes (broken in)", "city sightseeing mileage");
    }
    add("Universal plug adapter and charging cable", "every trip");
    return items;
  }

  function bestMonths(destination, n) {
    n = n || 3;
    return destination.months.slice().sort(function (a, b) {
      return b.comfort - a.comfort || a.rainMm - b.rainMm ||
             b.sunHours - a.sunHours || a.m - b.m;
    }).slice(0, n);
  }

  function planTrip(destination, monthNumber, tripType) {
    if (!destination || !destination.months) throw new Error("destination required");
    var row = destination.months.filter(function (r) { return r.m === monthNumber; })[0];
    if (!row) throw new Error("month must be 1-12, got " + monthNumber);
    tripType = TRIP_TYPES.indexOf(tripType) >= 0 ? tripType : "city-break";
    return {
      destination: destination.destination, country: destination.country,
      month: row.month, monthNumber: row.m, tripType: tripType, row: row,
      verdict: comfortVerdict(row),
      packing: packingList(row, tripType),
      bestMonths: bestMonths(destination, 3),
      guideUrl: row.url
    };
  }

  return { TRIP_TYPES: TRIP_TYPES, comfortVerdict: comfortVerdict,
           packingList: packingList, bestMonths: bestMonths, planTrip: planTrip };
});
