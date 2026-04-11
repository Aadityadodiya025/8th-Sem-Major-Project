import requests
import time

# Base URL
BASE_URL = 'http://127.0.0.1:8000/api/v1'

def test_oversized_file():
    print("\n--- Testing Oversized File (60MB) ---")
    large_content = b"a" * (60 * 1024 * 1024)
    res = requests.post(f"{BASE_URL}/note/upload", files={'file': ('huge.txt', large_content)})
    print(f"Status: {res.status_code}")
    print(f"Detail: {res.text}")

def test_large_processable_file():
    print("\n--- Testing Large Processable File (1MB Text) ---")
    # 1MB of text should trigger sampling
    content = ""
    for i in range(10000):
        content += f"This is line {i} which discusses key concepts in neural networks and brain studies. "
    
    start_time = time.time()
    res = requests.post(f"{BASE_URL}/note/upload", files={'file': ('large.txt', content.encode())})
    end_time = time.time()
    
    print(f"Status: {res.status_code}")
    print(f"Time Taken: {end_time - start_time:.2f}s")
    if res.status_code == 200:
        data = res.json()
        print(f"Note ID: {data.get('note_id')}")
        print(f"Summary: {data.get('summary')[:100]}...")
        print(f"Flashcards count: {len(data.get('flashcards', []))}")
    else:
        print(f"Error: {res.text}")

if __name__ == "__main__":
    try:
        test_oversized_file()
        test_large_processable_file()
    except Exception as e:
        print(f"Test failed: {e}")
