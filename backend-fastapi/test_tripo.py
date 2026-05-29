"""import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from tripo3d import TripoClient

load_dotenv()

async def main():
    print("TRIPO TEST STARTED")

    print("API URL:", os.getenv("TRIPO_API_URL"))
    print("API KEY EXISTS:", bool(os.getenv("TRIPO_API_KEY")))

    client = TripoClient(
        api_key=os.getenv("TRIPO_API_KEY")
    )

    photo_dir = Path("uploads/raw_photos/bayon_selected")

    images = list(photo_dir.glob("*.jpg"))
    images += list(photo_dir.glob("*.jpeg"))
    images += list(photo_dir.glob("*.png"))

    images = images[:1]

    print("Images found:", len(images))

    if not images:
        raise Exception("No images found")

    image_path = str(images[0])

    print("Using image:", image_path)

    try:
        task = await client.image_to_model(
            image=image_path,
            model_version="v2.5-20250123"
        )

        print("TASK CREATED")
        print(task)

    except Exception as e:
        print("TRIPO ERROR:")
        print(repr(e))

asyncio.run(main())"""