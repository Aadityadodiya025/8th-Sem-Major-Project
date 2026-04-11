import asyncio
import sys

if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

from motor.motor_asyncio import AsyncIOMotorClient
import certifi

async def test():
    url = "mongodb+srv://adityadodiya025:DZ1gGP78b8oDxexk@cluster0.dml6o6n.mongodb.net/?appName=Cluster0"
    
    print("Testing with WindowsSelectorEventLoopPolicy + certifi... ")
    try:
        client = AsyncIOMotorClient(url, tlsCAFile=certifi.where())
        await client.admin.command('ping')
        print("Success! Pinged admin.")
        return
    except Exception as e:
        print(f"Failed: {e}")

    print("\nTesting WITHOUT certifi (using Windows native certs)... ")
    try:
        client = AsyncIOMotorClient(url, tls=True)
        await client.admin.command('ping')
        print("Success without certifi!")
    except Exception as e:
        print(f"Failed: {e}")

asyncio.run(test())
