import { Badge } from '@/components/ui/badge';
import { ArrowRight, Plus, Minus } from 'lucide-react';

interface AuditDiffViewerProps {
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
}

interface DiffEntry {
  key: string;
  type: 'added' | 'removed' | 'changed';
  oldValue?: unknown;
  newValue?: unknown;
}

function computeDiff(
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null
): DiffEntry[] {
  const entries: DiffEntry[] = [];
  const allKeys = new Set([
    ...Object.keys(oldValues || {}),
    ...Object.keys(newValues || {}),
  ]);

  for (const key of allKeys) {
    const oldVal = oldValues?.[key];
    const newVal = newValues?.[key];
    const oldExists = oldValues != null && key in oldValues;
    const newExists = newValues != null && key in newValues;

    if (!oldExists && newExists) {
      entries.push({ key, type: 'added', newValue: newVal });
    } else if (oldExists && !newExists) {
      entries.push({ key, type: 'removed', oldValue: oldVal });
    } else if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      entries.push({ key, type: 'changed', oldValue: oldVal, newValue: newVal });
    }
  }

  const order = { changed: 0, added: 1, removed: 2 };
  return entries.sort((a, b) => order[a.type] - order[b.type]);
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Igen' : 'Nem';
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
}

const DIFF_BG = {
  added: 'bg-primary/5 border-primary/20',
  removed: 'bg-destructive/5 border-destructive/20',
  changed: 'bg-accent/50 border-accent',
} as const;

const DIFF_COLORS = {
  added: 'text-primary',
  removed: 'text-destructive',
  changed: 'text-accent-foreground',
} as const;

export function AuditDiffViewer({ oldValues, newValues }: AuditDiffViewerProps) {
  if (!oldValues && !newValues) {
    return <p className="text-xs text-muted-foreground italic">Nincs változásadat</p>;
  }

  const diffs = computeDiff(oldValues, newValues);

  if (diffs.length === 0) {
    return <p className="text-xs text-muted-foreground italic">Nincs érdemi változás</p>;
  }

  return (
    <div className="space-y-1.5">
      {diffs.map((diff) => {
        const Icon = diff.type === 'added' ? Plus : diff.type === 'removed' ? Minus : ArrowRight;
        return (
          <div
            key={diff.key}
            className={`flex items-start gap-2 p-2 rounded border text-xs ${DIFF_BG[diff.type]}`}
          >
            <Icon className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${DIFF_COLORS[diff.type]}`} />
            <div className="flex-1 min-w-0">
              <span className="font-mono font-medium text-foreground">{diff.key}</span>
              <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                {diff.type === 'changed' && (
                  <>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-destructive/10 text-destructive border-destructive/20 font-mono">
                      {formatValue(diff.oldValue)}
                    </Badge>
                    <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20 font-mono">
                      {formatValue(diff.newValue)}
                    </Badge>
                  </>
                )}
                {diff.type === 'added' && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20 font-mono">
                    {formatValue(diff.newValue)}
                  </Badge>
                )}
                {diff.type === 'removed' && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-destructive/10 text-destructive border-destructive/20 line-through font-mono">
                    {formatValue(diff.oldValue)}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
