from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.check_report_flagged import CheckReportFlagged


T = TypeVar("T", bound="CheckReportData")


@_attrs_define
class CheckReportData:
    """
    Attributes:
        total (int):
        flagged (list[CheckReportFlagged]):
        flagged_count (int):
        normal_percent (float):
        elapsed (str):
        average_ms (float):
        disclaimer (str):
    """

    total: int
    flagged: list[CheckReportFlagged]
    flagged_count: int
    normal_percent: float
    elapsed: str
    average_ms: float
    disclaimer: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        total = self.total

        flagged = []
        for flagged_item_data in self.flagged:
            flagged_item = flagged_item_data.to_dict()
            flagged.append(flagged_item)

        flagged_count = self.flagged_count

        normal_percent = self.normal_percent

        elapsed = self.elapsed

        average_ms = self.average_ms

        disclaimer = self.disclaimer

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "total": total,
                "flagged": flagged,
                "flaggedCount": flagged_count,
                "normalPercent": normal_percent,
                "elapsed": elapsed,
                "averageMs": average_ms,
                "disclaimer": disclaimer,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.check_report_flagged import CheckReportFlagged  # noqa: PLC0415

        d = dict(src_dict)
        total = d.pop("total")

        flagged = []
        _flagged = d.pop("flagged")
        for flagged_item_data in _flagged:
            flagged_item = CheckReportFlagged.from_dict(flagged_item_data)

            flagged.append(flagged_item)

        flagged_count = d.pop("flaggedCount")

        normal_percent = d.pop("normalPercent")

        elapsed = d.pop("elapsed")

        average_ms = d.pop("averageMs")

        disclaimer = d.pop("disclaimer")

        check_report_data = cls(
            total=total,
            flagged=flagged,
            flagged_count=flagged_count,
            normal_percent=normal_percent,
            elapsed=elapsed,
            average_ms=average_ms,
            disclaimer=disclaimer,
        )

        check_report_data.additional_properties = d
        return check_report_data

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
