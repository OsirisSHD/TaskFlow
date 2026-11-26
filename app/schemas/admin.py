from pydantic import BaseModel


class AdminStats(BaseModel):
    total_users: int
    total_admins: int
    regular_users: int
    total_tasks: int
    completed_tasks: int
    total_categories: int