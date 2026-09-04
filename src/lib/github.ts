import { useEffect, useState } from 'react';

/**
 * Live GitHub data, fetched client-side from the public API.
 *
 * Deliberate choices:
 *  - Unauthenticated requests are capped at 60/hour per IP. A sessionStorage
 *    cache means one visitor costs one request per session, not one per reload.
 *  - Every failure path (rate limit, offline, API change) resolves to `null`,
 *    and the calling component renders nothing rather than an error or a
 *    skeleton that never resolves. A broken widget is worse than no widget.
 *  - Forks are filtered out — they inflate the count without being your work.
 */

export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  updated: string;
};

export type GitHubData = {
  publicRepos: number;
  followers: number;
  repos: Repo[];
};

const CACHE_KEY = 'gh:nitheesb:v1';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

type Cached = { at: number; data: GitHubData };

function readCache(): GitHubData | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Cached;
    if (Date.now() - parsed.at > CACHE_TTL) return null;
    return parsed.data;
  } catch {
    // Private mode, disabled storage, or a schema change. Just refetch.
    return null;
  }
}

function writeCache(data: GitHubData) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data } satisfies Cached));
  } catch {
    // Storage full or blocked — the fetch already succeeded, so this is fine.
  }
}

export function useGitHub(user: string) {
  const [data, setData] = useState<GitHubData | null>(() => readCache());
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'failed'>(
    () => (readCache() ? 'done' : 'idle'),
  );

  useEffect(() => {
    if (state === 'done') return;

    const controller = new AbortController();
    // Don't hold the widget open forever on a hanging request.
    const timeout = setTimeout(() => controller.abort(), 6000);
    setState('loading');

    (async () => {
      try {
        const headers = { Accept: 'application/vnd.github+json' };
        const [profileRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${user}`, { headers, signal: controller.signal }),
          fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`, {
            headers,
            signal: controller.signal,
          }),
        ]);

        if (!profileRes.ok || !reposRes.ok) throw new Error('github api');

        const profile = await profileRes.json();
        const reposRaw = await reposRes.json();

        const repos: Repo[] = (Array.isArray(reposRaw) ? reposRaw : [])
          .filter((r: { fork: boolean }) => !r.fork)
          .map((r: Record<string, unknown>) => ({
            name: String(r.name),
            description: (r.description as string | null) ?? null,
            language: (r.language as string | null) ?? null,
            stars: Number(r.stargazers_count ?? 0),
            url: String(r.html_url),
            updated: String(r.updated_at),
          }))
          .sort((a: Repo, b: Repo) => b.updated.localeCompare(a.updated));

        const next: GitHubData = {
          publicRepos: Number(profile.public_repos ?? repos.length),
          followers: Number(profile.followers ?? 0),
          repos,
        };

        writeCache(next);
        setData(next);
        setState('done');
      } catch {
        setState('failed');
      } finally {
        clearTimeout(timeout);
      }
    })();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
    // Runs once per mount; `state` is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return { data, failed: state === 'failed', loading: state === 'loading' };
}

/** "3 weeks ago" from an ISO timestamp, without pulling in a date library. */
export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536e6],
    ['month', 2592e6],
    ['week', 6048e5],
    ['day', 864e5],
    ['hour', 36e5],
  ];
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, ms] of units) {
    if (Math.abs(diff) >= ms) return rtf.format(-Math.round(diff / ms), unit);
  }
  return 'just now';
}
