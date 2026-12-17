/* =============================================================================
   recon.js — the live three-way reconciliation demo in the "See it working"
   section of the homepage.

   This is not an animation of a reconciliation. It is a reconciliation. The
   datasets are synthetic and generated in the browser from a fixed seed, and
   the matcher below is the same shape of logic we write for clients: normalise,
   match on the strongest key first, widen the key, then classify whatever is
   left over with a reason rather than dumping it in a spreadsheet.

   Three rules, the same ones the rest of the site's scripts follow:
     1. If this file never loads, the section still reads as prose.
     2. The seed is fixed, so the same dataset always produces the same
        breaks. A demo that reshuffles its own numbers proves nothing.
     3. prefers-reduced-motion skips the paced reveal, not the result.
   ============================================================================= */

(function () {
  "use strict";

  var root = document.querySelector("[data-recon]");
  if (!root) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- scenarios ----------------------------------------------------------
     Each one is a different shape of money movement, because the breaks differ:
     acquiring settles next day in large batches, cross-border settles slowly
     and loses money to rounding. */
  var SCENARIOS = {
    marketplace: {
      label: "Marketplace payouts",
      processor: "Stripe",
      cur: "GBP",
      sym: "£",
      period: "1-21 Nov 2026",
      start: [2026, 10, 1],
      seed: 20261101,
      days: 21,
      perDay: [48, 92],
      ticket: [1800, 48000],
      feeBps: 165,
      feeFixed: 20,
      lag: 2
    },
    acquiring: {
      label: "Card acquiring",
      processor: "Checkout.com",
      cur: "USD",
      sym: "$",
      period: "1-21 Oct 2026",
      start: [2026, 9, 1],
      seed: 20261001,
      days: 21,
      perDay: [95, 165],
      ticket: [900, 21000],
      feeBps: 255,
      feeFixed: 30,
      lag: 1
    },
    crossborder: {
      label: "Cross-border payouts",
      processor: "Payout partner",
      cur: "EUR",
      sym: "€",
      period: "1-21 Sep 2026",
      start: [2026, 8, 1],
      seed: 20260901,
      days: 21,
      perDay: [26, 54],
      ticket: [12000, 320000],
      feeBps: 110,
      feeFixed: 45,
      lag: 3
    }
  };

  /* ---- deterministic randomness -------------------------------------------
     mulberry32. Same seed, same dataset, same breaks — every visitor sees the
     numbers we describe underneath the panel. */
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dayStamp(start, offset) {
    var d = new Date(Date.UTC(start[0], start[1], start[2] + offset));
    return d.toISOString().slice(0, 10);
  }

  function addDays(stamp, n) {
    var d = new Date(stamp + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function dayDiff(a, b) {
    return Math.round(
      (new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 86400000
    );
  }

  /* ---- dataset ------------------------------------------------------------
     Three feeds that a real engagement starts with: what the processor says it
     took, what the company's own ledger says it earned, and what actually
     landed in the bank. Faults are injected deliberately and at known indices,
     so the matcher has to find them rather than being told. */
  function buildDataset(cfg) {
    var rnd = mulberry32(cfg.seed);
    var payments = [];
    var ledger = [];
    var bank = [];
    var payouts = [];
    var seq = 1000;

    for (var day = 0; day < cfg.days; day++) {
      var stamp = dayStamp(cfg.start, day);
      var dow = new Date(stamp + "T00:00:00Z").getUTCDay();
      /* Weekends are thinner, which is what makes a missing weekend payout
         easy to miss by eye and trivial to catch by matching. */
      var weight = dow === 0 || dow === 6 ? 0.45 : 1;
      var n = Math.round(
        (cfg.perDay[0] + rnd() * (cfg.perDay[1] - cfg.perDay[0])) * weight
      );
      var dayPayments = [];

      for (var i = 0; i < n; i++) {
        seq++;
        var gross = Math.round(
          cfg.ticket[0] + rnd() * (cfg.ticket[1] - cfg.ticket[0])
        );
        var fee = Math.round((gross * cfg.feeBps) / 10000) + cfg.feeFixed;
        var isRefund = rnd() < 0.022 && payments.length > 40;

        if (isRefund) {
          /* A refund points back at an earlier payment. Whether the ledger
             knows that is the whole question. */
          var origin = payments[Math.floor(rnd() * payments.length)];
          if (origin.type !== "payment") continue;
          dayPayments.push({
            id: "re_" + seq,
            ref: origin.ref,
            type: "refund",
            gross: -origin.gross,
            fee: 0,
            net: -origin.gross,
            date: stamp
          });
          continue;
        }

        dayPayments.push({
          id: "ch_" + seq,
          ref: "INV-" + seq,
          type: "payment",
          gross: gross,
          fee: fee,
          net: gross - fee,
          date: stamp
        });
      }

      payments = payments.concat(dayPayments);

      /* One settlement batch per day, arriving cfg.lag days later, net of
         fees. This is the row finance actually sees on the statement. */
      if (dayPayments.length) {
        var net = 0;
        var feeTotal = 0;
        for (var p = 0; p < dayPayments.length; p++) {
          net += dayPayments[p].net;
          feeTotal += dayPayments[p].fee;
        }
        payouts.push({
          id: "po_" + (3000 + day),
          date: stamp,
          expected: addDays(stamp, cfg.lag),
          net: net,
          fees: feeTotal,
          count: dayPayments.length
        });
      }
    }

    /* -- ledger ------------------------------------------------------------
       Mirrors the processor, then we break it the way books actually break. */
    var faultPlan = planFaults(payments.length, rnd);

    for (var k = 0; k < payments.length; k++) {
      var pay = payments[k];
      var fault = faultPlan[k];

      if (fault === "missing_ledger") continue;

      if (fault === "fee_at_source" && pay.type === "payment") {
        /* Booked at net, not gross: the fee was taken before the money ever
           reached the bank and nobody booked the expense. */
        ledger.push({ ref: pay.ref, amount: pay.net, date: pay.date });
        continue;
      }

      if (fault === "amount_mismatch") {
        var drift =
          (rnd() < 0.5 ? -1 : 1) *
          Math.max(2, Math.round(pay.gross * (0.002 + rnd() * 0.006)));
        ledger.push({ ref: pay.ref, amount: pay.gross + drift, date: pay.date });
        continue;
      }

      ledger.push({ ref: pay.ref, amount: pay.gross, date: pay.date });

      if (fault === "duplicate_ledger") {
        ledger.push({ ref: pay.ref, amount: pay.gross, date: pay.date });
      }
    }

    /* -- bank --------------------------------------------------------------
       One credit per payout, except where settlement went wrong. */
    var lateIdx = Math.floor(payouts.length * 0.38);
    var missingIdx = Math.floor(payouts.length * 0.61);
    var shortIdx = Math.floor(payouts.length * 0.8);

    for (var b = 0; b < payouts.length; b++) {
      var po = payouts[b];

      if (b === missingIdx) {
        continue;
      }

      if (b === lateIdx) {
        bank.push({
          date: addDays(po.expected, 4),
          amount: po.net,
          descriptor: cfg.processor.toUpperCase() + " PAYOUT " + po.id
        });
        continue;
      }

      if (b === shortIdx) {
        /* Short by a chargeback and its fee, deducted from the batch without
           a line of its own. Sized off the scenario's own ticket range, so it
           reads as one disputed transaction rather than a fixed fudge. */
        var chargeback = Math.round(cfg.ticket[1] * 0.6) + 1500;
        bank.push({
          date: po.expected,
          amount: po.net - chargeback,
          descriptor: cfg.processor.toUpperCase() + " PAYOUT " + po.id
        });
        continue;
      }

      bank.push({
        date: po.expected,
        amount: po.net,
        descriptor: cfg.processor.toUpperCase() + " PAYOUT " + po.id
      });
    }

    /* A credit nobody is expecting. Usually treasury, occasionally a customer
       paying by transfer, and always worth asking about. */
    bank.push({
      date: dayStamp(cfg.start, Math.floor(cfg.days * 0.5)),
      amount: Math.round(cfg.ticket[1] * 12),
      descriptor: "TRANSFER FROM TREASURY 4471"
    });

    return {
      cfg: cfg,
      payments: payments,
      ledger: ledger,
      bank: bank,
      payouts: payouts
    };
  }

  /* Faults are spread across the period rather than clustered, so the matcher
     can't get them all in one pass. */
  function planFaults(total, rnd) {
    var plan = {};
    var kinds = [
      ["fee_at_source", 6],
      ["missing_ledger", 3],
      ["duplicate_ledger", 2],
      ["amount_mismatch", 4]
    ];
    var used = {};
    for (var k = 0; k < kinds.length; k++) {
      var kind = kinds[k][0];
      var n = kinds[k][1];
      var placed = 0;
      var guard = 0;
      while (placed < n && guard < 500) {
        guard++;
        var idx = 30 + Math.floor(rnd() * (total - 40));
        if (used[idx]) continue;
        used[idx] = true;
        plan[idx] = kind;
        placed++;
      }
    }
    return plan;
  }

  /* ---- the matcher --------------------------------------------------------
     Four passes, strongest key first. Anything a pass can't claim falls
     through to the next one, and whatever survives all four is an exception
     with a reason attached. */

  var REASONS = {
    fee_at_source: {
      label: "Fee deducted at source",
      severity: "warn",
      detail: "Ledger booked the net amount; the processor reported gross. The fee was never posted as an expense.",
      action: "Post the fee to a processing-fees account and book payments at gross."
    },
    missing_ledger: {
      label: "Payment never booked",
      severity: "crit",
      detail: "The processor took the payment and the bank received it. The ledger has no entry for it at all.",
      action: "Book the payment and check why the webhook or import skipped it."
    },
    duplicate_ledger: {
      label: "Booked twice",
      severity: "crit",
      detail: "Two ledger entries for one processor payment. Revenue is overstated by the duplicate.",
      action: "Reverse the duplicate and add a uniqueness constraint on the processor id."
    },
    amount_mismatch: {
      label: "Amount disagrees",
      severity: "warn",
      detail: "Same reference, different amount. Rounding or an FX rate applied on one side only.",
      action: "Settle on one rounding rule and store the rate used on every entry."
    },
    late_settlement: {
      label: "Settled late",
      severity: "warn",
      detail: "The payout arrived outside the expected window, so the day it covers never closed on time.",
      action: "Alert when a payout is still unmatched past its expected date."
    },
    short_settlement: {
      label: "Settled short",
      severity: "crit",
      detail: "The bank credit is smaller than the payout. Something was deducted from the batch without its own line.",
      action: "Request the deduction detail from the processor and book it separately."
    },
    missing_credit: {
      label: "Payout never arrived",
      severity: "crit",
      detail: "A payout was issued and no bank credit matches it in any window we searched.",
      action: "Raise with the processor before the next close; this is live cash."
    },
    bank_only: {
      label: "Unexplained bank credit",
      severity: "warn",
      detail: "Money landed with no payout, invoice or ledger entry behind it.",
      action: "Identify the sender before it is recognised as revenue."
    },
    refund_no_original: {
      label: "Refund with no original",
      severity: "warn",
      detail: "A refund references a payment the ledger has never seen.",
      action: "Book the original payment, then the refund against it."
    }
  };

  function reconcile(data) {
    var exceptions = [];
    var matched = 0;
    var compared = data.payments.length + data.ledger.length + data.bank.length;

    /* Pass 1 — processor payment to ledger entry on reference AND amount. The
       strongest key available; most of the book clears here. */
    var byKey = Object.create(null);
    var byRef = Object.create(null);
    for (var l = 0; l < data.ledger.length; l++) {
      var row = data.ledger[l];
      var key = row.ref + "|" + row.amount;
      (byKey[key] || (byKey[key] = [])).push(l);
      (byRef[row.ref] || (byRef[row.ref] = [])).push(l);
    }

    var claimed = new Array(data.ledger.length);
    var leftover = [];

    for (var p = 0; p < data.payments.length; p++) {
      var pay = data.payments[p];
      var slot = byKey[pay.ref + "|" + pay.gross];
      var hit = -1;
      if (slot) {
        for (var s = 0; s < slot.length; s++) {
          if (!claimed[slot[s]]) { hit = slot[s]; break; }
        }
      }
      if (hit > -1) {
        claimed[hit] = true;
        matched += 2;
      } else {
        leftover.push(pay);
      }
    }

    /* Pass 2 — the same reference at a different amount. A hit here is not a
       match, it is a classified break: if the gap equals the processor fee we
       know exactly what happened. */
    for (var q = 0; q < leftover.length; q++) {
      var miss = leftover[q];
      var refRows = byRef[miss.ref] || [];
      var alt = -1;
      for (var r = 0; r < refRows.length; r++) {
        if (!claimed[refRows[r]]) { alt = refRows[r]; break; }
      }

      if (alt === -1) {
        exceptions.push({
          code: miss.type === "refund" ? "refund_no_original" : "missing_ledger",
          ref: miss.ref,
          date: miss.date,
          amount: Math.abs(miss.gross),
          source: "processor → ledger"
        });
        continue;
      }

      var gap = data.ledger[alt].amount - miss.gross;
      claimed[alt] = true;
      matched += 1;
      exceptions.push({
        code: gap === -miss.fee ? "fee_at_source" : "amount_mismatch",
        ref: miss.ref,
        date: miss.date,
        amount: Math.abs(gap),
        source: "processor → ledger"
      });
    }

    /* Ledger rows nobody claimed: duplicates, or entries with no payment. */
    for (var c = 0; c < data.ledger.length; c++) {
      if (claimed[c]) continue;
      exceptions.push({
        code: "duplicate_ledger",
        ref: data.ledger[c].ref,
        date: data.ledger[c].date,
        amount: data.ledger[c].amount,
        source: "ledger"
      });
    }

    /* Pass 3 — payout to bank credit. Exact amount inside the expected
       window first, then a wider window, then a tolerance on the amount. The
       order matters: widening the date before the amount is what tells
       "late" apart from "short". */
    var bankTaken = new Array(data.bank.length);

    for (var y = 0; y < data.payouts.length; y++) {
      var po = data.payouts[y];
      var found = -1;
      var code = null;

      for (var w = 0; w < data.bank.length && found === -1; w++) {
        if (bankTaken[w]) continue;
        if (data.bank[w].amount !== po.net) continue;
        if (Math.abs(dayDiff(data.bank[w].date, po.expected)) <= 1) found = w;
      }

      if (found === -1) {
        for (var w2 = 0; w2 < data.bank.length && found === -1; w2++) {
          if (bankTaken[w2]) continue;
          if (data.bank[w2].amount !== po.net) continue;
          var drift = dayDiff(data.bank[w2].date, po.expected);
          if (drift > 1 && drift <= 7) { found = w2; code = "late_settlement"; }
        }
      }

      if (found === -1) {
        for (var w3 = 0; w3 < data.bank.length && found === -1; w3++) {
          if (bankTaken[w3]) continue;
          if (Math.abs(dayDiff(data.bank[w3].date, po.expected)) > 2) continue;
          var short = po.net - data.bank[w3].amount;
          if (short > 0 && short < po.net * 0.05) {
            found = w3;
            code = "short_settlement";
            po.shortBy = short;
          }
        }
      }

      if (found === -1) {
        exceptions.push({
          code: "missing_credit",
          ref: po.id,
          date: po.expected,
          amount: po.net,
          source: "payout → bank"
        });
        continue;
      }

      bankTaken[found] = true;
      matched += 1;
      if (code) {
        exceptions.push({
          code: code,
          ref: po.id,
          date: data.bank[found].date,
          amount: code === "short_settlement" ? po.shortBy : po.net,
          source: "payout → bank"
        });
      }
    }

    /* Pass 4 — bank credits with nothing behind them. */
    for (var z = 0; z < data.bank.length; z++) {
      if (bankTaken[z]) continue;
      exceptions.push({
        code: "bank_only",
        ref: data.bank[z].descriptor,
        date: data.bank[z].date,
        amount: data.bank[z].amount,
        source: "bank"
      });
    }

    /* Severity first, then money. An engineer reads the top of this list and
       knows what to do before lunch. */
    var rank = { crit: 0, warn: 1 };
    exceptions.sort(function (a, b) {
      var d = rank[REASONS[a.code].severity] - rank[REASONS[b.code].severity];
      return d !== 0 ? d : b.amount - a.amount;
    });

    var atRisk = 0;
    for (var e = 0; e < exceptions.length; e++) atRisk += exceptions[e].amount;

    return {
      compared: compared,
      matched: matched,
      exceptions: exceptions,
      atRisk: atRisk,
      clearedPct: compared ? (matched / compared) * 100 : 0
    };
  }

  /* ---- formatting ---------------------------------------------------------- */

  function money(cfg, minor) {
    var v = Math.abs(minor) / 100;
    return (
      (minor < 0 ? "−" : "") +
      cfg.sym +
      v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }

  function count(n) {
    return n.toLocaleString("en-GB");
  }

  function sumGross(rows, field) {
    var t = 0;
    for (var i = 0; i < rows.length; i++) t += rows[i][field];
    return t;
  }

  /* ---- the panel ----------------------------------------------------------- */

  var el = {
    scenario: root.querySelector("[data-recon-scenario]"),
    run: root.querySelector("[data-recon-run]"),
    reset: root.querySelector("[data-recon-reset]"),
    period: root.querySelector("[data-recon-period]"),
    status: root.querySelector("[data-recon-status]"),
    feeds: root.querySelectorAll("[data-feed]"),
    stages: root.querySelectorAll("[data-stage]"),
    out: root.querySelector("[data-recon-out]"),
    tiles: {
      compared: root.querySelector("[data-tile='compared']"),
      matched: root.querySelector("[data-tile='matched']"),
      exceptions: root.querySelector("[data-tile='exceptions']"),
      risk: root.querySelector("[data-tile='risk']")
    },
    rows: root.querySelector("[data-recon-rows]"),
    report: root.querySelector("[data-recon-report]"),
    download: root.querySelector("[data-recon-download]")
  };

  var state = { data: null, result: null, running: false, frame: 0 };

  function currentCfg() {
    /* Dollars by default: the US is the first market, so the panel should
       not open in a currency the visitor doesn't price in. */
    return SCENARIOS[el.scenario.value] || SCENARIOS.acquiring;
  }

  /* Load the feeds without reconciling them: the panel shows what came in
     before it claims anything about what matches. */
  function loadFeeds() {
    cancel();
    var cfg = currentCfg();
    state.data = buildDataset(cfg);
    state.result = null;
    root.setAttribute("data-phase", "loaded");
    el.period.textContent = cfg.period;
    el.out.hidden = true;
    el.reset.hidden = true;
    el.run.disabled = false;
    el.run.textContent = "Run reconciliation";
    setStages(-1);

    var d = state.data;
    paintFeed("processor", cfg.processor, d.payments.length, sumGross(d.payments, "gross"), cfg);
    paintFeed("ledger", "Your ledger", d.ledger.length, sumGross(d.ledger, "amount"), cfg);
    paintFeed("bank", "Bank statement", d.bank.length, sumGross(d.bank, "amount"), cfg);

    say(
      count(d.payments.length + d.ledger.length + d.bank.length) +
        " records loaded across three feeds. Nothing matched yet."
    );
  }

  function paintFeed(name, title, n, value, cfg) {
    for (var i = 0; i < el.feeds.length; i++) {
      var feed = el.feeds[i];
      if (feed.getAttribute("data-feed") !== name) continue;
      feed.querySelector("[data-feed-name]").textContent = title;
      feed.querySelector("[data-feed-count]").textContent = count(n) + " records";
      feed.querySelector("[data-feed-value]").textContent = money(cfg, value);
      feed.setAttribute("data-state", "idle");
    }
  }

  function feedState(name, value) {
    for (var i = 0; i < el.feeds.length; i++) {
      if (el.feeds[i].getAttribute("data-feed") === name) {
        el.feeds[i].setAttribute("data-state", value);
      }
    }
  }

  function setStages(active) {
    for (var i = 0; i < el.stages.length; i++) {
      var s = el.stages[i];
      s.setAttribute(
        "data-state",
        active < 0 ? "idle" : i < active ? "done" : i === active ? "live" : "idle"
      );
    }
  }

  function say(msg) {
    el.status.textContent = msg;
  }

  function cancel() {
    if (state.frame) {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    }
    state.running = false;
  }

  /* The run. Each stage does its own work and then hands over; the counters
     move because records are actually clearing, not because a timer says so. */
  function run() {
    if (state.running) return;
    if (!state.data) loadFeeds();
    state.running = true;
    el.run.disabled = true;
    el.run.textContent = "Running…";
    root.setAttribute("data-phase", "running");
    el.out.hidden = true;

    var cfg = state.data.cfg;
    var stage = 0;
    var t0 = 0;

    var stageWork = [
      function () {
        feedState("processor", "live");
        say("Ingesting " + cfg.processor + ", ledger and bank feeds.");
      },
      function () {
        feedState("processor", "done");
        feedState("ledger", "live");
        say("Normalising references, amounts to minor units, dates to UTC.");
      },
      function () {
        feedState("ledger", "done");
        feedState("bank", "live");
        say("Matching on reference and amount, then widening the key.");
        state.result = reconcile(state.data);
      },
      function () {
        feedState("bank", "done");
        say(
          "Classifying " +
            count(state.result.exceptions.length) +
            " exceptions with a reason and an owner."
        );
      }
    ];

    var hold = reduceMotion ? 0 : 620;

    function step(ts) {
      if (!t0) t0 = ts;
      if (ts - t0 >= hold) {
        t0 = ts;
        if (stage < stageWork.length) {
          setStages(stage);
          stageWork[stage]();
          stage++;
        } else {
          setStages(stageWork.length);
          finish();
          return;
        }
      }
      state.frame = requestAnimationFrame(step);
    }

    if (reduceMotion) {
      for (var i = 0; i < stageWork.length; i++) {
        setStages(i);
        stageWork[i]();
      }
      setStages(stageWork.length);
      finish();
      return;
    }

    state.frame = requestAnimationFrame(step);
  }

  function finish() {
    cancel();
    var cfg = state.data.cfg;
    var res = state.result;

    root.setAttribute("data-phase", "done");
    el.run.disabled = false;
    el.run.textContent = "Run again";
    el.reset.hidden = false;
    el.out.hidden = false;

    el.tiles.compared.textContent = count(res.compared);
    el.tiles.matched.textContent = res.clearedPct.toFixed(1) + "%";
    el.tiles.exceptions.textContent = count(res.exceptions.length);
    el.tiles.risk.textContent = money(cfg, res.atRisk);

    paintRows(cfg, res);
    paintReport(cfg, res);

    say(
      count(res.exceptions.length) +
        " exceptions worth " +
        money(cfg, res.atRisk) +
        " across " +
        count(res.compared) +
        " records. Every one has a reason."
    );
  }

  /* Seven rows, not twelve: enough to show the shape of a real exceptions
     queue and still readable on a phone. The list is sorted critical-first, so
     a late settlement — a warning, and often the one a visitor recognises from
     their own week — would otherwise never make the cut. If none is in the top
     seven, the last row gives up its place to the first one that exists. */
  var ROWS = 7;

  function pickRows(exceptions) {
    var shown = exceptions.slice(0, ROWS);
    var hasLate = false;
    for (var i = 0; i < shown.length; i++) {
      if (shown[i].code === "late_settlement") { hasLate = true; break; }
    }
    if (hasLate) return shown;
    for (var j = ROWS; j < exceptions.length; j++) {
      if (exceptions[j].code === "late_settlement") {
        shown[shown.length - 1] = exceptions[j];
        break;
      }
    }
    return shown;
  }

  function paintRows(cfg, res) {
    el.rows.textContent = "";
    var shown = pickRows(res.exceptions);

    for (var i = 0; i < shown.length; i++) {
      var ex = shown[i];
      var meta = REASONS[ex.code];
      var tr = document.createElement("tr");
      tr.setAttribute("data-sev", meta.severity);

      tr.appendChild(cell("recon__c-sev", meta.label, true));
      tr.appendChild(cell("recon__c-ref", ex.ref));
      tr.appendChild(cell("recon__c-date", ex.date));
      tr.appendChild(cell("recon__c-amt", money(cfg, ex.amount)));
      tr.appendChild(cell("recon__c-why", meta.detail + " → " + meta.action));

      el.rows.appendChild(tr);
    }

    var more = res.exceptions.length - shown.length;
    var note = root.querySelector("[data-recon-more]");
    note.textContent =
      more > 0
        ? count(more) + " more exceptions in the full report."
        : "That is every exception in the period.";
  }

  function cell(cls, text, dot) {
    var td = document.createElement("td");
    td.className = cls;
    if (dot) {
      var d = document.createElement("span");
      d.className = "recon__sev-dot";
      d.setAttribute("aria-hidden", "true");
      td.appendChild(d);
    }
    td.appendChild(document.createTextNode(text));
    return td;
  }

  /* The report is the actual deliverable: a text file finance can read and an
     auditor can keep. */
  function buildReport(cfg, res) {
    var lines = [];
    var tally = {};
    for (var i = 0; i < res.exceptions.length; i++) {
      var ex = res.exceptions[i];
      if (!tally[ex.code]) tally[ex.code] = { n: 0, v: 0 };
      tally[ex.code].n++;
      tally[ex.code].v += ex.amount;
    }

    lines.push("CONSTANT GRID: RECONCILIATION REPORT");
    lines.push("scenario   " + cfg.label + " (" + cfg.processor + ", " + cfg.cur + ")");
    lines.push("period     " + cfg.period);
    lines.push("generated  " + new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC");
    lines.push("");
    lines.push("SUMMARY");
    lines.push("  records compared     " + count(res.compared));
    lines.push("  cleared             " + res.clearedPct.toFixed(1) + "%");
    lines.push("  exceptions          " + count(res.exceptions.length));
    lines.push("  value at risk       " + money(cfg, res.atRisk));
    lines.push("");
    lines.push("BY REASON");
    for (var code in tally) {
      if (!Object.prototype.hasOwnProperty.call(tally, code)) continue;
      var pad = (REASONS[code].label + "                         ").slice(0, 25);
      lines.push(
        "  " +
          pad +
          String(tally[code].n).padStart(4, " ") +
          "   " +
          money(cfg, tally[code].v)
      );
    }
    lines.push("");
    lines.push("EXCEPTIONS");
    lines.push("  severity  reference        date         amount        reason");
    for (var e = 0; e < res.exceptions.length; e++) {
      var x = res.exceptions[e];
      lines.push(
        "  " +
          (REASONS[x.code].severity === "crit" ? "critical" : "review  ") +
          "  " +
          (x.ref + "                 ").slice(0, 17) +
          x.date +
          "   " +
          (money(cfg, x.amount) + "            ").slice(0, 14) +
          REASONS[x.code].label
      );
    }
    lines.push("");
    lines.push("Synthetic data, generated in the browser for demonstration.");
    lines.push("A real engagement runs this against your own feeds, read-only.");
    return lines.join("\n");
  }

  function paintReport(cfg, res) {
    var text = buildReport(cfg, res);
    el.report.textContent = text;
    el.download.onclick = function () {
      var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "constant-grid-reconciliation-" + el.scenario.value + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    };
  }

  /* ---- wiring --------------------------------------------------------------- */

  el.run.addEventListener("click", run);
  el.reset.addEventListener("click", loadFeeds);
  el.scenario.addEventListener("change", loadFeeds);

  /* The panel and the heading that promises it live or die together: with no
     script, the section is the walkthrough and the prose, with nothing
     pointing at a control that isn't there. */
  root.removeAttribute("data-recon-noscript");
  var intro = document.querySelectorAll("[data-recon-intro]");
  for (var n = 0; n < intro.length; n++) intro[n].hidden = false;

  loadFeeds();

  /* An empty table is a worse first impression than no table, so the panel
     reconciles itself the first time it is on screen. Once only: a visitor who
     scrolls back up is not made to watch it again, and "Run again" is still
     theirs to press. reduced-motion is already handled inside run(), which
     skips the paced reveal and goes straight to the result. */
  var autoRan = false;

  function autoRun() {
    if (autoRan) return;
    autoRan = true;
    run();
  }

  if (typeof IntersectionObserver === "function") {
    var watcher = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            watcher.disconnect();
            autoRun();
            return;
          }
        }
      },
      { threshold: 0.35 }
    );
    watcher.observe(root);
  } else {
    /* No observer: run it anyway rather than leave the table empty. */
    autoRun();
  }
})();
