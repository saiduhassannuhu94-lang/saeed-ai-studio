"""Map Studio workspace accounts to canonical Supabase Auth identities.

Existing user IDs and project ownership are preserved. Verified Supabase users
can be linked to an existing local account by email on first authenticated use.
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20261230_0003"
down_revision = "20261230_0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column("users", "password_hash", existing_type=sa.String(length=255), nullable=True)
    op.add_column("users", sa.Column("supabase_auth_id", postgresql.UUID(as_uuid=True), nullable=True))
    op.create_index("ix_users_supabase_auth_id", "users", ["supabase_auth_id"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_users_supabase_auth_id", table_name="users")
    op.drop_column("users", "supabase_auth_id")
    # Do not force password_hash back to NOT NULL: Supabase-only accounts have no local password.
