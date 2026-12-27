// Hand-picked shoreline on the 1536 × 1024 frontispiece. Approximate the
// stretches obscured by the arm and close the inlet at the right frame edge.
export const shoreline = [
  [1330,756], [1354,728], [1396,709], [1398,693], [1365,682], [1372,661],
  [1422,635], [1450,595], [1502,587], [1536,569], [1536,541], [1484,533],
  [1472,505], [1447,511], [1446,542], [1413,542], [1383,526], [1327,530],
  [1278,547], [1263,580], [1200,603], [1145,601], [1103,589], [1079,612],
  [1114,641], [1042,672], [987,678], [948,655], [900,647], [859,670],
  [900,703], [851,704], [794,744], [779,779], [798,794], [867,794],
  [909,807], [973,795], [1002,815], [964,845], [963,872], [947,909],
  [1043,928], [1104,883], [1148,879], [1212,824], [1269,818], [1284,793],
  [1328,788], [1346,769],
] as const;

// A uniform drawing scale in arbitrary grid units, with positive y upwards.
// No map projection or physical area is implied.
export const lake = shoreline.map(([x, y]) =>
  [(x - 760) * 18 / 1000, (1000 - y) * 18 / 1000] as const);
