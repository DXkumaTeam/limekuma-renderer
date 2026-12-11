from enum import StrEnum


class MenuPosterDataScene(StrEnum):
    C2C = "c2c"
    GROUP = "group"

    def __str__(self) -> str:
        return str(self.value)
