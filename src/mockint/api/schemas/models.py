from pydantic import BaseModel


class ModelStatusOut(BaseModel):
    id: str
    name: str
    installed: bool
