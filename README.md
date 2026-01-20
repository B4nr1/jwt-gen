## 1. Project structure

```
.
├── src/         # Angular frontend
├── src-tauri/   # Rust backend (Tauri)
```

## 2. Prerequisites

Рекомендуемые версии:
- **Node.js**: 18.13 LTS или выше.
- **Rust**: stable через `rustup`.
- **Windows toolchain**: Visual Studio Build Tools с workload **Desktop development with C++** (MSVC).

## 3. Installation

### Bash (Linux/macOS/WSL)

```bash
npm install
# если tauri-cli не установлен
cargo install tauri-cli
```

## 4. Development run

Запуск в dev-режиме:

```bash
npm run tauri dev
```

При старте:
- Angular dev-server компилирует и поднимает UI.
- Tauri запускает desktop-обертку и подключается к dev-серверу фронтенда.

## 5. Build

Production-сборка:

```bash
npm run tauri build
```

Результат сборки:
- Windows `.exe` появляется в `src-tauri/target/release/bundle/`.

