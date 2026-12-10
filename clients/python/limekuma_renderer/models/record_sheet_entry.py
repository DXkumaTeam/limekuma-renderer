from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="RecordSheetEntry")


@_attrs_define
class RecordSheetEntry:
    """
    Attributes:
        difficulty (int):
        level (str):
        level_value (float):
        achievements (float | Unset):
        rank (int | Unset):
        combo_flag (int | Unset):
        sync_flag (int | Unset):
        chart_rating (int | Unset):
    """

    difficulty: int
    level: str
    level_value: float
    achievements: float | Unset = UNSET
    rank: int | Unset = UNSET
    combo_flag: int | Unset = UNSET
    sync_flag: int | Unset = UNSET
    chart_rating: int | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        difficulty = self.difficulty

        level = self.level

        level_value = self.level_value

        achievements = self.achievements

        rank = self.rank

        combo_flag = self.combo_flag

        sync_flag = self.sync_flag

        chart_rating = self.chart_rating

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "difficulty": difficulty,
                "level": level,
                "levelValue": level_value,
            }
        )
        if achievements is not UNSET:
            field_dict["achievements"] = achievements
        if rank is not UNSET:
            field_dict["rank"] = rank
        if combo_flag is not UNSET:
            field_dict["comboFlag"] = combo_flag
        if sync_flag is not UNSET:
            field_dict["syncFlag"] = sync_flag
        if chart_rating is not UNSET:
            field_dict["chartRating"] = chart_rating

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        difficulty = d.pop("difficulty")

        level = d.pop("level")

        level_value = d.pop("levelValue")

        achievements = d.pop("achievements", UNSET)

        rank = d.pop("rank", UNSET)

        combo_flag = d.pop("comboFlag", UNSET)

        sync_flag = d.pop("syncFlag", UNSET)

        chart_rating = d.pop("chartRating", UNSET)

        record_sheet_entry = cls(
            difficulty=difficulty,
            level=level,
            level_value=level_value,
            achievements=achievements,
            rank=rank,
            combo_flag=combo_flag,
            sync_flag=sync_flag,
            chart_rating=chart_rating,
        )

        record_sheet_entry.additional_properties = d
        return record_sheet_entry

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
