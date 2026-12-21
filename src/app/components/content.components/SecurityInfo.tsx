import security from "@/data/security.json";

/* Dialog body of the "Security layers" stat: every security measure on the site.
   The list lives in src/data/security.json (same measures as the README table). */
export default function SecurityInfo() {
  return (
    <div id="security-info" className="flex flex-col gap-4 text-sm text-primary">
      <p id="security-info-goal">{security.goal}</p>
      <dl id="security-info-layers" className="flex flex-col gap-3">
        {security.layers.map((layer) => (
          <div key={layer.name} id="security-info-layer" className="flex flex-col gap-1">
            <dt className="font-medium">{layer.name}</dt>
            <dd className="text-secondary">{layer.description}</dd>
            <dd id="security-info-layer-tool" className="text-xs text-secondary">
              Built with: <span className="font-medium text-primary">{layer.tool}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
