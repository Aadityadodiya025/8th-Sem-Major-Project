from pydantic_settings import BaseSettings, SettingsConfigDict
import os

env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))

class Settings(BaseSettings):
    PROJECT_NAME: str = "SmartNotes AI"
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "smartnotes"
    
    # Auth
    SECRET_KEY: str = "super_secret_key_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days
    
    # AI
    GEMINI_API_KEY: str = ""
    
    # Configure Pydantic to load from .env file absolutely
    model_config = SettingsConfigDict(env_file=env_path, env_file_encoding="utf-8")

settings = Settings()
