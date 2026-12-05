/* Long-term DCA math for a fixed rate the user types in.

   Timing (ordinary annuity):
   - The lump sum is invested at the start and compounds every period.
   - Each contribution is added at the end of a period, after that
     period's growth. The last contribution is included at the finish
     and does not earn an extra period.
   - The period rate is the one that compounds back to the annual
     rate: (1 + r) ^ periodsPerYear = 1 + annualReturn.

   Inflation, when set, only restates the ending balance in today's
   purchasing power. Contributions stay flat; they are not indexed.
*/
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.DcaCalc = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const FREQUENCIES = Object.freeze({
    weekly: 52,
    monthly: 12,
    quarterly: 4,
    yearly: 1,
  });

  // These bounds are also written into the page copy and the README.
  const LIMITS = Object.freeze({
    yearsMin: 1,
    yearsMax: 60,
    returnMin: -99,
    returnMax: 100,
    inflationMin: 0,
    inflationMax: 20,
    moneyMax: 1e12,
  });

  const EXAMPLE = Object.freeze({
    lumpSum: 10000,
    contribution: 2000,
    frequency: "monthly",
    years: 30,
    annualReturnPercent: 8,
    inflationPercent: 2,
    currency: "CNY",
  });

  function isMoney(value) {
    return (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= LIMITS.moneyMax
    );
  }

  function validate(input) {
    if (!input || typeof input !== "object") return "input";
    if (!Object.prototype.hasOwnProperty.call(FREQUENCIES, input.frequency)) {
      return "frequency";
    }
    if (!isMoney(input.lumpSum)) return "lump";
    if (!isMoney(input.contribution)) return "contribution";
    if (
      !Number.isInteger(input.years) ||
      input.years < LIMITS.yearsMin ||
      input.years > LIMITS.yearsMax
    ) {
      return "years";
    }
    if (
      typeof input.annualReturnPercent !== "number" ||
      !Number.isFinite(input.annualReturnPercent) ||
      input.annualReturnPercent < LIMITS.returnMin ||
      input.annualReturnPercent > LIMITS.returnMax
    ) {
      return "return";
    }
    if (
      typeof input.inflationPercent !== "number" ||
      !Number.isFinite(input.inflationPercent) ||
      input.inflationPercent < LIMITS.inflationMin ||
      input.inflationPercent > LIMITS.inflationMax
    ) {
      return "inflation";
    }
    return null;
  }

  function periodicRate(annualReturn, periodsPerYear) {
    if (Math.abs(annualReturn) < 1e-12) return 0;
    return Math.pow(1 + annualReturn, 1 / periodsPerYear) - 1;
  }

  function snapshot(lump, contribution, annualReturn, period, periodsPerYear, inflation) {
    const contributed = lump + contribution * period;
    const rate = periodicRate(annualReturn, periodsPerYear);
    let balance;
    if (period === 0 || rate === 0) {
      balance = contributed;
    } else {
      const growth = Math.pow(1 + rate, period);
      balance = lump * growth + contribution * ((growth - 1) / rate);
    }
    const year = period / periodsPerYear;
    const realBalance =
      inflation === 0 ? balance : balance / Math.pow(1 + inflation, year);
    return {
      year,
      period,
      contributed,
      balance,
      growth: balance - contributed,
      realBalance,
    };
  }

  function chartPeriods(total) {
    const cap = 80;
    if (total <= cap) {
      const all = [];
      for (let period = 0; period <= total; period += 1) all.push(period);
      return all;
    }
    const picked = new Set([0, total]);
    for (let i = 1; i < cap; i += 1) {
      picked.add(Math.round((total * i) / cap));
    }
    return Array.from(picked).sort(function (a, b) {
      return a - b;
    });
  }

  function calculate(input) {
    const error = validate(input);
    if (error) return { ok: false, error: error };

    const lumpSum = input.lumpSum;
    const contribution = input.contribution;
    const frequency = input.frequency;
    const years = input.years;
    const periodsPerYear = FREQUENCIES[frequency];
    const periods = years * periodsPerYear;
    const annualReturn = input.annualReturnPercent / 100;
    const inflation = input.inflationPercent / 100;
    const rate = periodicRate(annualReturn, periodsPerYear);

    const points = [];
    for (let year = 0; year <= years; year += 1) {
      points.push(
        snapshot(lumpSum, contribution, annualReturn, year * periodsPerYear, periodsPerYear, inflation)
      );
    }

    const chart = chartPeriods(periods).map(function (period) {
      return snapshot(lumpSum, contribution, annualReturn, period, periodsPerYear, inflation);
    });

    const finalPoint = points[points.length - 1];
    const futureValue = finalPoint.balance;
    const totalContributed = finalPoint.contributed;
    const growth = futureValue - totalContributed;

    return {
      ok: true,
      error: null,
      lumpSum: lumpSum,
      contribution: contribution,
      frequency: frequency,
      periodsPerYear: periodsPerYear,
      periods: periods,
      years: years,
      annualReturn: annualReturn,
      inflation: inflation,
      periodRate: rate,
      totalContributed: totalContributed,
      futureValue: futureValue,
      growth: growth,
      growthShare: futureValue === 0 ? null : growth / futureValue,
      realFutureValue: finalPoint.realBalance,
      points: points,
      chart: chart,
    };
  }

  function roundMoney(value) {
    if (!Number.isFinite(value)) return value;
    if (Math.abs(value) >= 1e15) return value;
    const rounded = Number(Math.abs(value).toFixed(2));
    return value < 0 ? -rounded : rounded;
  }

  function formatAmount(value) {
    if (!Number.isFinite(value)) return "—";
    const sign = value < 0 ? "-" : "";
    const abs = Math.abs(value);
    if (abs >= 1e15) return sign + abs.toExponential(2);
    const fixed = abs.toFixed(2);
    if (fixed === "0.00") return "0.00";
    const parts = fixed.split(".");
    const grouped = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return sign + grouped + "." + parts[1];
  }

  // Rounded figures that add up on screen: future = contributed + growth.
  function displaySummary(result) {
    const future = roundMoney(result.futureValue);
    const contributed = roundMoney(result.totalContributed);
    const growth = roundMoney(future - contributed);
    const real = roundMoney(result.realFutureValue);
    return {
      future: future,
      contributed: contributed,
      growth: growth,
      real: real,
    };
  }

  return {
    FREQUENCIES: FREQUENCIES,
    LIMITS: LIMITS,
    EXAMPLE: EXAMPLE,
    validate: validate,
    calculate: calculate,
    roundMoney: roundMoney,
    formatAmount: formatAmount,
    displaySummary: displaySummary,
  };
});
