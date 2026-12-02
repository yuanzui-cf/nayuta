import { mkdir, rmdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { nextVersion, readVersion, replaceVersion } from './versions';

const root = resolve(import.meta.dir, '..');
const versionFile = 'package.json';

export async function runGit(args: string[], cwd: string): Promise<string> {
  const child = Bun.spawn(['git', ...args], {
    cwd,
    stdout: 'pipe',
    stderr: 'inherit',
  });
  const output = await new Response(child.stdout).text();
  if ((await child.exited) !== 0)
    throw new Error(`Command failed: git ${args.join(' ')}`);
  return output.trim();
}

export async function bumpVersion(
  directory: string,
  requested: string,
): Promise<string> {
  const lock = await runGit(
    ['rev-parse', '--path-format=absolute', '--git-path', 'nayuta-bump.lock'],
    directory,
  );
  try {
    await mkdir(lock);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      throw new Error(`Another version bump holds ${lock}.`);
    }
    throw error;
  }
  try {
    return await commitVersion(directory, requested);
  } finally {
    await rmdir(lock);
  }
}

async function commitVersion(
  directory: string,
  requested: string,
): Promise<string> {
  const path = join(directory, versionFile);
  const { source, version: current, match } = await readVersion(path);
  const version = nextVersion(current, requested);
  if (Bun.semver.order(version, current) <= 0) {
    throw new Error(`Version ${version} must be newer than ${current}`);
  }
  const tracked = await runGit(['ls-files', '--', versionFile], directory);
  if (tracked !== versionFile) {
    throw new Error(`${versionFile} must be tracked in Git.`);
  }
  const dirty = await runGit(
    ['status', '--porcelain', '--', versionFile],
    directory,
  );
  if (dirty) {
    throw new Error(`${versionFile} has uncommitted changes:\n${dirty}`);
  }
  await runGit(['var', 'GIT_AUTHOR_IDENT'], directory);
  await runGit(['var', 'GIT_COMMITTER_IDENT'], directory);
  const updated =
    source.slice(0, match.index) +
    match[1] +
    version +
    source.slice(match.index + match[0].length);
  if (!(await replaceVersion(path, source, updated))) {
    throw new Error(`${versionFile}: changed while updating the version`);
  }
  try {
    console.log(
      await runGit(
        [
          'commit',
          '--only',
          '-m',
          `chore: Bump version to ${version}`,
          '--',
          versionFile,
        ],
        directory,
      ),
    );
  } catch (error) {
    await replaceVersion(path, updated, source);
    throw error;
  }
  return version;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['--help', '-h'].includes(args[0]!)) {
    console.log('Usage: bun run bump <version|major|minor|patch>');
  } else if (args.length !== 1) {
    console.error('Usage: bun run bump <version|major|minor|patch>');
    process.exitCode = 2;
  } else {
    try {
      const version = await bumpVersion(root, args[0]!);
      console.log(`Nayuta version updated to ${version}.`);
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    }
  }
}
