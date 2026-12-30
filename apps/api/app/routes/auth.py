import re
from uuid import UUID, uuid4

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import User
from app.schemas import UserRead

router = APIRouter(prefix="/api/v1/auth", tags=["authentication"])
EMAIL_PATTERN = re.compile(r"^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")


def require_same_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin:
        allowed = {item.strip().rstrip("/") for item in settings.cors_origins.split(",")}
        if origin.rstrip("/") not in allowed:
            raise HTTPException(status_code=403, detail="Untrusted request origin.")


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    authorization = request.headers.get("authorization", "")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")

    if not settings.supabase_url or not settings.supabase_publishable_key:
        raise HTTPException(status_code=503, detail="Supabase Auth is not configured on the API.")

    try:
        response = httpx.get(
            f"{settings.supabase_url.rstrip('/')}/auth/v1/user",
            headers={
                "apikey": settings.supabase_publishable_key,
                "Authorization": f"Bearer {token}",
            },
            timeout=5.0,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail="Identity service is temporarily unavailable.") from exc

    if response.status_code != 200:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Your session is invalid or expired.")

    identity = response.json()
    try:
        auth_id = UUID(identity["id"])
    except (KeyError, TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Identity provider returned an invalid account.")

    email = (identity.get("email") or "").strip().lower()
    confirmed = bool(identity.get("email_confirmed_at") or identity.get("confirmed_at"))
    if not email or not EMAIL_PATTERN.fullmatch(email) or not confirmed:
        raise HTTPException(status_code=403, detail="Verify your email address before opening the studio.")

    user = db.scalar(select(User).where(User.supabase_auth_id == auth_id))
    if user:
        return user

    # Preserve the existing Studio user UUID and project ownership when a
    # verified Supabase identity matches an existing email address.
    user = db.scalar(select(User).where(User.email == email))
    if user:
        if user.supabase_auth_id is not None and user.supabase_auth_id != auth_id:
            raise HTTPException(status_code=409, detail="This email is linked to a different identity.")
        user.supabase_auth_id = auth_id
        user.password_hash = None
    else:
        user = User(
            id=uuid4(),
            email=email,
            password_hash=None,
            supabase_auth_id=auth_id,
        )
        db.add(user)

    try:
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        user = db.scalar(select(User).where(User.supabase_auth_id == auth_id))
        if user is None:
            raise HTTPException(status_code=409, detail="Could not safely link this account. Contact support.")
    return user


@router.get("/me", response_model=UserRead)
def me(user: User = Depends(current_user)):
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(request: Request, response: Response):
    require_same_origin(request)
    # The browser client revokes the Supabase refresh-token session. This
    # endpoint remains for backwards-compatible API clients.
    response.status_code = status.HTTP_204_NO_CONTENT
    return response
