from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.menu_poster_data_scene import MenuPosterDataScene

T = TypeVar("T", bound="MenuPosterData")


@_attrs_define
class MenuPosterData:
    """
    Attributes:
        title (str):
        scene (MenuPosterDataScene):
    """

    title: str
    scene: MenuPosterDataScene
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        title = self.title

        scene = self.scene.value

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "title": title,
                "scene": scene,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        title = d.pop("title")

        scene = MenuPosterDataScene(d.pop("scene"))

        menu_poster_data = cls(
            title=title,
            scene=scene,
        )

        menu_poster_data.additional_properties = d
        return menu_poster_data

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
