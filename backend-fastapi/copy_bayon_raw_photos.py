from pathlib import Path
import shutil

SOURCE_DIR = Path(__file__).parent / 'uploads' / 'cars' / 'bayon'
DEST_DIR = Path(__file__).parent / 'uploads' / 'raw_photos' / 'bayon'
IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.bmp'}


def main():
    if not SOURCE_DIR.exists():
        print(f"Source folder not found: {SOURCE_DIR}")
        return

    DEST_DIR.mkdir(parents=True, exist_ok=True)

    files = [p for p in SOURCE_DIR.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS]
    if not files:
        print(f"No image files found in {SOURCE_DIR}")
        return

    copied = 0
    for source_file in files:
        dest_file = DEST_DIR / source_file.name
        if dest_file.exists():
            print(f"Skipping existing file: {dest_file.name}")
            continue
        shutil.copy2(source_file, dest_file)
        copied += 1
        print(f"Copied: {source_file.name}")

    print(f"\nCopied {copied} files to {DEST_DIR}")
    print("If you want to keep only selected gallery images in uploads/cars/bayon, move the final gallery files manually.")


if __name__ == '__main__':
    main()
