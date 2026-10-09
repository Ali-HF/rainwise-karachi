import logging
import time
from typing import Optional, Dict, Any, Type
from pydantic import BaseModel
from app.config import GEMINI_API_KEY, GEMINI_MODEL, GEMINI_TIMEOUT_SECONDS

logger = logging.getLogger(__name__)

class GeminiClient:
    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        self.api_key = api_key or GEMINI_API_KEY
        self.model = model or GEMINI_MODEL
        self.client = None

        if self.api_key:
            try:
                from google import genai
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logger.warning(f"Could not initialize google-genai Client: {e}")

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.client)

    def generate_structured(
        self,
        prompt: str,
        response_schema: Type[BaseModel],
        temperature: float = 0.2,
        system_instruction: Optional[str] = None
    ) -> Optional[BaseModel]:
        """
        Executes a structured output call using the official google-genai SDK.
        Returns parsed Pydantic model or None on failure.
        """
        if not self.is_configured:
            return None

        from google.genai import types

        config = types.GenerateContentConfig(
            temperature=temperature,
            response_mime_type="application/json",
            response_schema=response_schema,
            system_instruction=system_instruction
        )

        for attempt in range(2):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config=config,
                )
                if response and response.parsed:
                    return response.parsed
                elif response and response.text:
                    # In case parsed isn't populated automatically, validate text
                    import json
                    parsed_dict = json.loads(response.text)
                    return response_schema.model_validate(parsed_dict)
            except Exception as e:
                logger.warning(f"Gemini API attempt {attempt+1} failed: {e}")
                if attempt == 0:
                    time.sleep(1.5)
                else:
                    return None
        return None
