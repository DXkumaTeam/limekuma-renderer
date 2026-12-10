from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.notes import Notes


T = TypeVar("T", bound="ChartSheetEntry")


@_attrs_define
class ChartSheetEntry:
    """
    Attributes:
        difficulty (int):
        level (str):
        level_value (float):
        fit_rating (float):
        notes (Notes):
        charter (str | Unset):
    """

    difficulty: int
    level: str
    level_value: float
    fit_rating: float
    notes: Notes
    charter: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        difficulty = self.difficulty

        level = self.level

        level_value = self.level_value

        fit_rating = self.fit_rating

        notes = self.notes.to_dict()

        charter = self.charter

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "difficulty": difficulty,
                "level": level,
                "levelValue": level_value,
                "fitRating": fit_rating,
                "notes": notes,
            }
        )
        if charter is not UNSET:
            field_dict["charter"] = charter

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.notes import Notes  # noqa: PLC0415

        d = dict(src_dict)
        difficulty = d.pop("difficulty")

        level = d.pop("level")

        level_value = d.pop("levelValue")

        fit_rating = d.pop("fitRating")

        notes = Notes.from_dict(d.pop("notes"))

        charter = d.pop("charter", UNSET)

        chart_sheet_entry = cls(
            difficulty=difficulty,
            level=level,
            level_value=level_value,
            fit_rating=fit_rating,
            notes=notes,
            charter=charter,
        )

        chart_sheet_entry.additional_properties = d
        return chart_sheet_entry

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
