#!/usr/bin/env node

const fs = require("node:fs/promises");
const path = require("node:path");
const process = require("node:process");
const readline = require("node:readline/promises");
const { stdin, stdout } = require("node:process");
const sharp = require("sharp");
const pngToIco = require("png-to-ico");

const REQUIRED_SOURCE_SIZE = 1024;

const pngTargets = [
  { fileName: "icon.png", size: 512 },
  { fileName: "32x32.png", size: 32 },
  { fileName: "64x64.png", size: 64 },
  { fileName: "128x128.png", size: 128 },
  { fileName: "128x128@2x.png", size: 256 },
  { fileName: "Square30x30Logo.png", size: 30 },
  { fileName: "Square44x44Logo.png", size: 44 },
  { fileName: "Square44x44Logo.targetsize-44_altform-unplated.png", size: 44 },
  { fileName: "Square71x71Logo.png", size: 71 },
  { fileName: "Square89x89Logo.png", size: 89 },
  { fileName: "Square107x107Logo.png", size: 107 },
  { fileName: "Square142x142Logo.png", size: 142 },
  { fileName: "Square150x150Logo.png", size: 150 },
  { fileName: "Square284x284Logo.png", size: 284 },
  { fileName: "Square310x310Logo.png", size: 310 },
  { fileName: "StoreLogo.png", size: 50 }
];

const icoSizes = [16, 24, 32, 48, 64, 128, 256];

function printUsage() {
  console.log("Usage: npm run quickicon -- <source-image.png> <destination-folder>");
  console.log("   or: npm run qi -- <source-image.png> <destination-folder>");
}

function normalizeArgs(argv) {
  const args = [...argv];
  if (args[0] === "--") {
    return args.slice(1);
  }
  return args;
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function ensureDirectoryInteractive(dirPath) {
  const exists = await pathExists(dirPath);
  if (exists) {
    const stat = await fs.stat(dirPath);
    if (!stat.isDirectory()) {
      throw new Error(`Destination exists but is not a folder: ${dirPath}`);
    }
    return;
  }

  const rl = readline.createInterface({ input: stdin, output: stdout });
  try {
    const answer = await rl.question(`Destination folder does not exist: ${dirPath}\nCreate it? (y/N): `);
    const accepted = answer.trim().toLowerCase();
    if (!["y", "yes"].includes(accepted)) {
      throw new Error("Destination folder was not created.");
    }
  } finally {
    rl.close();
  }

  await fs.mkdir(dirPath, { recursive: true });
}

async function validateSourcePng(sourcePath) {
  const sourceExists = await pathExists(sourcePath);
  if (!sourceExists) {
    throw new Error(`Source image not found: ${sourcePath}`);
  }

  if (path.extname(sourcePath).toLowerCase() !== ".png") {
    throw new Error("Source image must be a .png file.");
  }

  const stat = await fs.stat(sourcePath);
  if (!stat.isFile()) {
    throw new Error(`Source path is not a file: ${sourcePath}`);
  }

  const metadata = await sharp(sourcePath).metadata();
  const width = metadata.width;
  const height = metadata.height;

  if (width !== REQUIRED_SOURCE_SIZE || height !== REQUIRED_SOURCE_SIZE) {
    throw new Error(
      `Source image must be exactly ${REQUIRED_SOURCE_SIZE}x${REQUIRED_SOURCE_SIZE}. Received ${width}x${height}.`
    );
  }
}

async function writePngTargets(sourcePath, destinationDir) {
  const tasks = pngTargets.map(async ({ fileName, size }) => {
    const outPath = path.join(destinationDir, fileName);
    await sharp(sourcePath)
      .resize(size, size, {
        fit: "cover",
        kernel: sharp.kernel.lanczos3
      })
      .png()
      .toFile(outPath);
    return outPath;
  });

  return Promise.all(tasks);
}

async function writeIco(sourcePath, destinationDir) {
  const icoPngBuffers = await Promise.all(
    icoSizes.map((size) =>
      sharp(sourcePath)
        .resize(size, size, {
          fit: "cover",
          kernel: sharp.kernel.lanczos3
        })
        .png()
        .toBuffer()
    )
  );

  const icoBuffer = await pngToIco(icoPngBuffers);
  const icoPath = path.join(destinationDir, "icon.ico");
  await fs.writeFile(icoPath, icoBuffer);
  return icoPath;
}

async function main() {
  try {
    const args = normalizeArgs(process.argv.slice(2));

    if (args.length !== 2) {
      printUsage();
      process.exitCode = 1;
      return;
    }

    const sourcePath = path.resolve(args[0]);
    const destinationDir = path.resolve(args[1]);

    await validateSourcePng(sourcePath);
    await ensureDirectoryInteractive(destinationDir);

    const pngFiles = await writePngTargets(sourcePath, destinationDir);
    const icoFile = await writeIco(sourcePath, destinationDir);

    console.log("Generated files:");
    console.log(`- ${icoFile}`);
    for (const file of pngFiles) {
      console.log(`- ${file}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`quickicon error: ${message}`);
    process.exitCode = 1;
  }
}

main();
