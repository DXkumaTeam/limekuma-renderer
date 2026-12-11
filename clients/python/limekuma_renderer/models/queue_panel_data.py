from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.queue_panel_arcade import QueuePanelArcade
    from ..models.queue_panel_last_action import QueuePanelLastAction
    from ..models.queue_panel_member import QueuePanelMember


T = TypeVar("T", bound="QueuePanelData")


@_attrs_define
class QueuePanelData:
    """
    Attributes:
        arcade_name (str):
        count (int):
        updated_at (datetime.datetime):
        members (list[QueuePanelMember]):
        arcades (list[QueuePanelArcade]):
        timezone (str):
        last_action (QueuePanelLastAction | Unset):
    """

    arcade_name: str
    count: int
    updated_at: datetime.datetime
    members: list[QueuePanelMember]
    arcades: list[QueuePanelArcade]
    timezone: str
    last_action: QueuePanelLastAction | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        arcade_name = self.arcade_name

        count = self.count

        updated_at = self.updated_at.isoformat()

        members = []
        for members_item_data in self.members:
            members_item = members_item_data.to_dict()
            members.append(members_item)

        arcades = []
        for arcades_item_data in self.arcades:
            arcades_item = arcades_item_data.to_dict()
            arcades.append(arcades_item)

        timezone = self.timezone

        last_action: dict[str, Any] | Unset = UNSET
        if not isinstance(self.last_action, Unset):
            last_action = self.last_action.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "arcadeName": arcade_name,
                "count": count,
                "updatedAt": updated_at,
                "members": members,
                "arcades": arcades,
                "timezone": timezone,
            }
        )
        if last_action is not UNSET:
            field_dict["lastAction"] = last_action

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.queue_panel_arcade import QueuePanelArcade  # noqa: PLC0415
        from ..models.queue_panel_last_action import QueuePanelLastAction  # noqa: PLC0415
        from ..models.queue_panel_member import QueuePanelMember  # noqa: PLC0415

        d = dict(src_dict)
        arcade_name = d.pop("arcadeName")

        count = d.pop("count")

        updated_at = datetime.datetime.fromisoformat(d.pop("updatedAt"))

        members = []
        _members = d.pop("members")
        for members_item_data in _members:
            members_item = QueuePanelMember.from_dict(members_item_data)

            members.append(members_item)

        arcades = []
        _arcades = d.pop("arcades")
        for arcades_item_data in _arcades:
            arcades_item = QueuePanelArcade.from_dict(arcades_item_data)

            arcades.append(arcades_item)

        timezone = d.pop("timezone")

        _last_action = d.pop("lastAction", UNSET)
        last_action: QueuePanelLastAction | Unset
        if isinstance(_last_action, Unset):
            last_action = UNSET
        else:
            last_action = QueuePanelLastAction.from_dict(_last_action)

        queue_panel_data = cls(
            arcade_name=arcade_name,
            count=count,
            updated_at=updated_at,
            members=members,
            arcades=arcades,
            timezone=timezone,
            last_action=last_action,
        )

        queue_panel_data.additional_properties = d
        return queue_panel_data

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
