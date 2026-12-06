(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("riskForm"), submitBtn = $("submitBtn"), errorNote = $("errorNote"), verdict = $("verdict");
  const incomeInput = $("person_income"), amountInput = $("loan_amnt"), percentInput = $("loan_percent_income");
  const gaugeFill = $("gaugeFill"), gaugeThreshold = $("gaugeThreshold"), gaugeKnob = $("gaugeKnob");
  const probNumber = $("probNumber"), stampBadge = $("stampBadge"), stampText = $("stampText");
  const factProb = $("factProb"), factThreshold = $("factThreshold"), factResult = $("factResult");
  const apiDot = $("apiDot"), apiStatusText = $("apiStatusText");

  const GAUGE_CIRCUMFERENCE = 540.35; // 2 * PI * 86, matches CSS

  // ---------- Auto-calculate loan-to-income ratio ----------
  function recalcPercent() {
    const income = parseFloat(incomeInput.value);
    const amount = parseFloat(amountInput.value);
    if (income > 0 && amount >= 0) percentInput.value = (amount / income).toFixed(2);
  }
  incomeInput.addEventListener("input", recalcPercent);
  amountInput.addEventListener("input", recalcPercent);
  recalcPercent();

  // ---------- Service status check ----------
  fetch("/openapi.json")
    .then((res) => {
      if (!res.ok) throw new Error("bad status");
      apiDot.classList.add("ok");
      apiStatusText.textContent = "service ready";
    })
    .catch(() => {
      apiDot.classList.add("down");
      apiStatusText.textContent = "service unreachable";
    });

  // ---------- Cursor spotlight on form sections ----------
  document.querySelectorAll(".ledger__section").forEach((s) => {
    s.addEventListener("pointermove", (e) => {
      const r = s.getBoundingClientRect();
      s.style.setProperty("--mx", `${e.clientX - r.left}px`);
      s.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // ---------- Button ripple ----------
  submitBtn.addEventListener("pointerdown", (e) => {
    const r = submitBtn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const el = document.createElement("span");
    el.className = "ripple";
    el.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    submitBtn.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  });

  // ---------- Helpers ----------
  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("loading", isLoading);
    submitBtn.querySelector(".btn-label").textContent = isLoading ? "Reviewing file…" : "Assess risk";
  }
  function showError(message) { errorNote.textContent = message; errorNote.hidden = false; }
  function clearError() { errorNote.hidden = true; errorNote.textContent = ""; }

  function animateNumber(el, from, to, duration) {
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (from + (to - from) * eased).toFixed(1);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = to.toFixed(1);
    }
    requestAnimationFrame(tick);
  }

  // Colour tone: green well under the threshold, amber when close, red when over
  function toneFor(prob, threshold, isHighRisk) {
    if (isHighRisk) return "var(--bad)";
    return prob >= threshold * 0.7 ? "var(--warn)" : "var(--good)";
  }

  function renderVerdict(data) {
    const probabilityPct = data.default_probability * 100;
    const thresholdPct = data.threshold * 100;
    const isHighRisk = data.default_prediction === 1;

    verdict.style.setProperty("--tone", toneFor(data.default_probability, data.threshold, isHighRisk));

    // restart reveal animation on every run
    verdict.hidden = false;
    verdict.style.animation = "none";
    void verdict.offsetWidth;
    verdict.style.animation = "";
    verdict.scrollIntoView({ behavior: "smooth", block: "nearest" });

    // reset gauge instantly, then animate to the new value
    gaugeFill.style.transition = "none";
    gaugeFill.style.strokeDashoffset = GAUGE_CIRCUMFERENCE;
    gaugeKnob.style.transition = "none";
    gaugeKnob.style.transform = "rotate(0deg)";
    void gaugeFill.getBoundingClientRect();
    gaugeFill.style.transition = "";
    gaugeKnob.style.transition = "";

    requestAnimationFrame(() => {
      gaugeFill.style.strokeDashoffset = GAUGE_CIRCUMFERENCE * (1 - probabilityPct / 100);
      gaugeKnob.style.transform = `rotate(${probabilityPct * 3.6}deg)`;
    });
    gaugeThreshold.style.transform = `rotate(${thresholdPct * 3.6}deg)`;

    animateNumber(probNumber, 0, probabilityPct, 1200);

    // stamp (slams in after the gauge fills)
    stampBadge.classList.remove("stamp--in");
    void stampBadge.offsetWidth;
    stampText.textContent = isHighRisk ? "HIGH RISK" : "LOW RISK";
    requestAnimationFrame(() => stampBadge.classList.add("stamp--in"));

    factProb.textContent = `${probabilityPct.toFixed(1)}%`;
    factThreshold.textContent = `${thresholdPct.toFixed(1)}%`;
    factResult.textContent = data.Result;
  }

  // ---------- Submit ----------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();
    setLoading(true);

    const payload = {
      person_age: parseInt($("person_age").value, 10),
      person_income: parseFloat(incomeInput.value),
      person_home_ownership: $("person_home_ownership").value,
      person_emp_length: parseFloat($("person_emp_length").value),
      loan_intent: $("loan_intent").value,
      loan_grade: $("loan_grade").value,
      loan_amnt: parseFloat(amountInput.value),
      loan_int_rate: parseFloat($("loan_int_rate").value),
      loan_percent_income: parseFloat(percentInput.value),
      cb_person_default_on_file: $("cb_person_default_on_file").value,
      cb_person_cred_hist_length: parseInt($("cb_person_cred_hist_length").value, 10),
    };

    try {
      const res = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body && body.detail ? JSON.stringify(body.detail) : `HTTP ${res.status}`);
      }
      renderVerdict(await res.json());
    } catch (err) {
      showError(`Could not reach the ledger. ${err.message || "Check the service is running."}`);
    } finally {
      setLoading(false);
    }
  });
})();