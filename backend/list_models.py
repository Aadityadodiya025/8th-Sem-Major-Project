import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(".env")
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

try:
    with open("models.txt", "w") as f:
        for m in genai.list_models():
            if "generateContent" in m.supported_generation_methods:
                f.write(m.name + "\n")
except Exception as e:
    print("Error listing models:", e)
