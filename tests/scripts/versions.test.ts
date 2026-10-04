import { afterEach, expect, test } from 'bun:test';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { bumpVersion, runGit } from '../../scripts/bump-version';
import {
  nextVersion,
  readVersion,
  replaceVersion,
  validateVersion,
} from '../../scripts/versions';

const repository = resolve(import.meta.dir, '../..');
const folders: string[] = [];
afterEach(async () => {
  for (const folder of folders.splice(0))
    await rm(folder, { recursive: true, force: true });
});

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'nayuta versions '));
  folders.push(root);
  for (const file of [
    'package.json',
    'scripts/bump-version.ts',
    'scripts/versions.ts',
  ]) {
    await mkdir(dirname(join(root, file)), { recursive: true });
    await copyFile(join(repository, file), join(root, file));
  }
  const path = join(root, 'package.json');
  const { source, version } = await readVersion(path);
  await writeFile(
    path,
    source.replace(`"version": "${version}"`, '"version": "0.3.0"'),
  );
  await runGit(['init', '--initial-branch=main'], root);
  await runGit(['config', 'user.name', 'Version Fixture'], root);
  await runGit(['config', 'user.email', 'versions@example.org'], root);
  await runGit(['config', 'commit.gpgsign', 'false'], root);
  await mkdir(join(root, 'hooks'));
  await runGit(['config', 'core.hooksPath', join(root, 'hooks')], root);
  await runGit(['add', '--all'], root);
  await runGit(['commit', '-m', 'Fixture'], root);
  return root;
}

async function rejects(operation: Promise<unknown>, message?: string) {
  const error: unknown = await operation.then(
    () => undefined,
    (error: unknown) => error,
  );
  expect(error).toBeInstanceOf(Error);
  if (message) expect((error as Error).message).toContain(message);
}

test('versions follow SemVer, including prereleases and bump aliases', () => {
  expect(nextVersion('0.3.0', 'patch')).toBe('0.3.1');
  expect(nextVersion('0.3.5', 'minor')).toBe('0.4.0');
  expect(nextVersion('0.3.5', 'major')).toBe('1.0.0');
  expect(nextVersion('0.3.0', 'v0.4.0-rc.1')).toBe('0.4.0-rc.1');
  expect(validateVersion('1.0.0-rc.1+build.01')).toBe('1.0.0-rc.1+build.01');
  for (const invalid of ['1.2', '01.2.3', '1.2.3-01', '1.2.3-', '1.2.3+'])
    expect(() => validateVersion(invalid)).toThrow('Invalid SemVer');
});

test('root bump command commits only the package version and preserves unrelated work', async () => {
  const root = await fixture();
  const path = join(root, 'package.json');
  const before = await readVersion(path);
  await writeFile(join(root, 'unrelated.txt'), 'Keep this staged\n');
  await runGit(['add', 'unrelated.txt'], root);
  await mkdir(join(root, 'docs/plans'), { recursive: true });
  await writeFile(join(root, 'docs/plans/local.md'), 'Never commit this\n');
  const child = Bun.spawn([process.execPath, 'run', 'bump', 'v0.4.0-rc.1'], {
    cwd: root,
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [stdout, stderr, status] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  expect(status, stderr).toBe(0);
  expect(stdout).toContain('Nayuta version updated to 0.4.0-rc.1');
  expect(await runGit(['log', '-1', '--format=%s'], root)).toBe(
    'chore: Bump version to 0.4.0-rc.1',
  );
  expect(await runGit(['rev-list', '--count', 'HEAD'], root)).toBe('2');
  expect(await runGit(['diff', '--name-only', 'HEAD^', 'HEAD'], root)).toBe(
    'package.json',
  );
  expect(await runGit(['diff', '--cached', '--name-only'], root)).toBe(
    'unrelated.txt',
  );
  expect(
    await runGit(['ls-files', '--others', '--exclude-standard'], root),
  ).toBe('docs/plans/local.md');
  const after = await readVersion(path);
  expect(after.version).toBe('0.4.0-rc.1');
  expect(after.source).toBe(
    before.source.replace('"version": "0.3.0"', '"version": "0.4.0-rc.1"'),
  );
});

test('a dirty manifest, invalid versions and downgrades leave the repository as it was', async () => {
  const root = await fixture();
  const path = join(root, 'package.json');
  const original = await readVersion(path);
  for (const version of ['0.2.0', '0.3.0', '01.4.0'])
    await rejects(bumpVersion(root, version));
  await writeFile(path, original.source + '\n');
  await rejects(bumpVersion(root, '0.4.0'), 'uncommitted changes');
  expect((await readVersion(path)).source).toBe(original.source + '\n');
  expect(await runGit(['rev-list', '--count', 'HEAD'], root)).toBe('1');
});

test('a failed Git commit restores the manifest and preserves other staged files', async () => {
  const root = await fixture();
  const path = join(root, 'package.json');
  const before = await readVersion(path);
  await writeFile(join(root, 'unrelated.txt'), 'Keep this staged\n');
  await runGit(['add', 'unrelated.txt'], root);
  await writeFile(join(root, 'hooks/pre-commit'), '#!/bin/sh\nexit 1\n', {
    mode: 0o755,
  });
  await rejects(bumpVersion(root, 'patch'), 'Command failed');
  expect((await readVersion(path)).source).toBe(before.source);
  expect(
    await runGit(['status', '--porcelain', '--', 'package.json'], root),
  ).toBe('');
  expect(await runGit(['diff', '--cached', '--name-only'], root)).toBe(
    'unrelated.txt',
  );
  expect(await runGit(['rev-list', '--count', 'HEAD'], root)).toBe('1');
});

test('a version write preserves an edit made after the manifest was read', async () => {
  const root = await fixture();
  const path = join(root, 'package.json');
  const { source } = await readVersion(path);
  const edited = source + '\n';
  const updated = source.replace('"version": "0.3.0"', '"version": "0.4.0"');
  await writeFile(path, edited);
  expect(await replaceVersion(path, source, updated)).toBe(false);
  expect(await Bun.file(path).text()).toBe(edited);
});

test('overlapping bumps cannot both write the same worktree', async () => {
  const root = await fixture();
  const path = join(root, 'package.json');
  const before = await readVersion(path);
  const lock = await runGit(
    ['rev-parse', '--path-format=absolute', '--git-path', 'nayuta-bump.lock'],
    root,
  );
  await mkdir(lock);
  await rejects(bumpVersion(root, 'patch'), 'Another version bump');
  expect((await readVersion(path)).source).toBe(before.source);
  await rm(lock, { recursive: true });
  expect(await bumpVersion(root, 'patch')).toBe('0.3.1');
});
