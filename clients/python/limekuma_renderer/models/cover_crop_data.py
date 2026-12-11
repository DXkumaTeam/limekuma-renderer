from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.cover_crop_rect import CoverCropRect


T = TypeVar("T", bound="CoverCropData")


@_attrs_define
class CoverCropData:
    """
    Attributes:
        index (int):
        jacket_url (str):
        crop (CoverCropRect):
    """

    index: int
    jacket_url: str
    crop: CoverCropRect
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        index = self.index

        jacket_url = self.jacket_url

        crop = self.crop.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "index": index,
                "jacketUrl": jacket_url,
                "crop": crop,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.cover_crop_rect import CoverCropRect  # noqa: PLC0415

        d = dict(src_dict)
        index = d.pop("index")

        jacket_url = d.pop("jacketUrl")

        crop = CoverCropRect.from_dict(d.pop("crop"))

        cover_crop_data = cls(
            index=index,
            jacket_url=jacket_url,
            crop=crop,
        )

        cover_crop_data.additional_properties = d
        return cover_crop_data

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
