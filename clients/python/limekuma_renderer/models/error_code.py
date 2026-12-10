from enum import StrEnum


class ErrorCode(StrEnum):
    BUSY = "BUSY"
    INVALID_ARGUMENT = "INVALID_ARGUMENT"
    INVALID_TAG = "INVALID_TAG"
    MASKED = "MASKED"
    NOT_FOUND = "NOT_FOUND"
    NOT_IMPLEMENTED = "NOT_IMPLEMENTED"
    OUT_OF_RANGE = "OUT_OF_RANGE"
    RENDER_FAILED = "RENDER_FAILED"
    UNAUTHENTICATED = "UNAUTHENTICATED"
    UPSTREAM_ERROR = "UPSTREAM_ERROR"

    def __str__(self) -> str:
        return str(self.value)
