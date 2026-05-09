export function AppDataSkeleton() {
  return (
    <div className="page-loader page-loader--data" aria-live="polite" aria-busy="true">
      <div className="page-loader__hero">
        <div className="shimmer-line shimmer-line--lg" />
        <div className="shimmer-line shimmer-line--sm" />
      </div>

      <div className="page-loader__kpis">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="page-loader__kpi shimmer-block" />
        ))}
      </div>

      <div className="page-loader__content">
        <div className="page-loader__panel shimmer-block" />
        <div className="page-loader__panel shimmer-block" />
      </div>
    </div>
  );
}
