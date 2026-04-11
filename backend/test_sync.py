from pymongo import MongoClient
import certifi

def test():
    url = "mongodb+srv://adityadodiya025:DZ1gGP78b8oDxexk@cluster0.dml6o6n.mongodb.net/?appName=Cluster0"
    print("Testing synchronous PyMongo with certifi...")
    client = MongoClient(url, tlsCAFile=certifi.where(), serverSelectionTimeoutMS=5000)
    try:
        client.admin.command('ping')
        print("Success! Synchronous connection works.")
    except Exception as e:
        print(f"Failed: {e}")

test()
