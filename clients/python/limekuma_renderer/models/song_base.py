from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.song_base_type import SongBaseType

T = TypeVar("T", bound="SongBase")


@_attrs_define
class SongBase:
    """
    Attributes:
        song_id (int):
        title (str):
        artist (str):
        bpm (int):
        genre (str):
        type_ (SongBaseType):
        version_title (str):
        jacket_url (str):
    """

    song_id: int
    title: str
    artist: str
    bpm: int
    genre: str
    type_: SongBaseType
    version_title: str
    jacket_url: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        song_id = self.song_id

        title = self.title

        artist = self.artist

        bpm = self.bpm

        genre = self.genre

        type_ = self.type_.value

        version_title = self.version_title

        jacket_url = self.jacket_url

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "songId": song_id,
                "title": title,
                "artist": artist,
                "bpm": bpm,
                "genre": genre,
                "type": type_,
                "versionTitle": version_title,
                "jacketUrl": jacket_url,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        song_id = d.pop("songId")

        title = d.pop("title")

        artist = d.pop("artist")

        bpm = d.pop("bpm")

        genre = d.pop("genre")

        type_ = SongBaseType(d.pop("type"))

        version_title = d.pop("versionTitle")

        jacket_url = d.pop("jacketUrl")

        song_base = cls(
            song_id=song_id,
            title=title,
            artist=artist,
            bpm=bpm,
            genre=genre,
            type_=type_,
            version_title=version_title,
            jacket_url=jacket_url,
        )

        song_base.additional_properties = d
        return song_base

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
