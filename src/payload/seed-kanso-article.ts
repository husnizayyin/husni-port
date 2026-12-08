import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';
import { slugify } from '../lib/slugify';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface SeedImage {
  src: string;
  alt: string;
  caption: string;
}

interface SeedCodeBlock {
  filename: string;
  language: string;
  snippet: string;
}

interface SeedSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  quote?: string;
  images?: SeedImage[];
  code?: SeedCodeBlock;
}

export const KANSO_ARTICLE_SEED = {
  title:
    'Building Kanso in Rust & Tauri v2: Remote Smartphone Control, Zero-Touch Unlock, and Stealth Screen-Off on Linux',
  slug: 'building-kanso-rust-tauri-v2-remote-phone-mirror-linux',
  subtitle:
    'How I engineered Kanso—a lightweight Linux desktop app built with Rust, Tauri v2, scrcpy, GNOME Keyring, and BlueZ Bluetooth HID—to wake, unlock, and mirror Android & iOS devices from Ubuntu while keeping the physical phone screen completely dark.',
  excerpt:
    'Every time you pick up your phone to read a 6-digit OTP or check a Slack ping, you risk losing 20 minutes of deep focus. Here is how I built Kanso in Rust and Tauri v2 to mirror, remotely unlock, and control Android and iOS directly from Ubuntu Linux—with Stealth Screen-Off and Monochrome E-Ink focus mode.',
  category: 'Full-Stack & DevOps',
  publishedAt: '08 Dec 2026',
  publishedIso: '2026-12-08',
  readTime: '15 min read',
  featured: true,
  accent: '#F59E0B',
  liveUrl: 'https://husnizayn.com',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Explore More Engineering Case Notes on husnizayn.com',
  heroImage: {
    localPath: '/articles/kanso-rust-desktop/02-stealth-screen-off-workflow.jpg',
    alt: 'Kanso Rust and Tauri v2 Linux desktop workspace showing a powered-off Stealth Screen-Off smartphone on a minimalist dark desk beside an Ubuntu monitor displaying the Monochrome E-Ink floating phone mirror and code editor',
    caption:
      'Kanso brings seamless smartphone mirroring, zero-touch remote unlock, and Stealth Screen-Off focus workflows to Ubuntu Linux using Rust, Tauri v2, scrcpy, and BlueZ.',
  },
  tags: [
    'Rust',
    'Tauri v2',
    'Linux',
    'Ubuntu',
    'scrcpy',
    'Bluetooth HID',
    'System Architecture',
    'TypeScript',
    'Remote Work',
    'Developer Productivity',
  ],
  seo: {
    metaTitle: 'Building Kanso in Rust & Tauri v2: Linux Phone Remote | Husni Zayn',
    metaDescription:
      'How I built Kanso with Rust, Tauri v2, scrcpy, and BlueZ Bluetooth HID to mirror, unlock, and control Android & iOS from Ubuntu with Stealth Screen-Off.',
    keywords: [
      'Rust Tauri v2 desktop app',
      'Kanso Linux phone mirror',
      'scrcpy Rust Ubuntu Wayland',
      'BlueZ Bluetooth HID Rust bluer',
      'remote unlock Android ADB Rust',
      'GNOME Keyring Rust keyring crate',
      'Stealth Screen-Off scrcpy',
      'Linux developer productivity tool',
      'Husni Zayyin Ansori',
      'husnizayn',
    ],
  },
  keyTakeaways: [
    'Rust + Tauri v2 delivers a tiny, sub-second-startup Linux desktop utility with direct access to ADB, scrcpy, D-Bus BlueZ, and GNOME Secret Service—without Electron RAM overhead.',
    'Zero-Touch Remote Unlock combines ADB keyevents and resolution-aware swipes for Android with a pure-Rust Bluetooth SIG HOGP (HID over GATT) keyboard emulator via the bluer crate for iOS.',
    'Device PINs never touch disk in plaintext: Kanso encrypts and retrieves credentials natively through GNOME Keyring using the Rust keyring crate.',
    'Pairing scrcpy --turn-screen-off (Stealth Screen-Off) with a Monochrome E-Ink filter and Focus Shield turns smartphone mirroring into a distraction-free deep work workspace.',
  ],
  sections: [
    {
      heading: 'Why I Built Kanso: The Context-Switching Tax of Picking Up Your Phone',
      paragraphs: [
        'If you work remotely as a software engineer on Linux, you know this exact trap. You are thirty minutes deep into debugging a tricky PostgreSQL migration or tracing an API race condition. Suddenly, your staging environment asks for a six-digit 2FA OTP, or a banking app needs a quick approval, or a client sends a voice note on WhatsApp. You reach across your desk, pick up your phone, unlock it, read the code—and somehow fifteen minutes later you are scrolling through short-form videos wondering what variable you were inspecting.',
        'macOS users recently got iPhone Mirroring built straight into the OS. Windows users have Phone Link. On Ubuntu Linux, however, the experience has always felt fragmented. Yes, `scrcpy` is one of the greatest open-source engineering achievements ever written, and `adb` gives you raw command-line power over Android. Yet out of the box, they still expect you to juggle terminal flags, manually unlock a sleeping screen, keep your phone lit up on the desk like a neon billboard, and figure out iOS workflows entirely on your own.',
        'I wanted something calmer, sharper, and intentionally designed for deep engineering work. I named the project **Kanso**—inspired by the Japanese aesthetic principle of simplicity and the elimination of clutter. The goal was straightforward on paper, yet surprisingly deep at the systems level: let me press a single global shortcut (`Super+Shift+P`) on Ubuntu, wake and unlock my phone remotely even when its screen is off, interact with it inside a sleek floating canvas on my monitor, copy OTP codes automatically to my Ubuntu clipboard, and keep the physical phone screen completely black on my desk so I never feel the urge to pick it up.',
        'In this engineering case note, I will walk through how I architected and built **Kanso** from scratch on Ubuntu using **Rust**, **Tauri v2**, **React + TypeScript**, **`scrcpy 3.3.4`**, **GNOME Keyring**, and **BlueZ Bluetooth HID (`bluer`)**—including the exact systems challenges I ran into, the real Rust code behind the scenes, and the design philosophy that turned a utility script into a native `.deb` Linux desktop application.',
      ],
      quote:
        'The best productivity tool does not ask you to have more willpower. It removes the physical friction that breaks your flow and removes the visual triggers that hijack your attention.',
    },
    {
      heading: 'Choosing Rust and Tauri v2 Over Electron for a Native Linux Utility',
      paragraphs: [
        'Whenever you build a cross-platform or Linux desktop utility that needs a modern UI, the first architectural fork in the road is **Electron vs. Tauri**. I have shipped plenty of TypeScript and Node.js applications in production, so Electron was the familiar option. For Kanso, though, Electron violated the core premise of the product.',
        'Kanso is meant to live quietly in your Ubuntu system tray all day—always ready at the press of `Super+Shift+P`, always watching for incoming OTPs, and always holding lightweight async handles to ADB or BlueZ. Shipping a bundled Chromium runtime and a separate Node.js process just to wrap a 410×840 floating phone canvas would have burned 250–400 MB of idle RAM and added noticeable cold-start latency. Worse, talking directly to Linux D-Bus (`org.bluez`), GNOME Secret Service (`libsecret`), and native child processes from Node.js usually means fighting brittle native C++ N-API addons that break across Ubuntu upgrades.',
        'Switching to **Rust + Tauri v2** solved all three problems in one stroke. Tauri v2 renders the frontend using the system WebKitGTK 4.1 engine already installed on Ubuntu while running the entire systems layer as a compiled native Rust binary. Memory overhead stays tiny, startup feels instantaneous, and the Rust crate ecosystem gives you first-class, strongly typed bindings to Linux internals.',
        'Even more importantly, Rust forced me to model every hardware failure mode explicitly. Phones disconnect mid-swipe. Wireless ADB sockets drop when Wi-Fi roams. Bluetooth adapters might be powered off or blocked by `rfkill`. With `thiserror`, `tokio`, and `Result<T, KansoError>`, every single failure path is caught cleanly in Rust and surfaced to the React UI as a calm, actionable status message instead of an unhandled promise rejection.',
      ],
      bullets: [
        '**Tauri v2 (`tauri 2.x`)**: Native system tray (`tray-icon`), frameless transparent window support, global shortcuts (`tauri-plugin-global-shortcut`), clipboard manager, and desktop notifications.',
        '**Tokio Async Runtime**: Non-blocking orchestration of `adb` subprocesses, background OTP polling, `scrcpy` lifecycle management, and Bluetooth GATT event loops.',
        '**`bluer 0.17` (`bluetoothd`)**: Official Rust bindings to the Linux BlueZ D-Bus stack, enabling Kanso to advertise a real Bluetooth Low Energy HID Keyboard profile directly from Ubuntu.',
        '**`keyring 3` (`sync-secret-service`, `crypto-rust`)**: Native integration with GNOME Keyring / Linux Secret Service so unlock PINs are encrypted at rest by the OS.',
        '**React + TypeScript + Tailwind CSS**: Rapid iteration on a calm, editorial "Floating Spatial Slab" interface with zero visual clutter.',
      ],
    },
    {
      heading: 'System Architecture: Bridging React, Tauri IPC, ADB, scrcpy, and BlueZ',
      paragraphs: [
        'Before writing a single UI component, I drew a strict boundary between presentation and hardware orchestration. The React frontend never spawns shell commands, never stores PINs in `localStorage`, and never parses raw `dumpsys` output. Instead, the frontend communicates strictly through typed Tauri IPC commands (`invoke`) and listens to structured backend events (`kanso:global-wake-toggle`, `kanso:tray-wake-unlock`, `kanso:otp-detected`).',
        'Inside `src-tauri/src/`, I split the Rust backend into six focused modules, each owning one clear responsibility. Keeping these boundaries tight made compiling, testing, and debugging dramatically easier—especially when iterating on Wayland/X11 window behavior alongside Bluetooth GATT descriptors.',
        'Here is how the modular backend is organized in production:',
      ],
      bullets: [
        '**`lib.rs` & `main.rs`**: Bootstraps Tauri v2, registers global shortcuts (`Super+Shift+P`), builds the Ubuntu System Tray menu, injects shared async state (`AndroidBridgeState`, `BluetoothHidState`, `IosBridgeState`), and spawns the background OTP & foreground-app watcher.',
        '**`android_bridge.rs`**: Handles USB and Wireless ADB discovery (`adb devices -l`), automatic `adb tcpip 5555` wireless handoff using `adb shell ip route`, mDNS wireless pairing, `scrcpy 3.3.4` session lifecycle, touch/swipe/text injection, and live frame capture.',
        '**`bluer_hid.rs`**: Registers a standard Bluetooth SIG **HOGP (HID over GATT Profile)** keyboard service over BlueZ D-Bus so Ubuntu can pair with an iPhone or iPad as a hardware Bluetooth keyboard.',
        '**`unlock_engine.rs`**: Coordinates multi-step wake-and-unlock pipelines for both Android (ADB wake → resolution-scaled swipe → Keyring PIN → Enter → Stealth Screen-Off) and iOS (HID Spacebar wake → passcode keystrokes → Enter).',
        '**`keyring_store.rs`**: Thin, auditable wrapper around the Linux Secret Service (`app.kanso.desktop`) for storing, checking, and deleting encrypted device PINs.',
        '**`ios_bridge.rs` & `error.rs`**: Manages iOS device discovery/mirror receiver coordination and centralizes typed error serialization back to TypeScript.',
      ],
      images: [
        {
          src: '/articles/kanso-rust-desktop/01-kanso-system-architecture.jpg',
          alt: 'Kanso Linux desktop system architecture diagram illustrating the React TypeScript Floating Spatial Slab UI communicating via Tauri v2 IPC to Rust modules android_bridge.rs, bluer_hid.rs, unlock_engine.rs, and keyring_store.rs',
          caption:
            'Figure 1 — Clean separation of concerns in Kanso: the React UI stays stateless and editorial while compiled Rust modules own ADB, scrcpy, BlueZ GATT, and GNOME Keyring.',
        },
      ],
    },
    {
      heading: 'Zero-Touch Wake & Remote Unlock: Android ADB vs. iOS Bluetooth HID',
      paragraphs: [
        'The single feature that separates Kanso from a basic mirroring wrapper is **Zero-Touch Remote Unlock**. Anyone who has used `scrcpy` daily knows the annoying ritual: your phone is sitting face-down on your desk with the screen locked, so before you can even start mirroring, you have to reach over, press the power button, and type your PIN or touch the fingerprint sensor. The moment you pick up the phone, the whole point of hands-free focus is already lost.',
        'Solving remote unlock cleanly required two completely different engineering paths because Android and iOS expose vastly different control surfaces.',
        'On **Android**, ADB gives us deterministic state inspection. Before firing any input, `unlock_engine.rs` checks whether the display is off (`dumpsys power`) and whether the keyguard lockscreen is active (`dumpsys window` looking for `mShowingLockscreen=true` or `isStatusBarKeyguard=true`). If the phone is asleep or locked, Kanso sends `KEYCODE_WAKEUP` (`224`), waits 300ms for the compositor to initialize, dynamically queries the device screen resolution so the swipe-up gesture scales cleanly across any aspect ratio (from 78% height up to 25% height), retrieves the encrypted PIN from GNOME Keyring, injects it via `adb shell input text`, and confirms with `KEYCODE_ENTER` (`66`).',
        'Immediately after the lockscreen clears, if **Stealth Screen-Off** is enabled, Kanso launches `scrcpy` with `--turn-screen-off` and `--stay-awake`. Within a fraction of a second, the physical OLED panel on your desk goes completely dark while your mirrored canvas on Ubuntu remains bright, sharp, and 60fps responsive.',
      ],
      code: {
        filename: 'src-tauri/src/unlock_engine.rs',
        language: 'rust',
        snippet: `#[tauri::command]
pub async fn wake_and_unlock_android(
    serial: String,
    stealth_screen_off: bool,
    android_state: State<'_, AndroidBridgeState>,
) -> KansoResult<UnlockReport> {
    let screen_on = is_android_screen_on(&serial).await;
    let keyguard_locked = is_android_keyguard_locked(&serial).await;
    let mut woke_screen = false;

    if !screen_on || keyguard_locked {
        // 1. Wake up display (KEYCODE_WAKEUP = 224)
        run_adb_for_device(&serial, &["shell", "input", "keyevent", "224"]).await?;
        woke_screen = true;
        tokio::time::sleep(std::time::Duration::from_millis(300)).await;

        // 2. Resolution-aware swipe up to reveal PIN screen
        let (w, h) = get_android_resolution(&serial).await;
        let cx = (w / 2).to_string();
        let y_start = ((h as f32) * 0.78) as u32;
        let y_end = ((h as f32) * 0.25) as u32;
        run_adb_for_device(
            &serial,
            &["shell", "input", "swipe", &cx, &y_start.to_string(), &cx, &y_end.to_string(), "250"],
        )
        .await?;
        tokio::time::sleep(std::time::Duration::from_millis(350)).await;

        // 3. Load PIN from GNOME Keyring & inject via ADB
        let pin = load_pin(&serial, "android")?;
        run_adb_for_device(&serial, &["shell", "input", "text", &pin]).await?;
        tokio::time::sleep(std::time::Duration::from_millis(150)).await;

        // 4. Confirm with ENTER (KEYCODE_ENTER = 66)
        run_adb_for_device(&serial, &["shell", "input", "keyevent", "66"]).await?;
        tokio::time::sleep(std::time::Duration::from_millis(300)).await;
    }

    if stealth_screen_off {
        let opts = ScrcpyOptions {
            turn_screen_off: true,
            stay_awake: true,
            ..ScrcpyOptions::default()
        };
        let _ = start_scrcpy_internal(&android_state, &serial, &opts).await;
    }

    Ok(UnlockReport {
        platform: "android".to_string(),
        device_id: serial,
        woke_screen,
        stealth_active: stealth_screen_off,
        message: "Android device unlocked with Stealth Screen-Off active.".to_string(),
    })
}`,
      },
      images: [
        {
          src: '/articles/kanso-rust-desktop/03-bluetooth-hid-zero-touch-unlock.svg',
          alt: 'Zero-Touch Remote Unlock flow diagram showing Super+Shift+P global shortcut querying GNOME Keyring encrypted PIN vault and branching into Android ADB scrcpy Stealth Off and iOS Rust bluer Bluetooth HID Keyboard paths',
          caption:
            'Figure 2 — One unified unlock flow from the user perspective, backed by two native transport pipelines: ADB + scrcpy on Android and Bluetooth SIG HOGP on iOS.',
        },
      ],
    },
    {
      heading: 'Emulating a Bluetooth HID Keyboard in Pure Rust with BlueZ (bluer)',
      paragraphs: [
        'Unlocking an iPhone from Linux is a completely different puzzle. Unlike Android, iOS does not give you an ADB shell to inject touches or keystrokes over USB without enterprise provisioning or jailbreaking. However, iOS has rock-solid, built-in support for standard **Bluetooth Low Energy HID Keyboards** (the Bluetooth SIG **HOGP — HID over GATT Profile** specification).',
        'That gave me an exciting systems-programming challenge: could my Ubuntu machine advertise itself as a legitimate Bluetooth LE keyboard directly from Rust, pair with an iPhone in iOS Settings, and send real USB HID Boot Keyboard scan codes to wake the screen and type the passcode?',
        'Using the **`bluer`** crate (`0.17` with the `bluetoothd` feature), the answer is a resounding yes. In `src-tauri/src/bluer_hid.rs`, Kanso connects to the local BlueZ daemon over D-Bus, registers a GATT Application exposing the standard **HID Service (`0x1812`)** along with its required characteristics—HID Information (`0x2A4A`), Report Map (`0x2A4B`), Control Point (`0x2A4C`), Input Report (`0x2A4D`), and Protocol Mode (`0x2A4E`)—and embeds a binary USB HID Boot Keyboard Report Descriptor.',
        'When the iPhone connects and subscribes to notifications on the Input Report characteristic, BlueZ hands our Rust code an async `CharacteristicNotifier`. From that moment on, waking and unlocking an iPhone becomes pure 8-byte HID reports: send Spacebar (`0x2C`) to wake the display, wait 400ms, send a second Spacebar to open the passcode prompt, stream each digit mapped via `ascii_to_hid()`, release each key cleanly with an all-zero report (`[0; 8]`), and finish with Enter (`0x28`). Zero external Python scripts, zero kernel module hacks—just clean, async Rust talking directly to BlueZ.',
      ],
      code: {
        filename: 'src-tauri/src/bluer_hid.rs',
        language: 'rust',
        snippet: `// Standard Bluetooth SIG HOGP (HID over GATT Profile) UUIDs
const HID_SERVICE_UUID: Uuid = Uuid::from_u128(0x00001812_0000_1000_8000_00805f9b34fb);
const HID_REPORT_MAP_CHAR_UUID: Uuid = Uuid::from_u128(0x00002a4b_0000_1000_8000_00805f9b34fb);
const HID_REPORT_CHAR_UUID: Uuid = Uuid::from_u128(0x00002a4d_0000_1000_8000_00805f9b34fb);

// Standard USB HID Boot Keyboard Report Descriptor
const KEYBOARD_REPORT_MAP: &[u8] = &[
    0x05, 0x01, // Usage Page (Generic Desktop)
    0x09, 0x06, // Usage (Keyboard)
    0xA1, 0x01, // Collection (Application)
    0x05, 0x07, //   Usage Page (Key Codes)
    0x19, 0xE0, //   Usage Minimum (224)
    0x29, 0xE7, //   Usage Maximum (231)
    0x15, 0x00, //   Logical Minimum (0)
    0x25, 0x01, //   Logical Maximum (1)
    0x75, 0x01, //   Report Size (1)
    0x95, 0x08, //   Report Count (8)  ; Modifier byte
    0x81, 0x02, //   Input (Data, Variable, Absolute)
    0x95, 0x01, 0x75, 0x08, 0x81, 0x01, // Reserved byte
    0x95, 0x06, 0x75, 0x08,             // 6-key rollover array
    0x15, 0x00, 0x25, 0x65,
    0x05, 0x07, 0x19, 0x00, 0x29, 0x65,
    0x81, 0x00, //   Input (Data, Array)
    0xC0,       // End Collection
];

pub fn ascii_to_hid(ch: char) -> Option<(u8, u8)> {
    match ch {
        'a'..='z' => Some((0x00, 0x04 + (ch as u8 - b'a'))),
        'A'..='Z' => Some((0x02, 0x04 + (ch as u8 - b'A'))),
        '1'..='9' => Some((0x00, 0x1E + (ch as u8 - b'1'))),
        '0' => Some((0x00, 0x27)),
        '\\n' | '\\r' => Some((0x00, 0x28)), // Enter
        ' ' => Some((0x00, 0x2C)),          // Space
        _ => None,
    }
}`,
      },
    },
    {
      heading: 'Encrypting Device PINs Safely with GNOME Keyring and Linux Secret Service',
      paragraphs: [
        'Any time an application touches a smartphone unlock PIN or passcode, security has to be non-negotiable. Storing a PIN in a JSON config file, an environment variable, or `localStorage` inside a WebView is completely unacceptable—any stray backup script or local process could read it in plaintext.',
        'In Kanso, I enforced a strict rule: **the React frontend can write a PIN or ask whether a PIN exists, but it can never read the PIN back.** Only the compiled Rust unlock engine (`unlock_engine.rs`) is allowed to call `load_pin()` right at the moment of unlocking.',
        'Under the hood, `keyring_store.rs` uses the Rust `keyring` crate configured with `sync-secret-service` and `crypto-rust`. On Ubuntu Desktop, this talks directly to **GNOME Keyring** via the freedesktop.org Secret Service D-Bus API. Your PIN is encrypted with your Linux login keyring and scoped neatly under the service namespace `app.kanso.desktop` with per-device keys (`pin:android:<serial>` or `pin:ios:<device_id>`).',
      ],
      code: {
        filename: 'src-tauri/src/keyring_store.rs',
        language: 'rust',
        snippet: `use keyring::Entry;
use crate::error::{KansoError, KansoResult};

const SERVICE_NAME: &str = "app.kanso.desktop";

fn keyring_entry(platform: &str, device_id: &str) -> KansoResult<Entry> {
    let account = format!("pin:{}:{}", platform.trim().to_lowercase(), device_id.trim());
    Entry::new(SERVICE_NAME, &account).map_err(|e| KansoError::Keyring(e.to_string()))
}

#[tauri::command]
pub fn save_device_pin(device_id: String, platform: String, pin: String) -> KansoResult<()> {
    if pin.trim().is_empty() {
        return Err(KansoError::Keyring("PIN cannot be empty".into()));
    }
    keyring_entry(&platform, &device_id)?
        .set_password(pin.trim())
        .map_err(|e| KansoError::Keyring(e.to_string()))
}

#[tauri::command]
pub fn has_device_pin(device_id: String, platform: String) -> KansoResult<bool> {
    match keyring_entry(&platform, &device_id)?.get_password() {
        Ok(_) => Ok(true),
        Err(keyring::Error::NoEntry) => Ok(false),
        Err(e) => Err(KansoError::Keyring(e.to_string())),
    }
}`,
      },
      quote:
        'A good desktop vault follows one simple principle: the UI only ever writes secrets or checks their presence—it never receives plaintext credentials back over IPC.',
    },
    {
      heading: 'Stealth Screen-Off, Monochrome E-Ink Mode, and the Floating Spatial Slab UI',
      paragraphs: [
        'Most Linux developer utilities look like 2005 control panels packed with checkboxes, sidebars, and noisy status tables. For Kanso, I deliberately rejected the generic admin-dashboard layout and designed an editorial **"Floating Spatial Slab"** interface.',
        'The Tauri window is frameless (`decorations: false`), transparent (`transparent: true`), sized to natural smartphone proportions (`410×840`), and floats cleanly alongside your code editor (`alwaysOnTop: true`). Typography pairs **Newsreader** for calm focus-session titles, **Inter** for subtle controls, and **JetBrains Mono** for real-time latency, battery, and Pomodoro countdown readouts. You can switch instantly between **Daylight Paper Mode** (`#FAFAFA`) and **Obsidian Focus Mode** (`#0B0C0E` with warm `#F59E0B` amber accents).',
        'Three intentional features work together to protect your deep work:',
      ],
      bullets: [
        '**Stealth Screen-Off**: Powered by `scrcpy --turn-screen-off --stay-awake`, your physical phone display stays pitch black on the desk—saving OLED battery and eliminating peripheral visual distractions—while you still have full mouse and keyboard control on Ubuntu.',
        '**Monochrome E-Ink Filter**: A single click on the floating glass command pill applies `filter: grayscale(100%) contrast(115%)` to `PhoneCanvas.tsx`. Stripping away bright red notification badges and saturated social media colors immediately reduces the dopamine pull of opening your phone.',
        '**Focus Shield (App Allowlist + Timer)**: Start a 25, 50, or 90-minute focus session and allow only work-critical apps (Authenticator, Banking, Slack, WhatsApp). Because the Rust backend monitors the foreground Android package in the background, the moment a distracting app (Instagram, TikTok, YouTube) opens during a focus block, `FocusShieldOverlay.tsx` gently blurs the canvas with a calm editorial reminder.',
        '**Tactile Web Audio Synthesizer (`sound.ts`)**: Instead of bundling heavy MP3 files, Kanso synthesizes subtle mechanical clicks and soft unlock confirmation chimes on the fly using the browser Web Audio API (with a one-click mute toggle).',
      ],
      images: [
        {
          src: '/articles/kanso-rust-desktop/02-stealth-screen-off-workflow.jpg',
          alt: 'Minimalist developer desk showing a physical smartphone with Stealth Screen-Off black display beside an Ubuntu monitor displaying the Kanso Monochrome E-Ink floating phone mirror window',
          caption:
            'Figure 3 — Stealth Screen-Off keeps the physical phone dark on the desk while Kanso renders a calm, Monochrome E-Ink mirror right beside your IDE.',
        },
      ],
    },
    {
      heading: 'Smart OTP Clipboard Bridge, Global Shortcuts, and Native .deb Packaging',
      paragraphs: [
        'Once the core mirroring and unlock engine worked, I focused on the micro-interactions that make a tool feel genuinely native on Ubuntu. Every developer knows the friction of manually retyping 6-digit authentication codes, so I built a **Smart OTP Clipboard Bridge** directly into the Rust background worker (`spawn_otp_and_app_watcher`).',
        'When an incoming notification or device clipboard update contains a 4-to-8-digit verification code matched by a compiled `regex` pattern, Kanso copies the code straight into your Ubuntu system clipboard via `tauri-plugin-clipboard-manager` and fires a quiet desktop notification via `tauri-plugin-notification`. You simply press `Ctrl+V` in your browser or terminal without ever breaking stride.',
        'To make Kanso feel like a true OS citizen rather than a script you run from a terminal, I wired up three final layers of polish:',
      ],
      bullets: [
        '**Global Shortcut (`Super+Shift+P`)**: Registered via `tauri-plugin-global-shortcut` in `lib.rs`, allowing you to summon or dismiss Kanso from any workspace or full-screen IDE.',
        '**Native Ubuntu System Tray**: Built with `TrayIconBuilder` and `libayatana-appindicator3`, exposing instant actions (*Wake & Unlock Phone*, *Toggle Stealth Mode*, *Toggle Focus Shield*, *Show / Hide Kanso*, *Quit*) even when the floating window is hidden.',
        '**Zero-Config Wireless ADB Handoff**: Plug your Android phone in once via USB, click Wireless Mode, and Kanso runs `adb tcpip 5555`, parses your phone local Wi-Fi IP from `adb shell ip route`, and reconnects wirelessly over your LAN—no manual IP typing required.',
        '**Production `.deb` Packaging**: Compiled cleanly with `cargo check`, `npm run build`, and `cargo tauri build --bundles deb`, then installed natively with `sudo dpkg -i` so Kanso launches straight from the Ubuntu Application Launcher with its custom vector icon.',
      ],
      code: {
        filename: 'src-tauri/Cargo.toml',
        language: 'toml',
        snippet: `[package]
name = "kanso"
version = "0.1.0"
description = "Kanso — Seamless Smartphone Mirroring, Remote Unlock & Stealth Focus Workspace for Linux"
edition = "2021"

[dependencies]
tauri = { version = "2", features = ["tray-icon", "macos-private-api", "image-png"] }
tauri-plugin-global-shortcut = "2"
tauri-plugin-clipboard-manager = "2"
tauri-plugin-notification = "2"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
keyring = { version = "3", features = ["sync-secret-service", "crypto-rust"] }
bluer = { version = "0.17", features = ["bluetoothd"] }
regex = "1"
thiserror = "2"
base64 = "0.22"`,
      },
    },
    {
      heading: 'Lessons Learned Building a Production Rust Desktop App on Ubuntu',
      paragraphs: [
        'Building **Kanso** reinforced why I love systems-oriented engineering alongside full-stack web development. When you step outside the browser and touch Linux D-Bus, BlueZ GATT descriptors, ADB display power states, and OS keyrings, every abstraction leaks eventually—and Rust is remarkably good at forcing you to handle those leaks upfront instead of at runtime.',
        'Here are the four biggest takeaways from taking Kanso from a blank directory to an installed Ubuntu `.deb` package:',
      ],
      bullets: [
        '**Tauri v2 is production-ready for serious Linux utilities**: Between the new capability permission system, built-in tray APIs, and clean plugin ecosystem, Tauri v2 feels miles ahead of v1 while keeping binary size and RAM usage a fraction of Electron.',
        '**Always scale hardware input dynamically**: Hardcoding swipe coordinates like `(540, 1800) -> (540, 600)` works on a 1080p phone and fails silently on 720p or 1440p displays. Querying `wm size` via ADB and computing percentages took ten extra lines of Rust and eliminated an entire class of device-specific bugs.',
        '**Bluetooth LE HID in Rust (`bluer`) unlocks hardware-grade control without hacks**: Emulating a standard HOGP keyboard via BlueZ D-Bus is surprisingly clean once you understand the 8-byte USB Boot Keyboard report format and key-release packets.',
        '**Design matters even for developer tools**: Adding Monochrome E-Ink mode, Stealth Screen-Off, and tactile Web Audio feedback turned a technical prototype into a daily companion I genuinely enjoy using while coding.',
      ],
      quote:
        'Great developer tools sit at the intersection of low-level systems reliability and quiet, thoughtful design. Rust gave Kanso its speed and safety; restraint gave it its calm.',
    },
  ] as SeedSection[],
};

function makeTextNode(text: string, format = 0) {
  return {
    type: 'text',
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  };
}

function makeLinkNode(label: string, url: string, bold = false) {
  return {
    type: 'link',
    id: crypto.randomUUID(),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 3,
    fields: {
      linkType: 'custom',
      newTab: true,
      url,
    },
    children: [makeTextNode(label, bold ? 1 : 0)],
  };
}

function parseInlineNodes(input: string, inheritedFormat = 0): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = [];
  const tokenRegex =
    /\*\*\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(input.slice(lastIndex, match.index), inheritedFormat));
    }

    if (match[1] && match[2]) {
      nodes.push(makeLinkNode(match[1], match[2], true));
    } else if (match[3] && match[4]) {
      nodes.push(makeLinkNode(match[3], match[4], Boolean(inheritedFormat & 1)));
    } else if (match[5]) {
      nodes.push(...parseInlineNodes(match[5], inheritedFormat | 1));
    } else if (match[6]) {
      nodes.push(...parseInlineNodes(match[6], inheritedFormat | 2));
    } else if (match[7]) {
      nodes.push(makeTextNode(match[7], inheritedFormat | 16));
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(makeTextNode(input.slice(lastIndex), inheritedFormat));
  }

  return nodes.length > 0 ? nodes : [makeTextNode(input, inheritedFormat)];
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

async function ensureLocalImageUploaded(
  payload: Payload,
  localPublicPath: string,
  alt: string,
  caption?: string
): Promise<number | undefined> {
  const cleanFilename = localPublicPath
    .replace(/^\/+/, '')
    .replace(/^articles\//, '')
    .replace(/\//g, '-');

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: cleanFilename } },
    limit: 1,
  });
  if (existing.docs[0]) {
    return existing.docs[0].id;
  }

  const absPath = path.resolve(process.cwd(), 'public', localPublicPath.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] Local image not found at ${absPath}`);
    return undefined;
  }

  const buffer = fs.readFileSync(absPath);
  const mimetype = getMimeType(absPath);
  console.log(`  Uploading ${localPublicPath} -> R2 (${cleanFilename})...`);
  const created = await payload.create({
    collection: 'media',
    data: {
      alt: alt || cleanFilename,
      caption: caption || undefined,
    },
    file: {
      data: buffer,
      mimetype,
      name: cleanFilename,
      size: buffer.length,
    },
  });
  return created.id;
}

export async function buildKansoLexicalContent(payload?: Payload) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of KANSO_ARTICLE_SEED.sections) {
    children.push({
      type: 'heading',
      tag: 'h2',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [makeTextNode(sec.heading)],
    });

    for (const p of sec.paragraphs) {
      children.push({
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        version: 1,
        children: parseInlineNodes(p),
      });
    }

    if (sec.quote) {
      children.push({
        type: 'quote',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: parseInlineNodes(sec.quote),
      });
    }

    if (sec.code) {
      children.push({
        type: 'block',
        format: '',
        version: 2,
        fields: {
          id: crypto.randomUUID(),
          blockName: '',
          blockType: 'codeBlock',
          filename: sec.code.filename,
          language: sec.code.language,
          snippet: sec.code.snippet,
        },
      });
    }

    if (sec.bullets && sec.bullets.length > 0) {
      children.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: sec.bullets.map((b, idx) => ({
          type: 'listitem',
          value: idx + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: parseInlineNodes(b),
        })),
      });
    }

    if (sec.images && sec.images.length > 0) {
      for (const img of sec.images) {
        const mediaId =
          payload && img.src.startsWith('/')
            ? await ensureLocalImageUploaded(payload, img.src, img.alt, img.caption)
            : undefined;
        children.push({
          type: 'block',
          format: '',
          version: 2,
          fields: {
            id: crypto.randomUUID(),
            blockName: '',
            blockType: 'articleImage',
            ...(mediaId ? { media: mediaId } : {}),
            externalUrl: img.src,
            alt: img.alt,
            caption: img.caption,
          },
        });
      }
    }
  }

  return {
    root: {
      type: 'root',
      children,
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  };
}

async function ensureCategory(payload: Payload, name: string): Promise<number> {
  const slug = slugify(name);
  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const created = await payload.create({
    collection: 'categories',
    data: {
      name,
      slug,
      meta: {
        title: `${name} — Engineering Articles | Husni Zayyin Ansori`,
        description: `Explore ${name} articles and production architecture breakdowns by Husni Zayyin Ansori.`,
      },
    },
  });
  return created.id;
}

async function ensureTag(
  payload: Payload,
  name: string,
  defaultOgId?: number
): Promise<number> {
  const cleaned = name.trim();
  const slug = slugify(cleaned);
  const existing = await payload.find({
    collection: 'tags',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const description = `Production engineering articles, architecture case studies, and technical notes tagged with ${cleaned} by Husni Zayyin Ansori.`;
  const created = await payload.create({
    collection: 'tags',
    data: {
      name: cleaned,
      slug,
      description,
      meta: {
        title: `${cleaned} Articles & Engineering Notes | Husni Zayyin Ansori`,
        description: description.slice(0, 158),
        ...(defaultOgId ? { image: defaultOgId } : {}),
      },
    },
  });
  console.log(`  + Created new Tag: "${cleaned}" (/articles/tag/${slug})`);
  return created.id;
}

async function seedKansoArticle() {
  console.log('Connecting to PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    KANSO_ARTICLE_SEED.heroImage.localPath,
    KANSO_ARTICLE_SEED.heroImage.alt,
    KANSO_ARTICLE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, KANSO_ARTICLE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        KANSO_ARTICLE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = await buildKansoLexicalContent(payload);

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: KANSO_ARTICLE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: KANSO_ARTICLE_SEED.slug,
    title: KANSO_ARTICLE_SEED.title,
    subtitle: KANSO_ARTICLE_SEED.subtitle,
    excerpt: KANSO_ARTICLE_SEED.excerpt,
    category: categoryId,
    publishedAt: KANSO_ARTICLE_SEED.publishedAt,
    publishedIso: KANSO_ARTICLE_SEED.publishedIso,
    readTime: KANSO_ARTICLE_SEED.readTime,
    featured: KANSO_ARTICLE_SEED.featured,
    accent: KANSO_ARTICLE_SEED.accent,
    liveUrl: KANSO_ARTICLE_SEED.liveUrl,
    liveDomain: KANSO_ARTICLE_SEED.liveDomain,
    liveCtaLabel: KANSO_ARTICLE_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: KANSO_ARTICLE_SEED.heroImage.localPath,
      alt: KANSO_ARTICLE_SEED.heroImage.alt,
      caption: KANSO_ARTICLE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: KANSO_ARTICLE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: KANSO_ARTICLE_SEED.seo.metaTitle,
      description: KANSO_ARTICLE_SEED.seo.metaDescription,
      ...(heroMediaId || defaultOgId ? { image: heroMediaId || defaultOgId } : {}),
    },
    _status: 'published' as const,
  };

  if (existing.docs[0]) {
    await payload.update({
      collection: 'articles',
      id: existing.docs[0].id,
      data,
    });
    console.log(
      `✅ Updated existing article [${KANSO_ARTICLE_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `✅ Created new article [${KANSO_ARTICLE_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed-kanso-article.ts');

if (isDirectRun) {
  seedKansoArticle().catch((err) => {
    console.error('❌ Failed to seed Kanso article:', err);
    process.exit(1);
  });
}
