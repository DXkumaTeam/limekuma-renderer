from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="WordleRow")


@_attrs_define
class WordleRow:
    """
    Attributes:
        index (int):
        display (str):
        opened (bool):
        correct (bool):
        tips (int):
        pictures (int):
        audio (int):
        characters (int):
    """

    index: int
    display: str
    opened: bool
    correct: bool
    tips: int
    pictures: int
    audio: int
    characters: int
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        index = self.index

        display = self.display

        opened = self.opened

        correct = self.correct

        tips = self.tips

        pictures = self.pictures

        audio = self.audio

        characters = self.characters

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "index": index,
                "display": display,
                "opened": opened,
                "correct": correct,
                "tips": tips,
                "pictures": pictures,
                "audio": audio,
                "characters": characters,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        index = d.pop("index")

        display = d.pop("display")

        opened = d.pop("opened")

        correct = d.pop("correct")

        tips = d.pop("tips")

        pictures = d.pop("pictures")

        audio = d.pop("audio")

        characters = d.pop("characters")

        wordle_row = cls(
            index=index,
            display=display,
            opened=opened,
            correct=correct,
            tips=tips,
            pictures=pictures,
            audio=audio,
            characters=characters,
        )

        wordle_row.additional_properties = d
        return wordle_row

    @property
    def additional_keys(self) -> list[str]:
        return list(self.additional_properties.keys())

    def __getitem__(self, key: str) -> Any:
        return self.additional_properties[key]

    def __setitem__(self, key: str, value: Any) -> None:
        self.additional_properties[key] = value

    def __delitem__(self, key: str) -> None:
        del self.additional_properties[key]

    def __contains__(self, key: str) -> bool:
        return key in self.additional_properties
