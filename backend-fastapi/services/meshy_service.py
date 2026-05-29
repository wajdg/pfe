import os
import asyncio
import logging
from pathlib import Path
from typing import List, Optional, Union

from PIL import Image
import httpx
from dotenv import load_dotenv

load_dotenv()

MESHY_API_KEY = os.getenv("MESHY_API_KEY")
MESHY_API_URL = os.getenv(
    "MESHY_API_URL",
    "https://api.meshy.ai/openapi/v1/multi-image-to-3d",
)
PUBLIC_BASE_URL = os.getenv("PUBLIC_BASE_URL", "http://127.0.0.1:8000").rstrip("/")
TEMP_MESHY_FOLDER = os.getenv("TEMP_MESHY_FOLDER", "uploads/temp_meshy")
MESHY_POLL_INTERVAL = float(os.getenv("MESHY_POLL_INTERVAL", "5"))

logger = logging.getLogger(__name__)


class MeshyServiceError(Exception):
    pass


class MeshyService:
    def __init__(self):
        if not MESHY_API_KEY:
            raise MeshyServiceError("MESHY_API_KEY not set in environment")

        self.api_key = MESHY_API_KEY
        self.base_url = MESHY_API_URL.rstrip("/")
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

    async def create_generation_task(
        self,
        image_paths: Union[List[str], str],
        prompt: Optional[str] = None,
    ) -> str:
        if not image_paths:
            raise MeshyServiceError("No images provided for Meshy generation")

        paths = [str(image_paths)] if isinstance(image_paths, str) else [str(p) for p in image_paths]
        total_images = len(paths)

        logger.info("Meshy total images found: %s", total_images)

        selected_paths = self._select_exterior_clean_images(paths)
        if not selected_paths:
            logger.warning(
                "No exterior_clean images found; falling back to supplied images."
            )
            selected_paths = paths

        selected_paths = selected_paths[:12]

        if len(selected_paths) < 8:
            logger.warning(
                "Selected images fewer than 8: %s. Using available selection.",
                len(selected_paths),
            )

        logger.info("Meshy selected images: %s", selected_paths)

        public_image_urls = []
        for path in selected_paths:
            prepared_path = await self._prepare_image_for_meshy(path)
            public_url = self._build_public_image_url(prepared_path)
            logger.info("Meshy final image_url: %s", public_url)
            self._ensure_public_https_url(public_url)
            await self._verify_public_image_url(public_url)
            public_image_urls.append(public_url)

        logger.info("Meshy public image URLs: %s", public_image_urls)

        payload = {
            "image_urls": public_image_urls,
            "enable_pbr": True,
            "should_texture": True,
            "should_remesh": True,
        }

        if prompt:
            payload["prompt"] = prompt

        logger.info("Meshy request payload: %s", payload)

        async with httpx.AsyncClient(timeout=120) as client:
            try:
                response = await client.post(
                    self.base_url,
                    headers=self.headers,
                    json=payload,
                )
                logger.info("Meshy response status: %s", response.status_code)
                logger.info("Meshy response body: %s", response.text)
                response.raise_for_status()
                data = response.json()
            except httpx.HTTPStatusError as exc:
                message = exc.response.text if exc.response is not None else str(exc)
                raise MeshyServiceError(
                    f"Meshy create task failed: {exc.response.status_code} {message}"
                ) from exc
            except httpx.RequestError as exc:
                raise MeshyServiceError(f"Meshy create task failed: {exc}") from exc

        task_id = self._extract_task_id(data)

        if not task_id:
            raise MeshyServiceError(
                f"Meshy create task returned no task_id. Response: {data}"
            )

        logger.info("Meshy task_id: %s", task_id)
        return str(task_id)

    async def poll_task_status(self, task_id: str) -> dict:
        if not task_id:
            raise MeshyServiceError("Task id is required for polling")

        status_url = f"{self.base_url}/{task_id}"

        async with httpx.AsyncClient(timeout=60) as client:
            try:
                response = await client.get(status_url, headers=self.headers)
                logger.info("Meshy poll response status: %s", response.status_code)
                logger.info("Meshy poll response body: %s", response.text)
                response.raise_for_status()
                data = response.json()
            except httpx.HTTPStatusError as exc:
                message = exc.response.text if exc.response is not None else str(exc)
                raise MeshyServiceError(
                    f"Meshy poll failed: {exc.response.status_code} {message}"
                ) from exc
            except httpx.RequestError as exc:
                raise MeshyServiceError(f"Meshy poll failed: {exc}") from exc

        raw_status = self._extract_raw_status(data)
        normalized = self._normalize_status(raw_status)
        progress = self._extract_progress(data)

        result = {
            "status": normalized,
            "progress": progress,
            "raw_status": raw_status,
        }

        if normalized == "completed":
            result["glb_url"] = self._extract_glb_url(data)

        logger.info(
            "Meshy poll status=%s progress=%s raw_status=%s",
            normalized,
            progress,
            raw_status,
        )

        return result

    async def download_model(self, url: str, dest_path: str) -> str:
        if not url:
            raise MeshyServiceError("Download URL is required")

        dest = Path(dest_path)

        if not dest.is_absolute():
            dest = Path(__file__).resolve().parent.parent / dest_path.lstrip("/")

        dest.parent.mkdir(parents=True, exist_ok=True)

        async with httpx.AsyncClient(timeout=120) as client:
            try:
                response = await client.get(url, follow_redirects=True)
                logger.info("Meshy download response status: %s", response.status_code)
                response.raise_for_status()
                content = response.content
            except httpx.HTTPStatusError as exc:
                message = exc.response.text if exc.response is not None else str(exc)
                raise MeshyServiceError(
                    f"Meshy download failed: {exc.response.status_code} {message}"
                ) from exc
            except httpx.RequestError as exc:
                raise MeshyServiceError(f"Meshy download failed: {exc}") from exc

        dest.write_bytes(content)

        logger.info("Downloaded Meshy model to %s (%d bytes)", dest, len(content))

        return str(dest)

    async def _verify_public_image_url(self, public_image_url: str) -> None:
        logger.info("Verifying public image URL: %s", public_image_url)

        async with httpx.AsyncClient(timeout=30) as client:
            try:
                response = await client.get(public_image_url, follow_redirects=True)
                logger.info("Public image URL check status: %s", response.status_code)
                response.raise_for_status()
            except httpx.HTTPStatusError as exc:
                message = exc.response.text if exc.response is not None else str(exc)
                raise MeshyServiceError(
                    f"Public image URL not accessible: {public_image_url} -> "
                    f"{exc.response.status_code} {message}"
                ) from exc
            except httpx.RequestError as exc:
                raise MeshyServiceError(
                    f"Public image URL verification failed: {public_image_url} -> {exc}"
                ) from exc

    def _ensure_public_https_url(self, image_url: str) -> None:
        lower_base = PUBLIC_BASE_URL.lower()

        if "localhost" in lower_base or "127.0.0.1" in lower_base:
            raise MeshyServiceError(
                "Meshy requires a public URL. Start ngrok and set PUBLIC_BASE_URL."
            )

        if not image_url.startswith("https://"):
            raise MeshyServiceError(
                "Meshy requires a public HTTPS URL. Update PUBLIC_BASE_URL to an https public URL."
            )

    def _build_public_image_url(self, image_path: str) -> str:
        if not image_path:
            raise MeshyServiceError("Invalid image path")

        if image_path.startswith("http://") or image_path.startswith("https://"):
            return image_path

        normalized = image_path.replace("\\", "/")

        uploads_index = normalized.lower().find("/uploads/")
        if uploads_index != -1:
            public_path = normalized[uploads_index + 1:]
            return f"{PUBLIC_BASE_URL}/{public_path}"

        path = Path(image_path)
        uploads_root = Path(__file__).resolve().parent.parent / "uploads"

        try:
            relative = path.relative_to(uploads_root)
            return f"{PUBLIC_BASE_URL}/uploads/{relative.as_posix()}"
        except ValueError:
            pass

        cleaned = normalized.lstrip("/")

        if cleaned.startswith("uploads/"):
            return f"{PUBLIC_BASE_URL}/{cleaned}"

        return f"{PUBLIC_BASE_URL}/{cleaned}"

    async def _prepare_image_for_meshy(self, image_path: str) -> str:
        path = Path(image_path)
        suffix = path.suffix.lower()

        logger.info("Meshy original image format: %s", suffix)

        if not path.exists():
            raise MeshyServiceError(f"Source image does not exist: {path}")

        if suffix in (".webp", ".png"):
            converted_path = self._convert_to_jpg(path)
            logger.info("Meshy converted %s to JPG: %s", suffix, converted_path)
            return converted_path

        if suffix in (".jpg", ".jpeg"):
            logger.info("Meshy image already JPG/JPEG: %s", path)
            return str(path)

        raise MeshyServiceError(f"Unsupported image format for Meshy: {suffix}")

    def _select_exterior_clean_images(self, image_paths: List[str]) -> List[str]:
        exterior_clean_images = []

        for image_path in image_paths:
            normalized = str(image_path).replace('\\', '/').lower()
            if '/exterior_clean/' in normalized or normalized.endswith('/exterior_clean'):
                exterior_clean_images.append(image_path)
            elif 'exterior_clean' in normalized.split('/'):
                exterior_clean_images.append(image_path)

        return exterior_clean_images

    def _convert_to_jpg(self, source_path: Path) -> str:
        dest_dir = Path(__file__).resolve().parent.parent / TEMP_MESHY_FOLDER
        dest_dir.mkdir(parents=True, exist_ok=True)

        output_path = dest_dir / f"{source_path.stem}.jpg"

        with Image.open(source_path) as img:
            rgb_img = img.convert("RGB")
            rgb_img.save(output_path, format="JPEG", quality=95)

        return str(output_path)

    def run_reconstruction_and_save(
        self,
        image_paths: List[str],
        generation_type: str,
        save_subfolder: str,
        filename: str = "model.glb",
    ) -> dict:
        try:
            task_id = asyncio.run(
                self.create_generation_task(image_paths, prompt=None)
            )
        except Exception as exc:
            return {
                "status": "failed",
                "message": str(exc),
            }

        try:
            while True:
                status_data = asyncio.run(self.poll_task_status(task_id))
                status = status_data.get("status")

                if status == "processing":
                    logger.info("Meshy polling task %s: %s", task_id, status_data)

                    import time
                    time.sleep(MESHY_POLL_INTERVAL)
                    continue

                if status == "failed":
                    return {
                        "status": "failed",
                        "task_id": task_id,
                        "message": "Meshy generation failed",
                        "raw_response": status_data,
                    }

                if status == "completed":
                    glb_url = status_data.get("glb_url")

                    if not glb_url:
                        return {
                            "status": "failed",
                            "task_id": task_id,
                            "message": "Meshy completed without GLB URL",
                            "raw_response": status_data,
                        }

                    dest_file = (
                        Path(__file__).resolve().parent.parent
                        / "uploads"
                        / save_subfolder
                        / filename
                    )

                    try:
                        asyncio.run(self.download_model(glb_url, str(dest_file)))
                    except Exception as exc:
                        return {
                            "status": "failed",
                            "task_id": task_id,
                            "message": f"Download failed: {exc}",
                        }

                    relative_path = f"/uploads/{save_subfolder}/{filename}".replace(
                        "//",
                        "/",
                    )

                    return {
                        "status": "completed",
                        "task_id": task_id,
                        "model_path": relative_path,
                        "message": "Model downloaded and saved",
                    }

                logger.info(
                    "Meshy polling task %s returned unexpected status %s",
                    task_id,
                    status,
                )

                import time
                time.sleep(MESHY_POLL_INTERVAL)

        except Exception as exc:
            return {
                "status": "failed",
                "task_id": task_id,
                "message": str(exc),
            }

    def _extract_task_id(self, data: object) -> Optional[str]:
        if not isinstance(data, dict):
            return None

        for key in ("result", "task_id", "id", "taskId", "task"):
            value = data.get(key)

            if isinstance(value, str) and value.strip():
                return value.strip()

            if isinstance(value, dict):
                nested_id = (
                    value.get("result")
                    or value.get("task_id")
                    or value.get("id")
                    or value.get("taskId")
                )

                if isinstance(nested_id, str) and nested_id.strip():
                    return nested_id.strip()

                nested_result = self._extract_task_id(value)
                if nested_result:
                    return nested_result

        return None

    def _extract_raw_status(self, data: object) -> Optional[str]:
        if not isinstance(data, dict):
            return None

        for key in ("status", "state", "task_status", "taskState"):
            value = data.get(key)

            if isinstance(value, str) and value.strip():
                return value.strip()

        if isinstance(data.get("result"), dict):
            return self._extract_raw_status(data["result"])

        return None

    def _normalize_status(self, raw_status: Optional[str]) -> str:
        if not raw_status:
            return "processing"

        raw = raw_status.strip().lower()

        if raw in ("completed", "done", "finished", "succeeded", "success"):
            return "completed"

        if raw in ("failed", "error", "cancelled", "canceled", "rejected"):
            return "failed"

        return "processing"

    def _extract_progress(self, data: object) -> Optional[float]:
        if not isinstance(data, dict):
            return None

        for key in ("progress", "completion", "percentage"):
            value = data.get(key)

            if isinstance(value, (int, float)):
                return float(value)

            if isinstance(value, str):
                try:
                    return float(value)
                except ValueError:
                    continue

        if isinstance(data.get("result"), dict):
            return self._extract_progress(data["result"])

        return None

    def _extract_glb_url(self, data: object) -> Optional[str]:
        if not isinstance(data, dict):
            return None

        model_urls = data.get("model_urls")

        if isinstance(model_urls, dict):
            for key in ("glb", "GLB"):
                value = model_urls.get(key)

                if isinstance(value, str) and value.strip():
                    return value.strip()

        if isinstance(data.get("result"), dict):
            glb_from_nested = self._extract_glb_url(data["result"])

            if glb_from_nested:
                return glb_from_nested

        for key in ("glb_url", "download_url", "model_url", "url"):
            value = data.get(key)

            if isinstance(value, str) and value.strip():
                return value.strip()

        return None


def get_meshy_service() -> MeshyService:
    return MeshyService()