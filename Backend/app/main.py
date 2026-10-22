
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

ALLOWED_PROPERTY_STATUSES = {"draft", "active", "inactive", "archived"}
ALLOWED_ROOM_STATUSES = {"available", "occupied", "reserved", "maintenance"}
ALLOWED_ROOM_TYPES = {"single", "shared", "private-bath", "studio"}
DEMO_OWNER_ID = "demo-owner"

PROPERTIES: dict[str, dict[str, Any]] = {}


class PropertyCreateRequest(BaseModel):
    name: str = Field(..., min_length=1)
    address_line1: str = Field(..., min_length=1)
    barangay: str = Field(..., min_length=1)
    city: str = Field(..., min_length=1)
    province: str = Field(..., min_length=1)
    postal_code: str = Field(..., min_length=1)
    description: str = ''
    status: str = 'draft'

    @field_validator('name', 'address_line1', 'barangay', 'city', 'province', 'postal_code')
    @classmethod
    def trim_required_string(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError('This field cannot be empty.')
        return cleaned

    @field_validator('description')
    @classmethod
    def trim_optional_string(cls, value: str) -> str:
        return value.strip()

    @field_validator('status')
    @classmethod
    def validate_status(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in ALLOWED_PROPERTY_STATUSES:
            raise ValueError('Unsupported property status.')
        return normalized



class RoomCreateRequest(BaseModel):
    name: str = Field(..., min_length=1)
    room_type: str = Field(..., min_length=1)
    rent_amount: float = Field(..., gt=0)
    status: str = 'available'

    @field_validator('name', 'room_type', 'status')
    @classmethod
    def trim_and_validate_string(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError('This field cannot be empty.')
        return cleaned

    @field_validator('room_type')
    @classmethod
    def validate_room_type(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in ALLOWED_ROOM_TYPES:
            raise ValueError('Unsupported room type.')
        return normalized

    @field_validator('status')
    @classmethod
    def validate_status(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in ALLOWED_ROOM_STATUSES:
            raise ValueError('Unsupported room status.')
        return normalized


app = FastAPI(
    title='Boardly API',
    description='Backend API for the Boardly platform',
    version='0.1.0',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_owner_id(owner_id: str | None) -> str:
    cleaned = (owner_id or '').strip()
    return cleaned or DEMO_OWNER_ID


def serialize_property(property_data: dict[str, Any]) -> dict[str, Any]:
    return {
        'id': property_data['id'],
        'owner_id': property_data['owner_id'],
        'name': property_data['name'],
        'address_line1': property_data['address_line1'],
        'barangay': property_data['barangay'],
        'city': property_data['city'],
        'province': property_data['province'],
        'postal_code': property_data['postal_code'],
        'description': property_data.get('description', ''),
        'status': property_data['status'],
        'rooms': property_data.get('rooms', []),
        'created_at': property_data['created_at'],
        'updated_at': property_data['updated_at'],
    }


@app.get('/')
def home() -> dict[str, str]:
    return {
        'message': 'Welcome to the Boardly API',
        'status': 'running',
    }


@app.get('/health')
def health_check() -> dict[str, str]:
    return {
        'status': 'healthy',
        'service': 'boardly-api',
    }


@app.get('/api/v1/properties')
def list_properties(owner_id: str | None = Header(default=None, alias='X-Owner-Id')) -> dict[str, list[dict[str, Any]]]:
    current_owner = get_owner_id(owner_id)
    items = [
        serialize_property(property_data)
        for property_data in PROPERTIES.values()
        if property_data['owner_id'] == current_owner
    ]
    return {'items': items}


@app.get('/api/v1/properties/{property_id}')
def get_property(property_id: str, owner_id: str | None = Header(default=None, alias='X-Owner-Id')) -> dict[str, Any]:
    current_owner = get_owner_id(owner_id)
    property_data = PROPERTIES.get(property_id)
    if property_data is None:
        raise HTTPException(status_code=404, detail='Property not found.')
    if property_data['owner_id'] != current_owner:
        raise HTTPException(status_code=403, detail='You are not allowed to access this property.')
    return serialize_property(property_data)


@app.post('/api/v1/properties', status_code=201)
def create_property(
    payload: PropertyCreateRequest,
    owner_id: str | None = Header(default=None, alias='X-Owner-Id'),
) -> dict[str, Any]:
    current_owner = get_owner_id(owner_id)
    created_at = iso_now()
    property_id = str(uuid4())
    property_data = {
        'id': property_id,
        'owner_id': current_owner,
        'name': payload.name,
        'address_line1': payload.address_line1,
        'barangay': payload.barangay,
        'city': payload.city,
        'province': payload.province,
        'postal_code': payload.postal_code,
        'description': payload.description,
        'status': payload.status,
        'rooms': [],
        'created_at': created_at,
        'updated_at': created_at,
    }
    PROPERTIES[property_id] = property_data
    return serialize_property(property_data)


@app.get('/api/v1/properties/{property_id}/rooms')
def list_rooms(property_id: str, owner_id: str | None = Header(default=None, alias='X-Owner-Id')) -> dict[str, list[dict[str, Any]]]:
    current_owner = get_owner_id(owner_id)
    property_data = PROPERTIES.get(property_id)
    if property_data is None:
        raise HTTPException(status_code=404, detail='Property not found.')
    if property_data['owner_id'] != current_owner:
        raise HTTPException(status_code=403, detail='You are not allowed to access this property.')
    return {'items': property_data.get('rooms', [])}


@app.post('/api/v1/properties/{property_id}/rooms', status_code=201)
def create_room(
    property_id: str,
    payload: RoomCreateRequest,
    owner_id: str | None = Header(default=None, alias='X-Owner-Id'),
) -> dict[str, Any]:
    current_owner = get_owner_id(owner_id)
    property_data = PROPERTIES.get(property_id)
    if property_data is None:
        raise HTTPException(status_code=404, detail='Property not found.')
    if property_data['owner_id'] != current_owner:
        raise HTTPException(status_code=403, detail='You are not allowed to add rooms to this property.')

    room_name = payload.name.strip()
    if any(room['name'].lower() == room_name.lower() for room in property_data.get('rooms', [])):
        raise HTTPException(status_code=409, detail='A room with this name already exists for the property.')

    created_at = iso_now()
    room_data = {
        'id': str(uuid4()),
        'property_id': property_id,
        'name': room_name,
        'room_type': payload.room_type,
        'rent_amount': float(payload.rent_amount),
        'status': payload.status,
        'created_at': created_at,
        'updated_at': created_at,
    }
    property_data['rooms'].append(room_data)
    property_data['updated_at'] = created_at
    return room_data
