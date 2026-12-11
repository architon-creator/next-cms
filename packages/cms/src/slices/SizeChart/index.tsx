import { asText, Content, isFilled, TableField } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type SizeChartProps = SliceComponentProps<Content.SizeChartSlice>;

/**
 * Turns the table into plain text rows. The last row holds the widths,
 * the first column holds the heights.
 */
function toRows(table: TableField<"filled">): string[][] {
  return [...(table.head?.rows ?? []), ...table.body.rows].map((row) =>
    row.cells.map((cell) => asText(cell.content).trim()),
  );
}

/** "91x76, 60x50" -> the row and column of each marked cell. A typo marks nothing. */
function toPoints(highlights: string | null, rows: string[][]) {
  const last = rows.length - 1;

  return (highlights ?? "")
    .split(",")
    .map((pair) => {
      const [height, width] = pair.split(/x/i).map((value) => value.trim());
      return {
        r: rows.findIndex((row, index) => index < last && row[0] === height),
        c: width ? rows[last].indexOf(width) : -1,
      };
    })
    .filter((point) => point.r >= 0 && point.c > 0);
}

function Chart({ rows, highlights }: { rows: string[][]; highlights: string | null }) {
  const last = rows.length - 1;
  const points = toPoints(highlights, rows);

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-center text-sm font-semibold">
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((text, c) => {
                // dotted line from the height label to the marked cell
                const across = points.some((p) => p.r === r && c <= p.c);
                // dotted line from the marked cell down to the width label
                const down = points.some((p) => p.c === c && r >= p.r);
                const circle =
                  points.some((p) => p.r === r && (c === 0 || p.c === c)) ||
                  (r === last && points.some((p) => p.c === c));

                return (
                  <td key={c} className="relative h-9 min-w-10 px-1">
                    {across ? (
                      <span
                        aria-hidden
                        className="absolute top-1/2 border-t-2 border-dotted border-primary"
                        style={{
                          left: c === 0 ? "50%" : 0,
                          right: points.some((p) => p.r === r && p.c > c) ? 0 : "50%",
                        }}
                      />
                    ) : null}
                    {down ? (
                      <span
                        aria-hidden
                        className="absolute left-1/2 border-l-2 border-dotted border-primary"
                        style={{
                          top: points.some((p) => p.c === c && p.r < r) ? 0 : "50%",
                          bottom: r === last ? "50%" : 0,
                        }}
                      />
                    ) : null}
                    <span
                      className={`relative inline-grid place-items-center rounded-full bg-muted ${
                        circle ? "size-8 border-2 border-primary" : "px-0.5"
                      } ${c > 0 && r < last ? "text-primary" : "text-foreground"}`}
                    >
                      {text}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SizeChart({ slice }: SizeChartProps) {
  const { height_label, width_label, length_label, charts } = slice.primary;

  return (
    <section
      className="mt-6 flex flex-wrap items-start gap-6"
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      {charts.map((chart, index) =>
        isFilled.table(chart.table) ? (
          <figure key={index} className="max-w-full rounded bg-muted p-4">
            {chart.heading ? (
              <figcaption className="mb-4 inline-block rounded bg-primary px-2 py-1 font-bold text-primary-foreground">
                {chart.heading}
              </figcaption>
            ) : null}

            <div className="flex justify-between gap-4 font-bold">
              <span>{height_label}</span>
              <span className="text-primary">{length_label}</span>
            </div>

            <Chart rows={toRows(chart.table)} highlights={chart.highlights} />

            <p className="m-0 text-right font-bold">{width_label}</p>
          </figure>
        ) : null,
      )}
    </section>
  );
}
