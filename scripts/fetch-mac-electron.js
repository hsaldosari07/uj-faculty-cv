// Downloads the official Electron macOS builds (same version as the project) and prints their local paths.
const { downloadArtifact } = require('@electron/get');
const version = require('electron/package.json').version;
(async () => {
  for (const arch of ['arm64', 'x64']) {
    const p = await downloadArtifact({ version, platform: 'darwin', arch, artifactName: 'electron' });
    console.log(`${arch}=${p}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
