import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Home, ArrowRight } from "lucide-react";

/*
  Restyled to match the Properties page's design language:
  white cards on a light gray page, shadow-md + rounded-lg, blue-500/600 as the
  single accent for actions and selections, gray-700/500/400 text scale, no
  custom fonts — just the default Tailwind sans stack.
*/

const FIXED_RATES = [
  { term: "6 mo", rate: 4.49 },
  { term: "12 mo", rate: 4.59 },
  { term: "18 mo", rate: 4.85 },
  { term: "24 mo", rate: 5.09 },
  { term: "36 mo", rate: 5.39 },
  { term: "48 mo", rate: 5.55 },
  { term: "60 mo", rate: 5.69 },
];
const FLOATING_RATE = 5.79;

function calculateRepayment(principal, annualRatePct, years, interestOnly = false) {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (interestOnly || r === 0) return r > 0 ? principal * r : 0;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

function totalInterest(principal, monthlyPayment, years) {
  return Math.max(0, monthlyPayment * years * 12 - principal);
}

function currency(n) {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

const STORAGE_KEYS = {
  propertyPrice: "mortgageCalc.propertyPrice",
  loanAmount: "mortgageCalc.loanAmount",
};

function loadStoredNumber(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw !== null ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    // localStorage can throw in private-browsing/blocked-storage contexts — fall back silently
    return fallback;
  }
}

function saveStoredNumber(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // ignore write failures (e.g. storage disabled or full)
  }
}

function FieldLabel({ children }) {
  return <label className="mb-2 text-sm font-semibold text-gray-700 block">{children}</label>;
}

function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="inline-flex bg-gray-100 rounded-lg p-1 gap-1">
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              active ? "bg-blue-500 text-white shadow" : "text-gray-500 hover:bg-gray-200"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function CompositionBar({ segments, height = 10 }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  return (
    <div
      className="flex w-full rounded-full overflow-hidden bg-gray-100"
      style={{ height }}
    >
      {segments.map((seg, i) => (
        <div
          key={i}
          className={`${seg.className} transition-all duration-300`}
          style={{ width: `${(seg.value / total) * 100}%` }}
        />
      ))}
    </div>
  );
}

export default function MortgageCalculator() {
  const navigate = useNavigate();
  const [propertyPrice, setPropertyPrice] = useState(() =>
    loadStoredNumber(STORAGE_KEYS.propertyPrice, 800000)
  );
  const [loanAmount, setLoanAmount] = useState(() =>
    loadStoredNumber(STORAGE_KEYS.loanAmount, 500000)
  );
  const [loanTerm, setLoanTerm] = useState(30);
  const [repayType, setRepayType] = useState("Principal & Interest");
  const [rateType, setRateType] = useState("Fixed term");
  const [selectedFixed, setSelectedFixed] = useState(0);
  const [customRate, setCustomRate] = useState(5.0);
  const [freq, setFreq] = useState("Monthly");

  const clampedLoan = Math.min(loanAmount, propertyPrice);
  const interestOnly = repayType === "Interest Only";

  useEffect(() => {
    saveStoredNumber(STORAGE_KEYS.propertyPrice, propertyPrice);
  }, [propertyPrice]);

  useEffect(() => {
    saveStoredNumber(STORAGE_KEYS.loanAmount, loanAmount);
  }, [loanAmount]);

  const { activeRate, rateLabel } = useMemo(() => {
    if (rateType === "Fixed term") {
      const opt = FIXED_RATES[selectedFixed];
      return { activeRate: opt.rate, rateLabel: `${opt.term} fixed rate of ${opt.rate}% p.a.` };
    }
    if (rateType === "Floating rate") {
      return { activeRate: FLOATING_RATE, rateLabel: `Floating rate of ${FLOATING_RATE}% p.a.` };
    }
    return { activeRate: customRate, rateLabel: `Custom rate of ${customRate}% p.a.` };
  }, [rateType, selectedFixed, customRate]);

  const monthly = calculateRepayment(clampedLoan, activeRate, loanTerm, interestOnly);
  const fortnightly = (monthly * 12) / 26;
  const weekly = (monthly * 12) / 52;
  const totInterest = totalInterest(clampedLoan, monthly, loanTerm);
  const deposit = propertyPrice - clampedLoan;
  const lvr = propertyPrice > 0 ? Math.round((clampedLoan / propertyPrice) * 100) : 0;

  const freqMap = { Monthly: monthly, Fortnightly: fortnightly, Weekly: weekly };
  const displayAmount = freqMap[freq];

  const pAndIMonthly = calculateRepayment(clampedLoan, activeRate, loanTerm, false);
  const floatingMonthly = calculateRepayment(clampedLoan, FLOATING_RATE, loanTerm, false);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-700 p-6">
      {/* <div className="max-w-5xl mx-auto"> */}
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Home size={22} className="text-blue-500" strokeWidth={2} />
          <h1 className="text-2xl font-bold text-gray-800">House Mortgage Calculator</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* LEFT — inputs */}
          <div className="md:col-span-3 bg-white shadow-md rounded-lg p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-blue-500 mb-5">
              Your loan
            </h2>

            <div className="mb-5">
              <FieldLabel>Estimated property price</FieldLabel>
              <div className="flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                <span className="text-gray-400 mr-1">$</span>
                <input
                  type="number"
                  value={propertyPrice}
                  min={50000}
                  max={5000000}
                  step={5000}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setPropertyPrice(v);
                    if (loanAmount > v) setLoanAmount(v);
                  }}
                  className="w-full outline-none font-semibold text-gray-800"
                />
              </div>
            </div>

            <div className="mb-2">
              <FieldLabel>Loan amount</FieldLabel>
              <div className="flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                <span className="text-gray-400 mr-1">$</span>
                <input
                  type="number"
                  value={clampedLoan}
                  min={10000}
                  max={propertyPrice}
                  step={5000}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="w-full outline-none font-semibold text-gray-800"
                />
              </div>
            </div>
            <div className="flex gap-4 text-xs text-gray-400 mb-2">
              <span>LVR: {lvr}%</span>
              <span>Deposit: {currency(deposit)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={propertyPrice}
              step={5000}
              value={clampedLoan}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full accent-blue-500 mb-5"
            />

            <div className="mb-5">
              <FieldLabel>Loan term</FieldLabel>
              <select
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 font-semibold text-gray-800 focus:ring-2 focus:ring-blue-400 focus:outline-none"
              >
                {Array.from({ length: 30 }, (_, i) => i + 1).map((y) => (
                  <option key={y} value={y}>
                    {y} year{y > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-5">
              <FieldLabel>Repayment type</FieldLabel>
              <SegmentedControl
                options={["Principal & Interest", "Interest Only"]}
                value={repayType}
                onChange={setRepayType}
              />
            </div>

            <div>
              <FieldLabel>Choose a rate</FieldLabel>
              <SegmentedControl
                options={["Fixed term", "Floating rate", "Enter a rate"]}
                value={rateType}
                onChange={setRateType}
              />

              {rateType === "Fixed term" && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  {FIXED_RATES.map((opt, i) => {
                    const selected = selectedFixed === i;
                    return (
                      <button
                        key={opt.term}
                        onClick={() => setSelectedFixed(i)}
                        className={`text-center rounded-lg p-3 border transition ${
                          selected
                            ? "border-blue-500 bg-blue-50 shadow-sm"
                            : "border-gray-200 bg-white hover:border-gray-300"
                        }`}
                      >
                        <div className="text-xs font-semibold text-gray-700">{opt.term}</div>
                        <div className="text-[11px] text-gray-400 mb-1">fixed term</div>
                        <div className={`text-lg font-bold ${selected ? "text-blue-500" : "text-gray-800"}`}>
                          {opt.rate}%
                        </div>
                        <div className="text-[11px] text-gray-400">per annum</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {rateType === "Floating rate" && (
                <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-gray-700">
                  Current floating rate: <strong>{FLOATING_RATE}% p.a.</strong>
                </div>
              )}

              {rateType === "Enter a rate" && (
                <div className="mt-4">
                  <FieldLabel>Your rate (% p.a.)</FieldLabel>
                  <input
                    type="number"
                    value={customRate}
                    min={0.1}
                    max={20}
                    step={0.1}
                    onChange={(e) => setCustomRate(Number(e.target.value))}
                    className="w-full border rounded-lg px-3 py-2 font-semibold text-gray-800 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* RIGHT — results */}
          <div className="md:col-span-2">
            <div className="bg-white shadow-md rounded-lg p-6 md:sticky md:top-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-blue-500 mb-4">
                Your ongoing repayments
              </h2>

              <SegmentedControl
                options={["Monthly", "Fortnightly", "Weekly"]}
                value={freq}
                onChange={setFreq}
              />

              <div className="mt-4 mb-1 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-gray-800">{currency(displayAmount)}</span>
                <span className="text-blue-500 font-medium">{freq.toLowerCase()}</span>
              </div>
              <div className="text-xs text-gray-400 mb-4">on {rateLabel}</div>

              <div className="text-sm leading-relaxed text-gray-500 bg-gray-50 rounded-lg px-4 py-3 border-l-4 border-blue-500 mb-5">
                {interestOnly ? (
                  <>
                    After the interest-only term, your repayment switches to principal &
                    interest. At the current rate of{" "}
                    <strong className="text-gray-700">{activeRate}% p.a.</strong>, that repayment
                    would be <strong className="text-gray-700">{currency(pAndIMonthly)} monthly</strong>.
                  </>
                ) : (
                  <>
                    After your fixed term, our variable rate of{" "}
                    <strong className="text-gray-700">{FLOATING_RATE}% p.a.</strong> would apply
                    (subject to change). Your repayment would be{" "}
                    <strong className="text-gray-700">{currency(floatingMonthly)} monthly</strong>.
                  </>
                )}
              </div>

              {/* Where your money goes */}
              <div className="mb-5">
                <div className="text-xs text-gray-400 mb-2">Where your money goes</div>
                <CompositionBar
                  segments={[
                    { value: clampedLoan, className: "bg-blue-500" },
                    { value: totInterest, className: "bg-amber-400" },
                  ]}
                />
                <div className="flex justify-between mt-2 text-xs">
                  <span className="text-blue-500">● Principal {currency(clampedLoan)}</span>
                  <span className="text-amber-500">● Interest {currency(totInterest)}</span>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-gray-700 mb-1">Your loan</h3>
              {[
                ["Loan amount", currency(clampedLoan)],
                ["Deposit amount", currency(deposit)],
                ["Interest rate", `${activeRate}% p.a.`],
                ["Loan term", `${loanTerm} years`],
                ["Total interest*", currency(totInterest)],
              ].map(([label, value], i, arr) => (
                <div
                  key={label}
                  className={`flex justify-between text-sm py-2 text-gray-500 ${
                    i < arr.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-semibold text-gray-800">{value}</span>
                </div>
              ))}

              <button
                onClick={() =>
                  navigate("/properties", { state: { maxPrice: propertyPrice } })
                }
                className="mt-5 w-full flex items-center justify-center gap-2 bg-blue-500 text-white rounded-lg py-3 font-medium hover:bg-blue-600 transition shadow hover:shadow-lg"
              >
                See how many houses fit your budget
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-gray-400 mt-4">
          *Total interest is an estimate based on your current rate applying for the full loan
          term, and does not account for future rate changes.
        </div>
      </div>
    </div>
  );
}
