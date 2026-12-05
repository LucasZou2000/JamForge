"""Install the pinned offline distributions used by the external trial."""
import base64
import hashlib
import json
import shutil
import tarfile
from pathlib import Path

root = Path(__file__).resolve().parent
for name, spec in json.loads((root / 'vendor' / 'dependencies.json').read_text()).items():
    archive = root / 'vendor' / spec['filename']
    digest = 'sha512-' + base64.b64encode(hashlib.sha512(archive.read_bytes()).digest()).decode()
    if digest != spec['integrity']:
        raise ValueError(f'Checksum mismatch for {name}')
    destination = root / 'node_modules' / name
    with tarfile.open(archive) as tar:
        for member in tar:
            path = Path(member.name)
            if path.is_absolute() or '..' in path.parts or path.parts[0] != 'package':
                raise ValueError(f'Unexpected archive path: {path}')
            if member.isdir():
                continue
            if not member.isfile():
                raise ValueError(f'Unexpected archive member: {path}')
            target = destination.joinpath(*path.parts[1:])
            target.parent.mkdir(parents=True, exist_ok=True)
            with tar.extractfile(member) as source, target.open('wb') as output:
                shutil.copyfileobj(source, output)
            target.chmod(member.mode & 0o755)
    print(f'{name} {spec["version"]}')
