import { useState, useCallback } from "react";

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

type Strength = "empty" | "weak" | "medium" | "strong";

function getStrength(rules: Rules, pwd: string): Strength {
  if (!pwd) return "empty";
  const passed = Object.values(rules).filter(Boolean).length;
  if (passed <= 2) return "weak";
  if (passed <= 4) return "medium";
  return "strong";
}

function getCrackTime(strength: Strength): string {
  if (strength === "weak") return "seconds";
  if (strength === "medium") return "hours";
  if (strength === "strong") return "years";
  return "—";
}

function generatePassword(length: number, useSymbols: boolean): string {
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";
  const symbols = SPECIAL;
  const pool = lower + upper + digits + (useSymbols ? symbols : "");
  let pwd = "";
  // guarantee at least one of each required type
  pwd += lower[Math.floor(Math.random() * lower.length)];
  pwd += upper[Math.floor(Math.random() * upper.length)];
  pwd += digits[Math.floor(Math.random() * digits.length)];
  if (useSymbols) pwd += symbols[Math.floor(Math.random(te-next-app&utm_medium=default-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={16}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs/pages/getting-started?utm_source=create-next-app&utm_medium=default-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
