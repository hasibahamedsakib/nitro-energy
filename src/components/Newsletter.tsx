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
      <label htmlFor={`${id}-email`} className="text-xs uppercase tracking-[0.3em] text-white/50">
        Get drops & early access
      </label>
      <div className="group mt-3 flex items-center border-b border-white/25 transition-colors focus-within:border-accent">
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status.kind === "error") setStatus({ kind: "idle" });
          }}
          aria-invalid={status.kind === "error"}
          className="min-w-0 flex-1 bg-transparent py-4 text-lg outline-none placeholder:text-white/25 md:text-xl"
        />
        <button
          type="submit"
          disabled={status.kind === "loading"}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-black transition-transform hover:scale-110 disabled:opacity-50"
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
        className={`mt-3 min-h-5 text-sm ${status.kind === "error" ? "text-red-400" : "text-accent"}`}
      >
        {status.kind === "error" || status.kind === "success" ? status.msg : ""}
      </p>
    </form>
  );
}
