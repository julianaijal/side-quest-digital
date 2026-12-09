import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type LighthouseSummary = {
  date: string;
  runs: number;
  scores: { performance: number; accessibility: number; bestPractices: number; seo: number };
  lcpMs: number;
  tbtMs: number;
  cls: number;
  totalBytes: number;
  requests: number;
};

export type DeployInfo = { sha: string; date: string };

// CI writes lighthouse.summary.json in the check job and hands it to the
// deploy job, so the Stack page shows the numbers of the build that is live.
// Returns null when the file is missing, as in local builds and pull requests.
export function getLighthouseSummary(): LighthouseSummary | null {
  try {
    const file = join(process.cwd(), 'lighthouse.summary.json');
    return JSON.parse(readFileSync(file, 'utf8')) as LighthouseSummary;
  } catch {
    return null;
  }
}

// The deploy job sets SITE_DEPLOY_SHA to the commit it ships. The page is
// prerendered, so the build time is the deploy time.
export function getDeployInfo(): DeployInfo | null {
  const sha = process.env.SITE_DEPLOY_SHA;
  if (!sha) return null;
  return { sha, date: new Date().toISOString() };
}

// The date of the commit being built: the last time anything on the site
// changed. A scheduled rebuild keeps this date and only moves the deploy date.
// Returns null outside a git checkout.
export function getLastCommitDate(): string | null {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cI'], { encoding: 'utf8' }).trim();
    return date || null;
  } catch {
    return null;
  }
}
