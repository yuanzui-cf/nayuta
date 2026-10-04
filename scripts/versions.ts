import { randomUUID } from 'node:crypto';
import { rename, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

const versionPattern = /^( {2}"version"\s*:\s*")([^"\r\n]+)(?=")/gm;

export function validateVersion(version: string): string {
  const match = version.match(
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/,
  );
  if (
    !match ||
    match.slice(1, 4).some((part) => !Number.isSafeInteger(Number(part))) ||
    match[4]?.split('.').some((part) => /^0\d+$/.test(part))
  ) {
    throw new Error(`Invalid SemVer version: ${version}`);
  }
  return version;
}

export function nextVersion(current: string, requested: string): string {
  validateVersion(current);
  if (['major', 'minor', 'patch'].includes(requested)) {
    const parts = current.split(/[+-]/)[0]!.split('.').map(Number);
    const index = ['major', 'minor', 'patch'].indexOf(requested);
    parts[index] = parts[index]! + 1;
    for (let i = index + 1; i < parts.length; i++) parts[i] = 0;
    return validateVersion(parts.join('.'));
  }
  return validateVersion(requested.replace(/^v/, ''));
}

export async function readVersion(path: string) {
  const source = await Bun.file(path).text();
  const matches = [...source.matchAll(versionPattern)];
  const [match] = matches;
  if (!match || matches.length !== 1) {
    throw new Error(`${path}: expected exactly one project version entry`);
  }
  const version = validateVersion(match[2]!);
  if (JSON.parse(source).version !== version) {
    throw new Error(`${path}: version entry does not match parsed manifest`);
  }
  return { source, version, match };
}

export async function replaceVersion(
  path: string,
  before: string,
  after: string,
): Promise<boolean> {
  const temp = join(dirname(path), `.${basename(path)}.${randomUUID()}.tmp`);
  try {
    await writeFile(temp, after, {
      flag: 'wx',
      mode: (await stat(path)).mode,
    });
    if ((await Bun.file(path).text()) !== before) return false;
    await rename(temp, path);
    return true;
  } finally {
    await rm(temp, { force: true });
  }
}
