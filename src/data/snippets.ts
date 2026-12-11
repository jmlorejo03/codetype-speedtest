import type { LanguageId, Snippet } from '../types/typing'

export const languages: { id: LanguageId; label: string; shortLabel: string }[] = [
  { id: 'typescript', label: 'TypeScript', shortLabel: 'TS' },
  { id: 'javascript', label: 'JavaScript', shortLabel: 'JS' },
  { id: 'python', label: 'Python', shortLabel: 'PY' },
  { id: 'sql', label: 'SQL', shortLabel: 'SQL' },
  { id: 'css', label: 'CSS / Tailwind', shortLabel: 'CSS' },
  { id: 'tsx', label: 'React TSX', shortLabel: 'TSX' },
  { id: 'html', label: 'HTML', shortLabel: 'HTML' },
  { id: 'php', label: 'PHP', shortLabel: 'PHP' },
  { id: 'csharp', label: 'C#', shortLabel: 'C#' },
  { id: 'dart', label: 'Dart', shortLabel: 'DART' },
  { id: 'bash', label: 'Bash', shortLabel: 'SH' },
  { id: 'json', label: 'JSON', shortLabel: 'JSON' },
]

export const snippets: Snippet[] = [
  {
    id: 'ts-safe-fetch',
    title: 'A safer fetch helper',
    language: 'typescript',
    difficulty: 'medium',
    code: `type ApiResult<T> = {
  data: T;
  status: number;
};

async function getJson<T>(url: string): Promise<ApiResult<T>> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`Request failed: \${response.status}\`);
  }

  return { data: await response.json() as T, status: response.status };
}`,
  },
  {
    id: 'ts-group-by',
    title: 'Group values by key',
    language: 'typescript',
    difficulty: 'hard',
    code: `function groupBy<T, K extends string>(
  values: readonly T[],
  getKey: (value: T) => K,
): Record<K, T[]> {
  return values.reduce((groups, value) => {
    const key = getKey(value);
    (groups[key] ??= []).push(value);
    return groups;
  }, {} as Record<K, T[]>);
}`,
  },
  {
    id: 'js-debounce',
    title: 'Debounce an input handler',
    language: 'javascript',
    difficulty: 'easy',
    code: `function debounce(callback, delay = 250) {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}

const search = debounce((query) => fetchResults(query));`,
  },
  {
    id: 'js-retry',
    title: 'Retry with a small backoff',
    language: 'javascript',
    difficulty: 'medium',
    code: `async function withRetry(task, attempts = 3) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      if (attempt === attempts - 1) throw error;
      await new Promise((resolve) => {
        setTimeout(resolve, 200 * (attempt + 1));
      });
    }
  }
}`,
  },
  {
    id: 'py-context-manager',
    title: 'A small context manager',
    language: 'python',
    difficulty: 'medium',
    code: `from contextlib import contextmanager

@contextmanager
def temporary_setting(config, key, value):
    previous = config.get(key)
    config[key] = value
    try:
        yield config
    finally:
        if previous is None:
            config.pop(key, None)
        else:
            config[key] = previous`,
  },
  {
    id: 'py-pagination',
    title: 'Fetch every page',
    language: 'python',
    difficulty: 'hard',
    code: `def collect_pages(client, endpoint, page_size=100):
    results = []
    page = 1

    while True:
        response = client.get(
            endpoint,
            params={"page": page, "limit": page_size},
        )
        response.raise_for_status()
        payload = response.json()
        results.extend(payload["items"])

        if not payload.get("next"):
            return results
        page += 1`,
  },
  {
    id: 'sql-monthly',
    title: 'Monthly active accounts',
    language: 'sql',
    difficulty: 'medium',
    code: `SELECT
    DATE_TRUNC('month', sessions.started_at) AS month,
    COUNT(DISTINCT sessions.account_id) AS active_accounts
FROM sessions
WHERE sessions.started_at >= DATE '2025-01-01'
  AND sessions.status = 'complete'
GROUP BY DATE_TRUNC('month', sessions.started_at)
HAVING COUNT(*) >= 10
ORDER BY month DESC;`,
  },
  {
    id: 'sql-rank',
    title: 'Rank recent purchases',
    language: 'sql',
    difficulty: 'hard',
    code: `WITH ranked_orders AS (
    SELECT
        customer_id,
        total,
        created_at,
        ROW_NUMBER() OVER (
            PARTITION BY customer_id
            ORDER BY created_at DESC
        ) AS position
    FROM orders
    WHERE status = 'paid'
)
SELECT customer_id, total, created_at
FROM ranked_orders
WHERE position = 1;`,
  },
  {
    id: 'css-card',
    title: 'Responsive card layout',
    language: 'css',
    difficulty: 'easy',
    code: `.card-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, 18rem), 1fr)
  );
  gap: 1.25rem;
}

.card {
  border: 1px solid var(--border-subtle);
  border-radius: 0.75rem;
  background: color-mix(in srgb, white 4%, transparent);
}`,
  },
  {
    id: 'css-tailwind',
    title: 'Tailwind component styles',
    language: 'css',
    difficulty: 'medium',
    code: `@layer components {
  .button-primary {
    @apply inline-flex items-center gap-2 rounded-lg;
    @apply bg-emerald-400 px-4 py-2 font-medium text-slate-950;
    @apply transition-colors hover:bg-emerald-300;
    @apply focus-visible:outline-2 focus-visible:outline-offset-2;
  }
}`,
  },
  {
    id: 'tsx-search',
    title: 'A controlled search field',
    language: 'tsx',
    difficulty: 'easy',
    code: `interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <label className="flex items-center gap-3">
      <span className="sr-only">Search projects</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Find a project..."
      />
    </label>
  );
}`,
  },
  {
    id: 'tsx-data-table',
    title: 'Render a typed list',
    language: 'tsx',
    difficulty: 'hard',
    code: `type Project = { id: string; name: string; updatedAt: Date };

function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="divide-y divide-slate-800">
      {projects.map((project) => (
        <li key={project.id} className="flex justify-between py-3">
          <span>{project.name}</span>
          <time dateTime={project.updatedAt.toISOString()}>
            {project.updatedAt.toLocaleDateString()}
          </time>
        </li>
      ))}
    </ul>
  );
}`,
  },
  {
    id: 'ts-slugify',
    title: 'Normalize a slug',
    language: 'typescript',
    difficulty: 'easy',
    code: `function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}`,
  },
  {
    id: 'js-task-queue',
    title: 'Process a task queue',
    language: 'javascript',
    difficulty: 'hard',
    code: `async function processQueue(tasks, concurrency = 2) {
  const pending = [...tasks];
  const workers = Array.from({ length: concurrency }, async () => {
    while (pending.length > 0) {
      const task = pending.shift();
      if (task) await task();
    }
  });

  await Promise.all(workers);
}`,
  },
  {
    id: 'py-normalize',
    title: 'Normalize a display name',
    language: 'python',
    difficulty: 'easy',
    code: `def display_name(first, last):
    parts = [first.strip(), last.strip()]
    name = " ".join(part for part in parts if part)
    return name.title()`,
  },
  {
    id: 'sql-pending',
    title: 'Find pending invoices',
    language: 'sql',
    difficulty: 'easy',
    code: `SELECT invoice_id, customer_id, due_date
FROM invoices
WHERE status = 'pending'
  AND due_date < CURRENT_DATE
ORDER BY due_date ASC
LIMIT 20;`,
  },
  {
    id: 'css-responsive',
    title: 'Respect reduced motion',
    language: 'css',
    difficulty: 'hard',
    code: `@media (prefers-reduced-motion: reduce) {
  .carousel-track {
    scroll-behavior: auto;
  }

  .animated-card {
    animation: none;
    transition-duration: 0.01ms;
  }
}`,
  },
  {
    id: 'tsx-use-query',
    title: 'Handle an async state',
    language: 'tsx',
    difficulty: 'medium',
    code: `function ProjectStatus({ loading, error, name }: Props) {
  if (loading) return <p role="status">Loading projects…</p>;
  if (error) return <p role="alert">{error.message}</p>;

  return (
    <section aria-label="Project status">
      <h2>{name}</h2>
      <p>Everything is up to date.</p>
    </section>
  );
}`,
  },
  {
    id: 'html-accessible-form',
    title: 'Accessible sign-in form',
    language: 'html',
    difficulty: 'easy',
    code: `<form action="/session" method="post">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" required>

  <label for="password">Password</label>
  <input id="password" name="password" type="password" required>
  <button type="submit">Sign in</button>
</form>`,
  },
  {
    id: 'html-article',
    title: 'Structure an article page',
    language: 'html',
    difficulty: 'medium',
    code: `<main>
  <article aria-labelledby="story-title">
    <header>
      <p><time datetime="2026-04-18">April 18, 2026</time></p>
      <h1 id="story-title">A calmer way to build</h1>
    </header>
    <p>Small, deliberate changes make software easier to maintain.</p>
    <footer><a href="/stories">More stories</a></footer>
  </article>
</main>`,
  },
  {
    id: 'html-dialog',
    title: 'Accessible confirmation dialog',
    language: 'html',
    difficulty: 'hard',
    code: `<dialog aria-labelledby="confirm-title">
  <form method="dialog">
    <h2 id="confirm-title">Remove this project?</h2>
    <p>This action cannot be undone.</p>
    <div class="dialog-actions">
      <button value="cancel">Keep project</button>
      <button value="confirm" autofocus>Remove</button>
    </div>
  </form>
</dialog>`,
  },
  {
    id: 'php-format',
    title: 'Format an amount',
    language: 'php',
    difficulty: 'easy',
    code: `<?php
function formatAmount(int $cents): string
{
    $amount = $cents / 100;
    return number_format($amount, 2, '.', ',');
}

echo formatAmount(1299);`,
  },
  {
    id: 'php-filter',
    title: 'Filter published posts',
    language: 'php',
    difficulty: 'medium',
    code: `<?php
$publishedPosts = array_filter(
    $posts,
    static fn (array $post): bool =>
        $post['status'] === 'published'
        && $post['visible'] === true,
);

usort($publishedPosts, static fn ($a, $b) =>
    $b['published_at'] <=> $a['published_at']
);`,
  },
  {
    id: 'php-response',
    title: 'Return a typed response',
    language: 'php',
    difficulty: 'hard',
    code: `<?php
final class JsonResponse
{
    public function __construct(
        private readonly array $payload,
        private readonly int $status = 200,
    ) {}

    public function send(): void
    {
        http_response_code($this->status);
        header('Content-Type: application/json');
        echo json_encode($this->payload, JSON_THROW_ON_ERROR);
    }
}`,
  },
  {
    id: 'cs-guard',
    title: 'Guard a value',
    language: 'csharp',
    difficulty: 'easy',
    code: `static string NormalizeName(string? value)
{
    if (string.IsNullOrWhiteSpace(value))
    {
        return "Guest";
    }

    return value.Trim();
}`,
  },
  {
    id: 'cs-filter',
    title: 'Filter active accounts',
    language: 'csharp',
    difficulty: 'medium',
    code: `var activeAccounts = accounts
    .Where(account => account.IsEnabled)
    .OrderBy(account => account.DisplayName)
    .Select(account => new AccountSummary(
        account.Id,
        account.DisplayName,
        account.LastSeenAt
    ))
    .ToArray();`,
  },
  {
    id: 'cs-retry',
    title: 'Retry a transient request',
    language: 'csharp',
    difficulty: 'hard',
    code: `for (var attempt = 1; attempt <= maxAttempts; attempt++)
{
    try
    {
        return await client.SendAsync(request, cancellationToken);
    }
    catch (HttpRequestException) when (attempt < maxAttempts)
    {
        await Task.Delay(TimeSpan.FromMilliseconds(150 * attempt));
    }
}

throw new InvalidOperationException("Request attempts exhausted.");`,
  },
  {
    id: 'dart-label',
    title: 'Format a greeting',
    language: 'dart',
    difficulty: 'easy',
    code: `String greeting(String name) {
  final normalized = name.trim();
  if (normalized.isEmpty) {
    return 'Hello, there!';
  }
  return 'Hello, $normalized!';
}`,
  },
  {
    id: 'dart-model',
    title: 'Create an immutable model',
    language: 'dart',
    difficulty: 'medium',
    code: `class Project {
  const Project({
    required this.id,
    required this.name,
    this.isArchived = false,
  });

  final String id;
  final String name;
  final bool isArchived;
}`,
  },
  {
    id: 'dart-fetch',
    title: 'Load projects with a client',
    language: 'dart',
    difficulty: 'hard',
    code: `Future<List<Project>> loadProjects(ApiClient client) async {
  final response = await client.get('/projects');
  if (response.statusCode != 200) {
    throw StateError('Unable to load projects');
  }

  final items = response.data as List<dynamic>;
  return items
      .map((item) => Project.fromJson(item as Map<String, Object?>))
      .toList(growable: false);
}`,
  },
  {
    id: 'bash-backup',
    title: 'Create a dated backup',
    language: 'bash',
    difficulty: 'easy',
    code: `#!/usr/bin/env bash
set -euo pipefail

source_dir="./data"
backup_dir="./backups"
stamp="$(date +%Y-%m-%d)"

mkdir -p "$backup_dir"
tar -czf "$backup_dir/data-$stamp.tar.gz" "$source_dir"`,
  },
  {
    id: 'bash-args',
    title: 'Validate a command argument',
    language: 'bash',
    difficulty: 'medium',
    code: `#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <directory>" >&2
  exit 2
fi

target="$1"
[[ -d "$target" ]] || { echo "Directory not found" >&2; exit 1; }
printf 'Scanning %s\\n' "$target"`,
  },
  {
    id: 'bash-cleanup',
    title: 'Clean temporary files safely',
    language: 'bash',
    difficulty: 'hard',
    code: `#!/usr/bin/env bash
set -euo pipefail

work_dir="$(mktemp -d)"
cleanup() {
  rm -rf -- "$work_dir"
}
trap cleanup EXIT

find "$work_dir" -type f -name '*.tmp' -print0 |
  while IFS= read -r -d '' file; do
    printf 'Removing %s\\n' "$file"
    rm -- "$file"
  done`,
  },
  {
    id: 'json-settings',
    title: 'Application preferences',
    language: 'json',
    difficulty: 'easy',
    code: `{
  "theme": "dark",
  "editor": {
    "fontSize": 16,
    "wordWrap": true
  },
  "recentFiles": [
    "src/App.tsx",
    "src/utils/metrics.ts"
  ]
}`,
  },
  {
    id: 'json-service',
    title: 'Service configuration',
    language: 'json',
    difficulty: 'medium',
    code: `{
  "service": "catalog",
  "port": 8080,
  "features": {
    "search": true,
    "recommendations": false
  },
  "limits": {
    "requestsPerMinute": 120,
    "maxPageSize": 50
  }
}`,
  },
  {
    id: 'json-workflow',
    title: 'Build workflow definition',
    language: 'json',
    difficulty: 'hard',
    code: `{
  "name": "verify",
  "on": ["push", "pull_request"],
  "jobs": {
    "test": {
      "runs-on": "ubuntu-latest",
      "steps": [
        { "uses": "actions/checkout@v4" },
        { "run": "npm ci" },
        { "run": "npm run build" }
      ]
    }
  }
}`,
  },
{
  id: 'ts-format-bytes',
  title: 'Format a byte count',
  language: 'typescript',
  difficulty: 'easy',
  code: `function formatBytes(bytes: number): string {
if (bytes < 1024) return \`\${bytes} B\`;

const units = ['KB', 'MB', 'GB', 'TB'];
let value = bytes;
let unitIndex = -1;

do {
  value /= 1024;
  unitIndex += 1;
} while (value >= 1024 && unitIndex < units.length - 1);

return \`\${value.toFixed(1)} \${units[unitIndex]}\`;
}`,
},
{
  id: 'js-abortable-fetch',
  title: 'Add a request timeout',
  language: 'javascript',
  difficulty: 'medium',
  code: `async function fetchWithTimeout(url, timeoutMs = 5000) {
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

try {
  return await fetch(url, { signal: controller.signal });
} finally {
  clearTimeout(timeoutId);
}
}`,
},
{
  id: 'py-batched-work',
  title: 'Process records in batches',
  language: 'python',
  difficulty: 'hard',
  code: `from collections.abc import Iterable, Iterator
from typing import TypeVar

T = TypeVar("T")

def batches(items: Iterable[T], size: int) -> Iterator[list[T]]:
  if size < 1:
      raise ValueError("size must be positive")

  batch: list[T] = []
  for item in items:
      batch.append(item)
      if len(batch) == size:
          yield batch
          batch = []

  if batch:
      yield batch`,
},
{
  id: 'sql-order-summary',
  title: 'Summarize recent orders',
  language: 'sql',
  difficulty: 'easy',
  code: `SELECT
  customer_id,
  COUNT(*) AS order_count,
  SUM(total) AS lifetime_value
FROM orders
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
AND status = 'paid'
GROUP BY customer_id
ORDER BY lifetime_value DESC
LIMIT 10;`,
},
{
  id: 'css-container-card',
  title: 'Adapt a card to its container',
  language: 'css',
  difficulty: 'medium',
  code: `.project-card {
display: grid;
grid-template-columns: minmax(0, 1fr) auto;
gap: 1rem;
padding: clamp(1rem, 3cqi, 1.75rem);
}

@container (width < 32rem) {
.project-card {
  grid-template-columns: 1fr;
}
}`,
},
{
  id: 'tsx-optimistic-toggle',
  title: 'Toggle a saved project',
  language: 'tsx',
  difficulty: 'hard',
  code: `import { useTransition } from 'react';

interface Props {
  projectId: string;
  saved: boolean;
  onToggle: (projectId: string, saved: boolean) => Promise<void>;
}

function SaveButton({ projectId, saved, onToggle }: Props) {
const [pending, startTransition] = useTransition();

function handleClick() {
  startTransition(async () => {
    await onToggle(projectId, !saved);
  });
}

return (
  <button
    aria-pressed={saved}
    disabled={pending}
    onClick={handleClick}
  >
    {pending ? 'Saving…' : saved ? 'Saved' : 'Save project'}
  </button>
);
}`,
},
{
  id: 'html-details',
  title: 'Add a disclosure panel',
  language: 'html',
  difficulty: 'easy',
  code: `<details class="release-notes">
<summary>What changed in this release?</summary>
<div>
  <p>Keyboard navigation is now available in the editor.</p>
  <a href="/changelog">Read the full changelog</a>
</div>
</details>`,
},
{
  id: 'php-prepared-query',
  title: 'Load a customer safely',
  language: 'php',
  difficulty: 'medium',
  code: `<?php
$statement = $database->prepare(
  'SELECT id, email FROM customers WHERE id = :id'
);
$statement->execute(['id' => $customerId]);

$customer = $statement->fetch(PDO::FETCH_ASSOC);
if ($customer === false) {
  throw new RuntimeException('Customer not found');
}

return $customer;`,
},
{
  id: 'cs-stream-events',
  title: 'Stream matching events',
  language: 'csharp',
  difficulty: 'hard',
  code: `public async IAsyncEnumerable<Event> ReadEventsAsync(
  DateTimeOffset since,
  [EnumeratorCancellation] CancellationToken cancellationToken)
{
  await foreach (var item in source.ReadAllAsync(cancellationToken))
  {
      if (item.CreatedAt >= since)
      {
          yield return item;
      }
  }
}`,
},
{
  id: 'dart-safe-index',
  title: 'Read an optional setting',
  language: 'dart',
  difficulty: 'easy',
  code: `String? settingValue(
Map<String, String> settings,
String key,
) {
final value = settings[key]?.trim();
return value == null || value.isEmpty ? null : value;
}`,
},
{
  id: 'bash-checksum',
  title: 'Verify an archive checksum',
  language: 'bash',
  difficulty: 'medium',
  code: `#!/usr/bin/env bash
set -euo pipefail

archive="\${1:?Usage: verify.sh <archive> <checksum>}"
expected="\${2:?Expected checksum is required}"
actual="$(sha256sum "$archive" | cut -d ' ' -f 1)"

if [[ "$actual" != "$expected" ]]; then
printf 'Checksum mismatch for %s\\n' "$archive" >&2
exit 1
fi

printf 'Verified %s\\n' "$archive"`,
},
{
  id: 'json-locales',
  title: 'Locale and fallback settings',
  language: 'json',
  difficulty: 'hard',
  code: `{
"defaultLocale": "en-GB",
"fallbackLocale": "en",
"supportedLocales": [
  "en",
  "en-GB",
  "fr-FR",
  "ja-JP"
],
"dateFormats": {
  "short": "dd/MM/yyyy",
  "long": "EEEE, d MMMM yyyy"
},
"messages": {
  "missing": "Translation unavailable",
  "loading": "Loading your workspace…"
}
}`,
},
]
