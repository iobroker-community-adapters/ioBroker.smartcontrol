Optional. Conditions you can pick in zones and time triggers (someone home, holiday, …).

| Column | Required | Description |
|--------|:--------:|-------------|
| Active | Yes | Row on/off. **Further options**: also validate inactive rows. |
| Name | Yes | e.g. `Holiday today`. |
| State of condition | Yes | e.g. `javascript.0.Holiday.isHolidayToday`. |
| State value | Yes | `true`/`false`, number or text. Before numbers: `<`, `>`, `>=`, `<=`. Outer spaces/quotes are stripped. |
