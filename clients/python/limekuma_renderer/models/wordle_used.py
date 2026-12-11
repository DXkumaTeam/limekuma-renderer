from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="WordleUsed")


@_attrs_define
class WordleUsed:
    """
    Attributes:
        pic (int):
        aud (int):
        opc (int):
    """

    pic: int
    aud: int
    opc: int
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        pic = self.pic

        aud = self.aud

        opc = self.opc

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "pic": pic,
                "aud": aud,
                "opc": opc,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        pic = d.pop("pic")

        aud = d.pop("aud")

        opc = d.pop("opc")

        wordle_used = cls(
            pic=pic,
            aud=aud,
            opc=opc,
        )

        wordle_used.additional_properties = d
        return wordle_used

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
