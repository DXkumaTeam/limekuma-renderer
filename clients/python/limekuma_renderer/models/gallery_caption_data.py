from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="GalleryCaptionData")


@_attrs_define
class GalleryCaptionData:
    """
    Attributes:
        item_id (str):
        like_count (int):
        thumbnail_url (str): Thumbnail URL, or an inline JPEG data URI up to ~500px.
        nsfw (bool):
    """

    item_id: str
    like_count: int
    thumbnail_url: str
    nsfw: bool
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        item_id = self.item_id

        like_count = self.like_count

        thumbnail_url = self.thumbnail_url

        nsfw = self.nsfw

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "itemId": item_id,
                "likeCount": like_count,
                "thumbnailUrl": thumbnail_url,
                "nsfw": nsfw,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        item_id = d.pop("itemId")

        like_count = d.pop("likeCount")

        thumbnail_url = d.pop("thumbnailUrl")

        nsfw = d.pop("nsfw")

        gallery_caption_data = cls(
            item_id=item_id,
            like_count=like_count,
            thumbnail_url=thumbnail_url,
            nsfw=nsfw,
        )

        gallery_caption_data.additional_properties = d
        return gallery_caption_data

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
