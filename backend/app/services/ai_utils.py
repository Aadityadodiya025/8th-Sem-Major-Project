import asyncio
import logging
import time
from typing import Any, Optional, List
from google.genai import types
from app.config import settings

logger = logging.getLogger(__name__)

# Model hierarchy for failover (Free Tier quotas vary)
MODEL_PRIORITY = [
    "gemini-2.5-flash",    # Primary (Fastest)
    "gemini-1.5-flash",    # Robust fallback
    "gemini-1.5-flash-8b", # High-quota fallback
]

class RobustGeminiCaller:
    """
    Utility to call Gemini API with exponential backoff for 503 errors
    and automatic model rotation for 429 quota exhaustion.
    """
    
    @staticmethod
    def generate_content_sync(
        client: Any, 
        contents: Any, 
        config: Optional[types.GenerateContentConfig] = None,
        max_retries: int = 3
    ) -> Any:
        """
        Execute generate_content synchronously using a private event loop.
        Useful for integration into existing sync service methods.
        """
        try:
            try:
                loop = asyncio.get_event_loop()
            except RuntimeError:
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)

            if loop.is_running():
                # If we're already in a loop (unlikely in a thread), use a safer approach
                return RobustGeminiCaller._execute_sync(client, contents, config, max_retries)
            return loop.run_until_complete(RobustGeminiCaller.generate_content(client, contents, config, max_retries))
        except Exception as e:
            logger.error(f"Error in generate_content_sync: {e}")
            # Final fallback to standard sync if asyncio fails
            return RobustGeminiCaller._execute_sync(client, contents, config, max_retries)

    @staticmethod
    async def generate_content(
        client: Any, 
        contents: Any, 
        config: Optional[types.GenerateContentConfig] = None,
        max_retries: int = 3
    ) -> Any:
        """
        Execute generate_content with robust error handling (async).
        """
        if not client:
            raise ValueError("Gemini client is not initialized.")

        last_error = None
        
        for model_name in MODEL_PRIORITY:
            retries = 0
            while retries <= max_retries:
                try:
                    # Execute the call with the current model (Using async aio client)
                    response = await client.aio.models.generate_content(
                        model=model_name,
                        contents=contents,
                        config=config
                    )
                    return response
                
                except Exception as e:
                    err_msg = str(e).upper()
                    
                    # Case 1: 503 UNAVAILABLE (High Demand) -> Exponential Backoff
                    if "503" in err_msg or "UNAVAILABLE" in err_msg:
                        retries += 1
                        if retries <= max_retries:
                            wait_time = 2 ** retries # 2s, 4s, 8s
                            logger.warning(f"Gemini {model_name} busy (503). Retrying in {wait_time}s... (Attempt {retries}/{max_retries})")
                            await asyncio.sleep(wait_time)
                            continue
                        else:
                            logger.error(f"Gemini {model_name} still busy after {max_retries} attempts.")
                            last_error = e
                            break # Try next model in priority list
                    
                    # Case 2: 429 RESOURCE_EXHAUSTED (Quota) -> Failover to next model
                    elif "429" in err_msg or "RESOURCE_EXHAUSTED" in err_msg or "QUOTA" in err_msg:
                        logger.warning(f"Gemini {model_name} quota exceeded (429). Attempting failover to next model.")
                        last_error = e
                        break # Try next model in priority list
                        
                    # Case 3: Other fatal errors (400, 401, 404, etc.) -> Raise immediately
                    else:
                        logger.error(f"Fatal Gemini API error with {model_name}: {e}")
                        raise e
            
            # If we are here, current model failed (busy or quota). 
            # Loop continues to next model in MODEL_PRIORITY.
            logger.info(f"Model failover active: Moving from {model_name} to next in list.")

        # If all models in the list were tried and failed...
        logger.error("ALL Gemini models exhausted or unavailable.")
        raise last_error if last_error else Exception("Gemini API call failed with all available models.")

    @staticmethod
    def _execute_sync(client: Any, contents: Any, config: Any, max_retries: int) -> Any:
        """Fallback sync implementation for when asyncio nesting is blocked."""
        last_error = None
        for model in MODEL_PRIORITY:
            for r in range(max_retries + 1):
                try:
                    return client.models.generate_content(model=model, contents=contents, config=config)
                except Exception as e:
                    last_error = e
                    err_msg = str(e).upper()
                    if "429" in err_msg or "RESOURCE_EXHAUSTED" in err_msg or "QUOTA" in err_msg:
                        logger.warning(f"Sync: Gemini {model} quota exceeded (429). Attempting failover.")
                        break
                    if "503" in err_msg or "UNAVAILABLE" in err_msg:
                        wait_time = 2 ** r
                        logger.warning(f"Sync: Gemini {model} busy (503). Retrying in {wait_time}s...")
                        time.sleep(wait_time)
                        continue
                    # Any other error
                    logger.error(f"Sync: Fatal Gemini error with {model}: {e}")
                    raise e
        raise last_error

# Singleton-style utility (doesn't need instantiation)
robust_gemini = RobustGeminiCaller()
