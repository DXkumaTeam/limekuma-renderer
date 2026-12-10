from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.level_seg import LevelSeg
    from ..models.page_user import PageUser
    from ..models.record_card_data import RecordCardData


T = TypeVar("T", bound="BestsPageData")


@_attrs_define
class BestsPageData:
    """
    Attributes:
        user (PageUser):
        ever_records (list[RecordCardData]):
        current_records (list[RecordCardData]):
        ever_rating (int):
        current_rating (int):
        tags (list[str]):
        version (str):
        now (str):
        player2 (PageUser | Unset):
        condition (str | Unset):
        level_seg (LevelSeg | Unset):
    """

    user: PageUser
    ever_records: list[RecordCardData]
    current_records: list[RecordCardData]
    ever_rating: int
    current_rating: int
    tags: list[str]
    version: str
    now: str
    player2: PageUser | Unset = UNSET
    condition: str | Unset = UNSET
    level_seg: LevelSeg | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        user = self.user.to_dict()

        ever_records = []
        for ever_records_item_data in self.ever_records:
            ever_records_item = ever_records_item_data.to_dict()
            ever_records.append(ever_records_item)

        current_records = []
        for current_records_item_data in self.current_records:
            current_records_item = current_records_item_data.to_dict()
            current_records.append(current_records_item)

        ever_rating = self.ever_rating

        current_rating = self.current_rating

        tags = self.tags

        version = self.version

        now = self.now

        player2: dict[str, Any] | Unset = UNSET
        if not isinstance(self.player2, Unset):
            player2 = self.player2.to_dict()

        condition = self.condition

        level_seg: dict[str, Any] | Unset = UNSET
        if not isinstance(self.level_seg, Unset):
            level_seg = self.level_seg.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "user": user,
                "everRecords": ever_records,
                "currentRecords": current_records,
                "everRating": ever_rating,
                "currentRating": current_rating,
                "tags": tags,
                "version": version,
                "now": now,
            }
        )
        if player2 is not UNSET:
            field_dict["player2"] = player2
        if condition is not UNSET:
            field_dict["condition"] = condition
        if level_seg is not UNSET:
            field_dict["levelSeg"] = level_seg

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.level_seg import LevelSeg  # noqa: PLC0415
        from ..models.page_user import PageUser  # noqa: PLC0415
        from ..models.record_card_data import RecordCardData  # noqa: PLC0415

        d = dict(src_dict)
        user = PageUser.from_dict(d.pop("user"))

        ever_records = []
        _ever_records = d.pop("everRecords")
        for ever_records_item_data in _ever_records:
            ever_records_item = RecordCardData.from_dict(ever_records_item_data)

            ever_records.append(ever_records_item)

        current_records = []
        _current_records = d.pop("currentRecords")
        for current_records_item_data in _current_records:
            current_records_item = RecordCardData.from_dict(current_records_item_data)

            current_records.append(current_records_item)

        ever_rating = d.pop("everRating")

        current_rating = d.pop("currentRating")

        tags = cast(list[str], d.pop("tags"))

        version = d.pop("version")

        now = d.pop("now")

        _player2 = d.pop("player2", UNSET)
        player2: PageUser | Unset
        if isinstance(_player2, Unset):
            player2 = UNSET
        else:
            player2 = PageUser.from_dict(_player2)

        condition = d.pop("condition", UNSET)

        _level_seg = d.pop("levelSeg", UNSET)
        level_seg: LevelSeg | Unset
        if isinstance(_level_seg, Unset):
            level_seg = UNSET
        else:
            level_seg = LevelSeg.from_dict(_level_seg)

        bests_page_data = cls(
            user=user,
            ever_records=ever_records,
            current_records=current_records,
            ever_rating=ever_rating,
            current_rating=current_rating,
            tags=tags,
            version=version,
            now=now,
            player2=player2,
            condition=condition,
            level_seg=level_seg,
        )

        bests_page_data.additional_properties = d
        return bests_page_data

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
