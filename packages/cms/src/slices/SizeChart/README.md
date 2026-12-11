# SizeChart

Height x width lookup grids (the cell where they meet is the length), with optional circled examples and dotted guide lines.

## Fields

| Field                                         | Type               | Notes                                                                           |
| --------------------------------------------- | ------------------ | ------------------------------------------------------------------------------- |
| `height_label`, `width_label`, `length_label` | Text               | Axis names, shared by every chart in the slice                                  |
| `charts`                                      | Group (repeatable) | One entry per chart. Charts sit side by side and wrap on narrow screens         |
| `charts.heading`                              | Text               | Badge above the chart, for example `Unit (cm)`                                  |
| `charts.table`                                | Table              | Heights in the first column, widths in the **last** row, bottom-left cell empty |
| `charts.highlights`                           | Text               | `91x76, 60x50` (height x width). A value that is not in the table marks nothing |

## Table layout

| 44  | 120 | 115 |
| --- | --- | --- |
| 40  | 125 | 120 |
|     | 5   | 10  |
