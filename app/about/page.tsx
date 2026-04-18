export default function AboutPage() {
  return (
    <div className="max-w-prose space-y-6 text-ink-700">
      <h1 className="text-2xl font-semibold text-ink-900">About derm_ref</h1>

      <p>
        <strong>derm_ref</strong> is an in-development dermatology reference built for residents and
        medical students, with skin-of-color representation baked in as a first-class design axis —
        not a filter. The project integrates clinical, dermatopathology, and emergency content with
        point-of-care speed.
      </p>

      <h2 className="text-lg font-semibold text-ink-900">Status</h2>
      <p>
        This is an alpha scaffold. Content is unreviewed. Some images are served from a copyrighted
        local dataset (Tier 4 — dev-only) and will never ship to production. Real editorial content
        is being drafted for the 75 MVP conditions.
      </p>

      <h2 className="text-lg font-semibold text-ink-900">Principles</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Skin-of-color parity in every condition page by default — not a toggle.</li>
        <li>Clinicopathologic correlation integrated, not siloed.</li>
        <li>Named reviewers and visible review dates on every entry.</li>
        <li>Fast lookup at point of care, deep enough for study.</li>
        <li>Editorial trust: AI drafts, humans sign.</li>
      </ul>

      <h2 className="text-lg font-semibold text-ink-900">Data sources</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          <strong>ISIC Archive</strong> (CC-BY subset, Imperial College London) — dermoscopy images
          for pigmented lesions and NMSC.
        </li>
        <li>
          <strong>Dermnet (Kaggle, dev-only)</strong> — copyrighted reference dataset used locally
          during drafting; never deployed.
        </li>
        <li>
          Planned: Wikimedia Commons, PubMed Central OA, Atlas Dermatologico (with permission),
          Skin of Color Society partnership, residency-program IRB-approved clinical photos.
        </li>
      </ul>

      <h2 className="text-lg font-semibold text-ink-900">Not medical advice</h2>
      <p>
        Content is educational. Not a substitute for clinical judgement. No patient data is stored
        on this site.
      </p>
    </div>
  );
}
