# Eleven Eleven

An early-stage, canvas-based soccer tactics board built with Angular 13. A soccer field is drawn on an HTML canvas, and players can be selected and moved with the mouse.

## Overview

- Models for the field, ball, teams, formations, strategies, player roles and actions (`src/app/models`)
- A small game engine (game loop, commands, goals, vectors, positions) in `src/app/models/engine`
- `FieldMeasurements.png` documents the field dimensions used

Status: experimental prototype.

## Running

```bash
npm ci
ng serve   # http://localhost:4200/
ng test    # unit tests
```

## License

This project is free to use and fork for non-commercial purposes under the terms of the [LICENSE](LICENSE) (MIT License with Commons Clause). The Commons Clause prohibits selling the software, including offering it as a paid hosted, SaaS or support service, without a separate commercial license. For commercial inquiries, contact mgg.isco@gmail.com.
