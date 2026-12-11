from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="UptimePoint")


@_attrs_define
class UptimePoint:
    """
    Attributes:
        ts (int):
        latency_ms (float):
        time (str):
        name (str):
    """

    ts: int
    latency_ms: float
    time: str
    name: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        ts = self.ts

        latency_ms = self.latency_ms

        time = self.time

        name = self.name

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "ts": ts,
                "latencyMs": latency_ms,
                "time": time,
                "name": name,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        ts = d.pop("ts")

        latency_ms = d.pop("latencyMs")

        time = d.pop("time")

        name = d.pop("name")

        uptime_point = cls(
            ts=ts,
            latency_ms=latency_ms,
            time=time,
            name=name,
        )

        uptime_point.additional_properties = d
        return uptime_point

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
