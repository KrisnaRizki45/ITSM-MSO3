export function StaticPage({ title, description, children }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      <div className="analytics-copy">{children}</div>
    </section>
  );
}

export default StaticPage;
