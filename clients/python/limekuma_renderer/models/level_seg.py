from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="LevelSeg")


@_attrs_define
class LevelSeg:
    """
    Attributes:
        ever_max (int):
        ever_min (int):
        current_max (int):
        current_min (int):
    """

    ever_max: int
    ever_min: int
    current_max: int
    current_min: int
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        ever_max = self.ever_max

        ever_min = self.ever_min

        current_max = self.current_max

        current_min = self.current_min

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "everMax": ever_max,
                "everMin": ever_min,
                "currentMax": current_max,
                "currentMin": current_min,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        ever_max = d.pop("everMax")

        ever_min = d.pop("everMin")

        current_max = d.pop("currentMax")

        current_min = d.pop("currentMin")

        level_seg = cls(
            ever_max=ever_max,
            ever_min=ever_min,
            current_max=current_max,
            current_min=current_min,
        )

        level_seg.additional_properties = d
        return level_seg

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
