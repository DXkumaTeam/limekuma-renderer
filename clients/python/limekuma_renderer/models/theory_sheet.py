from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.song_base import SongBase
    from ..models.theory_sheet_entry import TheorySheetEntry


T = TypeVar("T", bound="TheorySheet")


@_attrs_define
class TheorySheet:
    """
    Attributes:
        song (SongBase):
        index (int):
        charts (list[TheorySheetEntry]):
        utage (bool):
    """

    song: SongBase
    index: int
    charts: list[TheorySheetEntry]
    utage: bool
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        song = self.song.to_dict()

        index = self.index

        charts = []
        for charts_item_data in self.charts:
            charts_item = charts_item_data.to_dict()
            charts.append(charts_item)

        utage = self.utage

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "song": song,
                "index": index,
                "charts": charts,
                "utage": utage,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.song_base import SongBase  # noqa: PLC0415
        from ..models.theory_sheet_entry import TheorySheetEntry  # noqa: PLC0415

        d = dict(src_dict)
        song = SongBase.from_dict(d.pop("song"))

        index = d.pop("index")

        charts = []
        _charts = d.pop("charts")
        for charts_item_data in _charts:
            charts_item = TheorySheetEntry.from_dict(charts_item_data)

            charts.append(charts_item)

        utage = d.pop("utage")

        theory_sheet = cls(
            song=song,
            index=index,
            charts=charts,
            utage=utage,
        )

        theory_sheet.additional_properties = d
        return theory_sheet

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
