from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.wordle_rank_data_period import WordleRankDataPeriod
from ..models.wordle_rank_data_scope import WordleRankDataScope

if TYPE_CHECKING:
    from ..models.wordle_rank_row import WordleRankRow


T = TypeVar("T", bound="WordleRankData")


@_attrs_define
class WordleRankData:
    """
    Attributes:
        rows (list[WordleRankRow]):
        scope (WordleRankDataScope):
        period (WordleRankDataPeriod):
        on_board_rate (str):
        footer (str):
        entries (list[WordleRankRow]):
    """

    rows: list[WordleRankRow]
    scope: WordleRankDataScope
    period: WordleRankDataPeriod
    on_board_rate: str
    footer: str
    entries: list[WordleRankRow]
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        rows = []
        for rows_item_data in self.rows:
            rows_item = rows_item_data.to_dict()
            rows.append(rows_item)

        scope = self.scope.value

        period = self.period.value

        on_board_rate = self.on_board_rate

        footer = self.footer

        entries = []
        for entries_item_data in self.entries:
            entries_item = entries_item_data.to_dict()
            entries.append(entries_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "rows": rows,
                "scope": scope,
                "period": period,
                "onBoardRate": on_board_rate,
                "footer": footer,
                "entries": entries,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.wordle_rank_row import WordleRankRow  # noqa: PLC0415

        d = dict(src_dict)
        rows = []
        _rows = d.pop("rows")
        for rows_item_data in _rows:
            rows_item = WordleRankRow.from_dict(rows_item_data)

            rows.append(rows_item)

        scope = WordleRankDataScope(d.pop("scope"))

        period = WordleRankDataPeriod(d.pop("period"))

        on_board_rate = d.pop("onBoardRate")

        footer = d.pop("footer")

        entries = []
        _entries = d.pop("entries")
        for entries_item_data in _entries:
            entries_item = WordleRankRow.from_dict(entries_item_data)

            entries.append(entries_item)

        wordle_rank_data = cls(
            rows=rows,
            scope=scope,
            period=period,
            on_board_rate=on_board_rate,
            footer=footer,
            entries=entries,
        )

        wordle_rank_data.additional_properties = d
        return wordle_rank_data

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
