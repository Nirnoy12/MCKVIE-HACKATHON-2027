# Core Team (src/data/team.json)

Edit `src/data/team.json` to add, remove or update members. Cards appear in file order.

| Field | What it does |
| --- | --- |
| `name` | Required. |
| `role`, `affiliation`, `tag` | Lines in the profile view. Leave `""` to hide. |
| `about` | The member's contribution. Use `\n` for a new paragraph. |
| `image` | Path from `public/`, for example `/team/jane.webp`. |
| `linkedin`, `github` | Full profile URL. Leave `""` to hide. |

Photos: portrait orientation, about 560 x 604, face centred. They are printed in halftone.
The current `.webp` files are placeholders with initials: overwrite one with a real photo of the same name and nothing else needs to change.
