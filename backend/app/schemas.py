from typing import Optional

from pydantic import BaseModel, Field


class Employee(BaseModel):

    employee_id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    email: str = Field(..., min_length=1)
    phone: str = Field(..., min_length=1)
    department: str = Field(..., min_length=1)
    designation: str = Field(..., min_length=1)
    salary: float = Field(..., ge=0)
    joining_date: str = Field(..., min_length=1)
    status: str = Field(..., min_length=1)


class EmployeeUpdate(BaseModel):

    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    joining_date: Optional[str] = None
    status: Optional[str] = None