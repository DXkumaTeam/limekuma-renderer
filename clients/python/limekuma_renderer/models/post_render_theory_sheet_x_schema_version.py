from enum import StrEnum


class PostRenderTheorySheetXSchemaVersion(StrEnum):
    VALUE_0 = "1"

    def __str__(self) -> str:
        return str(self.value)
