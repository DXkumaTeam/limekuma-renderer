from enum import StrEnum


class SettingPickerDataKind(StrEnum):
    FRAME = "frame"
    ICON = "icon"
    PLATE = "plate"

    def __str__(self) -> str:
        return str(self.value)
