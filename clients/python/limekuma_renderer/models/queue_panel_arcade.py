from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="QueuePanelArcade")


@_attrs_define
class QueuePanelArcade:
    """
    Attributes:
        name (str):
        count (int):
        action_times (int):
        aliases (list[str]):
        lines (list[str]):
    """

    name: str
    count: int
    action_times: int
    aliases: list[str]
    lines: list[str]
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        count = self.count

        action_times = self.action_times

        aliases = self.aliases

        lines = self.lines

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "count": count,
                "actionTimes": action_times,
                "aliases": aliases,
                "lines": lines,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        name = d.pop("name")

        count = d.pop("count")

        action_times = d.pop("actionTimes")

        aliases = cast(list[str], d.pop("aliases"))

        lines = cast(list[str], d.pop("lines"))

        queue_panel_arcade = cls(
            name=name,
            count=count,
            action_times=action_times,
            aliases=aliases,
            lines=lines,
        )

        queue_panel_arcade.additional_properties = d
        return queue_panel_arcade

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
