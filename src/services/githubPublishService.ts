export interface GitHubSyncConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  filePath: string;
}

export interface GitHubPublishResult {
  ok: boolean;
  message: string;
  commitSha?: string;
  commitUrl?: string;
  error?: string;
}

const GITHUB_SYNC_CONFIG_STORAGE_KEY = 'sahebworld_github_sync_config_v1';

export const DEFAULT_GITHUB_SYNC_CONFIG: GitHubSyncConfig = {
  token: '',
  owner: 'sahebamritvani',
  repo: 'saheb-world',
  branch: 'main',
  filePath: 'src/data/admin_overrides.json',
};

export function loadGitHubSyncConfig(): GitHubSyncConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_GITHUB_SYNC_CONFIG };
  try {
    const raw = localStorage.getItem(GITHUB_SYNC_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GITHUB_SYNC_CONFIG };
    const parsed = JSON.parse(raw) as Partial<GitHubSyncConfig>;
    return {
      token: typeof parsed.token === 'string' ? parsed.token : '',
      owner:
        typeof parsed.owner === 'string' && parsed.owner.trim()
          ? parsed.owner.trim()
          : DEFAULT_GITHUB_SYNC_CONFIG.owner,
      repo:
        typeof parsed.repo === 'string' && parsed.repo.trim()
          ? parsed.repo.trim()
          : DEFAULT_GITHUB_SYNC_CONFIG.repo,
      branch:
        typeof parsed.branch === 'string' && parsed.branch.trim()
          ? parsed.branch.trim()
          : DEFAULT_GITHUB_SYNC_CONFIG.branch,
      filePath:
        typeof parsed.filePath === 'string' && parsed.filePath.trim()
          ? parsed.filePath.trim()
          : DEFAULT_GITHUB_SYNC_CONFIG.filePath,
    };
  } catch {
    return { ...DEFAULT_GITHUB_SYNC_CONFIG };
  }
}

export function saveGitHubSyncConfig(config: Partial<GitHubSyncConfig>): GitHubSyncConfig {
  const current = loadGitHubSyncConfig();
  const next: GitHubSyncConfig = {
    token: typeof config.token === 'string' ? config.token.trim() : current.token,
    owner:
      typeof config.owner === 'string' && config.owner.trim()
        ? config.owner.trim()
        : current.owner || DEFAULT_GITHUB_SYNC_CONFIG.owner,
    repo:
      typeof config.repo === 'string' && config.repo.trim()
        ? config.repo.trim()
        : current.repo || DEFAULT_GITHUB_SYNC_CONFIG.repo,
    branch:
      typeof config.branch === 'string' && config.branch.trim()
        ? config.branch.trim()
        : current.branch || DEFAULT_GITHUB_SYNC_CONFIG.branch,
    filePath:
      typeof config.filePath === 'string' && config.filePath.trim()
        ? config.filePath.trim().replace(/^\/+/, '')
        : current.filePath || DEFAULT_GITHUB_SYNC_CONFIG.filePath,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(GITHUB_SYNC_CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

export function clearGitHubToken(): GitHubSyncConfig {
  return saveGitHubSyncConfig({ token: '' });
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function encodeRepoPathSegments(filePath: string): string {
  return filePath
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

async function parseGitHubError(res: Response): Promise<string> {
  let detail = '';
  try {
    const data = (await res.json()) as { message?: string };
    if (data?.message) detail = data.message;
  } catch {
    try {
      detail = await res.text();
    } catch {}
  }

  if (res.status === 401) {
    return 'GitHub authentication failed (401). Please verify that your Personal Access Token (PAT) is valid and not expired.';
  }
  if (res.status === 403) {
    return `GitHub permission denied (403). Ensure your PAT has "repo" (or fine-grained "Contents: Read & Write") permission.${detail ? ` (${detail})` : ''}`;
  }
  if (res.status === 404) {
    return `Repository, branch, or target path not found (404). Verify Owner, Repo, Branch, and PAT repo access.${detail ? ` (${detail})` : ''}`;
  }
  if (res.status === 409) {
    return 'GitHub commit conflict (409). Another update occurred on the branch—please click Publish to GitHub again.';
  }
  if (res.status === 422) {
    return `GitHub rejected the request (422). Verify the branch name and file path.${detail ? ` (${detail})` : ''}`;
  }
  return `GitHub API error (${res.status})${detail ? `: ${detail}` : ''}`;
}

export async function publishAdminOverridesToGitHub(
  config: GitHubSyncConfig,
  jsonContent: string
): Promise<GitHubPublishResult> {
  const token = (config.token || '').trim();
  const owner = (config.owner || DEFAULT_GITHUB_SYNC_CONFIG.owner).trim();
  const repo = (config.repo || DEFAULT_GITHUB_SYNC_CONFIG.repo).trim();
  const branch = (config.branch || DEFAULT_GITHUB_SYNC_CONFIG.branch).trim();
  const filePath = (config.filePath || DEFAULT_GITHUB_SYNC_CONFIG.filePath).trim().replace(/^\/+/, '');

  if (!token) {
    return {
      ok: false,
      message: 'GitHub Personal Access Token is missing.',
      error: 'GitHub Personal Access Token is missing. Please enter your PAT (ghp_...) and save it before publishing.',
    };
  }
  if (!owner || !repo || !branch || !filePath) {
    return {
      ok: false,
      message: 'Incomplete repository settings.',
      error: 'Repository Owner, Repository Name, Branch, and Target File Path are all required.',
    };
  }

  const encodedPath = encodeRepoPathSegments(filePath);
  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  try {
    // 1. GET current file SHA if it exists on the target branch
    let existingSha: string | undefined;
    const getRes = await fetch(`${baseUrl}?ref=${encodeURIComponent(branch)}`, {
      method: 'GET',
      headers,
    });

    if (getRes.ok) {
      const existingData = (await getRes.json()) as { sha?: string };
      if (existingData?.sha) {
        existingSha = existingData.sha;
      }
    } else if (getRes.status !== 404) {
      const errMsg = await parseGitHubError(getRes);
      return {
        ok: false,
        message: errMsg,
        error: errMsg,
      };
    }

    // 2. PUT updated JSON payload directly to GitHub
    const formattedContent = jsonContent.endsWith('\n') ? jsonContent : `${jsonContent}\n`;
    const putBody: Record<string, unknown> = {
      message: 'chore(admin): update admin_overrides.json via Admin Injector',
      content: encodeUtf8ToBase64(formattedContent),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    };

    const putRes = await fetch(baseUrl, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(putBody),
    });

    if (!putRes.ok) {
      const errMsg = await parseGitHubError(putRes);
      return {
        ok: false,
        message: errMsg,
        error: errMsg,
      };
    }

    const putData = (await putRes.json()) as {
      commit?: { sha?: string; html_url?: string };
      content?: { html_url?: string };
    };

    return {
      ok: true,
      message: 'Successfully published to GitHub! Ready for next APK build.',
      commitSha: putData?.commit?.sha,
      commitUrl: putData?.commit?.html_url || putData?.content?.html_url,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const offlineHint =
      typeof navigator !== 'undefined' && navigator.onLine === false
        ? 'You appear to be offline. Connect to the internet to publish to GitHub, or use Download admin_overrides.json as a local backup.'
        : `Network error while contacting GitHub API: ${rawMsg}`;
    return {
      ok: false,
      message: offlineHint,
      error: offlineHint,
    };
  }
}
