import requests
res = requests.post(
    'http://127.0.0.1:8000/api/v1/note/upload', 
    files={'file': ('test.txt', b'This is a simple little test string to see what goes wrong. It has to be longer than 20 chars.')}
)
print("HTTP Status:", res.status_code)
print("Response:", res.text)
