from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.page_user import PageUser
    from ..models.record_card_data import RecordCardData


T = TypeVar("T", bound="ListPageData")


@_attrs_define
class ListPageData:
    """
    Attributes:
        user (PageUser):
        records (list[RecordCardData]):
        page_number (int):
        total_pages (int):
        rank_counts (list[int]):
        combo_counts (list[int]):
        total_count (int):
        start_index (int):
        tags (list[str]):
        version (str):
        now (str):
        condition (str):
    """

    user: PageUser
    records: list[RecordCardData]
    page_number: int
    total_pages: int
    rank_counts: list[int]
    combo_counts: list[int]
    total_count: int
    start_index: int
    tags: list[str]
    version: str
    now: str
    condition: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        user = self.user.to_dict()

        records = []
        for records_item_data in self.records:
            records_item = records_item_data.to_dict()
            records.append(records_item)

        page_number = self.page_number

        total_pages = self.total_pages

        rank_counts = self.rank_counts

        combo_counts = self.combo_counts

        total_count = self.total_count

        start_index = self.start_index

        tags = self.tags

        version = self.version

        now = self.now

        condition = self.condition

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "user": user,
                "records": records,
                "pageNumber": page_number,
                "totalPages": total_pages,
                "rankCounts": rank_counts,
                "comboCounts": combo_counts,
                "totalCount": total_count,
                "startIndex": start_index,
                "tags": tags,
                "version": version,
                "now": now,
                "condition": condition,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.page_user import PageUser  # noqa: PLC0415
        from ..models.record_card_data import RecordCardData  # noqa: PLC0415

        d = dict(src_dict)
        user = PageUser.from_dict(d.pop("user"))

        records = []
        _records = d.pop("records")
        for records_item_data in _records:
            records_item = RecordCardData.from_dict(records_item_data)

            records.append(records_item)

        page_number = d.pop("pageNumber")

        total_pages = d.pop("totalPages")

        rank_counts = cast(list[int], d.pop("rankCounts"))

        combo_counts = cast(list[int], d.pop("comboCounts"))

        total_count = d.pop("totalCount")

        start_index = d.pop("startIndex")

        tags = cast(list[str], d.pop("tags"))

        version = d.pop("version")

        now = d.pop("now")

        condition = d.pop("condition")

        list_page_data = cls(
            user=user,
            records=records,
            page_number=page_number,
            total_pages=total_pages,
            rank_counts=rank_counts,
            combo_counts=combo_counts,
            total_count=total_count,
            start_index=start_index,
            tags=tags,
            version=version,
            now=now,
            condition=condition,
        )

        list_page_data.additional_properties = d
        return list_page_data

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
