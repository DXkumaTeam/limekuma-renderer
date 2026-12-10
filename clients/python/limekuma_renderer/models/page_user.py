from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="PageUser")


@_attrs_define
class PageUser:
    """
    Attributes:
        name (str):
        dx_rating (int):
        rating_rank (str):
        title_color (str):
        title (str):
        grade_rank (str):
        class_rank (str):
        icon_id (int):
        plate_id (int):
        frame_id (int):
        icon_url (str):
        plate_url (str):
        frame_url (str):
        prober (str):
        may_masked (bool):
    """

    name: str
    dx_rating: int
    rating_rank: str
    title_color: str
    title: str
    grade_rank: str
    class_rank: str
    icon_id: int
    plate_id: int
    frame_id: int
    icon_url: str
    plate_url: str
    frame_url: str
    prober: str
    may_masked: bool
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        dx_rating = self.dx_rating

        rating_rank = self.rating_rank

        title_color = self.title_color

        title = self.title

        grade_rank = self.grade_rank

        class_rank = self.class_rank

        icon_id = self.icon_id

        plate_id = self.plate_id

        frame_id = self.frame_id

        icon_url = self.icon_url

        plate_url = self.plate_url

        frame_url = self.frame_url

        prober = self.prober

        may_masked = self.may_masked

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "dxRating": dx_rating,
                "ratingRank": rating_rank,
                "titleColor": title_color,
                "title": title,
                "gradeRank": grade_rank,
                "classRank": class_rank,
                "iconId": icon_id,
                "plateId": plate_id,
                "frameId": frame_id,
                "iconUrl": icon_url,
                "plateUrl": plate_url,
                "frameUrl": frame_url,
                "prober": prober,
                "mayMasked": may_masked,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        name = d.pop("name")

        dx_rating = d.pop("dxRating")

        rating_rank = d.pop("ratingRank")

        title_color = d.pop("titleColor")

        title = d.pop("title")

        grade_rank = d.pop("gradeRank")

        class_rank = d.pop("classRank")

        icon_id = d.pop("iconId")

        plate_id = d.pop("plateId")

        frame_id = d.pop("frameId")

        icon_url = d.pop("iconUrl")

        plate_url = d.pop("plateUrl")

        frame_url = d.pop("frameUrl")

        prober = d.pop("prober")

        may_masked = d.pop("mayMasked")

        page_user = cls(
            name=name,
            dx_rating=dx_rating,
            rating_rank=rating_rank,
            title_color=title_color,
            title=title,
            grade_rank=grade_rank,
            class_rank=class_rank,
            icon_id=icon_id,
            plate_id=plate_id,
            frame_id=frame_id,
            icon_url=icon_url,
            plate_url=plate_url,
            frame_url=frame_url,
            prober=prober,
            may_masked=may_masked,
        )

        page_user.additional_properties = d
        return page_user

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
