import asyncio
from app.services.ml_service import ml_service

def test():
    result = ml_service.analyze_text("This is a new test note text.")
    print("Result:", result)

if __name__ == "__main__":
    test()
