(function () {
  "use strict";

  var errors = {
    empty: "还缺一个数。",
    incomplete: "这个数还没填完。",
    lump: "起始金额请填 0 或正数。",
    contribution: "每期投入请填 0 或正数。",
    years: "年数请填 1 到 60 的整数。",
    return: "年化收益率请填 -99 到 100。",
    frequency: "请选择频率。",
    input: "这组输入没法算。"
  };

  function money(value) {
    var text = DcaCalc.formatAmount(value);
    return text.charAt(0) === "-" ? "-¥" + text.slice(1) : "¥" + text;
  }

  function numberFrom(raw, optional) {
    var cleaned = String(raw).trim().replace(/[,，\s]/g, "");
    if (cleaned === "") return optional ? { value: 0 } : { error: "empty" };
    if (/e/i.test(cleaned)) return { error: "incomplete" };
    var value = Number(cleaned);
    if (!Number.isFinite(value)) return { error: "incomplete" };
    return { value: value };
  }

  function render() {
    var lump = numberFrom(document.getElementById("lump").value, true);
    var contribution = numberFrom(document.getElementById("contribution").value, true);
    var years = numberFrom(document.getElementById("years").value, false);
    var rate = numberFrom(document.getElementById("rate").value, false);
    var error = document.getElementById("error");
    var parsed = lump.error || contribution.error || years.error || rate.error;
    if (parsed) {
      error.hidden = false;
      error.textContent = errors[parsed];
      return;
    }
    var result = DcaCalc.calculate({
      lumpSum: lump.value,
      contribution: contribution.value,
      frequency: document.getElementById("frequency").value,
      years: years.value,
      annualReturnPercent: rate.value,
      inflationPercent: 0
    });
    if (!result.ok) {
      error.hidden = false;
      error.textContent = errors[result.error] || errors.input;
      return;
    }
    error.hidden = true;
    var shown = DcaCalc.displaySummary(result);
    document.getElementById("contributed").textContent = money(shown.contributed);
    document.getElementById("future").textContent = money(shown.future);
    document.getElementById("growth").textContent = money(shown.growth);
    var rows = document.createDocumentFragment();
    result.points.forEach(function (point) {
      var tr = document.createElement("tr");
      [point.year === 0 ? "开始" : "第 " + point.year + " 年", money(point.contributed), money(point.balance)]
        .forEach(function (text) {
          var td = document.createElement("td");
          td.textContent = text;
          tr.appendChild(td);
        });
      rows.appendChild(tr);
    });
    document.getElementById("rows").replaceChildren(rows);
  }

  document.getElementById("form").addEventListener("input", render);
  render();
})();
