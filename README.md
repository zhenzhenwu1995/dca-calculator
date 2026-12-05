# 定投计算器

一个放在浏览器里的长期定投估算页。你填起始金额、每期投入、频率、年数，以及你自己假设的年化收益率。页面算出累计投入、期末价值和增值，并画出这条路径。

收益率是你假设的。算出来的是固定复利下的数量级，不是对市场的预测，也不是投资建议。

打开页面就能用。没有构建步骤，没有后端，不拉取行情，不上传你填的数字。

## 不做什么

- 不预测未来收益，也不读取真实净值或汇率。
- 币种只改显示符号（人民币 / 美元），不换算。
- 不给买卖建议。页面上的免责声明就是这个意思。

## 在本地打开

不需要安装依赖。

```bash
git clone https://github.com/zhenzhenwu1995/dca-calculator.git
cd dca-calculator
```

用浏览器直接打开 `index.html` 即可。

如果某个浏览器拦住了本地脚本，可以在仓库目录里临时起一个静态服务：

```bash
python3 -m http.server 8000
```

然后打开 http://localhost:8000 。

## 怎么用

- 起始金额可以是 0。这是今天先放进去的一笔。
- 每期投入是之后每个周期结束时加进去的金额。
- 频率有每周、每月、每季度、每年。每周按一年 52 期，不按日历逐日对齐。
- 年数是 1 到 60 的整数，可以按 30 年以上来看。
- 预期年化收益率按百分数填。`8` 表示 8%，可以填负数，范围是 -99 到 100。
- 通胀可选。`0` 表示不调整。填了之后，只把期末价值折成今天的购买力，每期投入的数字不会逐年加大。范围是 0 到 20。
- 改任何一个输入，结果和曲线会马上更新。
- 「恢复示例」会填回下面这组数字。你改过的输入只记在自己的浏览器里。

## 计算方式

约定是普通年金，期末投入：

- 起始金额算在今天，之后每个周期都参与增长。
- 每期定投算在该期结束：已有的钱先按这一期的收益率增长，再加上这一笔。
- 最后一笔在结束时入账，不再单独滚一个周期。所以只投一年、每年一次、没有起始金额时，期末价值就等于这一笔，增值为 0。
- 你填的是年化收益率。把它换成每期利率之后，连续一整年的复利刚好等于这个年化收益率。

式子里的收益率都是小数：8% 写成 `0.08`，2% 写成 `0.02`。

```text
m = 每年期数
r = (1 + 年化收益率) ^ (1 / m) - 1
n = 年数 × m
期末价值 = 起始金额 × (1 + r)^n + 每期投入 × ((1 + r)^n - 1) / r
```

年化收益率为 0 时，不用上面的分式：

```text
期末价值 = 起始金额 + 每期投入 × n
```

另外三个数：

```text
累计投入 = 起始金额 + 每期投入 × n
增值 = 期末价值 - 累计投入
购买力 = 期末价值 / (1 + 通胀率) ^ 年数
```

在精确算术里，`(1 + r)^n` 和 `(1 + 年化收益率)^年数` 是同一个增长倍数。页面用前者计算。中间步骤请保留完整精度，最后再四舍五入到分。用约到很少位数的中间结果手乘，分位上可能差 1 分。

每周、每月、每季度、每年对应的 `m` 是 52、12、4、1。

## 一组对得上的数字

下面这组和页面第一次打开时的默认值一致，测试里也用同一组。如果你的浏览器记住了上次填的数，点「恢复示例」就能回到这里。

| 项目 | 取值 |
| --- | --- |
| 币种 | 人民币（只影响符号） |
| 起始金额 | 10,000 |
| 每期投入 | 2,000 |
| 频率 | 每月（m = 12） |
| 年数 | 30 |
| 期数 n | 360 |
| 预期年化收益率 | 8%（小数 0.08） |
| 每期利率 r | (1.08) ^ (1 / 12) − 1 ≈ 0.6434% |
| 通胀 | 2%（小数 0.02） |

用完整精度算完，再四舍五入到分。页面显示：

| 结果 | 金额 |
| --- | --- |
| 累计投入 | 730,000.00 |
| 预计期末价值 | 2,917,727.74 |
| 增值 | 2,187,727.74 |
| 按今天的购买力 | 1,610,792.55 |

核对：

- 累计投入 = 10,000 + 2,000 × 360 = 730,000.00
- 30 年、8% 的增长倍数约为 10.06265689
- 增值 = 2,917,727.74 − 730,000.00 = 2,187,727.74
- (1.02)^30 ≈ 1.81136158，购买力 = 期末价值 / (1.02)^30，四舍五入为 1,610,792.55

再做一个可以心算的检查：收益率和通胀都填 0，年数 1，起始金额 0，每月投入 100。累计投入和期末价值都是 1,200.00，增值是 0.00。

## 运行测试

测试覆盖上面的例子、期末投入的时点、零收益、负收益、每周频率和输入边界。需要 Node.js 18 或更新版本，使用内置测试运行器，不用安装第三方包。

```bash
npm test
```

## 放到 GitHub Pages

这个仓库没有构建步骤。站点入口就是根目录的 `index.html`。

1. 打开仓库的 Settings → Pages。
2. Build and deployment 里，Source 选 **Deploy from a branch**。
3. Branch 选 `main`，文件夹选 `/ (root)`，保存。
4. 等一分钟左右，页面会出现在：

https://zhenzhenwu1995.github.io/dca-calculator/

仓库里放了空的 `.nojekyll`，避免 GitHub Pages 的 Jekyll 处理把文件漏掉。如果这里还不能替你打开 Pages，按上面四步在网页上保存一次即可。

## 文件

- `index.html`：页面
- `styles.css`：样式
- `app.js`：输入、双语和图表
- `calc.js`：计算。测试和页面用的是同一份
- `test/calc.test.js`：计算测试
- `LICENSE`：MIT

## 许可

[MIT](LICENSE)

## English

A static long-term DCA calculator. You enter a starting amount, a regular contribution, a frequency (weekly, monthly, quarterly, or yearly), a horizon of 1 to 60 years, and an annual return you assume. The page shows total contributions, future value, growth, and the path over time.

The rate is your assumption. Results are a hypothetical illustration at a constant compound rate, not a forecast and not advice. Currency (CNY or USD) is a label only. Nothing is uploaded, and no market prices are fetched.

Open `index.html` in a browser. No install and no build. To run the math tests (Node.js 18+):

```bash
npm test
```

Formula, with rates as decimals (8% is `0.08`):

```text
m = periods per year (52, 12, 4, or 1)
r = (1 + annual return) ^ (1 / m) - 1
n = years × m
future value = lump × (1 + r)^n + contribution × ((1 + r)^n - 1) / r
```

When the annual return is 0, future value is `lump + contribution × n`. Contributions are added at the end of each period. The lump sum compounds for the whole horizon. Optional inflation restates the ending value in today's purchasing power and does not increase the contribution.

Worked example, also the page default (use “Reset to example” if the browser restored an older input):

- Start 10,000, then 2,000 at each month-end, for 30 years
- Annual return 8%, inflation 2%
- Contributed **730,000.00**
- Future value **2,917,727.74**
- Growth **2,187,727.74**
- Purchasing power today **1,610,792.55**

GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/ (root)`. The site will be at https://zhenzhenwu1995.github.io/dca-calculator/ .
