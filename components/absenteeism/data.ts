// Single source for every chart and table in the chronic absenteeism post.
// Values are chronic absenteeism rates (%) with student counts; null = not reported,
// 'suppressed' = hidden by NJDOE for small group size.

export const YEARS = ['2020–21', '2021–22', '2022–23', '2023–24', '2024–25'] as const;

export type Cell = { rate: number; count: number | null } | 'suppressed' | null;

export interface Row {
  group: string;
  short: string;
  kind: 'reference' | 'school';
  cells: Cell[];
}

const r = (rate: number, count: number | null = null): Cell => ({ rate, count });
const S = 'suppressed' as const;

export const ROWS: Row[] = [
  { group: 'Statewide Actual Rate', short: 'Statewide', kind: 'reference', cells: [null, r(18.1), r(16.6), r(14.9), r(14.4)] },
  { group: 'State Accountability Benchmark', short: 'State benchmark', kind: 'reference', cells: [null, r(19.8), r(18.1), r(17.2), null] },
  { group: 'Schoolwide', short: 'Schoolwide', kind: 'school', cells: [r(5.8, 173), r(8.8, 254), r(8.1, 227), r(5.2, 141), r(6.7, 181)] },
  { group: 'White', short: 'White', kind: 'school', cells: [r(7.5, 53), r(13.4, 82), r(11.9, 64), r(9.0, 44), r(12.1, 53)] },
  { group: 'Hispanic', short: 'Hispanic', kind: 'school', cells: [r(21.9, 51), r(22.8, 61), r(17.9, 46), r(10.9, 29), r(14.1, 35)] },
  { group: 'Black or African American', short: 'Black or African American', kind: 'school', cells: [r(15.0, 34), r(14.6, 31), r(20.3, 38), r(12.0, 22), r(13.2, 26)] },
  { group: 'Asian, Native Hawaiian, or Pacific Islander', short: 'Asian, Native Hawaiian, or Pacific Islander', kind: 'school', cells: [r(1.6, 29), r(4.0, 69), r(4.2, 73), r(2.3, 40), r(3.5, 62)] },
  { group: 'Two or More Races', short: 'Two or More Races', kind: 'school', cells: [r(8.3), r(18.0), r(9.8), r(10.7), r(9.3)] },
  { group: 'Economically Disadvantaged', short: 'Economically Disadvantaged', kind: 'school', cells: [r(20.2, 58), r(24.6, 67), r(24.3, 73), r(12.7, 46), r(16.5, 75)] },
  { group: 'Students with Disabilities', short: 'Students with Disabilities', kind: 'school', cells: [r(20.7, 64), r(25.4, 72), r(21.9, 61), r(16.7, 45), r(23.3, 67)] },
  { group: 'English / Multilingual Learners', short: 'English / Multilingual Learners', kind: 'school', cells: [r(11.1, 2), r(16.7, 4), r(9.5, 2), r(3.7, 1), r(16.7, 6)] },
  { group: 'Female', short: 'Female', kind: 'school', cells: [r(5.2), r(8.3), r(7.5), r(4.4), r(5.4)] },
  { group: 'Male', short: 'Male', kind: 'school', cells: [r(6.3), r(9.3), r(8.5), r(5.8), r(8.0)] },
  { group: 'Homeless Students', short: 'Homeless Students', kind: 'school', cells: [S, r(41.7, 5), S, S, S] },
  { group: 'Military-Connected Students', short: 'Military-Connected Students', kind: 'school', cells: [r(30.0, 3), S, S, r(18.2, 2), S] },
];

export const HIGHLIGHT_YEAR = 3; // 2023–24, first full year of the framework
export const BENCHMARK_2023_24 = 17.2;

export function rowByGroup(group: string): Row {
  const row = ROWS.find((x) => x.group === group);
  if (!row) throw new Error(`absenteeism data: no row named "${group}"`);
  return row;
}

export function rateAt(row: Row, yearIndex: number): number | null {
  const c = row.cells[yearIndex];
  return c && c !== 'suppressed' ? c.rate : null;
}

export function countAt(row: Row, yearIndex: number): number | null {
  const c = row.cells[yearIndex];
  return c && c !== 'suppressed' ? c.count : null;
}
