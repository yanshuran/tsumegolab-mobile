import { useState, useEffect } from "react";

export function leaveAccount(expired = false) {
  delete localStorage.accountPending;
  localStorage.arenaKey = localStorage.previousGuest || crypto.randomUUID();
  localStorage.studyScope = localStorage.previousScope || crypto.randomUUID();
  delete localStorage.previousGuest;
  delete localStorage.previousScope;
  if (expired) sessionStorage.relogin = "1";
  location.reload();
}

export function Account({
  token,
  email,
  t,
  lang,
  blocked,
}: {
  token: string;
  email: string;
  t: (key: string) => string;
  lang: number;
  blocked: boolean;
}) {
  const [address, A] = useState(""),
    [code, C] = useState(""),
    [sent, S] = useState(false),
    [wait, W] = useState(0),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [test, T] = useState("");
  useEffect(() => {
    if (wait) {
      const id = setTimeout(() => W(wait - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [wait]);
  async function call(op: string) {
    if (busy || blocked || token !== localStorage.arenaKey) return;
    E("");
    B(true);
    try {
      const res = await fetch(
        (import.meta.env.VITE_API_URL || "") + "/api/auth/" + op,
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: address,
            lang,
            code: op === "verify" ? code : undefined,
          }),
          signal: AbortSignal.timeout(15000),
        },
      );
      const data = (await res.json()) as {
        error?: string;
        testCode?: string;
        session?: string;
        linked?: boolean;
        scope?: string;
      };
      if (localStorage.arenaKey !== token) return;
      if (!res.ok) {
        E(data.error || "error");
        return;
      }
      if (op === "logout") {
        leaveAccount();
        return;
      }
      if (op === "send") {
        S(true);
        W(60);
        T(data.testCode || "");
        C("");
        return;
      }
      if (!data.session) throw Error();
      const bookKey = "book-" + data.scope;
      if (data.linked)
        localStorage.setItem(bookKey, localStorage.studyScope || "legacy");
      if (!data.linked) {
        localStorage.previousGuest = token;
        localStorage.previousScope = localStorage.studyScope || "legacy";
        localStorage.studyScope = localStorage.getItem(bookKey) || data.scope;
      }
      localStorage.arenaKey = data.session;
      delete sessionStorage.relogin;
      location.reload();
    } catch {
      E("error");
    } finally {
      B(false);
    }
  }
  const disabled = blocked || busy;
  return (
    <section className="panel account">
      {email ? (
        <>
          <b>{t("bound")}</b>
          <p>{email}</p>
          <button
            className="outline"
            disabled={disabled}
            onClick={() => call("logout")}
          >
            {t("logout")}
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (sent || !wait) call(sent ? "verify" : "send");
          }}
        >
          <h2>{t("emailLogin")}</h2>
          <small>{t("accountHint")}</small>
          <input
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder={t("emailAddr")}
            aria-label={t("emailAddr")}
            value={address}
            disabled={busy}
            onChange={(e) => {
              A(e.target.value);
              S(false);
              C("");
              T("");
              E("");
            }}
          />
          {sent && (
            <>
              <small>{test ? "LOCAL TEST · " + test : t("sentCode")}</small>
              <input
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder={t("codeHint")}
                aria-label={t("codeHint")}
                value={code}
                onChange={(e) => C(e.target.value.replace(/\D/g, ""))}
              />
              <button
                type="submit"
                className="primary"
                disabled={disabled || code.length !== 6}
              >
                {t("verifyEmail")}
              </button>
            </>
          )}
          <button
            type={sent ? "button" : "submit"}
            className={sent ? "outline wide" : "primary"}
            disabled={disabled || !!wait || !address}
            onClick={sent ? () => call("send") : undefined}
          >
            {t("sendCode")}
            {wait ? " · " + wait + "s" : ""}
          </button>
        </form>
      )}
      {error && (
        <p className="red" role="alert">
          {t(error)}
        </p>
      )}
    </section>
  );
}
