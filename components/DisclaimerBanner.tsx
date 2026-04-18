export default function DisclaimerBanner() {
  const dev = process.env.DEV_IMAGES_ENABLED === "true";
  return (
    <div className="bg-alert-50 border-b border-alert-500/30 text-alert-700 text-xs">
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-2 flex-wrap">
        <span className="font-semibold">Development preview.</span>
        <span>
          Educational reference only — not medical advice. Content unreviewed.
          {dev && (
            <>
              {" "}
              Showing <strong>Tier 4 (dev-only) images</strong> served locally from{" "}
              <code className="font-mono">DEV_IMAGES_PATH</code>. These are copyrighted and will not
              be shipped to production.
            </>
          )}
        </span>
      </div>
    </div>
  );
}
