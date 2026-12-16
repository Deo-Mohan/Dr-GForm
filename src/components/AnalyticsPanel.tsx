import { motion } from 'motion/react';
import { BarChart3, PieChart, TrendingUp, Users } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import type { FormRecord, TagDefinition } from '../types/gform';

interface AnalyticsPanelProps {
  forms: FormRecord[];
  tags: TagDefinition[];
  formTags: Record<string, string[]>;
}

export function AnalyticsPanel({
  forms,
  tags,
  formTags,
}: AnalyticsPanelProps) {
  if (forms.length === 0) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-chai rounded-2xl border-t-2 border-t-emerald-500 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <BarChart3 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-xs font-bold text-stone-900 dark:text-white">
                Visual Analytics Ready
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                Link at least one Google account to view live{' '}
                <strong>Form Status Health</strong>,{' '}
                <strong>Responses by Account</strong>, and{' '}
                <strong>Top Active Forms</strong> charts here.
              </p>
            </div>
          </div>
          <div className="flex gap-2 text-[10px] font-semibold">
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
              Status Health
            </span>
            <span className="rounded-full bg-teal-100 px-2.5 py-1 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300">
              Account Split
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              Top 5 Forms
            </span>
          </div>
        </div>
      </motion.section>
    );
  }

  const totalForms = forms.length;
  const totalResponses = forms.reduce((s, f) => s + f.responseCount, 0);

  const accepting = forms.filter((f) => f.acceptingStatus === 'accepting').length;
  const closed = forms.filter((f) => f.acceptingStatus === 'closed').length;
  const legacy = totalForms - accepting - closed;

  const acceptingPct = Math.round((accepting / totalForms) * 100);
  const closedPct = Math.round((closed / totalForms) * 100);
  const legacyPct = Math.max(0, 100 - acceptingPct - closedPct);

  // Responses by Account
  const accountMap = new Map<string, { forms: number; responses: number }>();
  for (const f of forms) {
    const prev = accountMap.get(f.accountEmail) ?? { forms: 0, responses: 0 };
    accountMap.set(f.accountEmail, {
      forms: prev.forms + 1,
      responses: prev.responses + f.responseCount,
    });
  }
  const accountStats = Array.from(accountMap.entries())
    .map(([email, data]) => ({ email, ...data }))
    .sort((a, b) => b.responses - a.responses);
  const maxAccResponses = Math.max(1, ...accountStats.map((a) => a.responses));

  // Top 5 Forms
  const topForms = [...forms]
    .sort((a, b) => b.responseCount - a.responseCount)
    .slice(0, 5);
  const maxFormResponses = Math.max(1, ...topForms.map((f) => f.responseCount));

  // Responses by Tag
  const tagStats = tags
    .map((tag) => {
      const taggedForms = forms.filter((f) =>
        (formTags[f.id] ?? []).includes(tag.id)
      );
      return {
        id: tag.id,
        label: tag.label,
        count: taggedForms.length,
        responses: taggedForms.reduce((s, f) => s + f.responseCount, 0),
      };
    })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.responses - a.responses)
    .slice(0, 5);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Card 1: Status Health + Tag Breakdown */}
      <div className="card-chai space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white">
            <PieChart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Form Status Health
          </div>
          <span className="font-mono text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
            {totalForms} forms
          </span>
        </div>

        {/* Stacked Health Bar */}
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800">
          {acceptingPct > 0 && (
            <div
              className="bg-emerald-500 transition-all duration-500"
              style={{ width: `${acceptingPct}%` }}
              title={`Accepting: ${accepting}`}
            />
          )}
          {closedPct > 0 && (
            <div
              className="bg-rose-500 transition-all duration-500"
              style={{ width: `${closedPct}%` }}
              title={`Closed: ${closed}`}
            />
          )}
          {legacyPct > 0 && (
            <div
              className="bg-stone-400 transition-all duration-500 dark:bg-zinc-600"
              style={{ width: `${legacyPct}%` }}
              title={`Legacy: ${legacy}`}
            />
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-xl bg-emerald-50 p-2 dark:bg-emerald-500/10">
            <div className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
              <AnimatedNumber value={accepting} />
            </div>
            <div className="text-stone-600 dark:text-zinc-400">Accepting</div>
          </div>
          <div className="rounded-xl bg-rose-50 p-2 dark:bg-rose-500/10">
            <div className="font-mono font-bold text-rose-700 dark:text-rose-300">
              <AnimatedNumber value={closed} />
            </div>
            <div className="text-stone-600 dark:text-zinc-400">Closed</div>
          </div>
          <div className="rounded-xl bg-stone-100 p-2 dark:bg-zinc-800">
            <div className="font-mono font-bold text-stone-700 dark:text-zinc-300">
              <AnimatedNumber value={legacy} />
            </div>
            <div className="text-stone-600 dark:text-zinc-400">Legacy</div>
          </div>
        </div>

        {tagStats.length > 0 && (
          <div className="space-y-1.5 border-t border-stone-100 pt-3 dark:border-zinc-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
              Top Tagged Categories
            </div>
            {tagStats.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between text-xs"
              >
                <span className="font-medium text-stone-700 dark:text-zinc-300">
                  {t.label} ({t.count})
                </span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {t.responses.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Card 2: Responses by Account */}
      <div className="card-chai space-y-3.5 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white">
            <Users className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            Responses by Account
          </div>
          <span className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
            <AnimatedNumber value={totalResponses} /> total
          </span>
        </div>

        <div className="space-y-3">
          {accountStats.map((acc) => {
            const pct = Math.max(
              6,
              Math.round((acc.responses / maxAccResponses) * 100)
            );
            return (
              <div key={acc.email} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-stone-700 dark:text-zinc-300">
                    {acc.email}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-stone-900 dark:text-white">
                    {acc.responses.toLocaleString()}{' '}
                    <span className="font-normal text-stone-400">
                      ({acc.forms})
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${acc.responses > 0 ? pct : 0}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 3: Top 5 Most Active Forms */}
      <div className="card-chai space-y-3.5 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white">
            <TrendingUp className="h-4 w-4 text-amber-500" />
            Top Active Forms
          </div>
          <BarChart3 className="h-4 w-4 text-stone-400" />
        </div>

        <div className="space-y-3">
          {topForms.map((f, idx) => {
            const pct = Math.max(
              6,
              Math.round((f.responseCount / maxFormResponses) * 100)
            );
            return (
              <div key={f.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-stone-700 dark:text-zinc-300">
                    <span className="mr-1.5 font-mono text-[10px] text-stone-400">
                      #{idx + 1}
                    </span>
                    {f.title}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-400">
                    {f.responseCount.toLocaleString()}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.responseCount > 0 ? pct : 0}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.05 }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
