"""Quick validation of Azure configuration"""
import os
from dotenv import load_dotenv

load_dotenv()

print("=== Configuration Validation ===\n")

# Test Azure OpenAI
print("1. Azure OpenAI Configuration:")
gpt_endpoint = os.getenv("gpt_endpoint")
gpt_key = os.getenv("gpt_api_key")
gpt_deployment = os.getenv("gpt_deployment")
print(f"   Endpoint: {gpt_endpoint}")
print(f"   Deployment: {gpt_deployment}")
print(f"   API Key: {gpt_key[:8]}..." if gpt_key else "   API Key: NOT SET")

# Test connection to Azure OpenAI
try:
    from openai import AzureOpenAI
    client = AzureOpenAI(
        azure_endpoint=gpt_endpoint,
        api_key=gpt_key,
        api_version=os.getenv("gpt_api_version", "2025-01-01-preview")
    )
    response = client.chat.completions.create(
        model=gpt_deployment,
        messages=[{"role": "user", "content": "Say 'Connection successful' and nothing else."}],
        max_completion_tokens=10
    )
    print(f"   ✅ OpenAI Test: {response.choices[0].message.content}")
except Exception as e:
    print(f"   ❌ OpenAI Error: {e}")

# Test Storage
print("\n2. Storage Configuration:")
storage_conn = os.getenv("blob_connection_string")
storage_account = os.getenv("storage_account_name")
print(f"   Account: {storage_account}")
print(f"   Connection: {'SET' if storage_conn else 'NOT SET'}")

# Test Cosmos DB
print("\n3. Cosmos DB Configuration:")
cosmos_endpoint = os.getenv("COSMOS_ENDPOINT")
cosmos_key = os.getenv("COSMOS_KEY")
print(f"   Endpoint: {cosmos_endpoint}")
print(f"   Key: {cosmos_key[:8]}..." if cosmos_key else "   Key: NOT SET")

try:
    from azure.cosmos import CosmosClient
    cosmos_client = CosmosClient(cosmos_endpoint, cosmos_key)
    databases = list(cosmos_client.list_databases())
    print(f"   ✅ Cosmos DB Test: Found {len(databases)} database(s)")
except Exception as e:
    print(f"   ❌ Cosmos DB Error: {e}")

# Test App Insights
print("\n4. Application Insights Configuration:")
appinsights = os.getenv("APPLICATIONINSIGHTS_CONNECTION_STRING")
if appinsights:
    print(f"   Connection String: ...{appinsights[-20:]}")
else:
    print("   Connection String: NOT SET")

print("\n=== Validation Complete ===")
