# Azure Migration Plan

**Platform:** Agentic Engineering Workbench  
**Generated:** March 6, 2026  
**Updated:** March 6, 2026 (Added non-destructive scripted approach)  
**Target Naming Standard:** See [PLATFORM-NAMING-STANDARD.md](PLATFORM-NAMING-STANDARD.md)

---

## Executive Summary

This plan migrates existing Azure resources to the new AEW (Agentic Engineering Workbench) naming convention using a **non-destructive create-new-and-switch strategy** that minimizes downtime and preserves data.

### Quick Start: Scripted Approach

For automated migration, use the provided scripts:

```powershell
# PowerShell (recommended for Windows/VSCode)
cd scripts
.\migrate-azure-resources.ps1 -Phase 1 -Environment dev -DryRun     # Preview
.\migrate-azure-resources.ps1 -Phase 1 -Environment dev              # Execute
```

```bash
# Bash (Linux/macOS/WSL)
cd scripts
./migrate-azure-resources.sh --phase 1 --environment dev --dry-run  # Preview
./migrate-azure-resources.sh --phase 1 --environment dev             # Execute
```

### Migration Strategy

| Phase | Description | Safe to Automate? |
|-------|-------------|-------------------|
| **1** | Discovery & Preparation | ✅ Yes |
| **2** | Create New Deployments | ✅ Yes |
| **3** | Update Configuration | ⚠️ Manual review |
| **4** | Data Migration (Optional) | ❌ Manual |
| **5** | Cleanup Old Resources | ❌ Manual confirm |

### Migration Constraints

| Resource Type | Can Rename? | Strategy |
|---------------|-------------|----------|
| Resource Group | ❌ No | Create new, move resources |
| Azure OpenAI Resource | ❌ No | Keep existing, rename deployments |
| Model Deployments | ✅ Yes | Delete and recreate |
| Storage Account | ❌ No | Create new, migrate data |
| Application Insights | ✅ Yes | Recreate with new name |

### Key Principle: Endpoint Stability

**Azure OpenAI endpoints remain stable** because they're tied to the resource, not the deployment name. Only the deployment name in API calls changes.

---

## Prerequisites

```powershell
# Ensure Azure CLI is installed and updated
az --version

# Login to Azure
az login

# Set the subscription
az account set --subscription "<YOUR_SUBSCRIPTION_ID>"

# Install extensions if needed
az extension add --name application-insights
az extension add --name storage-preview
```

---

## Phase 1: Discovery — Identify Existing Resources

### 1.1 Get Current Resource Group and Resources

```powershell
# Set your current resource group name
$OLD_RG = "your-existing-resource-group-name"
$LOCATION = "eastus"  # Adjust to your region
$ENV = "dev"  # dev, stg, or prod

# List all resources in the current resource group
az resource list --resource-group $OLD_RG --output table
```

### 1.2 Capture Current Azure OpenAI Details

```powershell
# Find Azure OpenAI resource
$AOAI_RESOURCE = az cognitiveservices account list `
    --resource-group $OLD_RG `
    --query "[?kind=='OpenAI'].name" -o tsv

Write-Host "Found Azure OpenAI resource: $AOAI_RESOURCE"

# Get the endpoint (this stays the same)
$AOAI_ENDPOINT = az cognitiveservices account show `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --query "properties.endpoint" -o tsv

Write-Host "OpenAI Endpoint: $AOAI_ENDPOINT"

# List current deployments
az cognitiveservices account deployment list `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --output table
```

### 1.3 Capture Current Storage Account Details

```powershell
# Find storage account
$STORAGE_ACCOUNT = az storage account list `
    --resource-group $OLD_RG `
    --query "[0].name" -o tsv

Write-Host "Found Storage Account: $STORAGE_ACCOUNT"

# Get storage account key
$STORAGE_KEY = az storage account keys list `
    --account-name $STORAGE_ACCOUNT `
    --resource-group $OLD_RG `
    --query "[0].value" -o tsv

# List containers
az storage container list `
    --account-name $STORAGE_ACCOUNT `
    --account-key $STORAGE_KEY `
    --output table
```

### 1.4 Capture Application Insights Details

```powershell
# Find Application Insights
$APPINSIGHTS = az monitor app-insights component list `
    --resource-group $OLD_RG `
    --query "[0].name" -o tsv

Write-Host "Found Application Insights: $APPINSIGHTS"

# Get connection string
$APPINSIGHTS_CONN = az monitor app-insights component show `
    --app $APPINSIGHTS `
    --resource-group $OLD_RG `
    --query "connectionString" -o tsv
```

---

## Phase 2: Create New Resource Group with AEW Naming

### 2.1 Create New Resource Group

```powershell
# Define new names per naming standard
$NEW_RG = "rg-aew-$ENV-$LOCATION"
$UNIQUE_SUFFIX = (Get-Random -Maximum 99999).ToString("D5")

Write-Host "Creating new resource group: $NEW_RG"

az group create `
    --name $NEW_RG `
    --location $LOCATION `
    --tags "Platform=Agentic Engineering Workbench" `
           "Environment=$ENV" `
           "ManagedBy=AzureCLI"
```

### 2.2 Define All New Resource Names

```powershell
# Storage (no hyphens allowed)
$NEW_STORAGE = "staew$ENV$UNIQUE_SUFFIX"

# Log Analytics
$NEW_LOG_ANALYTICS = "log-aew-$ENV-$UNIQUE_SUFFIX"

# Application Insights  
$NEW_APPINSIGHTS = "appi-aew-$ENV-$UNIQUE_SUFFIX"

# Display planned names
Write-Host @"

=== NEW RESOURCE NAMES ===
Resource Group:      $NEW_RG
Storage Account:     $NEW_STORAGE
Log Analytics:       $NEW_LOG_ANALYTICS
Application Insights: $NEW_APPINSIGHTS

Azure OpenAI resource will be MOVED (not recreated)
Azure OpenAI endpoint remains: $AOAI_ENDPOINT

"@
```

---

## Phase 3: Create Supporting Resources

### 3.1 Create Log Analytics Workspace

```powershell
az monitor log-analytics workspace create `
    --resource-group $NEW_RG `
    --workspace-name $NEW_LOG_ANALYTICS `
    --location $LOCATION `
    --retention-time 90 `
    --tags "Platform=AEW" "Environment=$ENV"

# Get workspace ID for Application Insights
$LOG_WORKSPACE_ID = az monitor log-analytics workspace show `
    --resource-group $NEW_RG `
    --workspace-name $NEW_LOG_ANALYTICS `
    --query "id" -o tsv
```

### 3.2 Create New Application Insights

```powershell
az monitor app-insights component create `
    --app $NEW_APPINSIGHTS `
    --location $LOCATION `
    --resource-group $NEW_RG `
    --workspace $LOG_WORKSPACE_ID `
    --application-type web `
    --tags "Platform=AEW" "Environment=$ENV"

# Get new connection string
$NEW_APPINSIGHTS_CONN = az monitor app-insights component show `
    --app $NEW_APPINSIGHTS `
    --resource-group $NEW_RG `
    --query "connectionString" -o tsv

Write-Host "New App Insights Connection: $NEW_APPINSIGHTS_CONN"
```

### 3.3 Create New Storage Account

```powershell
az storage account create `
    --name $NEW_STORAGE `
    --resource-group $NEW_RG `
    --location $LOCATION `
    --sku Standard_LRS `
    --kind StorageV2 `
    --access-tier Hot `
    --tags "Platform=AEW" "Environment=$ENV"

# Create container with new naming
az storage container create `
    --name "workbench-data" `
    --account-name $NEW_STORAGE `
    --public-access off
```

---

## Phase 4: Migrate Azure OpenAI Deployments

### 4.1 Document Current Deployments

```powershell
# Get detailed deployment info
$DEPLOYMENTS = az cognitiveservices account deployment list `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --query "[].{name:name, model:properties.model.name, version:properties.model.version, capacity:sku.capacity}" `
    -o json | ConvertFrom-Json

Write-Host "Current deployments:"
$DEPLOYMENTS | Format-Table
```

### 4.2 Migration Strategy for Deployments

Since **deployment names are the only changeable part**, we'll:
1. Create new deployments with standard names
2. Update application configuration
3. Delete old deployments

> ⚠️ **IMPORTANT**: Creating deployments with the same model will use additional quota until old deployments are deleted.

### 4.3 Create New GPT Deployment

```powershell
# Check if old deployment exists and get its model details
$OLD_GPT_DEPLOYMENT = "gpt-5-mini"  # Your current deployment name
$NEW_GPT_DEPLOYMENT = "gpt-4o-mini"  # New standard name (using model name as deployment name)

# Get the model details from existing deployment
$GPT_MODEL = az cognitiveservices account deployment show `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --deployment-name $OLD_GPT_DEPLOYMENT `
    --query "properties.model.name" -o tsv

$GPT_VERSION = az cognitiveservices account deployment show `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --deployment-name $OLD_GPT_DEPLOYMENT `
    --query "properties.model.version" -o tsv

$GPT_CAPACITY = az cognitiveservices account deployment show `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --deployment-name $OLD_GPT_DEPLOYMENT `
    --query "sku.capacity" -o tsv

Write-Host "Migrating: $OLD_GPT_DEPLOYMENT -> $NEW_GPT_DEPLOYMENT"
Write-Host "Model: $GPT_MODEL, Version: $GPT_VERSION, Capacity: $GPT_CAPACITY TPM"

# Create new deployment with same model
az cognitiveservices account deployment create `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --deployment-name $NEW_GPT_DEPLOYMENT `
    --model-name $GPT_MODEL `
    --model-version $GPT_VERSION `
    --model-format OpenAI `
    --sku-capacity $GPT_CAPACITY `
    --sku-name "Standard"
```

### 4.4 Create New Embedding Deployment

```powershell
$OLD_EMBEDDING_DEPLOYMENT = "text-embedding-3-large"  # Usually already correct
$NEW_EMBEDDING_DEPLOYMENT = "text-embedding-3-large"  # Keep same (it's the model name)

# Only create if it needs renaming
if ($OLD_EMBEDDING_DEPLOYMENT -ne $NEW_EMBEDDING_DEPLOYMENT) {
    # Get model details
    $EMB_MODEL = az cognitiveservices account deployment show `
        --name $AOAI_RESOURCE `
        --resource-group $OLD_RG `
        --deployment-name $OLD_EMBEDDING_DEPLOYMENT `
        --query "properties.model.name" -o tsv

    $EMB_VERSION = az cognitiveservices account deployment show `
        --name $AOAI_RESOURCE `
        --resource-group $OLD_RG `
        --deployment-name $OLD_EMBEDDING_DEPLOYMENT `
        --query "properties.model.version" -o tsv

    $EMB_CAPACITY = az cognitiveservices account deployment show `
        --name $AOAI_RESOURCE `
        --resource-group $OLD_RG `
        --deployment-name $OLD_EMBEDDING_DEPLOYMENT `
        --query "sku.capacity" -o tsv

    az cognitiveservices account deployment create `
        --name $AOAI_RESOURCE `
        --resource-group $OLD_RG `
        --deployment-name $NEW_EMBEDDING_DEPLOYMENT `
        --model-name $EMB_MODEL `
        --model-version $EMB_VERSION `
        --model-format OpenAI `
        --sku-capacity $EMB_CAPACITY `
        --sku-name "Standard"
}
```

### 4.5 Verify New Deployments

```powershell
# List all deployments
az cognitiveservices account deployment list `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --output table

# Test new GPT deployment
az cognitiveservices account deployment show `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --deployment-name $NEW_GPT_DEPLOYMENT `
    --query "{name:name, status:properties.provisioningState, model:properties.model.name}" `
    -o table
```

---

## Phase 5: Migrate Data

### 5.1 Migrate Storage Data

```powershell
# Get old storage connection string
$OLD_STORAGE_CONN = az storage account show-connection-string `
    --name $STORAGE_ACCOUNT `
    --resource-group $OLD_RG `
    --query "connectionString" -o tsv

# Get new storage connection string
$NEW_STORAGE_CONN = az storage account show-connection-string `
    --name $NEW_STORAGE `
    --resource-group $NEW_RG `
    --query "connectionString" -o tsv

# Copy data using AzCopy (install if needed)
# azcopy copy "https://$STORAGE_ACCOUNT.blob.core.windows.net/zava/*" `
#             "https://$NEW_STORAGE.blob.core.windows.net/workbench-data/" `
#             --recursive

# Alternative: Use Azure CLI
$OLD_CONTAINER = "zava"
$NEW_CONTAINER = "workbench-data"

# List blobs to copy
$BLOBS = az storage blob list `
    --account-name $STORAGE_ACCOUNT `
    --container-name $OLD_CONTAINER `
    --query "[].name" -o tsv

# Copy each blob
foreach ($BLOB in $BLOBS) {
    Write-Host "Copying: $BLOB"
    az storage blob copy start `
        --account-name $NEW_STORAGE `
        --destination-container $NEW_CONTAINER `
        --destination-blob $BLOB `
        --source-account-name $STORAGE_ACCOUNT `
        --source-container $OLD_CONTAINER `
        --source-blob $BLOB
}
```

---

## Phase 6: Move Azure OpenAI Resource to New Resource Group

### 6.1 Move the OpenAI Resource

```powershell
# Get the resource ID of the OpenAI resource
$AOAI_RESOURCE_ID = az cognitiveservices account show `
    --name $AOAI_RESOURCE `
    --resource-group $OLD_RG `
    --query "id" -o tsv

Write-Host "Moving Azure OpenAI resource to new resource group..."

# Move the resource
az resource move `
    --ids $AOAI_RESOURCE_ID `
    --destination-group $NEW_RG

# Verify the move
az cognitiveservices account show `
    --name $AOAI_RESOURCE `
    --resource-group $NEW_RG `
    --query "{name:name, endpoint:properties.endpoint, location:location}" `
    -o table
```

> ⚠️ **Note**: The OpenAI resource name cannot be changed, but moving it to the new resource group provides organizational alignment.

---

## Phase 7: Generate New Environment Configuration

### 7.1 Create Updated .env File

```powershell
# Get all the new values
$NEW_STORAGE_KEY = az storage account keys list `
    --account-name $NEW_STORAGE `
    --resource-group $NEW_RG `
    --query "[0].value" -o tsv

$NEW_STORAGE_CONN = az storage account show-connection-string `
    --name $NEW_STORAGE `
    --resource-group $NEW_RG `
    --query "connectionString" -o tsv

# Generate .env content
$ENV_CONTENT = @"
# Agentic Engineering Workbench - Environment Configuration
# Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
# Naming Standard: AEW v1.0

# ============================================
# TELEMETRY
# ============================================
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true
AZURE_TRACING_GEN_AI_CONTENT_RECORDING_ENABLED=true

# ============================================
# AZURE OPENAI
# ============================================
AEW_AOAI_ENDPOINT=$AOAI_ENDPOINT
AEW_AOAI_API_KEY=
AEW_AOAI_API_VERSION=2025-01-01-preview
AEW_AOAI_DEPLOYMENT_GPT=$NEW_GPT_DEPLOYMENT
AEW_AOAI_DEPLOYMENT_EMBEDDING=text-embedding-3-large

# ============================================
# MICROSOFT FOUNDRY
# ============================================
AEW_FOUNDRY_ENDPOINT=
AEW_FOUNDRY_KEY=
AEW_FOUNDRY_API_VERSION=2025-01-01-preview

# ============================================
# STORAGE
# ============================================
AEW_STORAGE_CONNECTION_STRING=$NEW_STORAGE_CONN
AEW_STORAGE_ACCOUNT=$NEW_STORAGE
AEW_STORAGE_CONTAINER=workbench-data

# ============================================
# COSMOS DB (if applicable)
# ============================================
AEW_COSMOS_ENDPOINT=
AEW_COSMOS_KEY=
AEW_COSMOS_DATABASE=workbench
AEW_COSMOS_CONTAINER=catalog

# ============================================
# APPLICATION INSIGHTS
# ============================================
AEW_APPINSIGHTS_CONNECTION_STRING=$NEW_APPINSIGHTS_CONN

# ============================================
# AGENT IDS (Foundry Registrations)
# ============================================
AEW_AGENT_ORCHESTRATOR=workbench-orchestrator
AEW_AGENT_ARCHITECT=architect-agent
AEW_AGENT_PLANNER=planner-agent
AEW_AGENT_BUILDER=builder-agent
AEW_AGENT_REVIEWER=reviewer-agent
AEW_AGENT_DEBUGGER=debugger-agent
AEW_AGENT_DOCUMENTATION=documentation-agent

# ============================================
# LEGACY COMPATIBILITY (temporary)
# ============================================
# These will be removed after full migration
gpt_endpoint=$AOAI_ENDPOINT
gpt_deployment=$NEW_GPT_DEPLOYMENT
gpt_api_version=2025-01-01-preview
FOUNDRY_ENDPOINT=
"@

# Save to file
$ENV_CONTENT | Out-File -FilePath "env_aew.txt" -Encoding utf8

Write-Host "Generated env_aew.txt with new configuration"
Write-Host "Review and add API keys before using"
```

---

## Phase 8: Delete Old Deployments (After Validation)

### 8.1 Validate New Configuration Works

Before deleting old deployments, ensure:

```powershell
# Test checklist
Write-Host @"
=== VALIDATION CHECKLIST ===

1. [ ] Application starts with new .env
2. [ ] Chat endpoint responds: curl http://localhost:8001/health
3. [ ] Agent card loads: curl http://localhost:8001/agent-card
4. [ ] Chat functionality works
5. [ ] Telemetry appears in new App Insights

Run these tests before proceeding!
"@
```

### 8.2 Delete Old GPT Deployment

```powershell
# Only after validation is complete
$CONFIRM = Read-Host "Are you sure you want to delete old deployment '$OLD_GPT_DEPLOYMENT'? (yes/no)"

if ($CONFIRM -eq "yes") {
    az cognitiveservices account deployment delete `
        --name $AOAI_RESOURCE `
        --resource-group $NEW_RG `
        --deployment-name $OLD_GPT_DEPLOYMENT
    
    Write-Host "Deleted: $OLD_GPT_DEPLOYMENT"
}
```

### 8.3 Delete Old Embedding Deployment (If Renamed)

```powershell
if ($OLD_EMBEDDING_DEPLOYMENT -ne $NEW_EMBEDDING_DEPLOYMENT) {
    $CONFIRM = Read-Host "Delete old embedding deployment '$OLD_EMBEDDING_DEPLOYMENT'? (yes/no)"
    
    if ($CONFIRM -eq "yes") {
        az cognitiveservices account deployment delete `
            --name $AOAI_RESOURCE `
            --resource-group $NEW_RG `
            --deployment-name $OLD_EMBEDDING_DEPLOYMENT
        
        Write-Host "Deleted: $OLD_EMBEDDING_DEPLOYMENT"
    }
}
```

---

## Phase 9: Cleanup Old Resources

### 9.1 Delete Old Resource Group (Final Step)

```powershell
# WARNING: This deletes ALL resources in the old resource group
Write-Host @"

=== DANGER ZONE ===

This will delete the old resource group: $OLD_RG

Make sure:
1. [ ] All data has been migrated
2. [ ] New resources are working
3. [ ] No other applications depend on old resources

"@

$CONFIRM = Read-Host "Type 'DELETE' to confirm deletion of $OLD_RG"

if ($CONFIRM -eq "DELETE") {
    az group delete `
        --name $OLD_RG `
        --yes `
        --no-wait
    
    Write-Host "Deletion initiated for: $OLD_RG"
} else {
    Write-Host "Deletion cancelled"
}
```

---

## Summary: Final Resource State

After migration, your Azure resources will be:

```
rg-aew-dev-eastus/
├── (Azure OpenAI Resource - original name, moved)
│   ├── Deployment: gpt-4o-mini (NEW)
│   └── Deployment: text-embedding-3-large
├── staewdevXXXXX (Storage Account)
│   └── Container: workbench-data
├── log-aew-dev-XXXXX (Log Analytics)
└── appi-aew-dev-XXXXX (Application Insights)
```

### Endpoint Changes

| Component | Old Value | New Value | Changed? |
|-----------|-----------|-----------|----------|
| OpenAI Endpoint | `https://xxx.openai.azure.com/` | Same | ❌ No |
| GPT Deployment Name | `gpt-5-mini` | `gpt-4o-mini` | ✅ Yes |
| Embedding Deployment | `text-embedding-3-large` | `text-embedding-3-large` | ❌ No |
| Storage Account | `xxxsa` | `staewdevXXXXX` | ✅ Yes |
| Storage Container | `zava` | `workbench-data` | ✅ Yes |
| App Insights | `xxx-cosu-ai` | `appi-aew-dev-XXXXX` | ✅ Yes |

---

## Rollback Plan

If issues occur during migration:

### Rollback GPT Deployment

```powershell
# Recreate old deployment name pointing to same model
az cognitiveservices account deployment create `
    --name $AOAI_RESOURCE `
    --resource-group $NEW_RG `
    --deployment-name $OLD_GPT_DEPLOYMENT `
    --model-name $GPT_MODEL `
    --model-version $GPT_VERSION `
    --model-format OpenAI `
    --sku-capacity $GPT_CAPACITY `
    --sku-name "Standard"
```

### Rollback Environment Variables

```powershell
# Keep old .env as backup
Copy-Item src/.env src/.env.backup
Copy-Item src/env_sample.txt src/.env
```

---

## Quick Reference: All CLI Commands

```powershell
# 1. Login
az login
az account set --subscription "<SUB_ID>"

# 2. Create resource group
az group create --name rg-aew-dev-eastus --location eastus

# 3. Create Log Analytics
az monitor log-analytics workspace create --resource-group rg-aew-dev-eastus --workspace-name log-aew-dev-xxxxx

# 4. Create App Insights
az monitor app-insights component create --app appi-aew-dev-xxxxx --location eastus --resource-group rg-aew-dev-eastus

# 5. Create Storage
az storage account create --name staewdevxxxxx --resource-group rg-aew-dev-eastus --sku Standard_LRS

# 6. Create new OpenAI deployment
az cognitiveservices account deployment create --name <AOAI_RESOURCE> --resource-group <RG> --deployment-name gpt-4o-mini --model-name gpt-4o-mini --model-format OpenAI

# 7. Move OpenAI resource
az resource move --ids <RESOURCE_ID> --destination-group rg-aew-dev-eastus

# 8. Delete old deployment (after validation)
az cognitiveservices account deployment delete --name <AOAI_RESOURCE> --resource-group rg-aew-dev-eastus --deployment-name gpt-5-mini
```

---

## Validation Checkpoints

### After Phase 2 (New Deployments Created)

⏸️ **PAUSE** - Verify before proceeding:

| Check | Command | Expected |
|-------|---------|----------|
| Deployment exists | `az cognitiveservices account deployment list -n $AOAI -g $RG -o table` | `gpt-4o-mini` in list |
| Status is Succeeded | Same command | Status: `Succeeded` |
| API responds | `curl $ENDPOINT/openai/deployments/gpt-4o-mini/...` | 200 OK |

### After Phase 3 (Configuration Updated)

⏸️ **PAUSE** - Critical validation:

- [ ] `.env.aew` file reviewed and secrets filled in
- [ ] Application starts: `python a2a/main.py`
- [ ] Health check passes: `curl http://localhost:8000/health`
- [ ] Test chat request succeeds
- [ ] Agent handoff works correctly

### Before Phase 5 (Cleanup)

⚠️ **CRITICAL** - Only proceed if:

- [ ] Application stable for 24+ hours on new deployments
- [ ] All integration tests passing
- [ ] Monitoring shows no errors
- [ ] `.env.backup` preserved
- [ ] Stakeholders notified

---

## Files Created by Migration Scripts

| File | Purpose |
|------|---------|
| [scripts/migrate-azure-resources.ps1](scripts/migrate-azure-resources.ps1) | PowerShell migration automation |
| [scripts/migrate-azure-resources.sh](scripts/migrate-azure-resources.sh) | Bash migration automation |
| `scripts/migration-state.json` | State tracking between phases |
| `src/.env.aew` | New environment configuration |
| `src/.env.backup` | Backup of original config |

---

*This migration plan is designed for minimal downtime. Execute phases sequentially and validate after each phase. Use `--dry-run` to preview changes before executing.*
