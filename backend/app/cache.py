import json
import hashlib
from pathlib import Path
from typing import Any, Optional
from datetime import datetime, timedelta
from app.config import CACHE_DIR, FORECAST_TTL_HOURS

class CacheManager:
    def __init__(self, cache_dir: Path = CACHE_DIR):
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self._memory_cache: dict[str, dict] = {}

    @staticmethod
    def generate_key(
        call_type: str,
        as_of: str,
        data_hash: str,
        model_name: str,
        prompt_version: str,
        extra: str = ""
    ) -> str:
        raw = f"{call_type}:{as_of}:{data_hash}:{model_name}:{prompt_version}:{extra}"
        return hashlib.sha1(raw.encode("utf-8")).hexdigest()

    def get(self, key: str, is_fixed_date: bool = True) -> Optional[Any]:
        # 1. Check memory cache
        if key in self._memory_cache:
            entry = self._memory_cache[key]
            if self._is_valid(entry, is_fixed_date):
                return entry["data"]

        # 2. Check disk file cache
        cache_file = self.cache_dir / f"{key}.json"
        if cache_file.exists():
            try:
                with open(cache_file, "r", encoding="utf-8") as f:
                    entry = json.load(f)
                if self._is_valid(entry, is_fixed_date):
                    self._memory_cache[key] = entry
                    return entry["data"]
            except Exception:
                pass
        return None

    def set(self, key: str, data: Any):
        entry = {
            "cached_at": datetime.utcnow().isoformat(),
            "data": data,
        }
        self._memory_cache[key] = entry
        cache_file = self.cache_dir / f"{key}.json"
        try:
            with open(cache_file, "w", encoding="utf-8") as f:
                json.dump(entry, f, indent=2)
        except Exception:
            pass

    def _is_valid(self, entry: dict, is_fixed_date: bool) -> bool:
        if is_fixed_date:
            return True
        cached_at = datetime.fromisoformat(entry["cached_at"])
        return (datetime.utcnow() - cached_at) < timedelta(hours=FORECAST_TTL_HOURS)
