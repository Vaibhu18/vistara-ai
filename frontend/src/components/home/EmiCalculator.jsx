import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IoCalculatorOutline } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/components/reusables";

function calculateEmi(principal, annualRate, tenureYears) {
  const r = annualRate / 12 / 100;
  const n = tenureYears * 12;
  if (r === 0) return principal / n;
  return Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
}

export default function EmiCalculator() {
  const [propertyPrice, setPropertyPrice] = useState(5000000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [tenureYears, setTenureYears] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);

  const loanAmount = useMemo(() => Math.round(propertyPrice * (1 - downPaymentPercent / 100)), [propertyPrice, downPaymentPercent]);
  const downPaymentAmount = useMemo(() => Math.round(propertyPrice * (downPaymentPercent / 100)), [propertyPrice, downPaymentPercent]);
  const monthlyEmi = useMemo(() => calculateEmi(loanAmount, interestRate, tenureYears), [loanAmount, interestRate, tenureYears]);
  const totalPayment = monthlyEmi * tenureYears * 12;
  const totalInterest = Math.max(0, totalPayment - loanAmount);

  return (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <IoCalculatorOutline className="size-3.5" /> Home Loan Planning
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Instant Home Loan &amp; EMI Estimator
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Estimate your monthly instalment across our approved partner banks (SBI, HDFC, ICICI, Axis).
            </p>
          </div>
  
          <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-muted-foreground">Property Price</span>
                  <span className="text-foreground text-sm">{formatInr(propertyPrice)}</span>
                </div>
                <input
                  type="range"
                  min="2000000"
                  max="20000000"
                  step="250000"
                  value={propertyPrice}
                  onChange={(e) => setPropertyPrice(Number(e.target.value))}
                  className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>₹20 Lakh</span>
                  <span>₹1 Crore</span>
                  <span>₹2 Crore</span>
                </div>
              </div>
  
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-muted-foreground">Down Payment ({downPaymentPercent}%)</span>
                  <span className="text-foreground text-sm">{formatInr(downPaymentAmount)}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="40"
                  step="5"
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>10% (Min)</span>
                  <span>20% (Standard)</span>
                  <span>40%</span>
                </div>
              </div>
  
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-muted-foreground">Loan Tenure</span>
                    <span className="text-foreground text-sm">{tenureYears} Years</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="5"
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
                  />
                </div>
  
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-muted-foreground">Interest Rate (p.a.)</span>
                    <span className="text-foreground text-sm">{interestRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="7.5"
                    max="11.0"
                    step="0.25"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
  
            <div className="rounded-2xl border border-accent/30 bg-card p-6 shadow-md lg:col-span-5 space-y-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Estimated Monthly EMI
                </span>
                <p className="mt-1 text-3xl font-black tracking-tight text-accent">
                  ₹{monthlyEmi.toLocaleString("en-IN")}<span className="text-xs font-medium text-muted-foreground"> /month</span>
                </p>
              </div>
  
              <div className="space-y-2.5 border-t border-border pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Principal Loan Amount</span>
                  <span className="font-bold text-foreground">{formatInr(loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Interest Payable</span>
                  <span className="font-bold text-foreground">{formatInr(totalInterest)}</span>
                </div>
                <div className="flex justify-between border-t border-border/60 pt-2 font-bold text-sm">
                  <span>Total Amount Payable</span>
                  <span className="text-foreground">{formatInr(totalPayment)}</span>
                </div>
              </div>
  
              <div className="rounded-xl border border-border bg-secondary/60 p-3 space-y-1.5 text-xs">
                <p className="font-semibold text-foreground text-[11px]">Approved Banking Partners:</p>
                <div className="flex flex-wrap gap-1.5">
                  {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Bank of Maharashtra"].map((b) => (
                    <span key={b} className="rounded bg-card px-2 py-0.5 text-[10px] font-medium border border-border">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
  
              <Button asChild className="w-full h-11 rounded-xl text-xs font-bold gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <Link to="/properties">Browse homes with loan support</Link>
              </Button>
            </div>
          </div>
        </section>
  
    );
}
