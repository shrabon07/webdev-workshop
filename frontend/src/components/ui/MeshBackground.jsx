/**
 * Ethereal Mesh background — pure CSS animated gradient blobs + noise grain.
 * No JS animation cost: everything is CSS keyframes (`mesh-spin`),
 * GPU-accelerated transforms only.
 */
export default function MeshBackground() {
  return (
    <>
      <div className="mesh-backdrop" aria-hidden="true">
        <div className="mesh-blob one" />
        <div className="mesh-blob two" />
        <div className="mesh-blob three" />
      </div>
      <div className="noise-overlay" aria-hidden="true" />
    </>
  )
}
