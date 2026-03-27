import { useState, useCallback } from "react";
import Head from "next/head";

// ── helpers ──────────────────────────────────────────────────────────────────

const SPECIAL = "!@#$%^&*()_+-=[]{}|;':\",./<>?";

interface Rules {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
  special: boolean;
}

function checkRules(pwd: string): Rules {
  return {
    length: pwd.length >= 8,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    number: /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd),
  };
}

// ── scoring & levels ──────────────────────────────────────────────────────────

/**
 * Score 0–100 based on rule passes + length bonus.
 * Each of the 5 rules contributes up to 15 pts (75 total).
 * Length beyond 8 chars adds up to 25 bonus pts.
 */
function calcScore(pwd: string, rules: Rules): number {
  if (!pwd) return 0;
  const rulePts = Object.values(rules).filter(Boolean).length * 15; // 0–75
  const lengthBonus = Math.min(25, Math.max(0, (pwd.length - 8) * 2));  // 0–25
  return Math.min(100, rulePts + lengthBonus);
}

type Level = 1 | 2 | 3 | 4 | 5;

interface LevelInfo {
  level: Level;
  name: string;
  message: string;
  barColor: string;       // Tailwind bg class
  textColor: string;      // Tailwind text class
  badgeColor: string;     // Tailwind bg+text badge classes
}

const LEVELS: Record<Level, Omit<LevelInfo, "level">> = {
  1: {
    name: "Very Weak",
    message: "Easily hackable",
    barColor: "bg-red-600",
    textColor: "text-red-500",
    badgeColor: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  },
  2: {
    name: "Weak",
    message: "Easily hackable",
    barColor: "bg-red-400",
    textColor: "text-red-400",
    badgeColor: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-300",
  },
  3: {
    name: "Medium",
    message: "Decent but can improve",
    barColor: "bg-yellow-400",
    textColor: "text-yellow-500",
    badgeColor: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  },
  4: {
    name: "Strong",
    message: "Secure password",
    barColor: "bg-green-500",
    textColor: "text-green-500",
    badgeColor: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  },
  5: {
    name: "Elite",
    message: "Very hard to crack",
    barColor: "bg-purple-500",
    textColor: "text-purple-500",
    badgeColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  },
};

function scoreToLevel(score: number): Level {
  if (score < 15) return 1;
  if (score < 35) return 2;
  if (score < 55) return 3;
  if (score < 80) return 4;
  return 5;
}

function getLevelInfo(score: number): LevelInfo {
  const level = scoreToLevel(score);
  return { level, ...LEVELS[level] };
}

// kept for crack-time display
function getCrackTime(level: Level): string {
  if (level <= 2) return "seconds";
  if (level === 3) return "hours";
  if (level === 4) return "years";
  return "centuries";
}

// ── generator ─────────────────────────────────────────────────────────────────

function generatePassword(length: number, useSymbols: boolean): string {
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";
  const symbols = SPECIAL;
  const pool = lower + upper + digits + (useSymbols ? symbols : "");
  let pwd = "";
  pwd += lower[Math.floor(Math.random() * lower.length)];
  pwd += upper[Math.floor(Math.random() * upper.length)];
  pwd += digits[Math.floor(Math.random() * digits.length)];
  if (useSymbols) pwd += symbols[Math.floor(Math.random() * symbols.length)];
  while (pwd.length < length) {
    pwd += pool[Math.floor(Math.random() * pool.length)];
  }
  return pwd
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}

// ── component ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [useSymbols, setUseSymbols] = useState(true);
  const [copied, setCopied] = useState(false);

  const rules = checkRules(password);
  const score = calcScore(password, rules);
  const levelInfo = getLevelInfo(score);
  const crackTime = password ? getCrackTime(levelInfo.level) : null;

  const generate = useCallback(() => {
    setPassword(generatePassword(length, useSymbols));
    setCopied(false);
  }, [length, useSymbols]);

  const copy = useCallback(() => {
    if (!password) return;
    navigator.clipboard.writeText(password).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [password]);

  const ruleItems: { key: keyof Rules; label: string }[] = [
    { key: "length", label: "At least 8 characters" },
    { key: "upper", label: "Uppercase letter" },
    { key: "lower", label: "Lowercase letter" },
    { key: "number", label: "Number" },
    { key: "special", label: "Special character" },
  ];

  return (
    <>
      <Head>
        <title>Password Generator</title>
        <meta name="description" content="Generate and check password strength" />
      </Head>
      <main className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 space-y-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
            Password Generator
          </h1>

          {/* Password display */}
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={password}
              placeholder="Click Generate or type below…"
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-4 py-2 text-sm font-mono text-gray-900 dark:text-white focus:outline-none"
            />
            <button
              onClick={copy}
              disabled={!password}
              className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 transition-colors text-sm"
              aria-label="Copy password"
            >
              {copied ? "✓" : "Copy"}
            </button>
          </div>

          {/* Manual input */}
          <input
            type="text"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setCopied(false); }}
            placeholder="…or type your own password to check"
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-4 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Level badge + message */}
          {password && (
            <div className="flex items-center justify-between">
              <span className={`text-sm font-semibold px-3 py-1 rounded-full ${levelInfo.badgeColor}`}>
                Level {levelInfo.level} — {levelInfo.name}
              </span>
              <span className={`text-xs ${levelInfo.textColor}`}>
                {levelInfo.message}
              </span>
            </div>
          )}

          {/* Progress bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Strength</span>
              {crackTime && <span>cracked in {crackTime}</span>}
            </div>
            <div className="h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${password ? levelInfo.barColor : "bg-gray-200 dark:bg-gray-700"}`}
                style={{ width: password ? `${score}%` : "0%" }}
                role="progressbar"
                aria-valuenow={score}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            {password && (
              <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
                <span>0</span>
                <span className={`font-medium ${levelInfo.textColor}`}>{score}/100</span>
                <span>100</span>
              </div>
            )}
          </div>

          {/* Level steps */}
          {password && (
            <div className="flex justify-between gap-1">
              {([1, 2, 3, 4, 5] as Level[]).map((l) => (
                <div key={l} className="flex-1 text-center">
                  <div
                    className={`h-1.5 rounded-full mb-1 transition-all duration-300 ${
                      levelInfo.level >= l ? levelInfo.barColor : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  />
                  <span className={`text-[10px] ${levelInfo.level >= l ? levelInfo.textColor : "text-gray-400 dark:text-gray-600"}`}>
                    {LEVELS[l].name.split(" ")[0]}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Rules checklist */}
          <ul className="space-y-1">
            {ruleItems.map(({ key, label }) => (
              <li
                key={key}
                className={`flex items-center gap-2 text-sm ${
                  rules[key]
                    ? "text-green-600 dark:text-green-400"
                    : "text-gray-400 dark:text-gray-500"
                }`}
              >
                <span>{rules[key] ? "✓" : "○"}</span>
                {label}
              </li>
            ))}
          </ul>

          {/* Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300">
              <label htmlFor="length">Length: {length}</label>
              <input
                id="length"
                type="range"
                min={8}
                max={64}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-40 accent-blue-500"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={useSymbols}
                onChange={(e) => setUseSymbols(e.target.checked)}
                className="accent-blue-500"
              />
              Include symbols
            </label>
          </div>

          {/* Generate button */}
          <button
            onClick={generate}
            className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 transition-colors"
          >
            Generate
          </button>
        </div>
      </main>
    </>
  );
}
