from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="Notes")


@_attrs_define
class Notes:
    """
    Attributes:
        tap (int):
        hold (int):
        slide (int):
        touch (int):
        break_ (int):
    """

    tap: int
    hold: int
    slide: int
    touch: int
    break_: int
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        tap = self.tap

        hold = self.hold

        slide = self.slide

        touch = self.touch

        break_ = self.break_

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "tap": tap,
                "hold": hold,
                "slide": slide,
                "touch": touch,
                "break": break_,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        tap = d.pop("tap")

        hold = d.pop("hold")

        slide = d.pop("slide")

        touch = d.pop("touch")

        break_ = d.pop("break")

        notes = cls(
            tap=tap,
            hold=hold,
            slide=slide,
            touch=touch,
            break_=break_,
        )

        notes.additional_properties = d
        return notes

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
