from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "sqlite:///./meetings.db"
    STORAGE_DIR: str = "./storage"
    CORS_ORIGINS: str = "*"

    TRANSCRIBE_PROVIDER: str = "mock"   # mock | openai | local
    OPENAI_API_KEY: str = ""
    SUMMARY_PROVIDER: str = "mock"      # mock | anthropic
    ANTHROPIC_API_KEY: str = ""
    SUMMARY_MODEL: str = "claude-sonnet-4-5"


settings = Settings()
