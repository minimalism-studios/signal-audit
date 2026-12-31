(function () {
  "use strict";
  const form = document.getElementById("saRoiForm");
  if (!form) return;
  const byId = id => document.getElementById(id);
  const number = (id, min, max = Infinity) => {
    const x = Number(byId(id).value);
    return Math.min(max, Math.max(min, Number.isFinite(x) ? x : min));
  };
  const money = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD",maximumFractionDigits:0});
  const put = (id, value) => { byId(id).textContent = value; };
  function update() {
    const engineers = number("saEngineerCount",1);
    const cost = number("saEngineerCost",1);
    const install = number("saDeploymentCost",0);
    const annual = number("saAnnualPlatformCost",0);
    const incidents = number("saIncidentsPerMonth",0);
    const team = number("saEngineersPerIncident",0);
    const duration = number("saHoursPerIncident",0);
    const reduction = number("saTimeReduction",0,100)/100;
    const opex = engineers * cost;
    const hourly = cost / 2080;
    const incidentCost = incidents * team * duration * 12 * hourly;
    const recovered = incidentCost * reduction;
    const yearOne = annual + install;
    put("saEngineeringOpex",money.format(opex));
    put("saYearOneCost",money.format(yearOne));
    put("saOpexPercentage",(yearOne / opex * 100).toFixed(3)+"%");
    put("saIncidentCost",money.format(incidentCost));
    put("saRecoveredCost",money.format(recovered));
    put("saEstimatedRoi",yearOne ? Math.round((recovered-yearOne)/yearOne*100)+"%" : "Not applicable");
    put("saRoiSummary",yearOne === 0 ? "Enter a subscription or implementation cost to compare modeled capacity value." : recovered >= yearOne ? "The modeled value of recovered time equals or exceeds the year-one cost under these assumptions." : "The modeled value of recovered time is below the year-one cost under these assumptions.");
    put("saBreakEvenHours",Math.ceil(yearOne/hourly).toLocaleString("en-US")+" engineering hours / year");
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", event => event.preventDefault());
  update();
})();
