from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.uptime_named_series import UptimeNamedSeries
    from ..models.uptime_point import UptimePoint


T = TypeVar("T", bound="UptimeChartData")


@_attrs_define
class UptimeChartData:
    """
    Attributes:
        series (list[UptimePoint]):
        named_series (list[UptimeNamedSeries]):
        status_text (str):
        online (bool):
        x_label (str):
        y_label (str):
        footer (str):
    """

    series: list[UptimePoint]
    named_series: list[UptimeNamedSeries]
    status_text: str
    online: bool
    x_label: str
    y_label: str
    footer: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        series = []
        for series_item_data in self.series:
            series_item = series_item_data.to_dict()
            series.append(series_item)

        named_series = []
        for named_series_item_data in self.named_series:
            named_series_item = named_series_item_data.to_dict()
            named_series.append(named_series_item)

        status_text = self.status_text

        online = self.online

        x_label = self.x_label

        y_label = self.y_label

        footer = self.footer

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "series": series,
                "namedSeries": named_series,
                "statusText": status_text,
                "online": online,
                "xLabel": x_label,
                "yLabel": y_label,
                "footer": footer,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.uptime_named_series import UptimeNamedSeries  # noqa: PLC0415
        from ..models.uptime_point import UptimePoint  # noqa: PLC0415

        d = dict(src_dict)
        series = []
        _series = d.pop("series")
        for series_item_data in _series:
            series_item = UptimePoint.from_dict(series_item_data)

            series.append(series_item)

        named_series = []
        _named_series = d.pop("namedSeries")
        for named_series_item_data in _named_series:
            named_series_item = UptimeNamedSeries.from_dict(named_series_item_data)

            named_series.append(named_series_item)

        status_text = d.pop("statusText")

        online = d.pop("online")

        x_label = d.pop("xLabel")

        y_label = d.pop("yLabel")

        footer = d.pop("footer")

        uptime_chart_data = cls(
            series=series,
            named_series=named_series,
            status_text=status_text,
            online=online,
            x_label=x_label,
            y_label=y_label,
            footer=footer,
        )

        uptime_chart_data.additional_properties = d
        return uptime_chart_data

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
