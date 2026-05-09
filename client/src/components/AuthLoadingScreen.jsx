export function AuthLoadingScreen() {
  return (
    <div className="auth-loading-screen" aria-live="polite" aria-busy="true">
      <div className="auth-loading-screen__orb" />
      <div className="auth-loading-screen__card">
        <div className="auth-loading-screen__brand">
          <div className="auth-loading-screen__logo">I</div>
          <div>
            <strong>ITSM Ops Portal</strong>
            <p>Preparing secure access</p>
          </div>
        </div>

        <div className="auth-loading-screen__headline">
          <div className="shimmer-line shimmer-line--lg" />
          <div className="shimmer-line shimmer-line--md" />
        </div>

        <div className="auth-loading-screen__steps">
          <span className="shimmer-dot" />
          <span className="shimmer-bar" />
          <span className="shimmer-dot" />
        </div>
      </div>
    </div>
  );
}
