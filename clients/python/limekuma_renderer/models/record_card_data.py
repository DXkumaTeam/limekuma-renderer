from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.record_card_data_song_type import RecordCardDataSongType

T = TypeVar("T", bound="RecordCardData")


@_attrs_define
class RecordCardData:
    """
    Attributes:
        difficulty (int):
        song_id (int):
        song_type (RecordCardDataSongType):
        title (str):
        level_value (float):
        total_dx_score (int):
        dx_score (int):
        dx_score_rank (int):
        rank (int):
        achievements (float):
        combo_flag (int):
        sync_flag (int):
        dx_rating (int):
        extra_info (float): Side icon index for coop, otherwise the fit level delta; the card formats it with two
            decimals.
        tags (list[str]):
        sn (int):
        jacket_url (str):
    """

    difficulty: int
    song_id: int
    song_type: RecordCardDataSongType
    title: str
    level_value: float
    total_dx_score: int
    dx_score: int
    dx_score_rank: int
    rank: int
    achievements: float
    combo_flag: int
    sync_flag: int
    dx_rating: int
    extra_info: float
    tags: list[str]
    sn: int
    jacket_url: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        difficulty = self.difficulty

        song_id = self.song_id

        song_type = self.song_type.value

        title = self.title

        level_value = self.level_value

        total_dx_score = self.total_dx_score

        dx_score = self.dx_score

        dx_score_rank = self.dx_score_rank

        rank = self.rank

        achievements = self.achievements

        combo_flag = self.combo_flag

        sync_flag = self.sync_flag

        dx_rating = self.dx_rating

        extra_info = self.extra_info

        tags = self.tags

        sn = self.sn

        jacket_url = self.jacket_url

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "difficulty": difficulty,
                "songId": song_id,
                "songType": song_type,
                "title": title,
                "levelValue": level_value,
                "totalDXScore": total_dx_score,
                "dxScore": dx_score,
                "dxScoreRank": dx_score_rank,
                "rank": rank,
                "achievements": achievements,
                "comboFlag": combo_flag,
                "syncFlag": sync_flag,
                "dxRating": dx_rating,
                "extraInfo": extra_info,
                "tags": tags,
                "sn": sn,
                "jacketUrl": jacket_url,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        difficulty = d.pop("difficulty")

        song_id = d.pop("songId")

        song_type = RecordCardDataSongType(d.pop("songType"))

        title = d.pop("title")

        level_value = d.pop("levelValue")

        total_dx_score = d.pop("totalDXScore")

        dx_score = d.pop("dxScore")

        dx_score_rank = d.pop("dxScoreRank")

        rank = d.pop("rank")

        achievements = d.pop("achievements")

        combo_flag = d.pop("comboFlag")

        sync_flag = d.pop("syncFlag")

        dx_rating = d.pop("dxRating")

        extra_info = d.pop("extraInfo")

        tags = cast(list[str], d.pop("tags"))

        sn = d.pop("sn")

        jacket_url = d.pop("jacketUrl")

        record_card_data = cls(
            difficulty=difficulty,
            song_id=song_id,
            song_type=song_type,
            title=title,
            level_value=level_value,
            total_dx_score=total_dx_score,
            dx_score=dx_score,
            dx_score_rank=dx_score_rank,
            rank=rank,
            achievements=achievements,
            combo_flag=combo_flag,
            sync_flag=sync_flag,
            dx_rating=dx_rating,
            extra_info=extra_info,
            tags=tags,
            sn=sn,
            jacket_url=jacket_url,
        )

        record_card_data.additional_properties = d
        return record_card_data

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
