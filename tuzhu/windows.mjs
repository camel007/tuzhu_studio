// Windows checkout launcher. Use the Studio build and the pinned CAD plugin from this tree.
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";
import { studioEngineEnv, studioPath } from "../apps/desktop/src/studio/studioEngine.ts";

const root = NodePath.resolve(import.meta.dirname, "..");
const local = NodePath.join(root, ".local");
const cad = NodePath.join(root, "text-to-cad");
const python = NodePath.join(cad, ".venv", "Scripts", "python.exe");
const plugin = NodePath.join(cad, "tmp", "studio-dev");
const bin = NodePath.join(local, "cad-dev", "bin");
const brand = NodePath.join(root, "brand");
const read = (file) => NodeFS.readFileSync(file, "utf8").trim();
const devHome = NodePath.join(
  process.env.LOCALAPPDATA || NodePath.join(NodeOS.homedir(), "AppData", "Local"),
  "TuzhuStudio",
);
const projects = NodePath.join(NodeOS.homedir(), "Documents", "Tuzhu Studio");

export function desktop({ testHome, refresh = false } = {}) {
  const profile = testHome ? "tuzhu-studio-test" : "tuzhu-studio";
  const home = testHome || devHome;
  const engine = studioEngineEnv(home, { dev: true });
  const clean = Object.fromEntries(
    Object.entries(process.env).filter(
      ([key]) =>
        !/^(T3CODE_|TEXT_TO_CAD_|CAD_|VITE_|ELECTRON_|STUDIO_|PYTHON|NODE_OPTIONS$|CI$|PATH$)/i.test(
          key,
        ),
    ),
  );
  const env = {
    ...clean,
    ...engine,
    T3CODE_HOME: home,
    TEXT_TO_CAD_STUDIO_HOME: home,
    T3CODE_DESKTOP_PROFILE: profile,
    STUDIO_NEW_PROJECTS_DIR: testHome ? NodePath.join(home, "projects") : projects,
    T3CODE_DISABLE_AUTO_UPDATE: "true",
    T3CODE_TELEMETRY_ENABLED: "false",
    DO_NOT_TRACK: "1",
    NO_PROXY: [process.env.NO_PROXY, "localhost", "127.0.0.1", "::1", "[::1]"]
      .filter(Boolean)
      .join(","),
    CAD_ENGINE_PORT: testHome ? "3377" : "3376",
    PYTHONDONTWRITEBYTECODE: "1",
    PYTHONUTF8: "1",
    CAD_LAUNCHER_DIR: bin,
    PATH: studioPath(
      bin,
      [NodePath.dirname(process.execPath), process.env.PATH].join(NodePath.delimiter),
    ),
  };
  if (testHome) {
    env.HOME = env.USERPROFILE = testHome;
    env.APPDATA = NodePath.join(home, "AppData", "Roaming");
    env.LOCALAPPDATA = NodePath.join(home, "AppData", "Local");
  }
  NodeFS.mkdirSync(home, { recursive: true });
  const cwd = NodePath.join(root, "apps", "desktop");
  const executablePath = NodePath.join(
    local,
    "electron",
    "node_modules",
    "electron",
    "dist",
    "electron.exe",
  );
  const entry = NodePath.join(cwd, "dist-electron", "main.cjs");
  const config = NodePath.join(plugin, "plugins", "text-to-cad", "codex.mcp.json");
  const server = NodePath.join(root, "apps", "server", "dist");
  const runtime = NodePath.join(cad, "packages", "cad", "src", "cad_server", "_runtime");
  for (const file of [
    entry,
    executablePath,
    python,
    NodePath.join(server, "bin.mjs"),
    NodePath.join(server, "client", "index.html"),
    NodePath.join(runtime, "viewer", "index.html"),
    NodePath.join(runtime, "mcp", "app.js"),
    NodePath.join(runtime, "mcp", "shell.html"),
  ]) {
    if (!NodeFS.existsSync(file))
      throw new Error("Missing file " + file + ". See tuzhu/README.md.");
  }
  Object.assign(env, {
    VITE_APP_BASE_NAME: JSON.parse(read(NodePath.join(brand, "brand.json"))).name,
    T3CODE_BRAND_DIR: brand,
    T3CODE_APP_VERSION: "0.1.22",
    T3CODE_SAMPLES_DIR: NodePath.join(root, "studio-sample"),
    T3CODE_DEFAULT_PLUGINS: "text-to-cad",
    T3CODE_PLUGIN_MARKETPLACE: plugin,
    STUDIO_TEXT_TO_CAD_VERSION: read(NodePath.join(cad, "VERSION")),
    TEXT_TO_CAD_DEV: "1",
  });
  if (
    refresh ||
    !NodeFS.existsSync(NodePath.join(bin, "cad.cmd")) ||
    !NodeFS.existsSync(config) ||
    JSON.parse(read(config)).mcpServers.cad.command !== python
  ) {
    NodeChildProcess.execFileSync(
      python,
      ["-B", NodePath.join(root, "scripts", "studio-dev-plugin.py"), cad],
      {
        cwd: root,
        env,
        windowsHide: true,
      },
    );
  }
  return { executablePath, args: [entry], cwd, env };
}

if (import.meta.main) {
  const { executablePath, args, cwd, env } = desktop({
    refresh: process.argv.includes("--refresh"),
  });
  if (process.argv.includes("--check")) {
    const version = NodeChildProcess.execFileSync(
      python,
      ["-P", "-B", "-m", "cad_server.cli", "--version"],
      {
        cwd: root,
        env,
        windowsHide: true,
        encoding: "utf8",
      },
    ).trim();
    if (version !== "cad " + env.STUDIO_TEXT_TO_CAD_VERSION)
      throw new Error("CAD version mismatch: " + version);
    console.log("Studio", env.T3CODE_APP_VERSION, "|", version, "|", env.T3CODE_PLUGIN_MARKETPLACE);
    process.exit(0);
  }
  seedLanguage(env.T3CODE_HOME);
  const log = NodeFS.openSync(NodePath.join(env.T3CODE_HOME, "startup.log"), "a");
  const child = NodeChildProcess.spawn(executablePath, args, {
    cwd,
    env,
    detached: true,
    stdio: ["ignore", log, log],
  });
  child.unref();
}

// Electron's process locale alone cannot override Studio's saved English default.
// Seed only a new profile. A later change in Settings belongs to the user.
export function seedLanguage(home) {
  const folder = NodePath.join(home, "userdata");
  NodeFS.mkdirSync(folder, { recursive: true });
  try {
    NodeFS.writeFileSync(
      NodePath.join(folder, "client-settings.json"),
      JSON.stringify({ language: "zh" }),
      {
        flag: "wx",
      },
    );
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}
