from enum import StrEnum


class WordleRankDataScope(StrEnum):
    GLOBAL = "global"

    def __str__(self) -> str:
        return str(self.value)
