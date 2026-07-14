import React, { useEffect, useState, useCallback } from "react";
import { track, getVariant } from "./tracking";
import "./App.css";

const VARIANT = getVariant();

// The two variants differ only in copy/theme here (button label, accent
// color, headline) since nife.io currently clones the SAME image for both
// variant-a and variant-b — see the NOTE in
// service/deployment_strategy.go's createVariantDeployment. Real "different
// code" A/B tests need a second image wired through the deploy config,
// which is a platform-level follow-up, not something a demo app can do on
// its own. This still legitimately demonstrates the tracking pipeline: two
// independently-running pods, each reporting its own real views/conversions.
const COPY = {
  a: { headline: "Generate a secure password", buttonLabel: "Generate Password", accent: "#3b82f6" },
  b: { headline: "Create a strong password instantly", buttonLabel: "Get My Password", accent: "#a855f7" },
};

function generatePassword(length, useUpper, useNumbers, useSymbols) {
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  let pool = lower;
  if (useUpper) pool += upper;
  if (useNumbers) pool += numbers;
  if (useSymbols) pool += symbols;

  let result = "";
  for (let i = 0; i < length; i++) {
    result += pool[Math.floor(Math.random() * pool.length)];
  }
  return result;
}

export default function App() {
  const copy = COPY[VARIANT] || COPY.a;

  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  // AUTOMATIC VIEW TRACKING: fires once, on load, no user action required.
  // This is the "entry point being triggered" the tracking pipeline needs —
  // every real visit to this app counts as one view for whichever variant
  // this pod is running as.
  useEffect(() => {
    track("view");
  }, []);

  // CONVERSION TRACKING: this demo treats "generated a password" as the
  // success metric, since that's this toy app's entire purpose. In a real
  // app, replace this with wherever YOUR success event actually happens —
  // after a successful signup call, after a checkout completes, after a
  // form submit succeeds, etc. That's the one integration decision every
  // A/B test needs a human to make; nife.io can't infer it for you.
  const handleGenerate = useCallback(() => {
    const pwd = generatePassword(length, useUpper, useNumbers, useSymbols);
    setPassword(pwd);
    setCopied(false);
    track("conversion");
  }, [length, useUpper, useNumbers, useSymbols]);

  const handleCopy = useCallback(() => {
    if (!password) return;
    navigator.clipboard?.writeText(password).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [password]);

  return (
    <div className="app" style={{ "--accent": copy.accent }}>
      <div className="variant-badge">Variant {VARIANT.toUpperCase()}</div>
      <div className="card">
        <h1>{copy.headline}</h1>

        <div className="password-display" onClick={handleCopy} title="Click to copy">
          {password || "Your password will appear here"}
          {copied && <span className="copied-toast">Copied!</span>}
        </div>

        <label className="slider-row">
          Length: {length}
          <input
            type="range"
            min="6"
            max="32"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />
        </label>

        <label className="checkbox-row">
          <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} />
          Include uppercase letters
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} />
          Include numbers
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} />
          Include symbols
        </label>

        <button className="generate-btn" onClick={handleGenerate}>
          {copy.buttonLabel}
        </button>

        <p className="hint">
          Every page load sends a real "view" event; clicking "{copy.buttonLabel}" sends a real
          "conversion" event — both go to nife.io's A/B testing tracker for this variant.
        </p>
      </div>
    </div>
  );
}
