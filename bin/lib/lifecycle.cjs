function cmdSync(ctx) {
  console.log(`\n${ctx.C.yellow}Syncing agent entrypoints…${ctx.C.reset}\n`);
  if (ctx.runAiall(['sync'])) ctx.ok('Agent entrypoints are in sync.');
  else {
    ctx.err('Sync failed. Run: npx @ai.all/aiall sync');
    process.exitCode = 1;
  }
}

function cmdPatch(args, ctx) {
  const file = (args[0] || '').replace(/^ds7\//, '');
  if (
    !file ||
    !ctx.fs.existsSync(ctx.path.join(ctx.PKG, file)) ||
    !ctx.fs.existsSync(ctx.path.join(ctx.DS7, file))
  ) {
    ctx.err(
      'Usage: ds7 patch <file in ds7/>, for example: ds7 patch 02-design-system/NAMING-CONVENTIONS.md',
    );
    process.exitCode = 1;
    return;
  }
  const r = ctx.spawnSync(
    'git',
    [
      'diff',
      '--no-index',
      '--no-color',
      '--src-prefix=a/ds7/',
      '--dst-prefix=b/ds7/',
      '--',
      ctx.path.join(ctx.PKG, file),
      ctx.path.join(ctx.DS7, file),
    ],
    { encoding: 'utf8' },
  );
  if (r.status === 0)
    return ctx.info(`ds7/${file} is the same as in the package: nothing to record`);
  const diff = r.stdout
    .split('\n')
    .map((line) =>
      line.startsWith('diff --git')
        ? `diff --git a/ds7/${file} b/ds7/${file}`
        : line.startsWith('--- ')
          ? `--- a/ds7/${file}`
          : line.startsWith('+++ ')
            ? `+++ b/ds7/${file}`
            : line,
    )
    .join('\n');
  ctx.fs.mkdirSync(ctx.PATCH_DIR, { recursive: true });
  const existing = ctx
    .patches()
    .find((name) =>
      ctx.fs
        .readFileSync(ctx.path.join(ctx.PATCH_DIR, name), 'utf8')
        .includes(`+++ b/ds7/${file}\n`),
    );
  const name =
    existing ||
    `${String(ctx.patches().length + 1).padStart(2, '0')}-${ctx.path
      .basename(file)
      .replace(/\.\w+$/, '')
      .toLowerCase()}.patch`;
  ctx.fs.writeFileSync(ctx.path.join(ctx.PATCH_DIR, name), diff);
  ctx.ok(
    `ds7/local/patches/${name} ${existing ? 'updated' : 'written'}; ds7 update applies it after every update`,
  );
}

async function cmdInit(ctx) {
  console.log(`\n${ctx.C.bold}${ctx.C.cyan}DS7 v${ctx.version} — setup${ctx.C.reset}\n`);
  const devLib = await import('../lib/dev.mjs');
  let pkgName = ctx.path.basename(ctx.TARGET);
  try {
    pkgName =
      JSON.parse(ctx.fs.readFileSync(ctx.path.join(ctx.TARGET, 'package.json'), 'utf8')).name ||
      pkgName;
  } catch {}
  const freePort = (await devLib.freePort()) ?? devLib.FIRST;
  const answers = await ctx.promptQuestionnaire(String(freePort));
  let devPort = Number(answers?.port ?? freePort);
  if (!devLib.validPort(devPort)) {
    ctx.info(
      `Port ${answers?.port} is not used for local sites (3000, 4000 and 4500 never are); taking ${freePort}.`,
    );
    devPort = freePort;
  }
  const devName = devLib.devName(pkgName);
  const devInfo = { port: devPort, name: devName, url: devLib.devUrl(devName, devPort) };

  const source = ctx.standardSource();
  if (source === 'package' && !ctx.packageDocsReady()) return;
  for (const [rel, dest] of ctx.standardFiles(source)) ctx.copyOne(rel, dest, false);
  ctx.writeSource(source);
  ctx.writePackManifest(false, source);
  ctx.writeVersion();
  if (source === 'vendored' && !ctx.fs.existsSync(ctx.FILES_LIST)) ctx.writeFilesList();

  console.log(`\n${ctx.C.yellow}Configuring AI.ALL…${ctx.C.reset}\n`);
  if (!ctx.runAiall(['init'])) {
    ctx.err('AI.ALL init failed. Run: npx @ai.all/aiall init');
    process.exitCode = 1;
    return;
  }
  if (!ctx.enablePack()) {
    ctx.err(`Could not enable the pack. Run: npx @ai.all/aiall packs add ${ctx.PACK_REF}`);
    process.exitCode = 1;
    return;
  }
  ctx.ensureGitignore();
  if (!ctx.setupUi('init')) {
    process.exitCode = 1;
    return;
  }
  ctx.legacyWarnings();

  const dev = ctx.ensurePackageScripts({ dev: devInfo });
  ctx.ensureBrandSpec(answers, dev);
  ctx.ensureNuxtConfig(answers);
  ctx.ensureProjectFiles();
  if (dev) ctx.ensureDevConfig(dev);
  ctx.ensureMakefile();
  if (dev) ctx.info(`Local development: ${dev.url} (npm run dev, which runs ds7 dev)`);

  console.log(`\n${ctx.C.bold}${ctx.C.green}DS7 is installed.${ctx.C.reset}`);
  console.log(
    `  1. Review ${ctx.C.cyan}docs/BRAND.md${ctx.C.reset} with colors, typography, and page requirements.`,
  );
  console.log(`  2. Add project-specific guidelines to root ${ctx.C.cyan}ALL.md${ctx.C.reset}.`);
  console.log(
    `     The brandbook is at ${ctx.C.cyan}/ui${ctx.C.reset} (app/pages/ui.vue, from @ai.all/ui); add components with ${ctx.C.cyan}npx @ai.all/ui add <Name>${ctx.C.reset}.`,
  );
  console.log(
    `  3. Run ${ctx.C.cyan}npx @ai.all/ds7 check${ctx.C.reset} to verify quality gates (guard, tokens, i18n, hygiene, layout).`,
  );
  console.log(
    `     Skills for agents are in ${ctx.C.cyan}.agents/skills/${ctx.C.reset}: register them in ALL.md section 3. Settings of the commands: ${ctx.C.cyan}ds7.config.json${ctx.C.reset}.`,
  );
  console.log(
    `  4. Run ${ctx.C.cyan}npx @ai.all/ds7 update${ctx.C.reset} to get new versions of the standard.\n`,
  );
}

function patchesOff(args, ctx) {
  return args.includes('--no-patches') || ctx.userConfig(ctx.TARGET).update?.patches === 'off';
}

function refreshProjectAfterUpdate(ctx) {
  if (!ctx.runAiall(['sync'])) {
    ctx.err('Sync failed. Run: npx @ai.all/aiall sync');
    process.exitCode = 1;
    return false;
  }
  if (!ctx.enablePack()) return false;
  ctx.ensureGitignore();
  if (!ctx.setupUi('update')) {
    process.exitCode = 1;
    return false;
  }
  ctx.legacyWarnings();
  ctx.ensureBrandSpec();
  ctx.ensureMakefile();
  ctx.ensurePackageScripts();
  return true;
}

function cmdUpdate(args, ctx) {
  console.log(`\n${ctx.C.yellow}Updating the standard to v${ctx.version}…${ctx.C.reset}\n`);
  const noPatches = patchesOff(args, ctx);
  if (!ctx.fs.existsSync(ctx.DS7)) {
    ctx.err('ds7/ not found. Run `npx @ai.all/ds7` (init) first.');
    process.exitCode = 1;
    return;
  }
  const source = ctx.standardSource();
  if (source === 'package') {
    if (!ctx.packageDocsReady()) return;
    ctx.writeSource(source);
    ctx.writePackManifest(true, source);
    ctx.writeVersion();
    ctx.ensureCustomLayer();
    if (!refreshProjectAfterUpdate(ctx)) return;
    console.log(
      `\n${ctx.C.green}Standard links updated to v${ctx.version}. See the release changelog for what changed.${ctx.C.reset}`,
    );
    ctx.info('The root ALL.md outside the aiall packs block was not changed.\n');
    return;
  }

  const known = ctx.readFilesList();
  const carried = noPatches ? new Set() : ctx.patchedFiles();
  const saved = [];
  if (known)
    for (const [, dest] of ctx.standardFiles()) {
      const rel = ctx.relInDs7(dest);
      if (!ctx.fs.existsSync(dest) || !known.has(rel) || carried.has(rel)) continue;
      if (ctx.sha(ctx.fs.readFileSync(dest)) === known.get(rel)) continue;
      const copy = ctx.path.join(ctx.DS7, 'local', 'edited', rel);
      ctx.fs.mkdirSync(ctx.path.dirname(copy), { recursive: true });
      ctx.fs.copyFileSync(dest, copy);
      saved.push(rel);
    }
  for (const [rel, dest] of ctx.standardFiles(source)) ctx.copyOne(rel, dest, true);
  ctx.writeSource(source);
  ctx.writePackManifest(true, source);
  ctx.writeVersion();
  ctx.writeFilesList();
  const failed = noPatches ? [] : ctx.applyPatches();
  const skipped = noPatches ? ctx.patches() : [];
  ctx.ensureCustomLayer();

  if (!refreshProjectAfterUpdate(ctx)) return;
  for (const rel of saved)
    ctx.info(
      `ds7/${rel} had a local edit that no patch carries: it is saved in ds7/local/edited/${rel}. Put the edit back and run ds7 patch ${rel}`,
    );
  for (const f of skipped)
    ctx.info(`patch ${f} not applied (patches are off): it stays in ds7/local/patches/`);
  for (const [f, why] of failed)
    ctx.err(
      `patch ${f} does not apply any more (${why}): upstream changed the same lines; edit by hand, then ds7 patch <file>`,
    );
  if (failed.length) {
    process.exitCode = 1;
    ctx.info(
      'A patch that stops applying is better written as text: describe the difference in ds7/local/CUSTOM-LAYER.md, delete the patch, or run ds7 update --no-patches',
    );
  }
  console.log(
    `\n${ctx.C.green}Standard updated to v${ctx.version}. See ds7/CHANGELOG.md for what changed.${ctx.C.reset}`,
  );
  ctx.info('The root ALL.md outside the aiall packs block was not changed.\n');
}

function cmdMigrate(ctx) {
  if (!ctx.fs.existsSync(ctx.DS7)) {
    ctx.err('ds7/ not found. Run `npx @ai.all/ds7` (init) first.');
    process.exitCode = 1;
    return;
  }
  if (ctx.standardSource() === 'package') {
    if (!ctx.packageDocsReady()) return;
    ctx.info('DS7 documentation already uses package-source links.');
    return;
  }
  if (!ctx.packageDocsReady()) return;

  const known = ctx.readFilesList();
  const saved = [];
  const preservedPatches = ctx.patches();
  for (const [, dest] of ctx.standardFiles('vendored')) {
    if (!ctx.fs.existsSync(dest)) continue;
    const contents = ctx.fs.readFileSync(dest);
    const relative = ctx.relInDs7(dest);
    if (!known || !known.has(relative) || ctx.sha(contents) !== known.get(relative)) {
      const base = ctx.path.join(ctx.DS7, 'local', 'legacy-standard', relative);
      let copy = base;
      if (ctx.fs.existsSync(copy)) {
        const existing = ctx.fs.readFileSync(copy);
        if (!existing.equals(contents)) copy = `${base}.${ctx.sha(contents)}`;
      }
      if (!ctx.fs.existsSync(copy)) {
        ctx.fs.mkdirSync(ctx.path.dirname(copy), { recursive: true });
        ctx.fs.writeFileSync(copy, contents);
      }
      saved.push(ctx.relPath(ctx.DS7, copy));
    }
    ctx.fs.unlinkSync(dest);
  }
  if (ctx.fs.existsSync(ctx.FILES_LIST)) ctx.fs.unlinkSync(ctx.FILES_LIST);
  for (const dir of ctx.DS7_DIRS) {
    const emptyDir = ctx.path.join(ctx.DS7, dir);
    if (!ctx.fs.existsSync(emptyDir)) continue;
    try {
      ctx.fs.rmdirSync(emptyDir);
    } catch (error) {
      if (error.code !== 'ENOTEMPTY' && error.code !== 'EEXIST') throw error;
    }
  }

  ctx.writeSource('package');
  ctx.writePackManifest(true, 'package');
  ctx.writeVersion();
  ctx.ensureCustomLayer();
  if (!refreshProjectAfterUpdate(ctx)) return;
  for (const file of saved)
    ctx.info(
      `Edited copy preserved at ds7/${file}; review it and move project-specific guidance to ds7/local/.`,
    );
  for (const file of preservedPatches)
    ctx.info(
      `Patch ${file} remains in ds7/local/patches/ but is inactive in package-source mode; review it and move any project-specific rule to ds7/local/.`,
    );
  console.log(
    `\n${ctx.C.green}DS7 now links to the package documentation at v${ctx.version}.${ctx.C.reset}`,
  );
}

module.exports = { cmdSync, cmdPatch, cmdInit, cmdUpdate, cmdMigrate };
