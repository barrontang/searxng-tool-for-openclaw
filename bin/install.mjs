#!/usr/bin/env node

import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function printHelp() {
  console.log(`SearXNG Tool for OpenClaw

Usage:
  npx searxng-tool-for-openclaw install [openclaw plugins install flags]
  npx searxng-tool-for-openclaw print-path

Commands:
  install     Install this plugin into OpenClaw using the local package contents.
  print-path  Print the package directory path.
  help        Show this message.
`);
}

function runCommand(command, args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(command, args, {
      cwd: process.cwd(),
      stdio: "inherit",
    });

    child.on("error", rejectRun);
    child.on("close", (code) => resolveRun(code ?? 1));
  });
}

async function installPlugin(extraArgs) {
  const installArgs = ["plugins", "install", packageRoot, ...extraArgs];

  try {
    return await runCommand("openclaw", installArgs);
  } catch (error) {
    if (!(error instanceof Error) || !("code" in error) || error.code !== "ENOENT") {
      throw error;
    }
  }

  console.error("openclaw was not found in PATH, trying npx openclaw@latest instead...");
  return runCommand("npx", ["--yes", "openclaw@latest", ...installArgs]);
}

const [command = "install", ...rest] = process.argv.slice(2);

if (command === "help" || command === "--help" || command === "-h") {
  printHelp();
  process.exit(0);
}

if (command === "print-path") {
  console.log(packageRoot);
  process.exit(0);
}

if (command !== "install") {
  console.error(`Unknown command: ${command}`);
  printHelp();
  process.exit(1);
}

try {
  const exitCode = await installPlugin(rest);
  process.exit(exitCode);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to install plugin: ${message}`);
  process.exit(1);
}