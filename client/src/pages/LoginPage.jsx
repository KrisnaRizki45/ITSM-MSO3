import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

const showcaseApps = [
  { label: "MyTech", className: "app-badge--primary" },
  { label: "UT Online", className: "app-badge--secondary" },
  { label: "IDMT", className: "app-badge--tertiary" },
];

const highlights = [
  {
    icon: ShieldCheck,
    title: "Secure access",
    text: "Login memakai username/email, password, dan captcha ringan sebelum masuk dashboard.",
  },
];

function createCaptcha() {
  const left = Math.floor(Math.random() * 8) + 2;
  const right = Math.floor(Math.random() * 8) + 1;
  return {
    question: `${left} + ${right}`,
    answer: String(left + right),
  };
}

export function LoginPage({ onLogin }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(true);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaSeed, setCaptchaSeed] = useState(() => createCaptcha());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.classList.add("login-page");
    return () => {
      document.body.classList.remove("login-page");
    };
  }, []);

  const captchaQuestion = useMemo(() => captchaSeed.question, [captchaSeed]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!agree) {
      setError("Silakan setujui kebijakan penggunaan sebelum lanjut.");
      return;
    }

    if (captchaInput.trim() !== captchaSeed.answer) {
      setError("Captcha tidak sesuai. Silakan coba lagi.");
      setCaptchaInput("");
      setCaptchaSeed(createCaptcha());
      return;
    }

    setLoading(true);
    setError("");
    try {
      await onLogin({
        type: "request",
        identifier,
        password,
      });
    } catch (loginError) {
      setError(loginError.message);
      setCaptchaInput("");
      setCaptchaSeed(createCaptcha());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <section className="login-panel login-panel--form">
        <div className="login-brand">
          <div className="login-brand__mark">I</div>
          <div>
            <strong>ITSM Ops Portal</strong>
            <p>Incident, response, and SLA management</p>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-copy">
            <h1>Masuk ke dashboard operasional</h1>
            <p>Gunakan username/email dan password akun Anda. Captcha ringan ditambahkan untuk validasi login.</p>
          </div>

          <label className="field">
            <span>Username / Email</span>
            <div className="field__control">
              <Mail size={18} />
              <input
                type="text"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Masukkan username atau email"
                required
              />
            </div>
          </label>

          <label className="field">
            <span>Password</span>
            <div className="field__control field__control--password">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan password"
                required
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <label className="field">
            <span>Captcha</span>
            <div className="captcha-row">
              <div className="captcha-box">{captchaQuestion}</div>
              <input
                className="captcha-input"
                type="text"
                inputMode="numeric"
                value={captchaInput}
                onChange={(event) => setCaptchaInput(event.target.value)}
                placeholder="Jawaban"
                required
              />
              <button className="ghost-button captcha-refresh" type="button" onClick={() => setCaptchaSeed(createCaptcha())}>
                Ulangi
              </button>
            </div>
          </label>

          <label className="checkbox-row">
            <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} />
            <span>Saya menyetujui kebijakan penggunaan dan keamanan akses internal.</span>
          </label>

          {error ? <div className="alert">{error}</div> : null}

          <button className="primary-button login-button" type="submit" disabled={loading}>
            {loading ? "Memproses Login..." : "Login"}
          </button>
        </form>
      </section>

      <section className="login-panel login-panel--showcase">
        <div className="login-showcase__bg" />
        <div className="login-showcase__ring login-showcase__ring--one" />
        <div className="login-showcase__ring login-showcase__ring--two" />

        <div className="showcase-card showcase-card--headline">
          <p className="eyebrow">One operations portal</p>
          <h2>Portal akses operasional yang sederhana, rapi, dan profesional</h2>
          <p>
            Dirancang untuk masuk cepat ke dashboard ITSM tanpa tampilan yang berlebihan, tetap modern,
            dan nyaman dipakai setiap hari.
          </p>
        </div>

        <div className="showcase-apps">
          {showcaseApps.map((item) => (
            <span key={item.label} className={`app-badge ${item.className}`}>
              {item.label}
            </span>
          ))}
        </div>

        <div className="showcase-highlight-grid">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="showcase-highlight">
                <div className="showcase-highlight__icon">
                  <Icon size={18} />
                </div>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
