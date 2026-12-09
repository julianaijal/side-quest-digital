import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { co2 } from '@tgwf/co2';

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

export type Commit = { sha: string; date: string; subject: string };

// The last few commits on the current branch, read from git at build time.
// CI checks out the full history (fetch-depth 0) so the production build
// sees more than the latest commit. Returns an empty array when git is not
// available or the history is shallow.
export function getRecentCommits(limit = 10): Commit[] {
  try {
    const out = execFileSync(
      'git',
      ['log', `-${limit}`, '--no-merges', `--format=%H%x1f%cI%x1f%s`],
      { encoding: 'utf8' },
    );
    return out
      .split('\n')
      .filter((line) => line.length > 0)
      .map((line) => {
        const [sha, date, subject] = line.split('\x1f');
        return { sha, date, subject };
      });
  } catch {
    return [];
  }
}

// Cloudflare is on the Green Web Foundation's verified green hosting list,
// so the estimate uses the green multiplier of the Sustainable Web Design
// model (via @tgwf/co2).
const co2Estimator = new co2({});

export function getCarbonGrams(bytes: number): number {
  return co2Estimator.perVisit(bytes, true) as number;
}
