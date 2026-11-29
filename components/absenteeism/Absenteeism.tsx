import styles from './Absenteeism.module.css';
import {
  YEARS,
  ROWS,
  HIGHLIGHT_YEAR,
  BENCHMARK_2023_24,
  rowByGroup,
  rateAt,
  countAt,
  type Cell,
} from './data';

const fmt = (v: number) => v.toFixed(1);

/* ---------- Headline numbers ---------- */

export function ImpactStats() {
  const school = rowByGroup('Schoolwide');
  const state = rowByGroup('Statewide Actual Rate');
  const before = rateAt(school, 2)!;
  const after = rateAt(school, 3)!;
  const fewer = countAt(school, 2)! - countAt(school, 3)!;
  const latest = rateAt(school, 4)!;
  const latestState = rateAt(state, 4)!;

  return (
    <div className={styles.stats}>
      <div className={styles.stat}>
        <span className={styles.statValue}>
          {fmt(before)}% <span className={styles.arrow}>→</span> {fmt(after)}%
        </span>
        <span className={styles.statLabel}>Schoolwide chronic absenteeism, 2022–23 to 2023–24</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statValue}>{fewer}</span>
        <span className={styles.statLabel}>Fewer chronically absent students in one year</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statValue}>
          {fmt(latest)}% <span className={styles.vs}>vs</span> {fmt(latestState)}%
        </span>
        <span className={styles.statLabel}>School vs. statewide rate, 2024–25</span>
      </div>
    </div>
  );
}

/* ---------- Roadmap ---------- */

const ROADMAP = [
  { title: 'Audit & build buy-in', body: 'Review existing policy with teachers and counselors. Make attendance an "our problem" for every adult in the building.' },
  { title: 'Personalize the data', body: 'Track individual students by subgroup and across siblings. Find the real root cause behind each pattern of absence.' },
  { title: 'Reach out with empathy', body: 'Teachers call home instead of emailing. Nurses share what they see. Support replaces punitive truancy language.' },
  { title: 'Connect services', body: 'Counselors, the on-site BRIDGE Center, and state programs for transportation and food. Student-owned action plans.' },
];

export function Roadmap() {
  return (
    <figure className={styles.figure}>
      <ol className={styles.roadmap} aria-label="Four-step roadmap">
        {ROADMAP.map((step, i) => (
          <li key={step.title} className={styles.roadmapStep}>
            <span className={styles.roadmapNum}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.roadmapTitle}>{step.title}</span>
            <span className={styles.roadmapBody}>{step.body}</span>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>The four-part roadmap, in the order we built it.</figcaption>
    </figure>
  );
}

/* ---------- Trend line chart ---------- */

const W = 560;
const H = 300;
const PAD = { top: 20, right: 170, bottom: 40, left: 44 };
const Y_MAX = 22;
const x = (i: number) => PAD.left + (i * (W - PAD.left - PAD.right)) / (YEARS.length - 1);
const y = (v: number) => PAD.top + (1 - v / Y_MAX) * (H - PAD.top - PAD.bottom);

function linePath(values: (number | null)[]) {
  return values
    .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
    .filter(Boolean)
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p}`)
    .join(' ');
}

export function TrendChart() {
  const series = [
    { row: rowByGroup('State Accountability Benchmark'), label: 'State benchmark', cls: styles.lineBenchmark },
    { row: rowByGroup('Statewide Actual Rate'), label: 'Statewide', cls: styles.lineState },
    { row: rowByGroup('Schoolwide'), label: 'Our school', cls: styles.lineSchool },
  ].map((s) => ({ ...s, values: YEARS.map((_, i) => rateAt(s.row, i)) }));

  const ticks = [0, 5, 10, 15, 20];
  const school = series[2];

  return (
    <figure className={styles.figure}>
      <div className={styles.chartScroll}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={styles.svg}
        role="img"
        aria-label="Line chart of chronic absenteeism from 2020–21 to 2024–25. Schoolwide: 5.8, 8.8, 8.1, 5.2, and 6.7 percent. Statewide: 18.1, 16.6, 14.9, and 14.4 percent from 2021–22. State benchmark: 19.8, 18.1, and 17.2 percent from 2021–22 to 2023–24."
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className={styles.grid} />
            <text x={PAD.left - 8} y={y(t)} className={styles.axisLabel} textAnchor="end" dominantBaseline="middle">
              {t}%
            </text>
          </g>
        ))}
        {YEARS.map((yr, i) => (
          <text key={yr} x={x(i)} y={H - PAD.bottom + 22} className={styles.axisLabel} textAnchor="middle">
            {yr}
          </text>
        ))}

        {/* Rollout marker: framework launched midway through 2022–23 */}
        <line x1={x(2)} x2={x(2)} y1={PAD.top} y2={H - PAD.bottom} className={styles.marker} />
        <text x={x(2) + 6} y={PAD.top + 4} className={styles.markerLabel} dominantBaseline="hanging">
          Framework launched
        </text>

        {series.map((s) => {
          const lastIdx = s.values.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0).pop()!;
          return (
            <g key={s.label}>
              <path d={linePath(s.values)} className={s.cls} fill="none" />
              {s.values.map((v, i) =>
                v === null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={s === school ? 4.5 : 3} className={s.cls} />
              )}
              <text x={x(lastIdx) + 10} y={y(s.values[lastIdx]!)} className={styles.seriesLabel} dominantBaseline="middle">
                {s.label} {fmt(s.values[lastIdx]!)}%
              </text>
            </g>
          );
        })}

        {school.values.map((v, i) =>
          v === null || i === YEARS.length - 1 ? null : (
            <text key={`v${i}`} x={x(i)} y={y(v) - 12} className={styles.pointLabel} textAnchor="middle">
              {fmt(v)}%
            </text>
          )
        )}
      </svg>
      </div>
      <figcaption className={styles.caption}>
        Chronic absenteeism, our school against the state. Statewide rates also fell over this period.
      </figcaption>
    </figure>
  );
}

/* ---------- Subgroup before/after ---------- */

const SUBGROUPS = [
  'Schoolwide',
  'Economically Disadvantaged',
  'Black or African American',
  'Hispanic',
  'Students with Disabilities',
  'White',
  'Two or More Races',
  'Male',
  'Female',
  'Asian, Native Hawaiian, or Pacific Islander',
];
const SCALE_MAX = 26;
const pct = (v: number) => `${(v / SCALE_MAX) * 100}%`;

export function SubgroupChange() {
  const rows = SUBGROUPS.map((g) => {
    const row = rowByGroup(g);
    return { label: row.short, before: rateAt(row, 2)!, after: rateAt(row, 3)!, isSchool: g === 'Schoolwide' };
  });

  return (
    <figure className={styles.figure}>
      <div className={styles.legend} aria-hidden="true">
        <span><span className={`${styles.dot} ${styles.dotBefore}`} /> 2022–23</span>
        <span><span className={`${styles.dot} ${styles.dotAfter}`} /> 2023–24</span>
        <span><span className={styles.benchKey} /> State benchmark ({BENCHMARK_2023_24}%)</span>
      </div>
      <ul className={styles.dumbbells}>
        {rows.map((r) => {
          const lo = Math.min(r.before, r.after);
          const hi = Math.max(r.before, r.after);
          const rose = r.after > r.before;
          return (
            <li
              key={r.label}
              className={`${styles.dbRow} ${r.isSchool ? styles.dbSchool : ''}`}
              aria-label={`${r.label}: ${fmt(r.before)}% in 2022–23, ${fmt(r.after)}% in 2023–24`}
            >
              <span className={styles.dbLabel}>{r.label}</span>
              <span className={styles.dbTrack} aria-hidden="true">
                <span className={styles.dbBench} style={{ left: pct(BENCHMARK_2023_24) }} />
                <span className={`${styles.dbBar} ${rose ? styles.dbBarRose : ''}`} style={{ left: pct(lo), width: pct(hi - lo) }} />
                <span className={`${styles.dot} ${styles.dotBefore} ${styles.dbDot}`} style={{ left: pct(r.before) }} />
                <span className={`${styles.dot} ${styles.dotAfter} ${styles.dbDot}`} style={{ left: pct(r.after) }} />
              </span>
              <span className={styles.dbValues} aria-hidden="true">
                {fmt(r.before)} → <strong>{fmt(r.after)}%</strong>
              </span>
            </li>
          );
        })}
      </ul>
      <figcaption className={styles.caption}>
        Change by student group in the first full year of the framework. English / Multilingual Learners
        (2 students to 1) are left out of this chart because the group is too small to read as a rate.
      </figcaption>
    </figure>
  );
}

/* ---------- Tiered intervention ---------- */

const TIERS = [
  { range: 'Up to 4', label: 'Investigate', body: 'The school conducts an investigation—including parent contact—to determine the cause of the absences, develops an action plan as necessary, and contacts external authorities or agencies as appropriate.' },
  { range: '5 to 9', label: 'Revise & refer', body: 'The school conducts a follow-up investigation with parents, evaluates and revises the action plan to include referrals, consultations, or assessments, and cooperates with law enforcement and support agencies as needed.' },
  { range: '10+', label: 'Truancy', body: 'The student is legally considered truant. For students within compulsory school ages, the district makes a determination regarding referral to the court program, consulting with parents and proceeding in accordance with N.J.A.C. 6A:16-7.6 and N.J.S.A. 18A:38-25 (Compelling Attendance at School).' },
];

export function TierLadder() {
  return (
    <figure className={styles.figure}>
      <ol className={styles.tiers}>
        {TIERS.map((t, i) => (
          <li key={t.range} className={`${styles.tier} ${styles[`tier${i + 1}`]}`}>
            <span className={styles.tierRange}>
              {t.range}
              <span className={styles.tierUnit}>unexcused absences</span>
            </span>
            <span className={styles.tierText}>
              <span className={styles.tierLabel}>{t.label}</span>
              {t.body}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>Each tier builds on the one before it. Counts are cumulative for the school year.</figcaption>
    </figure>
  );
}

/* ---------- Full data table ---------- */

function formatCell(c: Cell) {
  if (c === null) return '—';
  if (c === 'suppressed') return '*';
  return c.count === null ? `${fmt(c.rate)}% (*)` : `${fmt(c.rate)}% (${c.count})`;
}

export function AttendanceTable() {
  return (
    <figure className={styles.figure}>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Chronic absenteeism by student group, scrollable">
        <table className={styles.table}>
          <caption className={styles.srOnly}>Chronic absenteeism rate (and number of students) by student group, 2020–21 to 2024–25</caption>
          <thead>
            <tr>
              <th scope="col">Student group</th>
              {YEARS.map((yr, i) => (
                <th key={yr} scope="col" className={i === HIGHLIGHT_YEAR ? styles.hl : undefined}>{yr}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.group} className={row.kind === 'reference' ? styles.refRow : undefined}>
                <th scope="row">{row.group}</th>
                {row.cells.map((c, i) => (
                  <td key={i} className={i === HIGHLIGHT_YEAR ? styles.hl : undefined}>{formatCell(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className={styles.caption}>
        * Suppressed by NJDOE because the group is small. Groups suppressed in every year (American
        Indian/Alaska Native, Non-Binary, Foster Care, Migrant) are left out. The highlighted column is the
        first full year of the framework.
      </figcaption>
    </figure>
  );
}
