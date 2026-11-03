from pydantic import BaseModel

class RefreshTokenRequest(BaseModel):
    refresh_token: str

    class Config:
        from_attributes = True