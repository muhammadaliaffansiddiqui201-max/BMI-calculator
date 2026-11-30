const form = document.getElementById("bmiForm");
const weightInput = document.getElementById("weight");
const feetInput = document.getElementById("feet");
const inchesInput = document.getElementById("inches");

const calcBtn = document.getElementById("calcBtn");
const btnText = document.getElementById("btnText");
const btnArrow = document.getElementById("btnArrow");
const btnSpinner = document.getElementById("btnSpinner");
const resetBtn = document.getElementById("resetBtn");
const errorMsg = document.getElementById("errorMsg");

const loadingCard = document.getElementById("loadingCard");
const resultCard = document.getElementById("resultCard");
const bmiScore = document.getElementById("bmiScore");
const statusBadge = document.getElementById("statusBadge");
const scaleMarker = document.getElementById("scaleMarker");
const insightText = document.getElementById("insightText");
const orbOne = document.querySelector(".orb-one");

let calcTimeout = null;

function getTotalFeet(feetVal, inchesVal) {
  const safeInches = Number.isNaN(inchesVal) ? 0 : inchesVal;
  return feetVal + safeInches / 12;
}

function getMarkerPercentage(bmi) {
  const minScale = 15;
  const maxScale = 40;
  const clamped = Math.min(Math.max(bmi, minScale), maxScale);
  return ((clamped - minScale) / (maxScale - minScale)) * 100;
}

function evaluateBmi(bmi) {
  if (bmi < 18.5) {
    return {
      label: "Underweight",
      badgeClass: "badge-under",
      orbColor: "rgba(56, 189, 248, 0.18)",
      insight: "Your BMI is below 18.5. Focus on calorie-dense whole foods and strength training."
    };
  }
  if (bmi < 25) {
    return {
      label: "Optimal Range",
      badgeClass: "badge-normal",
      orbColor: "rgba(163, 230, 53, 0.18)",
      insight: "Your BMI sits right in the healthy zone. Consistent habits and movement keep it steady."
    };
  }
  if (bmi < 30) {
    return {
      label: "Overweight",
      badgeClass: "badge-over",
      orbColor: "rgba(251, 191, 36, 0.18)",
      insight: "Slightly above the normal range. Small daily nutrition adjustments and cardio make a strong impact."
    };
  }
  return {
    label: "Elevated Risk",
    badgeClass: "badge-obese",
    orbColor: "rgba(251, 113, 133, 0.2)",
    insight: "In the higher BMI bracket. A structured plan with a healthcare specialist can guide safe progress."
  };
}

function setLoadingState(isLoading) {
  calcBtn.disabled = isLoading;
  resetBtn.disabled = isLoading;

  if (isLoading) {
    btnText.textContent = "Analyzing...";
    btnArrow.classList.add("is-hidden");
    btnSpinner.classList.remove("is-hidden");
    resultCard.classList.add("is-hidden");
    loadingCard.classList.remove("is-hidden");

    // Scroll smoothly to show the loading card
    loadingCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    btnText.textContent = "Analyze BMI";
    btnArrow.classList.remove("is-hidden");
    btnSpinner.classList.add("is-hidden");
    loadingCard.classList.add("is-hidden");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMsg.textContent = "";

  const weight = parseFloat(weightInput.value);
  const feet = parseFloat(feetInput.value);
  const inches = parseFloat(inchesInput.value);

  if (Number.isNaN(weight) || weight <= 0 || Number.isNaN(feet) || feet <= 0) {
    errorMsg.textContent = "Enter a valid weight and height in feet.";
    return;
  }

  if (!Number.isNaN(inches) && (inches < 0 || inches >= 12)) {
    errorMsg.textContent = "Inches should be between 0 and 11.9.";
    return;
  }

  // Clear any pending timer if triggered rapidly
  if (calcTimeout) clearTimeout(calcTimeout);

  // Start loading state
  setLoadingState(true);
  scaleMarker.style.left = "0%";

  // 2.5 seconds delay (between 2 and 5 seconds) before showing result
  const delayMs = 2500;

  calcTimeout = setTimeout(() => {
    const totalFeet = getTotalFeet(feet, inches);
    const heightMeters = totalFeet * 0.3048;
    const bmi = Number((weight / (heightMeters * heightMeters)).toFixed(1));
    const evaluation = evaluateBmi(bmi);

    bmiScore.textContent = bmi.toFixed(1);
    statusBadge.textContent = evaluation.label;
    statusBadge.className = `status-badge ${evaluation.badgeClass}`;
    insightText.textContent = evaluation.insight;
    orbOne.style.background = evaluation.orbColor;

    setLoadingState(false);
    resultCard.classList.remove("is-hidden");

    // Smoothly scroll screen to the generated result card
    resultCard.scrollIntoView({ behavior: "smooth", block: "end" });

    // Animate scale marker after result appears
    requestAnimationFrame(() => {
      scaleMarker.style.left = `${getMarkerPercentage(bmi)}%`;
    });
  }, delayMs);
});

resetBtn.addEventListener("click", () => {
  if (calcTimeout) clearTimeout(calcTimeout);
  form.reset();
  errorMsg.textContent = "";
  setLoadingState(false);
  resultCard.classList.add("is-hidden");
  scaleMarker.style.left = "0%";
  orbOne.style.background = "rgba(163, 230, 53, 0.14)";
  weightInput.focus();
});