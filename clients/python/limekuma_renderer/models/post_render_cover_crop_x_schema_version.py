from enum import StrEnum


class PostRenderCoverCropXSchemaVersion(StrEnum):
    VALUE_0 = "1"

    def __str__(self) -> str:
        return str(self.value)
