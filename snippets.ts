// Original snippets written for CodeType. Each one is short enough to finish in under a minute.

export type Lang = "typescript" | "csharp" | "sql" | "python";

export type Snippet = { lang: Lang; title: string; file: string; code: string };

export const LANGS: { id: Lang; label: string }[] = [
  { id: "typescript", label: "TypeScript" },
  { id: "csharp", label: "C#" },
  { id: "sql", label: "SQL" },
  { id: "python", label: "Python" },
];

export const SNIPPETS: Snippet[] = [
  {
    lang: "typescript",
    title: "Debounce",
    file: "debounce.ts",
    code: `export function debounce<T extends unknown[]>(fn: (...args: T) => void, ms = 300) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: T) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,
  },
  {
    lang: "typescript",
    title: "Group by",
    file: "groupBy.ts",
    code: `const groupBy = <T, K extends PropertyKey>(items: T[], key: (item: T) => K) =>
  items.reduce((acc, item) => {
    (acc[key(item)] ??= []).push(item);
    return acc;
  }, {} as Record<K, T[]>);`,
  },
  {
    lang: "typescript",
    title: "Fetch with retry",
    file: "http.ts",
    code: `async function getJson<T>(url: string, retries = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url);
    if (res.ok) return (await res.json()) as T;
    if (attempt >= retries) throw new Error(\`HTTP \${res.status}\`);
    await new Promise((r) => setTimeout(r, 200 * attempt));
  }
}`,
  },
  {
    lang: "csharp",
    title: "Minimal API",
    file: "Program.cs",
    code: `var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<AppDb>(o => o.UseSqlite("Data Source=app.db"));
var app = builder.Build();

app.MapGet("/todos/{id:int}", async (int id, AppDb db) =>
    await db.Todos.FindAsync(id) is { } todo ? Results.Ok(todo) : Results.NotFound());

app.Run();`,
  },
  {
    lang: "csharp",
    title: "Record and LINQ",
    file: "Orders.cs",
    code: `public record Order(int Id, string Customer, decimal Total);

var topCustomers = orders
    .Where(o => o.Total > 0)
    .GroupBy(o => o.Customer)
    .Select(g => new { Customer = g.Key, Spent = g.Sum(o => o.Total) })
    .OrderByDescending(x => x.Spent)
    .Take(5);`,
  },
  {
    lang: "csharp",
    title: "Guard clause service",
    file: "TransferService.cs",
    code: `public async Task<Result> TransferAsync(Guid from, Guid to, decimal amount)
{
    if (amount <= 0) return Result.Fail("Amount must be positive.");
    var source = await _accounts.GetAsync(from);
    if (source is null) return Result.Fail("Source account not found.");
    if (source.Balance < amount) return Result.Fail("Insufficient funds.");
    return await _ledger.MoveAsync(from, to, amount);
}`,
  },
  {
    lang: "sql",
    title: "Running total",
    file: "revenue.sql",
    code: `SELECT order_date,
       SUM(total) AS daily_revenue,
       SUM(SUM(total)) OVER (ORDER BY order_date) AS running_total
FROM orders
WHERE status = 'paid'
GROUP BY order_date
ORDER BY order_date;`,
  },
  {
    lang: "sql",
    title: "Latest row per group",
    file: "latest_visit.sql",
    code: `WITH ranked AS (
    SELECT v.*, ROW_NUMBER() OVER (PARTITION BY patient_id ORDER BY visited_at DESC) AS rn
    FROM visits v
)
SELECT patient_id, visited_at, branch
FROM ranked
WHERE rn = 1;`,
  },
  {
    lang: "python",
    title: "Word frequency",
    file: "words.py",
    code: `from collections import Counter
import re

def top_words(text: str, n: int = 10) -> list[tuple[str, int]]:
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(w for w in words if len(w) > 2).most_common(n)`,
  },
  {
    lang: "python",
    title: "Dataclass",
    file: "invoice.py",
    code: `from dataclasses import dataclass, field

@dataclass
class Invoice:
    customer: str
    items: list[tuple[str, float]] = field(default_factory=list)

    @property
    def total(self) -> float:
        return round(sum(price for _, price in self.items), 2)`,
  },
];
