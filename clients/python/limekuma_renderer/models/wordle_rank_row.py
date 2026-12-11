from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="WordleRankRow")


@_attrs_define
class WordleRankRow:
    """
    Attributes:
        rank (int):
        name (str):
        score (str):
        times (int):
        is_guesser (bool):
    """

    rank: int
    name: str
    score: str
    times: int
    is_guesser: bool
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        rank = self.rank

        name = self.name

        score = self.score

        times = self.times

        is_guesser = self.is_guesser

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "rank": rank,
                "name": name,
                "score": score,
                "times": times,
                "isGuesser": is_guesser,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        rank = d.pop("rank")

        name = d.pop("name")

        score = d.pop("score")

        times = d.pop("times")

        is_guesser = d.pop("isGuesser")

        wordle_rank_row = cls(
            rank=rank,
            name=name,
            score=score,
            times=times,
            is_guesser=is_guesser,
        )

        wordle_rank_row.additional_properties = d
        return wordle_rank_row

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
