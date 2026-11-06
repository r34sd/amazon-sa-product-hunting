"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { DEMO_WORKSPACE } from "@/lib/demo";
import { EnterAppVeil, useEnterApp } from "@/components/layout/enter-app";

const STEPS = ["Account", "Workspace", "First product"] as const;
const MIN_PASSWORD = 12;

const inputClass =
  "h-[42px] rounded-[10px] border bg-canvas px-3 text-sm text-ink placeholder:text-faint aria-[invalid=true]:border-danger";
const primaryBtn =
  "h-[42px] rounded-[10px] bg-lime px-[22px] font-semibold text-on-lime transition-[filter] hover:brightness-110";
const secondaryBtn =
  "inline-flex h-[42px] items-center rounded-[10px] border border-line px-[18px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink";

/**
 * v2 three-step onboarding. FRONT-END PROTOTYPE ONLY: nothing is sent or saved.
 * Account creation and workspace setup arrive with Auth.js and the database.
 */
export function OnboardingFlow() {
  // Finishing plays the same "enter the app" transition as sign-in (owner request).
  const { entering, enter, veil } = useEnterApp();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspace, setWorkspace] = useState<string>(DEMO_WORKSPACE.name);
  const [product, setProduct] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (step === 0) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address.";
      if (password.length < MIN_PASSWORD) next.password = `Use at least ${MIN_PASSWORD} characters.`;
    }
    if (step === 1 && !workspace.trim()) next.workspace = "Give your workspace a name.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (entering || !validate()) return;
    if (step < STEPS.length - 1) setStep(step + 1);
    else enter(); // blur → dark → the app fades in (or straight there with reduced motion)
  };

  const back = () => {
    setErrors({});
    setStep(step - 1);
  };

  const fieldError = (key: string) =>
    errors[key] ? (
      <span id={`${key}-error`} className="text-xs text-danger">
        {errors[key]}
      </span>
    ) : null;

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="flex w-full max-w-[520px] flex-col gap-7">
        <p role="note" className="rounded-[10px] border border-amber-line bg-amber/7 px-3.5 py-2.5 text-[13px] text-[#d9c79f]">
          Demo prototype: nothing you enter here is saved. Account creation arrives once sign-in is connected.
        </p>

        <ol aria-label="Setup progress" className="flex items-center">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className="flex flex-1 items-center gap-2.5 last:flex-none">
              <span
                className={cn(
                  "grid size-7 flex-none place-items-center rounded-full text-xs font-semibold transition-colors duration-[250ms]",
                  i <= step ? "bg-lime text-on-lime" : "bg-line-soft text-dim",
                )}
              >
                <span className="sr-only">Step </span>
                {i + 1}
              </span>
              <span className="text-[13px] whitespace-nowrap text-ink-2 max-sm:sr-only">{label}</span>
              {i < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn("mx-2.5 h-0.5 flex-1 rounded-sm", i < step ? "bg-lime" : "bg-line")}
                />
              ) : null}
            </li>
          ))}
        </ol>

        <form
          key={step}
          noValidate
          onSubmit={onSubmit}
          aria-labelledby="ob-title"
          className="flex flex-col gap-[18px] rounded-[18px] border border-line bg-panel p-6 anim-in sm:p-8"
        >
          {step === 0 ? (
            <>
              <h1 id="ob-title" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-[-0.02em] outline-none">
                Create your account
              </h1>
              <p className="leading-normal text-dim">Your research stays private to your workspace.</p>
              <label className="flex flex-col gap-1.5 text-xs text-dim">
                Email
                <input
                  type="email"
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.sa"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={cn(inputClass, "border-line")}
                />
                {fieldError("email")}
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-dim">
                Password
                <input
                  type="password"
                  autoComplete="off"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={`At least ${MIN_PASSWORD} characters`}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={cn(inputClass, "border-line")}
                />
                {fieldError("password")}
              </label>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <h1 id="ob-title" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-[-0.02em] outline-none">
                Name your workspace
              </h1>
              <p className="leading-normal text-dim">
                A workspace keeps products, collections and quotes separate from other teams.
              </p>
              <label className="flex flex-col gap-1.5 text-xs text-dim">
                Workspace name
                <input
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  aria-invalid={!!errors.workspace}
                  aria-describedby={errors.workspace ? "workspace-error" : undefined}
                  className={cn(inputClass, "border-line")}
                />
                {fieldError("workspace")}
              </label>
              <fieldset className="grid grid-cols-2 gap-3">
                <legend className="sr-only">Marketplace</legend>
                <label className="flex cursor-pointer flex-col gap-1 rounded-xl border border-lime p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime">
                  <input type="radio" name="marketplace" value="amazon.sa" defaultChecked className="sr-only" />
                  <span className="font-medium">amazon.sa</span>
                  <span className="text-xs text-dim">Marketplace · SAR</span>
                </label>
                <label className="flex cursor-not-allowed flex-col gap-1 rounded-xl border border-line p-3.5 text-faint">
                  <input type="radio" name="marketplace" value="other" disabled className="sr-only" />
                  <span className="font-medium">More marketplaces</span>
                  <span className="text-xs">Later</span>
                </label>
              </fieldset>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <h1 id="ob-title" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-[-0.02em] outline-none">
                Save your first product
              </h1>
              <p className="leading-normal text-dim">
                Paste an amazon.sa URL or ASIN. You can skip this and start from the dashboard.
              </p>
              <label className="flex flex-col gap-1.5 text-xs text-dim">
                Amazon.sa URL or ASIN (optional)
                <input
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  placeholder="amazon.sa/dp/…"
                  aria-describedby="product-note"
                  className={cn(inputClass, "border-line font-mono")}
                />
              </label>
              <p id="product-note" className="text-xs leading-normal text-faint">
                {product.trim()
                  ? "Saving products arrives with product research. This demo won’t keep it."
                  : "Products save even without a marketplace connection once product research is built."}
              </p>
            </>
          ) : null}

          <div className="flex justify-between gap-3 pt-1.5">
            {step === 0 ? (
              <Link href="/sign-in" className={secondaryBtn}>
                Back to sign in
              </Link>
            ) : (
              <button type="button" onClick={back} disabled={entering} className={cn(secondaryBtn, "disabled:opacity-50")}>
                Back
              </button>
            )}
            <button type="submit" aria-busy={entering} className={cn(primaryBtn, "inline-flex items-center gap-2.5")}>
              {entering ? (
                <span aria-hidden="true" className="size-3.5 rounded-full border-2 border-on-lime/25 border-t-on-lime anim-spin-fast" />
              ) : null}
              {entering
                ? "Opening workspace…"
                : step < STEPS.length - 1
                  ? "Continue"
                  : product.trim()
                    ? "Open demo workspace"
                    : "Skip for now"}
            </button>
          </div>
        </form>
      </div>
      {veil ? <EnterAppVeil /> : null}
    </div>
  );
}
