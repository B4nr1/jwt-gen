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

## 7. Build to android

```powershell
# Java из Android Studio (JBR)
[System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Android\Android Studio\jbr", "User")

# Android SDK / NDK
[System.Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LocalAppData\Android\Sdk", "User")
$VERSION = Get-ChildItem -Name "$env:LocalAppData\Android\Sdk\ndk" | Select-Object -Last 1
[System.Environment]::SetEnvironmentVariable("NDK_HOME", "$env:LocalAppData\Android\Sdk\ndk\$VERSION", "User")
[System.Environment]::GetEnvironmentVariables("User").GetEnumerator() | % { Set-Item -Path "Env:\$($_.key)" -Value $_.value }
```

```bash
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npx tauri android init
```

## 8. debug to android

```bash
npx ng serve --host 0.0.0.0 --port 4200 --disable-host-check
npx tauri android dev
```

## 8. build release to android