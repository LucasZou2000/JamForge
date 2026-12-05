"""Build the external trial from this checkout and the frozen visual release."""
import argparse
import base64
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

here = Path(__file__).resolve().parent
repo = here.parents[2]
revision = '096398aba285742fe889356c782167daa58b56dc'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('new_zip', type=Path)
args = parser.parse_args()
with tempfile.TemporaryDirectory() as tmp:
    working = Path(tmp)
    stage = working / 'Switchback-Mail'
    vendor = stage / 'vendor'
    vendor.mkdir(parents=True)
    for source in ['prompt.md', 'smoke.mjs', 'setup.py']:
        shutil.copyfile(here / source, stage / source)
    shutil.copytree(here / 'tasks', stage / 'tasks')
    exports = working / 'exports'
    subprocess.run([sys.executable, str(repo / 'Gamedevelop/package_visuals.py'), str(exports), revision],
                   cwd=repo, check=True)
    for export in sorted(exports.glob('*.zip')):
        with ZipFile(export) as archive:
            archive.extractall(stage / 'reference')
    lock = json.loads(subprocess.check_output(
        ['git', 'show', revision + ':Gamedevelop/examples/ochre-fold/package-lock.json'], cwd=repo))
    deps = {}
    for name in ['three', 'playwright', 'playwright-core']:
        entry = lock['packages']['node_modules/' + name]
        filename = entry['resolved'].rsplit('/', 1)[1]
        with urllib.request.urlopen(entry['resolved'], timeout=60) as response:
            data = response.read()
        digest = 'sha512-' + base64.b64encode(hashlib.sha512(data).digest()).decode()
        if digest != entry['integrity']:
            raise ValueError('Bad upstream distribution: ' + filename)
        (vendor / filename).write_bytes(data)
        deps[name] = dict(filename=filename, version=entry['version'], integrity=digest,
                          source=entry['resolved'], license=entry['license'])
    (vendor / 'dependencies.json').write_text(json.dumps(deps, indent=2) + '\n')
    suite_revision = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=repo, text=True).strip()
    (stage / 'versions.json').write_text(json.dumps(dict(skills=revision, suite=suite_revision), indent=2) + '\n')
    args.new_zip.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.new_zip, mode='x') as archive:
        for file in sorted(stage.rglob('*')):
            if not file.is_file():
                continue
            entry = ZipInfo(file.relative_to(working).as_posix(), (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, file.read_bytes(), ZIP_STORED if file.suffix == '.tgz' else ZIP_DEFLATED)
    print(hashlib.sha256(args.new_zip.read_bytes()).hexdigest(), args.new_zip)
