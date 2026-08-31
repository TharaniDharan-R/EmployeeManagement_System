import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import database
from app.schemas import Employee, EmployeeUpdate

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Employee Management System API is running"}


@app.get("/db-test")
def database_test():
    database.command("ping")
    return {"message": "MongoDB connection successful"}


@app.post("/employees")
def create_employee(employee: Employee):
    employee_data = employee.model_dump()
    database.employees.insert_one(employee_data)
    employee_data.pop("_id", None)
    return employee_data


@app.get("/employees")
def get_employees():
    employees = list(database.employees.find({}, {"_id": 0}))
    return employees


@app.get("/employees/{employee_id}")
def get_employee(employee_id: str):
    employee = database.employees.find_one(
        {"employee_id": employee_id},
        {"_id": 0}
    )

    if employee is None:
        return {"message": "Employee not found"}

    return employee


@app.put("/employees/{employee_id}")
def update_employee(employee_id: str, employee: EmployeeUpdate):
    result = database.employees.update_one(
        {"employee_id": employee_id},
        {"$set": employee.model_dump(exclude_unset=True)}
    )

    if result.matched_count == 0:
        return {"message": "Employee not found"}

    return {"message": "Employee updated successfully"}


@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: str):
    result = database.employees.delete_one(
        {"employee_id": employee_id}
    )

    if result.deleted_count == 0:
        return {"message": "Employee not found"}

    return {"message": "Employee deleted successfully"}


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
