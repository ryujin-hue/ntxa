import { Plug } from 'lucide-react';

/**
 * The backend is reachable but does not expose this route (HTTP 404). This is
 * distinct from "no data" - the module stays wired and starts working as soon
 * as the backend adds the endpoint.
 */
export default function RouteNotice({ endpoint, title, description }) {
  return (
    <div className="rounded-card border border-line bg-surface">
      <div className="flex flex-col items-start gap-4 px-5 py-8 sm:flex-row sm:items-center">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-raised">
          <Plug className="h-5 w-5 text-amber-500" aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tracking-tight text-fg">{title}</p>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">{description}</p>
          <p className="mt-2 font-mono text-2xs text-subtle">
            Endpoint: <span className="text-muted">{endpoint}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
