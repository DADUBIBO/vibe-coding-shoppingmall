import { useState } from "react";

import BrandMotifs from "./BrandMotifs.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const initialForm = {
  email: "",
  password: "",
  rememberLogin: false,
};

const loginErrorMessages = {
  "Email and password are required": "이메일과 비밀번호를 입력해주세요.",
  "Invalid email or password": "이메일 또는 비밀번호가 올바르지 않습니다.",
};

const getLoginErrorMessage = (message) =>
  loginErrorMessages[message] || message || "로그인에 실패했습니다.";

const loginUser = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getLoginErrorMessage(data.message));
  }

  if (!data.token || !data.user) {
    throw new Error("로그인 응답을 확인할 수 없습니다.");
  }

  return data;
};

function LoginPage({ onBack, onLoginSuccess }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (event) => {
    const { checked, name, type, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!form.email.trim() || !form.password) {
      setMessage("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await loginUser({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const tokenStorage = form.rememberLogin ? localStorage : sessionStorage;
      const unusedStorage = form.rememberLogin ? sessionStorage : localStorage;
      unusedStorage.removeItem("authToken");
      unusedStorage.removeItem("authUser");
      tokenStorage.setItem("authToken", data.token);
      tokenStorage.setItem("authUser", JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="wind-login-shell">
      <section className="wind-login-stage" aria-label="로그인">
        <BrandMotifs />

        <form className="scroll-login-panel" onSubmit={submitLogin}>
          <div className="scroll-content">
            <div className="brand-lockup auth-brand-lockup">
              <div className="brand-seal" aria-hidden="true">
                紫
              </div>
              <div>
                <strong>자운본</strong>
                <span>紫雲本</span>
              </div>
            </div>

            <div className="login-heading">
              <h1>자운본 로그인</h1>
              <p>귀한 약재의 본질을 담다</p>
            </div>

            <div className="login-line">
              <label htmlFor="login-email">E-MAIL</label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                autoComplete="email"
                required
              />
            </div>

            <div className="login-line">
              <label htmlFor="login-password">PASSWORD</label>
              <input
                id="login-password"
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="login-options">
              <label className="remember-login" htmlFor="remember-login">
                <input
                  id="remember-login"
                  name="rememberLogin"
                  type="checkbox"
                  checked={form.rememberLogin}
                  onChange={updateField}
                />
                로그인 상태유지
              </label>
              <button className="find-account-button" type="button">
                아이디/비밀번호 찾기
              </button>
            </div>

            {message && <p className="login-message">{message}</p>}

            <div className="wind-login-actions">
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "WAIT" : "OK"}
              </button>
              <button type="button" onClick={onBack}>
                CANCEL
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;
