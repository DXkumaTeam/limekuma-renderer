from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="WordleContent")


@_attrs_define
class WordleContent:
    """
    Attributes:
        index (int):
        title_masked (str):
        is_correct (bool):
    """

    index: int
    title_masked: str
    is_correct: bool
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        index = self.index

        title_masked = self.title_masked

        is_correct = self.is_correct

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "index": index,
                "titleMasked": title_masked,
                "isCorrect": is_correct,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        index = d.pop("index")

        title_masked = d.pop("titleMasked")

        is_correct = d.pop("isCorrect")

        wordle_content = cls(
            index=index,
            title_masked=title_masked,
            is_correct=is_correct,
        )

        wordle_content.additional_properties = d
        return wordle_content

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
