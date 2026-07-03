import { useState } from "react";

import BrandMotifs from "./BrandMotifs.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
  user_type: "customer",
  address: "",
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const buildUserPayload = (form) => ({
  email: form.email.trim().toLowerCase(),
  name: form.name.trim(),
  password: form.password,
  user_type: form.user_type,
  address: form.address.trim(),
});

const createUser = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "회원가입에 실패했습니다.");
  }

  return data;
};

function SignupPage({ onBack }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [isEmailDuplicate, setIsEmailDuplicate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordLengthError =
    form.password.length > 0 &&
    (form.password.length < 4 || form.password.length > 12);
  const passwordConfirmError =
    form.passwordConfirm.length > 0 && form.password !== form.passwordConfirm;
  const emailFormatError = form.email.length > 0 && !isValidEmail(form.email);

  const updateField = (event) => {
    const { name, value } = event.target;

    if (name === "email") {
      setIsEmailDuplicate(false);
    }

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setMessage("");
    setIsEmailDuplicate(false);
  };

  const goBack = () => {
    resetForm();
    onBack();
  };

  const checkDuplicateEmail = async () => {
    if (!form.email) {
      alert("아이디를 입력해주세요.");
      return;
    }

    if (emailFormatError) {
      alert("아이디를 이메일 형식으로 수정해주세요.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      const users = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error("아이디 중복확인에 실패했습니다.");
      }

      const normalizedEmail = form.email.trim().toLowerCase();
      const isDuplicate = users.some(
        (user) => user.email === normalizedEmail,
      );

      setIsEmailDuplicate(isDuplicate);
      alert(
        isDuplicate
          ? "이미 사용 중인 아이디입니다."
          : "사용 가능한 아이디입니다.",
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const submitSignup = async (event) => {
    event.preventDefault();
    setMessage("");

    if (passwordLengthError) {
      setMessage("비밀번호는 4~12글자로 수정해주세요.");
      return;
    }

    if (emailFormatError) {
      setMessage("아이디를 이메일 형식으로 수정해주세요.");
      return;
    }

    if (isEmailDuplicate) {
      setMessage("아이디를 수정해주세요.");
      return;
    }

    if (passwordConfirmError) {
      alert("비밀번호 수정");
      return;
    }

    try {
      setIsSubmitting(true);
      await createUser(buildUserPayload(form));

      alert("회원가입이 완료되었습니다.");
      setForm(initialForm);
      setIsEmailDuplicate(false);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="wind-login-shell">
      <section className="wind-login-stage wind-signup-stage" aria-label="회원가입">
        <BrandMotifs />

        <form className="signup-form wind-signup-panel" onSubmit={submitSignup}>
          <div className="scroll-content signup-scroll-content">
          <div className="brand-lockup auth-brand-lockup">
            <div className="brand-seal" aria-hidden="true">
              紫
            </div>
            <div>
              <strong>자운본</strong>
              <span>紫雲本</span>
            </div>
          </div>

          <div className="signup-heading">
            <span>자운본 회원가입</span>
            <small>귀한 약재의 본질을 담다</small>
          </div>

          <div className="form-row">
            <label htmlFor="name">이름</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={updateField}
              required
            />
          </div>

          <div className="form-row">
            <label htmlFor="email">아이디</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              required
            />
            <button
              className="small-button"
              type="button"
              onClick={checkDuplicateEmail}
            >
              아이디 중복확인
            </button>
            <p className="field-help">* 이메일 형식으로 입력 가능합니다.</p>
            {emailFormatError && (
              <p className="field-error">
                아이디를 이메일 형식으로 수정해주세요.
              </p>
            )}
            {isEmailDuplicate && (
              <p className="field-error">
                이미 사용 중인 아이디입니다. 아이디를 수정해주세요.
              </p>
            )}
          </div>

          <div className="form-row">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              required
            />
            <p className="field-help">* 4~12글자까지만 입력 가능합니다.</p>
            {passwordLengthError && (
              <p className="field-error">
                비밀번호는 4~12글자로 수정해주세요.
              </p>
            )}
          </div>

          <div className="form-row">
            <label htmlFor="passwordConfirm">비밀번호 확인</label>
            <input
              id="passwordConfirm"
              name="passwordConfirm"
              type="password"
              value={form.passwordConfirm}
              onChange={updateField}
              required
            />
            {passwordConfirmError && (
              <p className="field-error">
                비밀번호가 다릅니다. 비밀번호를 수정해주세요.
              </p>
            )}
          </div>

          <div className="form-row">
            <label htmlFor="user_type">회원유형</label>
            <select
              id="user_type"
              name="user_type"
              value={form.user_type}
              onChange={updateField}
              required
            >
              <option value="customer">일반회원</option>
              <option value="seller">판매자</option>
              <option value="admin">관리자</option>
            </select>
          </div>

          <div className="form-row address-row">
            <label htmlFor="address">주소</label>
            <input
              id="address"
              name="address"
              type="text"
              value={form.address}
              onChange={updateField}
              placeholder="기본주소"
            />
          </div>

          {message && <p className="form-message">{message}</p>}

          <div className="form-actions">
            <button type="button" onClick={goBack}>
              이전으로
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "처리중" : "회원가입"}
            </button>
          </div>
          </div>
        </form>
      </section>
    </main>
  );
}

export default SignupPage;
