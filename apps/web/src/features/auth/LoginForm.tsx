import { useEffect, useState, type SubmitEvent } from "react";
import { BrowserRouter, Routes, Route, useSearchParams } from "react-router";
import { authService } from "../../features/auth/auth.service.js";
import "./LoginForm.css";

export function LoginForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submitHandler = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      const identifier = String(formData.get("username") || "");
      const password = String(formData.get("password") || "");
      const rememberMe = formData.get("remember_me") === "on";

      await authService.login({ identifier, password, rememberMe });

      alert("Login successful");

      const goto = new URLSearchParams(window.location.search).get("goto");
      if (goto && goto.startsWith("/") && !goto.startsWith("//")) {
        window.location.href = goto;
      } else {
        window.location.href = "/";
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Login Failure");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginTop: "40px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <form className="login-form" onSubmit={submitHandler}>
        <legend
          style={{
            fontSize: "20px",
            fontWeight: "bold",
            marginBottom: "5px",
            padding: "0",
          }}
        >
          Login
        </legend>

        {errorMsg && (
          <div
            style={{
              color: "red",
            }}
          >
            {errorMsg}
          </div>
        )}

        <label htmlFor="username">Account</label>
        <input
          id="username"
          className="mb10px text-input"
          type="text"
          name="username"
          autoComplete="username"
          placeholder="Username or Email"
          required
        ></input>
        {/* <label htmlFor="email">Email</label>
        <input
          id="email"
          className="mb10px text-input"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="email"
          required
        ></input> */}
        <label htmlFor="password">Password</label>
        <input
          id="password"
          className="mb10px text-input"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Password"
          required
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <input id="remember_me" type="checkbox" name="remember_me" />
          <label
            htmlFor="remember_me"
            style={{
              userSelect: "none",
            }}
          >
            Remember me
          </label>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "8px",
            // height: "30px",
          }}
        >
          <a className="a-button" href="register">
            Register
          </a>
          <button type="submit" className="a-button">
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </div>
      </form>
    </div>
  );
}
