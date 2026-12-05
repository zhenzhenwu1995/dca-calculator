const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const calc = require("../calc.js");

const root = path.join(__dirname, "..");

function closedForm(lump, contribution, annualPercent, periods, periodsPerYear) {
  const annual = annualPercent / 100;
  const contributed = lump + contribution * periods;
  if (periods === 0 || Math.abs(annual) < 1e-12) {
    return { balance: contributed, contributed: contributed };
  }
  const rate = Math.pow(1 + annual, 1 / periodsPerYear) - 1;
  const growth = Math.pow(1 + rate, periods);
  const balance = lump * growth + contribution * ((growth - 1) / rate);
  return { balance: balance, contributed: contributed, rate: rate, growth: growth };
}

test("worked example matches the closed form, cent display, and README", () => {
  const result = calc.calculate(calc.EXAMPLE);
  assert.equal(result.ok, true);
  assert.equal(result.periods, 360);
  assert.equal(result.periodsPerYear, 12);
  assert.equal(result.points.length, 31);

  const expected = closedForm(10000, 2000, 8, 360, 12);
  assert.ok(Math.abs(result.futureValue - expected.balance) < 1e-6);
  assert.equal(result.totalContributed, 730000);
  assert.ok(Math.abs(result.growth - (expected.balance - 730000)) < 1e-6);
  assert.ok(Math.abs(result.periodRate - expected.rate) < 1e-15);

  const annualMultiple = Math.pow(1.08, 30);
  assert.ok(Math.abs(expected.growth - annualMultiple) < 1e-9);

  const real = expected.balance / Math.pow(1.02, 30);
  assert.ok(Math.abs(result.realFutureValue - real) < 1e-6);
  assert.ok(result.realFutureValue < result.futureValue);

  assert.equal(result.points[0].balance, 10000);
  assert.equal(result.points[0].contributed, 10000);
  assert.equal(result.points[0].growth, 0);
  assert.equal(result.points[30].year, 30);
  assert.ok(Math.abs(result.points[30].balance - expected.balance) < 1e-6);
  assert.equal(result.chart[0].period, 0);
  assert.equal(result.chart[result.chart.length - 1].period, 360);
  assert.ok(Math.abs(result.chart[result.chart.length - 1].balance - expected.balance) < 1e-6);

  const shown = calc.displaySummary(result);
  assert.equal(calc.formatAmount(shown.future), "2,917,727.74");
  assert.equal(calc.formatAmount(shown.contributed), "730,000.00");
  assert.equal(calc.formatAmount(shown.growth), "2,187,727.74");
  assert.equal(calc.formatAmount(shown.real), "1,610,792.55");
  assert.equal(
    calc.formatAmount(shown.contributed + shown.growth),
    calc.formatAmount(shown.future)
  );
  assert.equal((result.periodRate * 100).toFixed(4), "0.6434");

  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  for (const figure of ["2,917,727.74", "730,000.00", "2,187,727.74", "1,610,792.55"]) {
    assert.ok(readme.includes(figure), "README missing " + figure);
  }
  assert.ok(readme.includes("((1 + r)^n - 1) / r"));
  assert.ok(readme.includes("GitHub Pages"));
  assert.ok(readme.includes("1 到 60"));
});

test("year 10 of the example matches the same formula on a shorter horizon", () => {
  const result = calc.calculate(calc.EXAMPLE);
  const atTen = closedForm(10000, 2000, 8, 120, 12);
  assert.ok(Math.abs(result.points[10].balance - atTen.balance) < 1e-6);
  assert.equal(result.points[10].contributed, 10000 + 2000 * 120);
});

test("zero return is just the money put in", () => {
  const result = calc.calculate({
    lumpSum: 0,
    contribution: 100,
    frequency: "monthly",
    years: 1,
    annualReturnPercent: 0,
    inflationPercent: 0,
  });
  assert.equal(result.ok, true);
  assert.equal(result.periods, 12);
  assert.equal(result.totalContributed, 1200);
  assert.equal(result.futureValue, 1200);
  assert.equal(result.growth, 0);
  assert.equal(result.realFutureValue, 1200);
  assert.equal(result.periodRate, 0);
});

test("a single year-end contribution does not earn a return that year", () => {
  const result = calc.calculate({
    lumpSum: 0,
    contribution: 1000,
    frequency: "yearly",
    years: 1,
    annualReturnPercent: 10,
    inflationPercent: 0,
  });
  assert.equal(result.futureValue, 1000);
  assert.equal(result.growth, 0);
});

test("two year-end contributions: the first one compounds for one year", () => {
  const result = calc.calculate({
    lumpSum: 0,
    contribution: 1000,
    frequency: "yearly",
    years: 2,
    annualReturnPercent: 10,
    inflationPercent: 0,
  });
  assert.ok(Math.abs(result.futureValue - 2100) < 1e-9);
  assert.equal(result.totalContributed, 2000);
});

test("lump sum compounds for the full horizon when nothing else is added", () => {
  const result = calc.calculate({
    lumpSum: 1000,
    contribution: 0,
    frequency: "yearly",
    years: 10,
    annualReturnPercent: 8,
    inflationPercent: 0,
  });
  const expected = 1000 * Math.pow(1.08, 10);
  assert.ok(Math.abs(result.futureValue - expected) < 1e-6);
  assert.equal(result.totalContributed, 1000);
  assert.equal(result.points.length, 11);
  assert.ok(Math.abs(result.points[1].balance - 1080) < 1e-9);
});

test("ordinary monthly annuity at 1% per month", () => {
  const annualPercent = (Math.pow(1.01, 12) - 1) * 100;
  const result = calc.calculate({
    lumpSum: 0,
    contribution: 100,
    frequency: "monthly",
    years: 1,
    annualReturnPercent: annualPercent,
    inflationPercent: 0,
  });
  const expected = (100 * (Math.pow(1.01, 12) - 1)) / 0.01;
  assert.ok(Math.abs(expected - 1268.2503013197) < 1e-9);
  assert.ok(Math.abs(result.futureValue - expected) < 1e-6);
  assert.equal(result.chart.length, 13);
});

test("weekly contributions use 52 periods a year", () => {
  const result = calc.calculate({
    lumpSum: 500,
    contribution: 100,
    frequency: "weekly",
    years: 3,
    annualReturnPercent: 6,
    inflationPercent: 1,
  });
  assert.equal(result.periodsPerYear, 52);
  assert.equal(result.periods, 156);
  const expected = closedForm(500, 100, 6, 156, 52);
  assert.ok(Math.abs(result.futureValue - expected.balance) < 1e-6);
  assert.equal(result.totalContributed, 500 + 100 * 156);
  const real = expected.balance / Math.pow(1.01, 3);
  assert.ok(Math.abs(result.realFutureValue - real) < 1e-6);
  for (let i = 1; i < result.chart.length; i += 1) {
    assert.ok(result.chart[i].period > result.chart[i - 1].period);
  }
});

test("quarterly frequency and a negative return", () => {
  const result = calc.calculate({
    lumpSum: 2000,
    contribution: 500,
    frequency: "quarterly",
    years: 4,
    annualReturnPercent: -5,
    inflationPercent: 0,
  });
  assert.equal(result.periods, 16);
  const expected = closedForm(2000, 500, -5, 16, 4);
  assert.ok(Math.abs(result.futureValue - expected.balance) < 1e-6);
  assert.ok(result.futureValue < result.totalContributed);
  assert.ok(result.growth < 0);
  assert.equal(result.realFutureValue, result.futureValue);
});

test("inflation does not change the nominal balance", () => {
  const nominal = calc.calculate({
    lumpSum: 1000,
    contribution: 100,
    frequency: "monthly",
    years: 5,
    annualReturnPercent: 7,
    inflationPercent: 0,
  });
  const inflated = calc.calculate({
    lumpSum: 1000,
    contribution: 100,
    frequency: "monthly",
    years: 5,
    annualReturnPercent: 7,
    inflationPercent: 3,
  });
  assert.equal(inflated.futureValue, nominal.futureValue);
  assert.ok(inflated.realFutureValue < nominal.realFutureValue);
  assert.equal(nominal.points[3].realBalance, nominal.points[3].balance);
  const realYear3 =
    nominal.points[3].balance / Math.pow(1.03, 3);
  assert.ok(Math.abs(inflated.points[3].realBalance - realYear3) < 1e-6);
});

test("a very small return stays finite and just above the zero-return total", () => {
  const result = calc.calculate({
    lumpSum: 0,
    contribution: 100,
    frequency: "monthly",
    years: 1,
    annualReturnPercent: 0.0001,
    inflationPercent: 0,
  });
  assert.equal(result.ok, true);
  assert.ok(Number.isFinite(result.futureValue));
  assert.ok(result.futureValue > 1200);
  assert.ok(result.futureValue < 1201);
});

test("bounds and rejected input", () => {
  assert.equal(calc.validate(calc.EXAMPLE), null);
  assert.equal(calc.FREQUENCIES.weekly, 52);
  assert.equal(calc.LIMITS.yearsMin, 1);
  assert.equal(calc.LIMITS.yearsMax, 60);
  assert.equal(calc.LIMITS.returnMin, -99);
  assert.equal(calc.LIMITS.returnMax, 100);
  assert.equal(calc.LIMITS.inflationMax, 20);

  const bad = (patch) => calc.calculate(Object.assign({}, calc.EXAMPLE, patch));
  assert.equal(bad({ years: 0 }).error, "years");
  assert.equal(bad({ years: 61 }).error, "years");
  assert.equal(bad({ years: 30.5 }).error, "years");
  assert.equal(bad({ annualReturnPercent: -100 }).error, "return");
  assert.equal(bad({ annualReturnPercent: 100.1 }).error, "return");
  assert.equal(bad({ annualReturnPercent: -99 }).ok, true);
  assert.equal(bad({ annualReturnPercent: 100 }).ok, true);
  assert.equal(bad({ inflationPercent: -1 }).error, "inflation");
  assert.equal(bad({ inflationPercent: 20.1 }).error, "inflation");
  assert.equal(bad({ lumpSum: -1 }).error, "lump");
  assert.equal(bad({ contribution: -5 }).error, "contribution");
  assert.equal(bad({ lumpSum: "10000" }).error, "lump");
  assert.equal(bad({ frequency: "daily" }).error, "frequency");
  assert.equal(bad({ lumpSum: 1e12 + 1 }).error, "lump");
  assert.equal(calc.calculate(null).error, "input");

  const bothZero = calc.calculate({
    lumpSum: 0,
    contribution: 0,
    frequency: "monthly",
    years: 30,
    annualReturnPercent: 8,
    inflationPercent: 2,
  });
  assert.equal(bothZero.ok, true);
  assert.equal(bothZero.futureValue, 0);
  assert.equal(bothZero.growthShare, null);
});

test("long high-return case stays finite", () => {
  const result = calc.calculate({
    lumpSum: 1e12,
    contribution: 1e12,
    frequency: "monthly",
    years: 60,
    annualReturnPercent: 100,
    inflationPercent: 20,
  });
  assert.equal(result.ok, true);
  assert.ok(Number.isFinite(result.futureValue));
  assert.ok(result.futureValue > result.totalContributed);
  assert.equal(result.points.length, 61);
});

test("formatAmount groups cents and avoids a signed zero", () => {
  assert.equal(calc.formatAmount(0), "0.00");
  assert.equal(calc.formatAmount(-0.001), "0.00");
  assert.equal(calc.formatAmount(1234.5), "1,234.50");
  assert.equal(calc.formatAmount(-12.3), "-12.30");
  assert.equal(calc.formatAmount(1000), "1,000.00");
  assert.equal(calc.formatAmount(Number.NaN), "—");
});

test("the page does not load remote code and the license is MIT", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(html, /src="calc\.js"/);
  assert.match(html, /src="app\.js"/);
  assert.match(html, /href="styles\.css"/);
  const urls = (html + "\n" + css + "\n" + app).match(/https?:\/\/[^\s"'`)%]+/g) || [];
  const unexpected = urls.filter(function (url) {
    return url !== "http://www.w3.org/2000/svg";
  });
  assert.deepEqual(unexpected, []);
  const license = fs.readFileSync(path.join(root, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);
  assert.match(license, /定投30年/);
  assert.equal(fs.existsSync(path.join(root, ".nojekyll")), true);
});
