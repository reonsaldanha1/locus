import { GraduationCap, Languages, Users } from 'lucide-react';
import type { ResidentBreakdown } from '../types/locus';

interface ResidentBreakdownPanelProps {
  residents?: ResidentBreakdown;
}

export function ResidentBreakdownPanel({ residents }: ResidentBreakdownPanelProps) {
  if (!residents) return null;

  const total = Math.max(1, residents.students + residents.workers);
  const studentPct = Math.round((residents.students / total) * 100);
  const workerPct = 100 - studentPct;

  const topCourses = Object.entries(residents.courses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const maxCourse = Math.max(1, topCourses[0]?.[1] ?? 1);

  const topLanguages = Object.entries(residents.languages ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const maxLang = Math.max(1, topLanguages[0]?.[1] ?? 1);

  return (
    <div className="mt-2.5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-3 text-[11px] dark:border-white/10 dark:bg-[#12121a]">
      {/* Students vs Workers Split */}
      <div>
        <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3 w-3 text-[#36338B] dark:text-indigo-400" aria-hidden="true" />
            Residents Mix ({total} total)
          </span>
          <span className="tabular-nums text-[10px] text-slate-500 dark:text-slate-400">
            {studentPct}% Students · {workerPct}% Workers
          </span>
        </div>
        <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="bg-[#36338B] dark:bg-indigo-500"
            style={{ width: `${studentPct}%` }}
            aria-label={`${studentPct}% Students`}
          />
          <div
            className="bg-emerald-600 dark:bg-emerald-400"
            style={{ width: `${workerPct}%` }}
            aria-label={`${workerPct}% Workers`}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Top Courses */}
        <div>
          <p className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
            <GraduationCap className="h-3 w-3 text-[#36338B] dark:text-indigo-400" aria-hidden="true" />
            Top Courses
          </p>
          <div className="mt-1.5 space-y-1.5">
            {topCourses.map(([course, count]) => (
              <div key={course}>
                <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400">
                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">{course}</span>
                  <span className="tabular-nums">{count}</span>
                </div>
                <div className="mt-0.5 h-1 w-full rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#36338B] dark:bg-indigo-400"
                    style={{ width: `${Math.round((count / maxCourse) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Languages */}
        {topLanguages.length > 0 && (
          <div>
            <p className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
              <Languages className="h-3 w-3 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              Spoken Languages
            </p>
            <div className="mt-1.5 space-y-1.5">
              {topLanguages.map(([lang, count]) => (
                <div key={lang}>
                  <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400">
                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">{lang}</span>
                    <span className="tabular-nums">{count}</span>
                  </div>
                  <div className="mt-0.5 h-1 w-full rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
                      style={{ width: `${Math.round((count / maxLang) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
