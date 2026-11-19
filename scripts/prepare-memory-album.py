"""Build deployable photo copies; requires the already available Pillow package.
Originals are read only from ignored source-memories/ after the initial archive.
No originals, OAuth credentials or image data are embedded in application code.
"""
from pathlib import Path
from PIL import Image, ImageOps
import json
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'source-memories'
manifest = json.loads((ROOT / 'scripts/data/memory-album-source.json').read_text())
target = ROOT / 'public/memories'
# Visually checked against the actual local scans; some kit hints were stale.
# Preserve every original and correct only the deployment copies.
rotation_overrides = {
    'U06': 0, 'M10': 0, 'M11': 0, 'U07': 0,
    'U05': 90, 'U01': 90, 'U02': 90, 'U03': 90, 'M22': 90, 'U09': 90, 'U08': 90,
}
photos = []
for photo in manifest['photos']:
    matches = list(source.rglob(photo['fileName']))
    if len(matches) != 1:
        raise RuntimeError(f"Expected exactly one original for {photo['id']}: {len(matches)}")
    path = matches[0]
    folder = target / photo['sourceFolder']
    folder.mkdir(parents=True, exist_ok=True)
    output = folder / (path.stem + '.webp')
    for candidate in [output, folder / path.name]:
        if candidate.exists(): candidate.unlink()
    with Image.open(path) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        # Positive degrees use Pillow's counterclockwise convention.
        # These adjustments affect hosted COPIES only, never originals.
        rotation = rotation_overrides.get(photo['id'], photo['orientation'])
        if rotation:
            image = image.rotate(rotation, expand=True)
        encoded = BytesIO()
        image.save(encoded, 'WEBP', quality=82, method=6)
        # Already-efficient, correctly oriented JPEGs must not grow just to
        # force a new format. Keep their exact bytes when they are smaller.
        if not rotation and original.getexif().get(274, 1) == 1 and path.stat().st_size <= encoded.tell():
            output = folder / path.name
            output.write_bytes(path.read_bytes())
        else:
            output.write_bytes(encoded.getvalue())
        width, height = image.size
    photos.append({key: photo[key] for key in ['id', 'fileName', 'sourceFolder', 'sectionIndex', 'title', 'caption', 'eventConfirmed', 'dateLabel', 'videoUrl']} | {
        'image': output.relative_to(ROOT / 'public').as_posix(), 'width': width, 'height': height,
        'sourceOrientation': photo['orientation'], 'appliedRotation': rotation,
    })
result = {'intro': manifest['intro'], 'sections': manifest['sections'], 'photos': photos}
(ROOT / 'src/game/memoryAlbumData.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'count': len(photos), 'optimizedBytes': sum((ROOT/'public'/p['image']).stat().st_size for p in photos)}, indent=2))
