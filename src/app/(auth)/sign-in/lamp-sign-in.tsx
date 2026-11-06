"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { IDLE_TIMEOUT_MS, describeDuration } from "@/lib/idle-policy";
import { PageReveal, markReveal } from "@/components/layout/page-reveal";
import { clearSignOutReason, readSignOutReason, subscribeSignOutReason } from "@/components/layout/session-signals";

/** Arrival: pause before the lamp appears, then how long it takes to lower into view. */
const LAMP_DELAY_MS = 1000;
const LAMP_IN_MS = 900;

/**
 * Sign-in sequence (owner request): the lamp's light fades out, the screen eases to
 * dark, then the app opens and fades in from dark (PageReveal "arrive").
 */
const LIGHT_OFF_AT_MS = 150; // brief beat so "Opening demo…" registers
const LIGHT_FADE_MS = 600; // beam, bulb, room glow and card dim together
const VEIL_MS = 1100; // everything blurs (starting with the light fade), then eases to dark
const OPEN_APP_AT_MS = LIGHT_OFF_AT_MS + VEIL_MS + 50; // navigate once the screen is dark

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * v2 "pull the cord" sign-in. FRONT-END PROTOTYPE ONLY: no credentials are
 * checked, sent or stored. Real sign-in arrives with Auth.js (needs approval).
 */
export function LampSignIn() {
  const router = useRouter();
  const [lampOn, setLampOn] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [veil, setVeil] = useState(false); // sign-in blur + darken over the whole scene
  const [lightOut, setLightOut] = useState(false); // signing in: the light is fading out
  const lit = lampOn && !lightOut; // drives every "light on" visual
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Why the last sign-out happened (inactivity / another tab), shown under the hint.
  const signOutReason = useSyncExternalStore(subscribeSignOutReason, readSignOutReason, () => null);

  // Next keeps visited pages mounted but hidden (React <Activity>) and shows the same
  // instance again on return. Reset the transition when the page is hidden so that,
  // after signing out, the screen starts dark with the cord ready. useLayoutEffect
  // (not useEffect) makes the cleanup run synchronously BEFORE hiding, so the stale
  // "lamp on" frame is never painted on return (no double blink). See Next's
  // "preserving-ui-state" guide.
  useLayoutEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.length = 0;
      setLampOn(false);
      setPulling(false);
      setSigningIn(false);
      setVeil(false);
      setLightOut(false);
    };
  }, []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  // Load the dashboard in the background while the user is here, so it opens the
  // moment the screen goes dark instead of leaving them waiting on black.
  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  const pullCord = () => {
    if (pulling || signingIn) return; // no toggling the light mid-sign-in
    setPulling(true);
    later(() => {
      setPulling(false);
      setLampOn((on) => !on);
    }, 220);
  };

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    clearSignOutReason();
    if (prefersReducedMotion()) {
      router.push("/dashboard");
      return;
    }
    setSigningIn(true);
    later(() => {
      setLightOut(true); // the light fades out…
      setVeil(true); // …while everything blurs, then eases to dark
    }, LIGHT_OFF_AT_MS);
    later(() => {
      markReveal("arrive"); // the app fades in from dark on arrival
      router.push("/dashboard");
    }, OPEN_APP_AT_MS);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center overflow-hidden bg-canvas">
      {/* room glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: lit ? 1 : 0,
          background: "radial-gradient(ellipse 60% 70% at 50% 18%, #1c2410 0, #111410 35%, #0b0b0c 70%)",
        }}
      />

      {/* lamp: after a short pause on arrival, it lowers into view (owner request).
          Hidden and not clickable during the pause; reduced motion shows it at once. */}
      <div
        className="relative z-[2] h-[260px] w-full flex-none"
        style={{ animation: `phLampIn ${LAMP_IN_MS}ms cubic-bezier(.2,.8,.2,1) ${LAMP_DELAY_MS}ms both` }}
      >
        <div aria-hidden="true" className="absolute top-0 left-1/2 -ml-px h-[120px] w-0.5 bg-line-strong" />
        <div aria-hidden="true" className="absolute top-[116px] left-1/2 -ml-[11px] h-2.5 w-[22px] rounded-[3px] bg-[#2b2d2f]" />
        <div
          aria-hidden="true"
          className="absolute top-[124px] left-1/2 -ml-[100px] h-[84px] w-[200px] transition-[background] duration-500"
          style={{
            clipPath: "polygon(28% 0, 72% 0, 100% 100%, 0 100%)",
            background: lit ? "linear-gradient(#3a3d3f, #2b2d2f)" : "linear-gradient(#232526, #1a1b1c)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute top-[198px] left-1/2 -ml-[75px] h-5 w-[150px] rounded-[50%] transition-[background,box-shadow] duration-500"
          style={{
            background: lit ? "#f4ffd6" : "#232526",
            boxShadow: lit ? "0 0 36px 14px rgba(183,228,75,.55), 0 0 120px 40px rgba(183,228,75,.18)" : "none",
          }}
        />
        {lampOn ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[206px] left-1/2 h-[720px] w-[min(980px,140vw)] -translate-x-1/2 "
            style={{
              // Fades in when switched on; fades out when signing in (the light goes off).
              animation: lit ? "lampOn 450ms ease-out both" : `lampOff ${LIGHT_FADE_MS}ms ease-in both`,
              clipPath: "polygon(43% 0, 57% 0, 100% 100%, 0 100%)",
              background: "linear-gradient(to bottom, rgba(214,245,140,.34), rgba(183,228,75,.08) 55%, rgba(183,228,75,0) 85%)",
            }}
          />
        ) : null}
        <button
          type="button"
          onClick={pullCord}
          aria-label={lampOn ? "Pull cord to turn the light off" : "Pull cord to turn the light on"}
          aria-pressed={lampOn}
          className="absolute top-[168px] left-[calc(50%+70px)] -ml-[22px] flex w-11 origin-top cursor-grab flex-col items-center p-0 transition-[height] duration-200 [animation:cordSway_3.2s_ease-in-out_infinite] [transition-timing-function:cubic-bezier(.3,1.6,.5,1)]"
          style={{ height: pulling ? 124 : 86 }}
        >
          <span aria-hidden="true" className="w-[1.5px] flex-1 bg-[#7c8083]" />
          <span
            aria-hidden="true"
            className="h-5 w-3.5 flex-none rounded-[7px_7px_9px_9px] transition-[background,box-shadow] duration-300"
            style={{
              background: lit ? "#b7e44b" : "#5d6062",
              boxShadow: lit ? "0 0 12px rgba(183,228,75,.6)" : "none",
            }}
          />
        </button>
      </div>

      <p
        aria-live="polite"
        className={cn(
          "relative z-[2] mt-2 h-[18px] font-mono text-xs tracking-[0.04em] transition-colors duration-[400ms]",
          lampOn ? "text-faint" : "text-ink-2",
        )}
        style={{
          // Fades in after the lamp arrives; fades out with the light when signing in.
          // (An animation, not `opacity`, because the entrance animation's fill would win.)
          animation: signingIn
            ? "lampOff 300ms ease both"
            : `phFadeIn 400ms ease ${LAMP_DELAY_MS + LAMP_IN_MS - 200}ms both`,
        }}
      >
        {lampOn ? "Light’s on" : "Pull the cord to sign in"}
      </p>

      {signOutReason === "idle" || signOutReason === "other-tab" ? (
        <p role="status" className="relative z-[2] mt-3 rounded-full border border-line bg-panel/80 px-3.5 py-1.5 text-xs text-ink-2">
          {signOutReason === "idle"
            ? `You were signed out after ${describeDuration(IDLE_TIMEOUT_MS)} of inactivity.`
            : "You were signed out in another tab."}
        </p>
      ) : null}

      {/* sign-in card: hidden from interaction until the light is on */}
      <div
        inert={!lit}
        className="relative z-[2] box-border w-full max-w-[380px] px-6 pt-7 pb-12 transition-[opacity,transform,filter] delay-150 duration-700 [transition-timing-function:cubic-bezier(.2,.8,.2,1)]"
        style={{
          opacity: lit ? 1 : 0.04,
          transform: lit ? "none" : "translateY(24px) scale(.97)",
          filter: lit ? "none" : "blur(6px)",
        }}
      >
        <form
          onSubmit={signIn}
          aria-labelledby="signin-title"
          className={cn(
            "flex flex-col gap-4 rounded-[18px] border bg-panel/92 p-7 transition-[border-color,box-shadow] duration-[600ms]",
            lit ? "border-lime-line shadow-[0_-20px_80px_rgba(183,228,75,.10),0_30px_60px_rgba(0,0,0,.5)]" : "border-line",
          )}
        >
          <div className="flex flex-col gap-1.5">
            <h1 id="signin-title" className="text-[22px] font-semibold tracking-[-0.01em]">
              Welcome back
            </h1>
            <p className="leading-normal text-dim">Sign in to your private research workspace.</p>
          </div>
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Email
            <input
              type="email"
              autoComplete="off"
              placeholder="you@company.sa"
              className="h-[42px] rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink placeholder:text-faint"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Password
            <input
              type="password"
              autoComplete="off"
              className="h-[42px] rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink"
            />
          </label>
          <button
            type="submit"
            aria-busy={signingIn}
            className="flex h-11 items-center justify-center gap-2.5 rounded-[10px] bg-lime text-sm font-semibold text-on-lime transition-[filter] duration-150 hover:brightness-110"
          >
            {signingIn ? (
              <span
                aria-hidden="true"
                className="size-3.5 rounded-full border-2 border-on-lime/25 border-t-on-lime anim-spin-fast"
              />
            ) : null}
            {signingIn ? "Opening demo…" : "Sign in (demo)"}
          </button>
          <div className="flex justify-between text-[13px]">
            <button
              type="button"
              disabled
              title="Password reset arrives once real sign-in is connected"
              className="cursor-not-allowed text-faint"
            >
              Forgot password?
            </button>
            <Link href="/onboarding">Create account</Link>
          </div>
        </form>
        <p className="mt-4 text-center text-xs leading-normal text-faint">
          Demo prototype: sign-in isn’t connected yet. Nothing you type is sent or stored.
        </p>
      </div>

      {veil ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[80]"
          style={{ animation: `phSignInVeil ${VEIL_MS}ms cubic-bezier(.4,0,.2,1) both` }}
        />
      ) : null}

      {/* fade-in after signing out of the app */}
      <PageReveal kind="signout" />
    </div>
  );
}
