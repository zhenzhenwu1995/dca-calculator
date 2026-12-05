(function () {
  "use strict";

  var STRINGS = {
    zh: {
      docTitle: "定投计算器",
      description: "长期定投估算。按你假设的收益率计算累计投入和期末价值，不是投资建议。",
      langGroup: "语言",
      title: "定投计算器",
      lede: "把起始金额、每期投入、频率和年数填上，再写一个你假设的年化收益率。页面按固定复利算出期末大概有多少，并画出这条路径。收益率是你给的假设，不是市场预测。",
      skip: "跳到结果",
      inputsTitle: "假设",
      currency: "币种",
      currencyHint: "只改符号，不换算汇率，也不取行情。",
      cny: "人民币",
      usd: "美元",
      lump: "起始金额",
      lumpHint: "可选。今天先放进去的一笔，填 0 也行。",
      contribution: "每期投入",
      contributionHint: "每个周期结束时加进去的金额。",
      frequency: "投入频率",
      weekly: "每周",
      monthly: "每月",
      quarterly: "每季度",
      yearly: "每年",
      years: "坚持年数",
      yearsHint: "1 到 60 的整数。",
      returnLabel: "预期年化收益率",
      returnHint: "填百分数。8 表示一年 8%。可以填负数，范围 -99 到 100。",
      inflation: "通胀（可选）",
      inflationHint: "把期末金额折成今天的购买力。填 0 表示不折。每期投入不会逐年增加。范围 0 到 20。",
      reset: "恢复示例",
      results: "估算结果",
      futureLabel: "预计期末价值",
      contributedLabel: "累计投入",
      growthLabel: "增值",
      realLabel: "按今天的购买力",
      realHint: "用你填的通胀，把期末价值折回今天。",
      disclaimer: "这是假设计算，不是投资建议，也不承诺收益。市场会上下波动，真实结果不会是一条平滑的曲线。",
      chartTitle: "逐年路径",
      chartHint: "两条线之间的空隙是增值。在图上移动，可以看某一年的数字。下面的表是同一笔账。",
      legendValue: "账户价值",
      legendContrib: "累计投入",
      legendReal: "购买力",
      how: "这次计算用了什么",
      tableTitle: "逐年数字",
      footerName: "定投30年",
      footerNote: "计算在你的浏览器里完成，填的数字不会上传。",
      exampleFlag: "现在填的是说明文档里的例子：每月 2,000，起始 10,000，30 年，年化 8%，通胀 2%。",
      freqHint: {
        weekly: "一年按 52 周计。",
        monthly: "一年 12 期。",
        quarterly: "一年 4 期。",
        yearly: "一年 1 期，记在每年结束时。",
      },
      errors: {
        empty: "还缺一个数。",
        incomplete: "这个数还没填完。",
        lump: "起始金额请填 0 到 1 万亿之间的数。",
        contribution: "每期投入请填 0 到 1 万亿之间的数。",
        years: "年数请填 1 到 60 的整数。",
        return: "年化收益率请填 -99 到 100。",
        inflation: "通胀请填 0 到 20。",
        frequency: "请选一个投入频率。",
        input: "这组输入没法算。",
      },
      zeroNote: "起始和每期都是 0，结果会一直是 0。",
      flatNote: "期末和累计投入一样，没有增值。",
      shareNote: function (contrib, growth) {
        return "投入约占 " + contrib + "，增值约占 " + growth + "。";
      },
      lossNote: function (pct) {
        return "按这个收益率，期末大约是累计投入的 " + pct + "。";
      },
      start: "开始",
      yearOf: function (year) {
        return "第 " + year + " 年";
      },
      colYear: "年份",
      colContrib: "累计投入",
      colValue: "账户价值",
      colGrowth: "增值",
      colReal: "购买力",
      tableCaption: "逐年的累计投入、账户价值和增值",
      chartSummary: function (years, balance, contributed) {
        return "到第 " + years + " 年，账户价值 " + balance + "，累计投入 " + contributed + "。";
      },
      howTiming: "起始金额算在今天，之后每个周期都参与增长。每期定投算在该期结束：已有的钱先增长，再加上这一笔。最后一笔在结束时入账，不再单独滚一个周期。每周按一年 52 期，不按日历逐日对齐。",
      howDecimal: "式子里的收益率是小数。8% 写成 0.08，2% 写成 0.02。",
      formula: "m = 每年期数\nr = (1 + 年化收益率) ^ (1 / m) - 1\nn = 年数 × m\n期末价值 = 起始金额 × (1 + r)^n + 每期投入 × ((1 + r)^n - 1) / r\n\n年化收益率为 0 时：\n期末价值 = 起始金额 + 每期投入 × n\n\n购买力 = 期末价值 / (1 + 通胀率) ^ 年数",
      howInflation: "通胀只把期末价值折成今天的购买力，定投金额不会跟着涨。填 0 就是不做这步。",
      howNow: function (result) {
        if (result.periodRate === 0) {
          return "按现在的输入：一共 " + result.periods + " 期，每年 " + result.periodsPerYear + " 期。年化收益率是 0，期末价值等于累计投入。";
        }
        return "按现在的输入：一共 " + result.periods + " 期，每年 " + result.periodsPerYear + " 期，每期利率约 " + (result.periodRate * 100).toFixed(4) + "%。";
      },
    },
    en: {
      docTitle: "DCA Calculator",
      description: "A long-term DCA illustration. You choose the rate. It is not advice or a forecast.",
      langGroup: "Language",
      title: "DCA Calculator",
      lede: "Enter a starting amount, a regular contribution, how often, and how many years, then an annual return you want to assume. The page compounds that rate and draws the path. The rate is your assumption, not a forecast.",
      skip: "Skip to results",
      inputsTitle: "Assumptions",
      currency: "Currency",
      currencyHint: "A symbol only. No exchange rate and no market prices.",
      cny: "CNY",
      usd: "USD",
      lump: "Starting amount",
      lumpHint: "Optional. Money invested today. Zero is fine.",
      contribution: "Each contribution",
      contributionHint: "Added at the end of every period.",
      frequency: "Frequency",
      weekly: "Weekly",
      monthly: "Monthly",
      quarterly: "Quarterly",
      yearly: "Yearly",
      years: "Years",
      yearsHint: "A whole number from 1 to 60.",
      returnLabel: "Expected annual return",
      returnHint: "Percent. 8 means 8% a year. Negatives are allowed, from -99 to 100.",
      inflation: "Inflation (optional)",
      inflationHint: "Restates the ending value in today's money. Zero skips it. Contributions are not increased. From 0 to 20.",
      reset: "Reset to example",
      results: "Estimate",
      futureLabel: "Future value",
      contributedLabel: "Total contributed",
      growthLabel: "Growth",
      realLabel: "In today's money",
      realHint: "The ending value, discounted by the inflation you entered.",
      disclaimer: "This is a hypothetical illustration, not advice and not a promise of returns. Markets move up and down. A real result will not be a smooth curve.",
      chartTitle: "Path over time",
      chartHint: "The gap between the lines is growth. Move along the chart to read a year. The table below is the same result.",
      legendValue: "Balance",
      legendContrib: "Contributed",
      legendReal: "Today's money",
      how: "How this number is calculated",
      tableTitle: "Year by year",
      footerName: "定投30年",
      footerNote: "Calculated in your browser. What you type is not uploaded.",
      exampleFlag: "These match the worked example in the README: 2,000 each month, 10,000 to start, 30 years, 8% annual, 2% inflation.",
      freqHint: {
        weekly: "52 contributions a year.",
        monthly: "12 contributions a year.",
        quarterly: "4 contributions a year.",
        yearly: "Once a year, at each year-end.",
      },
      errors: {
        empty: "A number is missing.",
        incomplete: "That number is incomplete.",
        lump: "Starting amount should be from 0 to 1 trillion.",
        contribution: "Each contribution should be from 0 to 1 trillion.",
        years: "Years should be a whole number from 1 to 60.",
        return: "Annual return should be from -99 to 100.",
        inflation: "Inflation should be from 0 to 20.",
        frequency: "Choose a frequency.",
        input: "These inputs can't be calculated.",
      },
      zeroNote: "Both amounts are zero, so the result stays zero.",
      flatNote: "The ending value equals what was put in. There is no growth.",
      shareNote: function (contrib, growth) {
        return "About " + contrib + " is money you put in, and " + growth + " is growth.";
      },
      lossNote: function (pct) {
        return "At this rate, the ending value is about " + pct + " of what you put in.";
      },
      start: "Start",
      yearOf: function (year) {
        return "Year " + year;
      },
      colYear: "Year",
      colContrib: "Contributed",
      colValue: "Balance",
      colGrowth: "Growth",
      colReal: "Today's money",
      tableCaption: "Contributions, balance, and growth at each year",
      chartSummary: function (years, balance, contributed) {
        return "After " + years + " years, the balance is " + balance + " and contributions total " + contributed + ".";
      },
      howTiming: "The starting amount goes in today and compounds every period. Each contribution is added at the end of a period, after that period's growth. The last one is counted at the finish and does not earn an extra period. Weekly means 52 periods a year, not a calendar-day schedule.",
      howDecimal: "Rates in the formula are decimals. 8% is 0.08, and 2% is 0.02.",
      formula: "m = periods per year\nr = (1 + annual return) ^ (1 / m) - 1\nn = years × m\nfuture = lump × (1 + r)^n + contribution × ((1 + r)^n - 1) / r\n\nWhen the annual return is 0:\nfuture = lump + contribution × n\n\npurchasing power = future / (1 + inflation) ^ years",
      howInflation: "Inflation only restates the ending value in today's money. The contribution stays flat. Zero skips this step.",
      howNow: function (result) {
        if (result.periodRate === 0) {
          return "With the current inputs: " + result.periods + " periods, " + result.periodsPerYear + " per year. The annual return is 0, so the ending value equals the money put in.";
        }
        return "With the current inputs: " + result.periods + " periods, " + result.periodsPerYear + " per year, period rate about " + (result.periodRate * 100).toFixed(4) + "%.";
      },
    },
  };

  var STORAGE_KEY = "dca-calculator-v1";
  var FIELD_IDS = ["lump", "contribution", "years", "rate", "inflation"];

  var state = Object.assign({}, DcaCalc.EXAMPLE, { lang: "zh" });
  var currentResult = null;
  var chartLayout = null;
  var chartKey = "";
  var formValid = false;

  function t() {
    return STRINGS[state.lang] || STRINGS.zh;
  }

  function money(value, currency) {
    var formatted = DcaCalc.formatAmount(value);
    var symbol = currency === "USD" ? "$" : "¥";
    if (formatted.charAt(0) === "-") return "-" + symbol + formatted.slice(1);
    return symbol + formatted;
  }

  function cleanNumeric(raw) {
    return String(raw).trim().replace(/[,，\s]/g, "");
  }

  function parseNumber(raw, field, optional) {
    var cleaned = cleanNumeric(raw);
    if (cleaned === "") {
      if (optional) return { value: 0 };
      return { error: "empty", field: field };
    }
    if (/e/i.test(cleaned) || cleaned === "-" || cleaned === "+" || cleaned === "." || cleaned === "-.") {
      return { error: "incomplete", field: field };
    }
    var value = Number(cleaned);
    if (!Number.isFinite(value)) return { error: "incomplete", field: field };
    return { value: value };
  }

  function checked(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function readForm() {
    var lump = parseNumber(document.getElementById("lump").value, "lump", true);
    if (lump.error) return lump;
    var contribution = parseNumber(document.getElementById("contribution").value, "contribution", true);
    if (contribution.error) return contribution;
    var years = parseNumber(document.getElementById("years").value, "years", false);
    if (years.error) return years;
    var rate = parseNumber(document.getElementById("rate").value, "rate", false);
    if (rate.error) return rate;
    var inflation = parseNumber(document.getElementById("inflation").value, "inflation", true);
    if (inflation.error) return inflation;
    var frequency = checked("frequency");
    if (!DcaCalc.FREQUENCIES[frequency]) return { error: "frequency", field: "frequency" };
    var currency = checked("currency") === "USD" ? "USD" : "CNY";
    return {
      ok: true,
      value: {
        lumpSum: lump.value,
        contribution: contribution.value,
        frequency: frequency,
        years: years.value,
        annualReturnPercent: rate.value,
        inflationPercent: inflation.value,
        currency: currency,
      },
    };
  }

  function matchesExample(value) {
    var example = DcaCalc.EXAMPLE;
    return (
      value.lumpSum === example.lumpSum &&
      value.contribution === example.contribution &&
      value.frequency === example.frequency &&
      value.years === example.years &&
      value.annualReturnPercent === example.annualReturnPercent &&
      value.inflationPercent === example.inflationPercent &&
      value.currency === example.currency
    );
  }

  function fieldControl(field) {
    if (field === "return") return "rate";
    return field;
  }

  function markField(field) {
    var target = fieldControl(field);
    FIELD_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (id === target) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    });
  }

  function showError(parsed) {
    var el = document.getElementById("form-error");
    var copy = t();
    el.hidden = false;
    el.textContent = copy.errors[parsed.error] || copy.errors.input;
    markField(parsed.field);
    document.getElementById("example-flag").hidden = true;
    if (currentResult) document.getElementById("results").classList.add("stale");
  }

  function clearError() {
    var el = document.getElementById("form-error");
    el.hidden = true;
    el.textContent = "";
    markField("");
    document.getElementById("results").classList.remove("stale");
  }

  function fillForm() {
    document.getElementById("lump").value = String(state.lumpSum);
    document.getElementById("contribution").value = String(state.contribution);
    document.getElementById("years").value = String(state.years);
    document.getElementById("rate").value = String(state.annualReturnPercent);
    document.getElementById("inflation").value = String(state.inflationPercent);
    var frequency = document.querySelector('input[name="frequency"][value="' + state.frequency + '"]');
    if (frequency) frequency.checked = true;
    var currency = document.querySelector('input[name="currency"][value="' + state.currency + '"]');
    if (currency) currency.checked = true;
  }

  function applyI18n() {
    var copy = t();
    document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
    document.title = copy.docTitle;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", copy.description);
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = copy[el.getAttribute("data-i18n")];
      if (typeof value === "string") el.textContent = value;
    });
    document.querySelector(".lang").setAttribute("aria-label", copy.langGroup);
    document.querySelectorAll(".lang button").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-lang") === state.lang ? "true" : "false");
    });
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lumpSum: state.lumpSum,
        contribution: state.contribution,
        frequency: state.frequency,
        years: state.years,
        annualReturnPercent: state.annualReturnPercent,
        inflationPercent: state.inflationPercent,
        currency: state.currency,
        lang: state.lang,
      }));
    } catch (err) {
      /* Storage can be blocked. The calculator still works. */
    }
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      var candidate = {
        lumpSum: data.lumpSum,
        contribution: data.contribution,
        frequency: data.frequency,
        years: data.years,
        annualReturnPercent: data.annualReturnPercent,
        inflationPercent: data.inflationPercent,
      };
      if (!DcaCalc.calculate(candidate).ok) return null;
      return {
        lumpSum: candidate.lumpSum,
        contribution: candidate.contribution,
        frequency: candidate.frequency,
        years: candidate.years,
        annualReturnPercent: candidate.annualReturnPercent,
        inflationPercent: candidate.inflationPercent,
        currency: data.currency === "USD" ? "USD" : "CNY",
        lang: data.lang === "en" ? "en" : "zh",
      };
    } catch (err) {
      return null;
    }
  }

  function percentText(ratio) {
    return (ratio * 100).toFixed(1) + "%";
  }

  function paint(result) {
    var copy = t();
    var currency = state.currency;
    var shown = DcaCalc.displaySummary(result);
    document.getElementById("future-value").textContent = money(shown.future, currency);
    document.getElementById("contributed-value").textContent = money(shown.contributed, currency);
    var growthEl = document.getElementById("growth-value");
    growthEl.textContent = money(shown.growth, currency);
    growthEl.classList.toggle("is-neg", shown.growth < 0);
    document.getElementById("real-value").textContent = money(shown.real, currency);
    var showReal = result.inflation > 0;
    document.getElementById("real-stat").hidden = !showReal;
    document.getElementById("legend-real").hidden = !showReal;

    var mix = document.getElementById("mix");
    var bar = document.getElementById("mix-bar");
    var label = document.getElementById("mix-label");
    bar.replaceChildren();
    if (result.futureValue === 0) {
      mix.hidden = false;
      label.textContent = copy.zeroNote;
    } else if (result.growth < 0) {
      var lossRatio = result.totalContributed === 0 ? 0 : result.futureValue / result.totalContributed;
      var loss = document.createElement("div");
      loss.className = "mix-loss";
      loss.style.width = Math.max(0, Math.min(100, lossRatio * 100)) + "%";
      bar.appendChild(loss);
      label.textContent = copy.lossNote(percentText(lossRatio));
    } else if (result.growth === 0) {
      var flat = document.createElement("div");
      flat.className = "mix-contrib";
      flat.style.width = "100%";
      bar.appendChild(flat);
      label.textContent = copy.flatNote;
    } else {
      var contribPct = (result.totalContributed / result.futureValue) * 100;
      var contribText = contribPct.toFixed(1);
      var growthText = (100 - Number(contribText)).toFixed(1);
      var contrib = document.createElement("div");
      contrib.className = "mix-contrib";
      contrib.style.width = contribPct + "%";
      var growth = document.createElement("div");
      growth.className = "mix-growth";
      growth.style.width = (100 - contribPct) + "%";
      bar.appendChild(contrib);
      bar.appendChild(growth);
      label.textContent = copy.shareNote(contribText + "%", growthText + "%");
    }
    bar.setAttribute("aria-label", label.textContent);

    var flag = document.getElementById("example-flag");
    if (formValid && matchesExample(state)) {
      flag.hidden = false;
      flag.textContent = copy.exampleFlag;
    } else {
      flag.hidden = true;
    }

    renderHow(result);
    renderTable(result, shown);
    var summary = copy.chartSummary(
      result.years,
      money(shown.future, currency),
      money(shown.contributed, currency)
    );
    document.getElementById("chart-summary").textContent = summary;
    document.getElementById("chart").setAttribute("aria-label", summary);
    chartKey = "";
    renderChart();
  }

  function renderHow(result) {
    var copy = t();
    var box = document.getElementById("how-body");
    box.replaceChildren();
    var timing = document.createElement("p");
    timing.textContent = copy.howTiming;
    var decimal = document.createElement("p");
    decimal.textContent = copy.howDecimal;
    var formula = document.createElement("p");
    formula.className = "formula";
    formula.textContent = copy.formula;
    var now = document.createElement("p");
    now.textContent = copy.howNow(result);
    var inflation = document.createElement("p");
    inflation.textContent = copy.howInflation;
    box.append(timing, decimal, formula, now, inflation);
  }

  function yearLabel(year) {
    var copy = t();
    if (Math.abs(year) < 1e-9) return copy.start;
    if (Math.abs(year - Math.round(year)) < 1e-9) return copy.yearOf(Math.round(year));
    var text = year.toFixed(1);
    return state.lang === "zh" ? text + " 年" : "Year " + text;
  }

  function renderTable(result) {
    var copy = t();
    var currency = state.currency;
    var showReal = result.inflation > 0;
    document.getElementById("table-caption").textContent = copy.tableCaption;
    var head = document.querySelector("#table thead");
    var body = document.querySelector("#table tbody");
    var headers = [copy.colYear, copy.colContrib, copy.colValue, copy.colGrowth];
    if (showReal) headers.push(copy.colReal);
    var headRow = document.createElement("tr");
    headers.forEach(function (text) {
      var th = document.createElement("th");
      th.scope = "col";
      th.textContent = text;
      headRow.appendChild(th);
    });
    head.replaceChildren(headRow);
    var rows = document.createDocumentFragment();
    result.points.forEach(function (point) {
      var contributed = DcaCalc.roundMoney(point.contributed);
      var balance = DcaCalc.roundMoney(point.balance);
      var growth = DcaCalc.roundMoney(balance - contributed);
      var tr = document.createElement("tr");
      [yearLabel(point.year), money(contributed, currency), money(balance, currency), money(growth, currency)]
        .concat(showReal ? [money(DcaCalc.roundMoney(point.realBalance), currency)] : [])
        .forEach(function (text) {
          var td = document.createElement("td");
          td.textContent = text;
          tr.appendChild(td);
        });
      rows.appendChild(tr);
    });
    body.replaceChildren(rows);
  }

  function svgEl(name, attrs) {
    var node = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs).forEach(function (key) {
      node.setAttribute(key, attrs[key]);
    });
    return node;
  }

  function roundPx(n) {
    return Math.round(n * 10) / 10;
  }

  function compact(value) {
    var sign = value < 0 ? "-" : "";
    var abs = Math.abs(value);
    if (state.lang === "zh") {
      if (abs >= 1e8) return sign + trimNum(abs / 1e8) + "亿";
      if (abs >= 1e4) return sign + trimNum(abs / 1e4) + "万";
    } else {
      if (abs >= 1e9) return sign + trimNum(abs / 1e9) + "B";
      if (abs >= 1e6) return sign + trimNum(abs / 1e6) + "M";
      if (abs >= 1e3) return sign + trimNum(abs / 1e3) + "k";
    }
    return sign + String(Math.round(abs));
  }

  function trimNum(n) {
    var digits = n >= 100 ? 0 : n >= 10 ? 1 : 2;
    return n.toFixed(digits).replace(/\.0+$/, "").replace(/(\.\d)0$/, "$1");
  }

  function axisScale(values) {
    var min = 0;
    var max = 0;
    values.forEach(function (value) {
      if (value < min) min = value;
      if (value > max) max = value;
    });
    if (max === min) max = min + 1;
    var rough = (max - min) / 4;
    var mag = Math.pow(10, Math.floor(Math.log10(rough)));
    var normalized = rough / mag;
    var step = (normalized <= 1.5 ? 1 : normalized <= 3 ? 2 : normalized <= 7 ? 5 : 10) * mag;
    var yMin = Math.floor(min / step) * step;
    var yMax = Math.ceil(max / step) * step;
    var count = Math.max(1, Math.round((yMax - yMin) / step));
    var ticks = [];
    for (var i = 0; i <= count; i += 1) ticks.push(yMin + step * i);
    return { yMin: yMin, yMax: yMin + step * count, ticks: ticks };
  }

  function yearTicks(years) {
    var step = years <= 8 ? 1 : years <= 20 ? 2 : years <= 40 ? 5 : 10;
    var ticks = [];
    for (var year = 0; year <= years; year += step) ticks.push(year);
    if (ticks[ticks.length - 1] !== years) {
      if (years - ticks[ticks.length - 1] < step * 0.65 && ticks.length > 1) ticks.pop();
      ticks.push(years);
    }
    return ticks;
  }

  function linePath(points, xOf, yOf, key) {
    return points.map(function (point, index) {
      return (index === 0 ? "M" : "L") + roundPx(xOf(point)) + " " + roundPx(yOf(point[key]));
    }).join(" ");
  }

  function areaPath(points, xOf, yOf) {
    var forward = points.map(function (point, index) {
      return (index === 0 ? "M" : "L") + roundPx(xOf(point)) + " " + roundPx(yOf(point.balance));
    });
    var back = points.slice().reverse().map(function (point) {
      return "L" + roundPx(xOf(point)) + " " + roundPx(yOf(point.contributed));
    });
    return forward.concat(back).join(" ") + " Z";
  }

  function renderChart() {
    if (!currentResult) return;
    var svg = document.getElementById("chart");
    var wrap = document.getElementById("chart-wrap");
    var width = Math.round(wrap.clientWidth);
    if (width < 40) return;
    var height = width < 560 ? 252 : 340;
    var result = currentResult;
    var key = [
      width,
      height,
      state.lang,
      state.currency,
      result.futureValue,
      result.totalContributed,
      result.realFutureValue,
      result.periods,
      result.inflation,
    ].join(":");
    if (key === chartKey && svg.childElementCount > 0) return;
    chartKey = key;

    var padL = width < 480 ? 62 : 72;
    var padR = 12;
    var padT = 16;
    var padB = 30;
    var plotW = width - padL - padR;
    var plotH = height - padT - padB;
    var showReal = result.inflation > 0;
    var values = [];
    result.chart.forEach(function (point) {
      values.push(point.balance, point.contributed);
      if (showReal) values.push(point.realBalance);
    });
    var scale = axisScale(values);
    var span = scale.yMax - scale.yMin || 1;
    var xOf = function (point) {
      return padL + (point.year / result.years) * plotW;
    };
    var yOf = function (value) {
      return padT + ((scale.yMax - value) / span) * plotH;
    };
    chartLayout = { width: width, points: result.chart, xOf: xOf, yOf: yOf, showReal: showReal };

    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.style.height = height + "px";
    svg.replaceChildren();

    var grid = svgEl("g", {});
    scale.ticks.forEach(function (tick) {
      var y = yOf(tick);
      grid.appendChild(svgEl("line", {
        x1: padL,
        x2: width - padR,
        y1: y,
        y2: y,
        class: "grid-line",
      }));
      var label = svgEl("text", {
        x: padL - 8,
        y: y + 4,
        "text-anchor": "end",
        class: "axis-label",
      });
      label.textContent = compact(tick);
      grid.appendChild(label);
    });
    yearTicks(result.years).forEach(function (year) {
      var label = svgEl("text", {
        x: padL + (year / result.years) * plotW,
        y: height - 10,
        "text-anchor": "middle",
        class: "axis-label",
      });
      label.textContent = String(year);
      grid.appendChild(label);
    });
    svg.appendChild(grid);

    var series = svgEl("g", {});
    series.appendChild(svgEl("path", {
      d: areaPath(result.chart, xOf, yOf),
      class: result.growth >= 0 ? "gap-gain" : "gap-loss",
    }));
    series.appendChild(svgEl("path", {
      d: linePath(result.chart, xOf, yOf, "contributed"),
      class: "line-contrib",
    }));
    series.appendChild(svgEl("path", {
      d: linePath(result.chart, xOf, yOf, "balance"),
      class: "line-value",
    }));
    if (showReal) {
      series.appendChild(svgEl("path", {
        d: linePath(result.chart, xOf, yOf, "realBalance"),
        class: "line-real",
      }));
    }
    var last = result.chart[result.chart.length - 1];
    series.appendChild(svgEl("circle", {
      cx: roundPx(xOf(last)),
      cy: roundPx(yOf(last.balance)),
      r: 3.5,
      class: "end-dot",
    }));
    svg.appendChild(series);
    svg.appendChild(svgEl("g", { id: "hover" }));
    hideTip();
  }

  function nearestPoint(viewX) {
    var best = 0;
    var bestDist = Infinity;
    chartLayout.points.forEach(function (point, index) {
      var dist = Math.abs(chartLayout.xOf(point) - viewX);
      if (dist < bestDist) {
        best = index;
        bestDist = dist;
      }
    });
    return chartLayout.points[best];
  }

  function hideTip() {
    document.getElementById("tip").hidden = true;
    var hover = document.getElementById("hover");
    if (hover) hover.replaceChildren();
  }

  function onPointer(event) {
    if (!chartLayout || !currentResult) return;
    var svg = document.getElementById("chart");
    var rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    var viewX = ((event.clientX - rect.left) / rect.width) * chartLayout.width;
    var point = nearestPoint(viewX);
    var hover = document.getElementById("hover");
    if (!hover) return;
    hover.replaceChildren();
    var x = chartLayout.xOf(point);
    hover.appendChild(svgEl("line", {
      x1: x,
      x2: x,
      y1: 12,
      y2: rect.height ? (svg.viewBox.baseVal.height - 28) : 200,
      class: "hover-line",
    }));
    hover.appendChild(svgEl("circle", {
      cx: roundPx(x),
      cy: roundPx(chartLayout.yOf(point.balance)),
      r: 4,
      class: "hover-dot value",
    }));
    hover.appendChild(svgEl("circle", {
      cx: roundPx(x),
      cy: roundPx(chartLayout.yOf(point.contributed)),
      r: 3.5,
      class: "hover-dot contrib",
    }));
    if (chartLayout.showReal) {
      hover.appendChild(svgEl("circle", {
        cx: roundPx(x),
        cy: roundPx(chartLayout.yOf(point.realBalance)),
        r: 3.5,
        class: "hover-dot real",
      }));
    }

    var copy = t();
    var currency = state.currency;
    var tip = document.getElementById("tip");
    tip.replaceChildren();
    var title = document.createElement("p");
    title.className = "tip-year";
    title.textContent = yearLabel(point.year);
    tip.appendChild(title);
    [
      [copy.legendValue, point.balance],
      [copy.legendContrib, point.contributed],
      [copy.growthLabel, point.balance - point.contributed],
    ].concat(chartLayout.showReal ? [[copy.legendReal, point.realBalance]] : []).forEach(function (row) {
      var line = document.createElement("p");
      var name = document.createElement("span");
      name.textContent = row[0];
      var amount = document.createElement("span");
      amount.textContent = money(row[1], currency);
      line.append(name, amount);
      tip.appendChild(line);
    });
    tip.hidden = false;
    var wrap = document.getElementById("chart-wrap").getBoundingClientRect();
    var left = event.clientX - wrap.left + 14;
    var top = event.clientY - wrap.top - 28;
    if (left + tip.offsetWidth > wrap.width - 8) left = event.clientX - wrap.left - tip.offsetWidth - 14;
    if (left < 8) left = 8;
    if (top < 8) top = 8;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  function render() {
    var frequency = checked("frequency");
    document.getElementById("frequency-hint").textContent = t().freqHint[frequency] || "";
    state.currency = checked("currency") === "USD" ? "USD" : "CNY";
    var parsed = readForm();
    if (!parsed.ok) {
      formValid = false;
      showError(parsed);
      if (currentResult) {
        paint(currentResult);
        document.getElementById("results").classList.add("stale");
      }
      return;
    }
    var result = DcaCalc.calculate(parsed.value);
    if (!result.ok) {
      formValid = false;
      showError({ error: result.error, field: result.error === "return" ? "rate" : result.error });
      if (currentResult) {
        paint(currentResult);
        document.getElementById("results").classList.add("stale");
      }
      return;
    }
    formValid = true;
    clearError();
    state.lumpSum = parsed.value.lumpSum;
    state.contribution = parsed.value.contribution;
    state.frequency = parsed.value.frequency;
    state.years = parsed.value.years;
    state.annualReturnPercent = parsed.value.annualReturnPercent;
    state.inflationPercent = parsed.value.inflationPercent;
    state.currency = parsed.value.currency;
    currentResult = result;
    paint(result);
    save();
  }

  function init() {
    var saved = load();
    if (saved) state = saved;
    fillForm();
    applyI18n();
    var form = document.getElementById("calc-form");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    form.addEventListener("input", render);
    document.getElementById("reset").addEventListener("click", function () {
      var lang = state.lang;
      state = Object.assign({}, DcaCalc.EXAMPLE, { lang: lang });
      fillForm();
      render();
    });
    document.querySelectorAll(".lang button").forEach(function (button) {
      button.addEventListener("click", function () {
        state.lang = button.getAttribute("data-lang") === "en" ? "en" : "zh";
        applyI18n();
        render();
        save();
      });
    });
    var svg = document.getElementById("chart");
    svg.addEventListener("pointermove", onPointer);
    svg.addEventListener("pointerdown", onPointer);
    svg.addEventListener("pointerleave", hideTip);
    if (typeof ResizeObserver === "function") {
      var observer = new ResizeObserver(function () {
        renderChart();
      });
      observer.observe(document.getElementById("chart-wrap"));
    } else {
      window.addEventListener("resize", renderChart);
    }
    render();
  }

  init();
})();
