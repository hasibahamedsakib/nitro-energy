"use client";

import { useId, useState, type FormEvent } from "react";
import { validateEmail } from "@/lib/validation";
import { ArrowIcon } from "./ui/icons";

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error"; msg: string } | { kind: "success"; msg: string };

export function Newsletter() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateEmail(email);
    if (!check.ok) return setStatus({ kind: "error", msg: check.error });

    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: check.email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus({ kind: "success", msg: data.message });
      setEmail("");
    } catch (err) {
      setStatus({ kind: "error", msg: err instanceof Error ? err.message : "Something went wrong." });
    }
  };

  const errorId = `${id}-msg`;
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-lg" aria-describedby={errorId}>
      <label htmlFor={`${id}-email`} className="block pl-6 text-xs uppercase tracking-[0.3em] text-white/50">
        Get drops & early access
      </label>
      <div
        className={`group mt-3 flex items-center gap-2 rounded-full border bg-white/[0.04] p-1.5 pl-6 transition-[border-color,box-shadow,background-color] duration-300 focus-within:bg-white/[0.07] ${
          status.kind === "error"
            ? "border-red-400/60 shadow-[0_0_0_4px_rgba(248,113,113,0.12)]"
            : "border-white/12 hover:border-white/25 focus-within:border-accent/70 focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_14%,transparent),0_0_28px_color-mix(in_srgb,var(--accent)_18%,transparent)]"
        }`}
      >
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status.kind === "error") setStatus({ kind: "idle" });
          }}
          aria-invalid={status.kind === "error"}
          className="min-w-0 flex-1 bg-transparent py-3 text-base text-white caret-accent outline-none placeholder:text-white/30 focus-visible:outline-none md:text-lg"
        />
        <button
          type="submit"
          disabled={status.kind === "loading"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-black transition-transform hover:scale-105 focus-visible:outline-offset-2 disabled:opacity-50 md:h-12 md:w-12"
          aria-label="Subscribe"
        >
          {status.kind === "loading" ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
          ) : (
            <ArrowIcon className="h-5 w-5" />
          )}
        </button>
      </div>
      <p
        id={errorId}
        role={status.kind === "error" ? "alert" : "status"}
        className={`mt-3 min-h-5 pl-6 text-sm ${status.kind === "error" ? "text-red-400" : "text-accent"}`}
      >
        {status.kind === "error" || status.kind === "success" ? status.msg : ""}
      </p>
    </form>
  );
}
