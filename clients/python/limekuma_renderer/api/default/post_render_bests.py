from http import HTTPStatus
from io import BytesIO
from typing import Any

import httpx2

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.bests_page_data import BestsPageData
from ...models.error import Error
from ...models.post_render_bests_x_schema_version import PostRenderBestsXSchemaVersion
from ...types import UNSET, File, Response, Unset


def _get_kwargs(
    *,
    body: BestsPageData,
    x_schema_version: PostRenderBestsXSchemaVersion,
    accept: str | Unset = UNSET,
) -> dict[str, Any]:
    headers: dict[str, Any] = {}
    headers["X-Schema-Version"] = str(x_schema_version)

    if not isinstance(accept, Unset):
        headers["Accept"] = accept

    _kwargs: dict[str, Any] = {
        "method": "post",
        "url": "/render/bests",
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(*, client: AuthenticatedClient | Client, response: httpx2.Response) -> Error | File | None:
    if response.status_code == 200:
        response_200 = File(payload=BytesIO(response.content))

        return response_200

    if response.status_code == 400:
        response_400 = Error.from_dict(response.json())

        return response_400

    if response.status_code == 401:
        response_401 = Error.from_dict(response.json())

        return response_401

    if response.status_code == 429:
        response_429 = Error.from_dict(response.json())

        return response_429

    if response.status_code == 500:
        response_500 = Error.from_dict(response.json())

        return response_500

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(*, client: AuthenticatedClient | Client, response: httpx2.Response) -> Response[Error | File]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: BestsPageData,
    x_schema_version: PostRenderBestsXSchemaVersion,
    accept: str | Unset = UNSET,
) -> Response[Error | File]:
    """Rating-object page; player2 required with coop/steal

    Args:
        x_schema_version (PostRenderBestsXSchemaVersion):
        accept (str | Unset):
        body (BestsPageData):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx2.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[Error | File]
    """

    kwargs = _get_kwargs(
        body=body,
        x_schema_version=x_schema_version,
        accept=accept,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    *,
    client: AuthenticatedClient | Client,
    body: BestsPageData,
    x_schema_version: PostRenderBestsXSchemaVersion,
    accept: str | Unset = UNSET,
) -> Error | File | None:
    """Rating-object page; player2 required with coop/steal

    Args:
        x_schema_version (PostRenderBestsXSchemaVersion):
        accept (str | Unset):
        body (BestsPageData):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx2.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Error | File
    """

    return sync_detailed(
        client=client,
        body=body,
        x_schema_version=x_schema_version,
        accept=accept,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: BestsPageData,
    x_schema_version: PostRenderBestsXSchemaVersion,
    accept: str | Unset = UNSET,
) -> Response[Error | File]:
    """Rating-object page; player2 required with coop/steal

    Args:
        x_schema_version (PostRenderBestsXSchemaVersion):
        accept (str | Unset):
        body (BestsPageData):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx2.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[Error | File]
    """

    kwargs = _get_kwargs(
        body=body,
        x_schema_version=x_schema_version,
        accept=accept,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    body: BestsPageData,
    x_schema_version: PostRenderBestsXSchemaVersion,
    accept: str | Unset = UNSET,
) -> Error | File | None:
    """Rating-object page; player2 required with coop/steal

    Args:
        x_schema_version (PostRenderBestsXSchemaVersion):
        accept (str | Unset):
        body (BestsPageData):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx2.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Error | File
    """

    return (
        await asyncio_detailed(
            client=client,
            body=body,
            x_schema_version=x_schema_version,
            accept=accept,
        )
    ).parsed
