from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.wordle_content import WordleContent
    from ..models.wordle_opened_char import WordleOpenedChar
    from ..models.wordle_row import WordleRow
    from ..models.wordle_used import WordleUsed


T = TypeVar("T", bound="WordleBoardData")


@_attrs_define
class WordleBoardData:
    """
    Attributes:
        opened_chars (list[WordleOpenedChar]):
        used (WordleUsed):
        contents (list[WordleContent]):
        opened (list[str]):
        rows (list[WordleRow]):
        timezone (str):
    """

    opened_chars: list[WordleOpenedChar]
    used: WordleUsed
    contents: list[WordleContent]
    opened: list[str]
    rows: list[WordleRow]
    timezone: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        opened_chars = []
        for opened_chars_item_data in self.opened_chars:
            opened_chars_item = opened_chars_item_data.to_dict()
            opened_chars.append(opened_chars_item)

        used = self.used.to_dict()

        contents = []
        for contents_item_data in self.contents:
            contents_item = contents_item_data.to_dict()
            contents.append(contents_item)

        opened = self.opened

        rows = []
        for rows_item_data in self.rows:
            rows_item = rows_item_data.to_dict()
            rows.append(rows_item)

        timezone = self.timezone

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "openedChars": opened_chars,
                "used": used,
                "contents": contents,
                "opened": opened,
                "rows": rows,
                "timezone": timezone,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.wordle_content import WordleContent  # noqa: PLC0415
        from ..models.wordle_opened_char import WordleOpenedChar  # noqa: PLC0415
        from ..models.wordle_row import WordleRow  # noqa: PLC0415
        from ..models.wordle_used import WordleUsed  # noqa: PLC0415

        d = dict(src_dict)
        opened_chars = []
        _opened_chars = d.pop("openedChars")
        for opened_chars_item_data in _opened_chars:
            opened_chars_item = WordleOpenedChar.from_dict(opened_chars_item_data)

            opened_chars.append(opened_chars_item)

        used = WordleUsed.from_dict(d.pop("used"))

        contents = []
        _contents = d.pop("contents")
        for contents_item_data in _contents:
            contents_item = WordleContent.from_dict(contents_item_data)

            contents.append(contents_item)

        opened = cast(list[str], d.pop("opened"))

        rows = []
        _rows = d.pop("rows")
        for rows_item_data in _rows:
            rows_item = WordleRow.from_dict(rows_item_data)

            rows.append(rows_item)

        timezone = d.pop("timezone")

        wordle_board_data = cls(
            opened_chars=opened_chars,
            used=used,
            contents=contents,
            opened=opened,
            rows=rows,
            timezone=timezone,
        )

        wordle_board_data.additional_properties = d
        return wordle_board_data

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
